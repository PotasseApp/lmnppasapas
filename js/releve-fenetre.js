// Étape 5 : fenêtre « Importer un relevé bancaire ».
// 1. Relevés en PDF, fichiers Excel, CSV, OFX ou QIF, ou tableau collé. 2. Récapitulatif : chaque opération de l'année, rangée (déjà saisie, échéance
// d'emprunt, doublon, à ajouter) ; l'utilisateur choisit les catégories. 3. Ajout d'un coup (ou rien), annulable.
// Tout le texte du relevé est affiché par esc() : il peut contenir n'importe quoi.

import { store, changer, ajouterLignesJournal, retirerLignesJournal } from './store.js';
import { $, esc, euros, toast } from './ui.js';
import { lireReleve, analyserReleve, lignesAEcrire, decoderFichier, CATEGORIES_RELEVE } from './releve.js';
import { CAT } from './categories.js';
import { nomChoix, valeurPerso, choixLigne } from './categories-perso.js';
import { ouvrirAjoutCategorie } from './categorie-fenetre.js';
import { nomOperation, motifOperation, memeOperation, apprendre, apprendreRepartition } from './habitudes.js';
import { tombeJuste } from './repartition.js';
import { ouvrirRepartition } from './repartir-fenetre.js';
import { assemblerFichiers } from './releve-csv.js';
import { demanderFeuille, ouvrirFichierBanque } from './fichier-banque.js';
import { lireRelevePdf, assemblerReleves, RELEVES_MAX } from './pdf-releve.js';

const etat = { texte: '', source: '', roles: null, lecture: null, analyse: null, choix: {}, repartitions: {}, revoir: {}, onglet: 'aclasser', page: 1, lu: false, avant: null, enCours: 0 };
const dlg = () => $('#dlg-releve');

export function ouvrirReleve() {
  if (etat.generation !== store.generation) { Object.assign(etat, { generation: store.generation, texte: '', source: '', roles: null, lecture: null, analyse: null, choix: {}, logement: '' }); $('#rel-texte').value = ''; $('#rel-contenu').replaceChildren(); }
  $('#rel-erreur').textContent = '';
  $('#rel-fichier').value = '';
  demanderFeuille($('#rel-feuilles'), []);
  attente('');
  montrer('saisie');
  dlg().showModal();
  $('#rel-fichier').focus();
}

function montrer(vue) {
  $('#rel-saisie').hidden = vue !== 'saisie';
  $('#rel-recap').hidden = vue !== 'recap';
}

function lire(texte, source) {
  if (texte !== etat.texte) { etat.roles = null; etat.choix = {}; etat.repartitions = {}; etat.revoir = {}; }
  etat.texte = texte; etat.source = source;
  etat.lecture = lireReleve(texte, { roles: etat.roles });
  retenir();
}
function retenir() {
  if (etat.lecture.erreur && !etat.lecture.colonnes) { $('#rel-erreur').textContent = etat.lecture.erreur; montrer('saisie'); return; }
  etat.analyse = analyserReleve(etat.lecture, store.dossier);
  if (etat.lecture.erreur) etat.analyse.constats.unshift({ niveau: 'erreur', texte: etat.lecture.erreur });
  $('#rel-erreur').textContent = '';
  $('#rel-erreur-valider').textContent = '';
  Object.assign(etat, { onglet: 'aclasser', page: 1, lu: false });
  dire('');
  dessiner();
  montrer('recap');
}

const NIVEAUX = [['erreur', 'alerte', 'À corriger'], ['avertissement', 'verifier', 'À vérifier'], ['ok', 'ok', 'Vérifié'], ['info', 'info', 'Info']];
const dateFr = (d) => (d ? d.split('-').reverse().join('/') : '—');
const LIBELLE_STATUT = { deja: 'Déjà dans le journal', emprunt: 'Échéance d\'emprunt (étape 4)', illisible: 'Illisible', doublon: 'Doublon probable', resume: 'Solde ou total ?' };
// Statuts non importés par défaut, mais qu'on peut importer en choisissant une catégorie.
const AU_CHOIX = ['doublon', 'resume', 'emprunt'];
const auChoix = (o) => AU_CHOIX.includes(o.statut) || !!o.douteux;
const nomCategorie = (c) => nomChoix(store.dossier, c);
/** Répartition à utiliser pour cette opération : celle choisie ici, sinon celle retenue la dernière fois si elle tombe juste. */
const partsDe = (o) => etat.repartitions[o.n] || (o.categorie === 'repartir' && tombeJuste(o.parts, o.montant) ? o.parts : null);
const texteRepartition = (parts) => `Réparti : ${parts.map((p) => `${euros(p.m, 2)} ${nomCategorie(p.c)}`).join(' · ')}`;

// ---- le tri : une opération est à classer, à ajouter, écartée, ou à part (déjà notée, échéance de prêt, doublon…)
const PAR_PAGE = 100;
const ONGLETS = [['aclasser', 'À classer'], ['ajouter', 'À ajouter'], ['ecartees', 'Écartées'], ['apart', 'À part']];
function ouVa(o) {
  if (o.statut === 'hors') return '';
  const c = etat.choix[o.n];
  if (o.statut !== 'nouvelle') return auChoix(o) && c && c !== 'ignorer' ? 'ajouter' : 'apart';
  const retenu = c ?? (o.habitude ? o.categorie : '');   // une catégorie devinée par l'appli attend un oui ; une réponse déjà donnée, non
  if (retenu === 'repartir' && !partsDe(o)) return 'aclasser';   // le montant a changé : à répartir de nouveau
  return !retenu ? 'aclasser' : retenu === 'ignorer' ? 'ecartees' : 'ajouter';
}
const dans = (onglet) => etat.analyse.lignes.filter((o) => ouVa(o) === onglet).sort((x, y) => String(x.date).localeCompare(String(y.date)) || x.n - y.n);
const parN = (n) => etat.analyse.lignes.find((o) => o.n === Number(n));

function montantTexte(o) { return o.montant === null ? '—' : `${o.montant > 0 ? '+' : ''}${euros(o.montant, 2)}`; }
function carteOperation(o, onglet) {
  const nom = nomOperation(o.libelle) || 'Sans libellé', motif = motifOperation(o.libelle), c = etat.choix[o.n] ?? o.categorie;
  const b = (action, texte, cls = '', dit = texte) => `<button type="button" class="bouton ${cls}" data-rel="${action}" data-n="${o.n}" aria-label="${esc(`${dit} : ${nom}, ${montantTexte(o)}`)}">${esc(texte)}</button>`;
  const detail = [dateFr(o.date), motif, onglet === 'apart' ? LIBELLE_STATUT[o.statut] : ''].filter(Boolean).join(' · ');
  const comme = o.habitude && etat.choix[o.n] === undefined ? ' <small>comme la dernière fois</small>' : '';
  const rep = b('repartir', c === 'repartir' ? 'Modifier la répartition' : 'Répartir', 'rel-court', 'Répartir entre plusieurs postes');
  const oui = o.categorie === 'repartir'
    ? (tombeJuste(o.parts, o.montant) ? b('oui', 'Oui : réparti comme la dernière fois', 'plein') : b('repartir', 'Répartir de nouveau', 'plein', 'Répartir de nouveau entre plusieurs postes'))
    : o.categorie ? b('oui', `Oui : ${nomCategorie(o.categorie)}`, 'plein') : '';
  const revoir = `<label class="rel-revoir"><input type="checkbox" data-rel-revoir="${o.n}" ${etat.revoir[o.n] ? 'checked' : ''}> À revoir plus tard</label>`;
  const actions = {
    aclasser: () => b('non', 'Non', 'rel-court', 'Non, pas pour le logement') + (oui ? oui + b('choisir', 'Autre', 'rel-court', 'Oui, autre catégorie') : b('choisir', 'Oui, choisir la catégorie', 'plein')) + (o.categorie === 'repartir' && !tombeJuste(o.parts, o.montant) ? '' : rep) + revoir,
    ajouter: () => `<span class="rel-cat">${esc(c === 'repartir' && partsDe(o) ? texteRepartition(partsDe(o)) : nomCategorie(c))}${comme}</span>${b('choisir', 'Changer')}${rep}${revoir}`,
    ecartees: () => `<span class="rel-cat ecartee">Pas pour le logement${comme}</span>${b('choisir', 'Reprendre')}`,
    apart: () => (auChoix(o) ? b('choisir', 'L\'ajouter quand même') : ''),
  }[onglet]();
  return `<li class="rel-op" data-op="${o.n}"><div class="rel-qui"><strong>${esc(nom)}</strong><span class="note">${esc(detail)}</span>${o.note ? `<span class="rel-note">${esc(o.note)}</span>` : ''}</div>
    <span class="rel-montant${o.montant > 0 ? ' credit' : ''}">${esc(montantTexte(o))}</span><div class="rel-actions">${actions}</div></li>`;
}

function colonnesCSV(L) {
  if (!L.colonnes) return '';
  const ROLES = [['', 'Ne pas utiliser'], ['date', 'Date'], ['libelle', 'Libellé'], ['montant', 'Montant (+ / −)'], ['debit', 'Débit'], ['credit', 'Crédit'], ['sens', 'Sens (D / C)']];
  return `<details class="rel-colonnes" ${L.erreur || L.devine ? 'open' : ''}><summary>Colonnes reconnues dans le fichier</summary><div class="defile"><table class="grille emp-colonnes"><thead><tr>${L.colonnes.map((c, k) => `<th scope="col"><label class="sr-only" for="rel-role-${k}">Colonne ${k + 1}</label>${c.titre ? `<span class="emp-titre-col">${esc(c.titre)}</span>` : ''}<select id="rel-role-${k}" data-rel-role="${k}">${ROLES.map(([v, l]) => `<option value="${v}" ${v === (c.role || '') ? 'selected' : ''}>${l}</option>`).join('')}</select></th>`).join('')}</tr></thead>
    <tbody><tr>${L.colonnes.map((c) => `<td>${esc(c.exemple)}</td>`).join('')}</tr></tbody></table></div></details>`;
}

function dessiner() {
  const a = etat.analyse, d = store.dossier, nb = (n) => a.constats.filter((c) => c.niveau === n).length;
  const constats = (niveaux) => NIVEAUX.filter(([n]) => niveaux.includes(n)).flatMap(([n, cls, lib]) => a.constats.filter((c) => c.niveau === n)
    .map((c) => `<li class="emp-c"><span class="niveau ${cls}">${lib}</span><span>${esc(c.texte)}</span></li>`)).join('');
  const graves = constats(['erreur', 'avertissement']), calmes = constats(['ok', 'info']);
  const logements = d.logements || [];
  const choixLogement = logements.length > 1 ? `<div class="emp-debut"><label for="rel-logement">Logement concerné</label><select id="rel-logement"><option value="">Choisir…</option>${logements.map((l, i) => `<option value="${esc(l.id)}" ${etat.logement === l.id ? 'selected' : ''}>${esc(l.adresse || `Logement ${i + 1}`)}</option>`).join('')}</select></div>` : '';
  const listes = Object.fromEntries(ONGLETS.map(([k]) => [k, dans(k)]));
  if (!listes[etat.onglet]?.length) etat.onglet = ONGLETS.find(([k]) => listes[k].length)?.[0] || 'aclasser';
  const L = listes[etat.onglet], proposees = listes.aclasser.filter((o) => o.categorie && (o.categorie !== 'repartir' || tombeJuste(o.parts, o.montant)));
  const aide = {
    aclasser: '<strong>Est-ce pour votre logement ?</strong> Une réponse vaut pour toutes les opérations du même nom, et pour vos prochains relevés.',
    ajouter: 'Ces opérations iront dans le journal. Vérifiez leur catégorie.',
    ecartees: 'Ces opérations ne seront pas ajoutées.',
    apart: 'Rien à faire ici en général : déjà notées, échéances du prêt, doublons ou lignes de solde.',
  }[etat.onglet];
  $('#rel-contenu').innerHTML = `
    <details class="rel-controles"><summary>${a.lignes.length} opération${a.lignes.length > 1 ? 's' : ''} lue${a.lignes.length > 1 ? 's' : ''} (${esc(etat.source)}). ${nb('erreur') ? 'À corriger.' : 'Voir les contrôles'}</summary><ul class="emp-constats">${calmes}</ul></details>
    ${graves ? `<ul class="emp-constats rel-graves">${graves}</ul>` : ''}
    ${colonnesCSV(etat.lecture)}
    ${choixLogement}
    <div class="rel-onglets" role="group" aria-label="Opérations de ${a.annee}">${ONGLETS.map(([k, t]) => `<button type="button" class="rel-onglet" data-rel-onglet="${k}" aria-pressed="${k === etat.onglet}" ${listes[k].length ? '' : 'disabled'}><strong>${listes[k].length}</strong> ${t}</button>`).join('')}</div>
    ${L.length ? `<p class="aide">${aide}</p>` : ''}
    ${etat.onglet === 'aclasser' && L.length > 2 ? `<p class="rel-reste">${proposees.length > 1 ? `<button type="button" class="bouton" id="rel-accepter">Accepter les ${proposees.length} proposées</button>` : ''}<button type="button" class="bouton" id="rel-ignorer">${L.length === proposees.length || !proposees.length ? `Non pour les ${L.length}` : L.length - proposees.length === 1 ? 'Écarter l\'autre' : `Écarter les ${L.length - proposees.length} autres`}</button></p>` : ''}
    <ul class="rel-liste">${L.slice(0, etat.page * PAR_PAGE).map((o) => carteOperation(o, etat.onglet)).join('')}</ul>
    ${L.length > etat.page * PAR_PAGE ? `<p class="rel-reste"><button type="button" class="bouton" id="rel-suite">Afficher la suite (${L.length - etat.page * PAR_PAGE})</button></p>` : ''}
    ${aRelire() ? `<label class="emp-lu"><input type="checkbox" id="rel-lu" ${etat.lu ? 'checked' : ''}> J'ai vérifié les catégories et les points « À vérifier ».</label>` : ''}`;
  majValider();
}
/** Une case à cocher avant d'ajouter : quand l'appli a classé d'après vos réponses passées, ou qu'un point est à vérifier. */
const aRelire = () => !dans('aclasser').length && (etat.analyse.constats.some((c) => c.niveau === 'avertissement') || dans('ajouter').some((o) => o.habitude && etat.choix[o.n] === undefined));

function majValider() {
  const a = etat.analyse, reste = dans('aclasser').length, n = dans('ajouter').length, b = $('#rel-valider');
  b.disabled = !a || a.constats.some((c) => c.niveau === 'erreur') || reste > 0 || (aRelire() && !etat.lu);
  b.textContent = reste ? `Encore ${reste} à classer` : n ? `Ajouter ${n} opération${n > 1 ? 's' : ''}` : 'Terminer sans rien ajouter';
}

/** Range une opération, et avec elle celles du même nom qui attendent encore. */
function classer(o, categorie) {
  const avant = { ...etat.choix }, onglet = etat.onglet, rang = dans(onglet).indexOf(o);
  etat.choix[o.n] = categorie;
  let autres = 0;
  for (const x of dans('aclasser')) if (x !== o && memeOperation(o, x, categorie, store.dossier)) { etat.choix[x.n] = categorie; autres++; }
  dessiner();
  const nom = nomOperation(o.libelle) || 'Opération';
  dire(`${nom} : ${categorie === 'ignorer' ? 'écartée' : nomCategorie(categorie).toLowerCase()}${autres ? `, et ${autres} autre${autres > 1 ? 's' : ''} du même nom` : ''}.`, avant);
  const suivante = [...$('#rel-contenu').querySelectorAll('.rel-op')][Math.max(0, onglet === etat.onglet ? Math.min(rang, dans(onglet).length - 1) : 0)];
  suivante?.querySelector('button')?.focus({ preventScroll: true });
}
/** Répartir une opération entre plusieurs postes (même sens que l'opération : dépenses pour un débit, recettes pour un crédit). */
async function repartir(o) {
  const recette = o.montant > 0, types = recette ? ['produit'] : ['charge', 'fiscal', 'immobilisation'];
  const officielles = CATEGORIES_RELEVE.filter((x) => types.includes(x.type) && x.id !== 'depot_garantie').map((x) => [x.id, x.label]);
  const miennes = (store.dossier.categoriesPerso || []).filter((p) => types.includes(CAT[p.base]?.type)).map((p) => [valeurPerso(p.id), p.nom]);
  const dejaChoisi = etat.choix[o.n] ?? o.categorie, proposee = dejaChoisi && !['repartir', 'ignorer', 'loyers+charges'].includes(dejaChoisi) ? dejaChoisi : '';
  const parts = await ouvrirRepartition({ nom: nomOperation(o.libelle) || 'Sans libellé', date: dateFr(o.date), montant: o.montant, parts: partsDe(o) || (o.categorie === 'repartir' ? o.parts : null), choix: [...miennes, ...officielles], dossier: store.dossier, proposee });
  if (!parts || !etat.analyse || !etat.analyse.lignes.includes(o)) return;
  const avant = { ...etat.choix };
  etat.repartitions[o.n] = parts;
  etat.choix[o.n] = 'repartir';
  dessiner();
  dire(`${nomOperation(o.libelle) || 'Opération'} : répartie entre ${parts.length} postes.`, avant);
}
/** Message en bas de la fenêtre, avec de quoi revenir en arrière : un doigt qui glisse ne coûte rien. */
function dire(texte, avant = null) {
  etat.avant = avant;
  $('#rel-message').textContent = texte;
  $('#rel-defaire').hidden = !avant;
}

// ---- fenêtre des catégories : les plus courantes en grand, les autres repliées
const COURANTES = { depense: ['copro', 'energie', 'internet', 'entretien', 'petit_equipement', 'pno', 'taxe_fonciere', 'honoraires'], recette: ['loyers', 'charges_refact', 'indemn_impayes', 'autres_produits', 'depot_garantie'] };
const dlgCat = () => $('#dlg-rel-cat');
function ouvrirCategories(o) {
  etat.enCours = o.n;
  const recette = o.montant > 0, G = store.dossier.gestion || {}, choisi = etat.choix[o.n] ?? o.categorie;
  const tuile = (id, label = nomCategorie(id), aide = '') => `<button type="button" class="nl-tuile" data-rel-cat="${id}" aria-pressed="${id === choisi}"><strong>${esc(label)}</strong>${aide ? `<span>${esc(aide)}</span>` : ''}</button>`;
  const grille = (ids) => `<div class="nl-grille rel-tuiles">${ids.map((id) => tuile(id)).join('')}</div>`;
  const C = COURANTES[recette ? 'recette' : 'depense'];
  const types = recette ? [['charge', 'immobilisation'], 'Remboursement d\'une dépense'] : [['produit'], 'Remboursement d\'une recette'];
  const persos = (t) => (store.dossier.categoriesPerso || []).filter((p) => t.includes(CAT[p.base].type)).map((p) => valeurPerso(p.id)), miennes = persos(recette ? ['produit'] : ['charge']);
  const autres = CATEGORIES_RELEVE.filter((c) => !C.includes(c.id) && !types[0].includes(c.type)).map((c) => c.id), contraire = CATEGORIES_RELEVE.filter((c) => types[0].includes(c.type)).map((c) => c.id).concat(persos(types[0]));
  $('#rel-cat-corps').innerHTML = `<p class="rel-cat-quoi"><strong>${esc(nomOperation(o.libelle) || 'Sans libellé')}</strong> <span class="rel-montant${recette ? ' credit' : ''}">${esc(montantTexte(o))}</span></p>
    <p class="note rel-cat-banque">${esc(dateFr(o.date))} · ${esc(o.libelle)}</p>
    <div class="rel-haut"><button type="button" class="bouton" data-rel-cat="ignorer">Pas pour le logement</button><button type="button" class="bouton" id="rel-cat-ajouter">+ Ajouter une catégorie</button></div>
    ${miennes.length ? `<p class="rel-cat-titre">Vos catégories</p>${grille(miennes)}<p class="rel-cat-titre">Les plus courantes</p>` : ''}
    ${recette && G.loyerHC && G.charges ? `<div class="rel-tuiles">${tuile('loyers+charges', 'Loyer + charges', 'Comme dans votre bail : deux lignes')}</div>` : ''}
    ${grille(C)}
    ${autres.length ? `<details ${autres.includes(choisi) ? 'open' : ''}><summary>Autres catégories</summary>${grille(autres)}</details>` : ''}
    <details ${contraire.includes(choisi) ? 'open' : ''}><summary>${types[1]}</summary><p class="note">L'argent va dans l'autre sens : l'appli l'écrit en montant négatif.</p>${grille(contraire)}</details>`;
  dlgCat().showModal();
  dlgCat().scrollTop = 0;
}
dlgCat().addEventListener('click', (e) => {
  if (e.target.closest('#rel-cat-ajouter')) {
    const x = parN(etat.enCours);
    return ouvrirAjoutCategorie({ sens: x.montant > 0 ? 'recette' : 'depense', apres: (id) => { changer(); dlgCat().close(); classer(x, valeurPerso(id)); } });
  }
  const b = e.target.closest('[data-rel-cat]'), o = b && parN(etat.enCours);
  if (!o) return;
  dlgCat().close();
  classer(o, b.dataset.relCat);
});

function valider() {
  const a = etat.analyse;
  if (!a || a.constats.some((c) => c.niveau === 'erreur') || dans('aclasser').length || (aRelire() && !etat.lu)) return;
  const d = store.dossier, logement = (d.logements || []).length > 1 ? (etat.logement || '') : (d.logements?.[0]?.id || '');
  const repartitions = Object.fromEntries(a.lignes.filter((o) => (etat.choix[o.n] ?? o.categorie) === 'repartir' && partsDe(o)).map((o) => [o.n, partsDe(o)]));
  const w = lignesAEcrire(a, etat.choix, d, logement, { repartitions, revoir: etat.revoir });
  if (!w.ok) { $('#rel-erreur-valider').textContent = w.erreurs.slice(0, 3).join(' ') + (w.erreurs.length > 3 ? ` (et ${w.erreurs.length - 3} autres)` : ''); return; }
  // Ce qui vient d'être décidé servira au prochain relevé ; une opération reconnue dans le journal apprend aussi sa catégorie.
  const avant = d.habitudes || [];
  for (const o of a.lignes) {
    const ou = ouVa(o), l = o.statut === 'deja' && !o.douteux && o.rapprochee?.length === 1 ? d.journal.find((x) => x.id === o.rapprochee[0]) : null;
    if (l) apprendre(d, o.libelle, o.montant, choixLigne(d, l));
    else if (ou === 'ajouter' && repartitions[o.n]) apprendreRepartition(d, o.libelle, o.montant, repartitions[o.n]);
    else if (ou === 'ajouter' || ou === 'ecartees') apprendre(d, o.libelle, o.montant, etat.choix[o.n] ?? o.categorie);
  }
  if (!w.lignes.length) { changer(); dlg().close(); toast('Rien à ajouter : tout est déjà dans le journal ou écarté.'); return; }
  const ids = ajouterLignesJournal(w.lignes);
  if (!ids) { d.habitudes = avant; $('#rel-erreur-valider').textContent = 'L\'ajout a été refusé : rien n\'a été changé. Ajoutez ces opérations à la main et signalez-nous le problème.'; return; }
  etat.choix = {}; etat.repartitions = {}; etat.revoir = {}; etat.texte = ''; $('#rel-texte').value = ''; // une nouvelle lecture du même relevé repart de zéro
  dlg().close();
  const avoirs = w.lignes.filter((x) => x.sensContraire).length;
  toast(`${ids.length} ligne${ids.length > 1 ? 's' : ''} ajoutée${ids.length > 1 ? 's' : ''} au journal${avoirs ? ` (dont ${avoirs} en montant négatif : avoir ou remboursement)` : ''}.`, {
    duree: 12000,
    action: { libelle: 'Annuler', fn: () => { if (store.dossier === d) d.habitudes = avant; const n = retirerLignesJournal(ids); toast(n === ids.length ? 'Import annulé : journal remis comme avant.' : 'Impossible d\'annuler entièrement : vérifiez le journal.'); } },
  });
}

// ---- événements
dlg().addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'rel-lire') lireCollage();
  if (b.id === 'rel-retour') montrer('saisie');
  if (b.id === 'rel-valider') valider();
  if (b.id === 'rel-suite') { etat.page++; dessiner(); }
  if (b.id === 'rel-defaire' && etat.avant) { etat.choix = etat.avant; dire('Annulé.'); dessiner(); }
  if (b.dataset.relOnglet) { etat.onglet = b.dataset.relOnglet; etat.page = 1; dessiner(); $('#rel-contenu').querySelector(`[data-rel-onglet="${etat.onglet}"]`)?.focus({ preventScroll: true }); }
  if (b.id === 'rel-ignorer' || b.id === 'rel-accepter') {
    const avant = { ...etat.choix }, tout = dans('aclasser'), accepte = b.id === 'rel-accepter';
    const vises = accepte ? tout.filter((o) => o.categorie && (o.categorie !== 'repartir' || tombeJuste(o.parts, o.montant))) : tout.some((o) => !o.categorie) ? tout.filter((o) => !o.categorie) : tout;
    for (const o of vises) { etat.choix[o.n] = accepte ? o.categorie : 'ignorer'; if (accepte && o.categorie === 'repartir') etat.repartitions[o.n] = o.parts.map((p) => ({ ...p })); }
    dessiner();
    dire(`${vises.length} opération${vises.length > 1 ? 's' : ''} ${accepte ? 'à ajouter' : vises.length > 1 ? 'écartées' : 'écartée'}.`, avant);
  }
  const o = b.dataset.rel && parN(b.dataset.n);
  if (o && b.dataset.rel === 'non') classer(o, 'ignorer');
  if (o && b.dataset.rel === 'oui') { if (o.categorie === 'repartir') etat.repartitions[o.n] = o.parts.map((p) => ({ ...p })); classer(o, o.categorie); }
  if (o && b.dataset.rel === 'repartir') repartir(o);
  if (o && b.dataset.rel === 'choisir') ouvrirCategories(o);
});
dlg().addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'rel-lu') { etat.lu = t.checked; return majValider(); }
  if (t.dataset.relRevoir !== undefined) { if (t.checked) etat.revoir[t.dataset.relRevoir] = true; else delete etat.revoir[t.dataset.relRevoir]; return; }
  if (t.id === 'rel-logement') { etat.logement = t.value; return; }
  if (t.dataset.relRole !== undefined) {
    etat.roles = [...dlg().querySelectorAll('[data-rel-role]')].map((s) => s.value || null);
    etat.choix = {}; etat.repartitions = {}; // les sens ont pu changer : les catégories se choisissent de nouveau
    etat.lecture = lireReleve(etat.texte, { roles: etat.roles });
    etat.analyse = analyserReleve(etat.lecture, store.dossier);
    if (etat.lecture.erreur) etat.analyse.constats.unshift({ niveau: 'erreur', texte: etat.lecture.erreur });
    return dessiner();
  }
  if (t.id === 'rel-fichier' && t.files && t.files[0]) lireFichiers([...t.files]);
});

// ---- fichiers de la banque
let lectureEnCours = 0;   // une lecture finie après la fermeture, ou après un autre choix, ne compte plus
function attente(texte) {
  $('#rel-depot').classList.toggle('occupe', !!texte);
  $('#rel-depot-texte').textContent = texte || 'PDF, Excel, CSV, OFX ou QIF. Vous pouvez choisir plusieurs fichiers à la fois.';
}
/** Un ou plusieurs relevés PDF, ou un ou plusieurs fichiers Excel, CSV, OFX ou QIF. Au moindre fichier illisible, rien n'est lu et le fichier est nommé. */
async function lireFichiers(fichiers) {
  const moi = ++lectureEnCours, dossier = store.dossier;
  $('#rel-erreur').textContent = '';
  demanderFeuille($('#rel-feuilles'), []);
  try {
    if (fichiers.length > RELEVES_MAX) throw new Error(`${fichiers.length} fichiers choisis : ${RELEVES_MAX} au plus.`);
    const releves = [], textes = [];
    for (const [i, f] of fichiers.entries()) {
      const nom = f.name.slice(0, 80);
      attente(`Lecture de ${nom}…${fichiers.length > 1 ? ` (${i + 1} sur ${fichiers.length})` : ''}`);
      const { octets, pdf, feuilles: F } = await ouvrirFichierBanque(f).catch((e) => { throw fichiers.length > 1 ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e; });
      if (pdf ? textes.length : releves.length) throw new Error('Des PDF et d\'autres fichiers ensemble : choisissez d\'abord les uns, puis les autres.');
      if (pdf) releves.push(await lireRelevePdf(octets, nom).catch((e) => { throw fichiers.length > 1 && !e.message.includes(nom) ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e; }));
      else textes.push({ nom, feuilles: F || [{ nom: '', texte: decoderFichier(octets) }] });
      if (moi !== lectureEnCours || !dlg().open || store.dossier !== dossier) return;
    }
    if (textes.length > 1) {
      const lus = textes.map(({ nom, feuilles }) => {
        const L = feuilles.map((f) => lireReleve(f.texte)), bonnes = L.filter((l) => l.ops.length || l.colonnes);
        if (bonnes.length > 1) throw new Error(`« ${nom} » a plusieurs feuilles d'opérations : choisissez-le seul, pour dire laquelle lire.`);
        return { nom, lecture: bonnes[0] || L[0] };
      });
      Object.assign(etat, { texte: '', roles: null, choix: {}, lecture: assemblerFichiers(lus), source: `${lus.length} fichiers` });
      return retenir();
    }
    if (textes.length) {
      const { feuilles } = textes[0];
      const source = `fichier ${fichiers[0].name.slice(0, 80)}`;
      // Les feuilles où l'on trouve des opérations (ou des colonnes à préciser) ; plusieurs : c'est à la personne de dire laquelle.
      const lisibles = feuilles.map((f) => ({ ...f, lecture: lireReleve(f.texte) })).filter((f) => f.lecture.ops.length || f.lecture.colonnes);
      const lireFeuille = (f) => lire(f.texte, feuilles.length > 1 ? `${source}, feuille « ${f.nom} »` : source);
      if (lisibles.length < 2) return lireFeuille(lisibles[0] || feuilles[0]);
      const nb = (n) => `${n} opération${n > 1 ? 's' : ''}`;
      return demanderFeuille($('#rel-feuilles'), lisibles.map((f) => ({ ...f, detail: f.lecture.ops.length ? nb(f.lecture.ops.length) : '' })), lireFeuille);
    }
    Object.assign(etat, { texte: '', roles: null, choix: {}, lecture: assemblerReleves(releves, dossier.annee), source: releves.length > 1 ? `${releves.length} relevés PDF` : `fichier ${releves[0].nom}` });
    retenir();
  } catch (e) {
    if (moi !== lectureEnCours) return;
    $('#rel-erreur').textContent = e instanceof Error && e.message ? e.message : 'Ce fichier est illisible.';
  } finally {
    if (moi === lectureEnCours) { attente(''); $('#rel-fichier').value = ''; }
  }
}
// Glisser les fichiers : partout dans la fenêtre, pour qu'un dépôt à côté n'ouvre pas le PDF à la place de l'appli.
for (const ev of ['dragenter', 'dragover', 'dragleave', 'drop']) dlg().addEventListener(ev, (e) => {
  if (![...(e.dataTransfer?.types || [])].includes('Files')) return;
  e.preventDefault();
  $('#rel-depot').classList.toggle('survol', ev === 'dragenter' || ev === 'dragover');
  if (ev === 'drop' && e.dataTransfer.files[0] && !$('#rel-saisie').hidden) lireFichiers([...e.dataTransfer.files]);
});
dlg().addEventListener('close', () => { lectureEnCours++; attente(''); });
function lireCollage() {
  demanderFeuille($('#rel-feuilles'), []);
  const t = $('#rel-texte');
  // Le champ s'arrête à sa longueur maximale : un collage coupé ne doit pas passer pour complet.
  if (t.maxLength > 0 && t.value.length >= t.maxLength) { $('#rel-erreur').textContent = 'Collage trop long, il a été coupé : collez une seule année, ou choisissez le fichier de la banque.'; montrer('saisie'); return; }
  lire(t.value, 'tableau collé');
}
$('#rel-texte').addEventListener('paste', () => setTimeout(lireCollage, 0));
