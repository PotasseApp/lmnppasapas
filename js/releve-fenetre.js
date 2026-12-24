// Étape 5 : fenêtre « Importer un relevé bancaire ».
// 1. Relevés en PDF, fichier CSV/OFX ou tableau collé. 2. Récapitulatif : chaque opération de l'année, rangée (déjà saisie, échéance
// d'emprunt, doublon, à ajouter) ; l'utilisateur choisit les catégories. 3. Ajout d'un coup (ou rien), annulable.
// Tout le texte du relevé est affiché par esc() : il peut contenir n'importe quoi.

import { store, ajouterLignesJournal, retirerLignesJournal } from './store.js';
import { $, esc, euros, toast } from './ui.js';
import { lireReleve, analyserReleve, lignesAEcrire, decoderFichier, CATEGORIES_RELEVE } from './releve.js';
import { CAT } from './categories.js';
import { ouvrirFichierBanque } from './fichier-banque.js';
import { lireRelevePdf, assemblerReleves, RELEVES_MAX } from './pdf-releve.js';

const etat = { texte: '', source: '', roles: null, lecture: null, analyse: null, choix: {} };
const dlg = () => $('#dlg-releve');

export function ouvrirReleve() {
  if (etat.generation !== store.generation) { Object.assign(etat, { generation: store.generation, texte: '', source: '', roles: null, lecture: null, analyse: null, choix: {}, logement: '' }); $('#rel-texte').value = ''; $('#rel-contenu').replaceChildren(); }
  $('#rel-erreur').textContent = '';
  $('#rel-fichier').value = '';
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
  if (texte !== etat.texte) { etat.roles = null; etat.choix = {}; }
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
  dessiner();
  montrer('recap');
}

const NIVEAUX = [['erreur', 'alerte', 'À corriger'], ['avertissement', 'verifier', 'À vérifier'], ['ok', 'ok', 'Vérifié'], ['info', 'info', 'Info']];
const dateFr = (d) => (d ? d.split('-').reverse().join('/') : '—');
const ORDRE = { nouvelle: 0, doublon: 1, resume: 2, illisible: 3, emprunt: 4, deja: 5, hors: 6 };
const LIBELLE_STATUT = { deja: 'Déjà dans le journal', emprunt: 'Échéance d\'emprunt (étape 4)', hors: 'Autre année', illisible: 'Illisible', doublon: 'Doublon probable', resume: 'Solde ou total ?' };
// Statuts non importés par défaut, mais qu'on peut importer en choisissant une catégorie.
const AU_CHOIX = ['doublon', 'resume', 'emprunt'];
const auChoix = (o) => AU_CHOIX.includes(o.statut) || !!o.douteux;

function optionsCategorie(o) {
  const choisi = etat.choix[o.n] ?? (auChoix(o) ? 'ignorer' : o.categorie);
  const opt = (v, l) => `<option value="${esc(v)}" ${v === choisi ? 'selected' : ''}>${esc(l)}</option>`;
  const parType = (types) => CATEGORIES_RELEVE.filter((c) => types.includes(c.type)).map((c) => opt(c.id, c.label)).join('');
  const recette = o.montant > 0;
  return `${opt('', 'Choisir…')}${opt('ignorer', 'Ne pas importer (dépense personnelle, virement interne…)')}
    ${recette && store.dossier.gestion?.loyerHC && store.dossier.gestion?.charges ? opt('loyers+charges', 'Loyer + charges (votre bail)') : ''}
    <optgroup label="${recette ? 'Recettes' : 'Recettes (remboursement)'}">${parType(['produit'])}</optgroup>
    <optgroup label="${recette ? 'Dépenses (avoir, remboursement)' : 'Dépenses'}">${parType(['charge', 'immobilisation'])}</optgroup>
    <optgroup label="Hors résultat">${parType(['hors_resultat'])}</optgroup>`;
}

function dessiner() {
  const a = etat.analyse, L = etat.lecture, d = store.dossier;
  const nb = (n) => a.constats.filter((c) => c.niveau === n).length;
  const constats = NIVEAUX.flatMap(([n, cls, lib]) => a.constats.filter((c) => c.niveau === n)
    .map((c) => `<li class="emp-c"><span class="niveau ${cls}">${lib}</span><span>${esc(c.texte)}</span></li>`)).join('');
  // Colonnes d'un CSV : modifiables.
  let colonnes = '';
  if (L.colonnes) {
    const ROLES = [['', 'Ne pas utiliser'], ['date', 'Date'], ['libelle', 'Libellé'], ['montant', 'Montant (+ / −)'], ['debit', 'Débit'], ['credit', 'Crédit'], ['sens', 'Sens (D / C)']];
    colonnes = `<h3>Colonnes reconnues</h3><div class="defile"><table class="grille emp-colonnes"><thead><tr>${L.colonnes.map((c, k) => `<th scope="col"><label class="sr-only" for="rel-role-${k}">Colonne ${k + 1}</label>${c.titre ? `<span class="emp-titre-col">${esc(c.titre)}</span>` : ''}<select id="rel-role-${k}" data-rel-role="${k}">${ROLES.map(([v, l]) => `<option value="${v}" ${v === (c.role || '') ? 'selected' : ''}>${l}</option>`).join('')}</select></th>`).join('')}</tr></thead>
      <tbody><tr>${L.colonnes.map((c) => `<td>${esc(c.exemple)}</td>`).join('')}</tr></tbody></table></div>`;
  }
  const annee = a.lignes.filter((o) => o.statut !== 'hors').sort((x, y) => ORDRE[x.statut] - ORDRE[y.statut] || String(x.date).localeCompare(String(y.date)));
  const ligne = (o) => {
    const choix = o.statut === 'nouvelle' || auChoix(o)
      ? `${auChoix(o) ? `<span class="niveau info">${esc(LIBELLE_STATUT[o.statut])}</span> ` : ''}<label class="sr-only" for="rel-cat-${o.n}">Catégorie de l'opération du ${esc(dateFr(o.date))}</label><select id="rel-cat-${o.n}" data-rel-cat="${o.n}">${optionsCategorie(o)}</select>`
      : `<span class="niveau ${o.statut === 'deja' ? 'ok' : o.statut === 'illisible' ? 'alerte' : 'info'}">${esc(LIBELLE_STATUT[o.statut] || '')}</span>`;
    const propose = o.propose && etat.choix[o.n] === undefined ? '<span class="rel-propose">proposée</span>' : '';
    return `<tr class="rel-${o.statut}"><td>${esc(dateFr(o.date))}</td><td>${esc(o.libelle)}</td><td class="num">${o.montant === null ? '—' : esc(euros(o.montant, 2))}</td><td>${choix} ${propose}${o.note ? `<small class="rel-note">${esc(o.note)}</small>` : ''}</td></tr>`;
  };
  const aClasser = a.lignes.filter((o) => o.statut === 'nouvelle').length;
  const logements = d.logements || [];
  const choixLogement = logements.length > 1 ? `<div class="emp-debut"><label for="rel-logement">Logement concerné</label><select id="rel-logement"><option value="">Choisir…</option>${logements.map((l, i) => `<option value="${esc(l.id)}" ${etat.logement === l.id ? 'selected' : ''}>${esc(l.adresse || `Logement ${i + 1}`)}</option>`).join('')}</select></div>` : '';
  const proposees = a.lignes.some((o) => o.statut === 'nouvelle' && o.propose);
  $('#rel-contenu').innerHTML = `
    <p class="emp-resume">${a.lignes.length} opération${a.lignes.length > 1 ? 's' : ''} lue${a.lignes.length > 1 ? 's' : ''} (${esc(etat.source)}) · ${aClasser} à ajouter au journal${nb('erreur') ? ` · ${nb('erreur')} point${nb('erreur') > 1 ? 's' : ''} à corriger` : ''}.</p>
    <ul class="emp-constats">${constats}</ul>
    ${colonnes}
    ${choixLogement}
    <h3>Opérations de ${a.annee}</h3>
    <p class="aide">Pour chaque opération à ajouter, choisissez sa catégorie, ou « Ne pas importer ». Les opérations déjà dans le journal et les échéances d'emprunt ne sont pas ajoutées.</p>
    ${sansCategorie().length > 2 ? `<p class="rel-reste"><button type="button" class="bouton" id="rel-ignorer">Ne pas importer les ${sansCategorie().length} opérations sans catégorie</button></p>` : ''}
    <div class="defile"><table class="grille rel-ops"><thead><tr><th scope="col">Date</th><th scope="col">Libellé de la banque</th><th scope="col" class="num">Montant</th><th scope="col">Catégorie</th></tr></thead><tbody>${annee.map(ligne).join('')}</tbody></table></div>
    ${proposees || nb('avertissement') ? '<label class="emp-lu"><input type="checkbox" id="rel-lu"> J\'ai vérifié les catégories proposées et les points « À vérifier ».</label>' : ''}`;
  majValider();
}

// Compte personnel : la plupart des opérations ne concernent pas le logement. Un bouton les écarte d'un coup, à la vue de tous.
const sansCategorie = () => etat.analyse.lignes.filter((o) => o.statut === 'nouvelle' && !(etat.choix[o.n] ?? o.categorie));

function majValider() {
  const a = etat.analyse;
  const lu = $('#rel-lu');
  $('#rel-valider').disabled = !(a && !a.constats.some((c) => c.niveau === 'erreur') && (!lu || lu.checked));
}

function valider() {
  const a = etat.analyse;
  if (!a || a.constats.some((c) => c.niveau === 'erreur')) return;
  if ($('#rel-lu') && !$('#rel-lu').checked) return;
  const logement = (store.dossier.logements || []).length > 1 ? (etat.logement || '') : (store.dossier.logements?.[0]?.id || '');
  const w = lignesAEcrire(a, etat.choix, store.dossier, logement);
  if (!w.ok) { $('#rel-erreur-valider').textContent = w.erreurs.slice(0, 3).join(' ') + (w.erreurs.length > 3 ? ` (et ${w.erreurs.length - 3} autres)` : ''); return; }
  if (!w.lignes.length) { dlg().close(); toast('Rien à ajouter : tout est déjà dans le journal ou écarté.'); return; }
  const ids = ajouterLignesJournal(w.lignes);
  if (!ids) { $('#rel-erreur-valider').textContent = 'L\'ajout a été refusé : rien n\'a été changé. Ajoutez ces opérations à la main et signalez-nous le problème.'; return; }
  etat.choix = {}; etat.texte = ''; $('#rel-texte').value = ''; // une nouvelle lecture du même relevé repart de zéro
  dlg().close();
  const avoirs = w.lignes.filter((x) => x.sensContraire).length;
  toast(`${ids.length} ligne${ids.length > 1 ? 's' : ''} ajoutée${ids.length > 1 ? 's' : ''} au journal${avoirs ? ` (dont ${avoirs} en montant négatif : avoir ou remboursement)` : ''}.`, {
    duree: 12000,
    action: { libelle: 'Annuler', fn: () => { const n = retirerLignesJournal(ids); toast(n === ids.length ? 'Import annulé : journal remis comme avant.' : 'Impossible d\'annuler entièrement : vérifiez le journal.'); } },
  });
}

// ---- événements
dlg().addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'rel-lire') lireCollage();
  if (b.id === 'rel-retour') montrer('saisie');
  if (b.id === 'rel-valider') valider();
  if (b.id === 'rel-ignorer') { for (const o of sansCategorie()) etat.choix[o.n] = 'ignorer'; const lu = $('#rel-lu')?.checked; dessiner(); if (lu && $('#rel-lu')) { $('#rel-lu').checked = true; majValider(); } }
});
dlg().addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'rel-lu') return majValider();
  if (t.id === 'rel-logement') { etat.logement = t.value; return; }
  if (t.dataset.relCat !== undefined) {
    etat.choix[Number(t.dataset.relCat)] = t.value;
    const o = etat.analyse.lignes.find((x) => x.n === Number(t.dataset.relCat));
    const cat = CAT[t.value];
    // Un crédit classé en dépense (ou l'inverse) est un avoir : dit tout de suite.
    const sensContraire = cat && o && ((cat.type === 'produit') !== (o.montant > 0)) && cat.type !== 'hors_resultat';
    $('#rel-erreur-valider').textContent = sensContraire ? `Opération du ${dateFr(o.date)} : ${o.montant > 0 ? 'un crédit classé en dépense sera un avoir (montant négatif)' : 'un débit classé en recette sera un remboursement (montant négatif)'}.` : '';
    return;
  }
  if (t.dataset.relRole !== undefined) {
    etat.roles = [...dlg().querySelectorAll('[data-rel-role]')].map((s) => s.value || null);
    etat.choix = {}; // les sens ont pu changer : les catégories se choisissent de nouveau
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
  $('#rel-depot-texte').textContent = texte || 'PDF, CSV ou OFX. Vous pouvez choisir plusieurs PDF à la fois.';
}
/** Un CSV ou OFX, ou un ou plusieurs relevés PDF. Au moindre fichier illisible, rien n'est lu et le fichier est nommé. */
async function lireFichiers(fichiers) {
  const moi = ++lectureEnCours, dossier = store.dossier;
  $('#rel-erreur').textContent = '';
  try {
    if (fichiers.length > RELEVES_MAX) throw new Error(`${fichiers.length} fichiers choisis : ${RELEVES_MAX} au plus.`);
    const releves = [];
    let texte = null;
    for (const [i, f] of fichiers.entries()) {
      const nom = f.name.slice(0, 80);
      attente(`Lecture de ${nom}…${fichiers.length > 1 ? ` (${i + 1} sur ${fichiers.length})` : ''}`);
      const { octets, pdf } = await ouvrirFichierBanque(f).catch((e) => { throw fichiers.length > 1 ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e; });
      if (!pdf && fichiers.length > 1) throw new Error(`« ${nom} » n'est pas un PDF. On peut choisir plusieurs PDF à la fois, mais un seul fichier CSV ou OFX.`);
      if (pdf) releves.push(await lireRelevePdf(octets, nom).catch((e) => { throw fichiers.length > 1 && !e.message.includes(nom) ? new Error(`« ${nom} » : ${e.message}`, { cause: e }) : e; }));
      else texte = decoderFichier(octets);
      if (moi !== lectureEnCours || !dlg().open || store.dossier !== dossier) return;
    }
    if (texte !== null) return lire(texte, `fichier ${fichiers[0].name.slice(0, 80)}`);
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
  const t = $('#rel-texte');
  // Le champ s'arrête à sa longueur maximale : un collage coupé ne doit pas passer pour complet.
  if (t.maxLength > 0 && t.value.length >= t.maxLength) { $('#rel-erreur').textContent = 'Collage trop long, il a été coupé : collez une seule année, ou choisissez le fichier de la banque.'; montrer('saisie'); return; }
  lire(t.value, 'tableau collé');
}
$('#rel-texte').addEventListener('paste', () => setTimeout(lireCollage, 0));
