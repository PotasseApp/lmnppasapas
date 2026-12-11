// Interface « pas à pas ». Rendu en HTML simple, recalcul complet à chaque modification.
import { calculer, etatDossier, calculerImmos, dossierVide } from './engine.js';
import { CATEGORIES, CAT, POSTES } from './categories.js';
import { store, abonner, modifier, changer, remplacer, enregistrer, ouvrirDepuisFichier, uid, activerAuto, effacerBrouillon, copieNavigateur, choisirCopieNavigateur, nomFichierSur, nomParDefaut, choixEmplacementPossible, ecrireCopie } from './store.js';

import { $, esc, euros, nombrePourSaisie, dateFr, lireNombre, toast, champ } from './ui.js';
import { MODULES } from './vues/index.js';
import { ouvrirNouvelleLigne } from './nouvelle-ligne.js';
export { lireNombre };

// ---------------------------------------------------------------- étapes
const ETAPES = [
  { n: 1, titre: 'Votre bien', sous: 'identité, année, foyer' },
  { n: 2, titre: "Reprise de l'an dernier", sous: 'soldes de la liasse N−1' },
  { n: 3, titre: 'Recettes et dépenses', sous: 'loyers, charges, taxes' },
  { n: 4, titre: "L'emprunt", sous: 'intérêts et assurance' },
  { n: 5, titre: 'Biens amortis', sous: 'logement, meubles, travaux' },
  { n: 6, titre: 'Vérifications', sous: 'ce qui manque ou cloche' },
  { n: 7, titre: 'Liasse à recopier', sous: '2031 et 2033, case par case' },
];

let etape = Number((location.hash.match(/etape-(\d)/) || [])[1]) || 1;
let vue = (location.hash.match(/vue-([a-z-]+)/) || [])[1] || (location.hash ? null : 'accueil');
if (vue && !MODULES.some((m) => m.id === vue)) vue = null;
let ongletLiasse = '2033-B';
let resultat = calculer(store.dossier);

function etapeFaite(n, r) {
  const d = store.dossier;
  const nbAlertes = (e) => r.controles.filter((c) => c.etape === e && c.niveau === 'alerte').length;
  switch (n) {
    case 1: return !!(d.bien.nom && d.annee);
    case 2: return r.valeurs.ecart_ouv === 0 && (Number(d.reprise.brut) > 0) && nbAlertes(2) === 0;
    case 3: return d.journal.length > 0 && nbAlertes(3) === 0;
    case 4: return d.journal.length > 0 && (!(Number(d.reprise.emprunt) > 0) || d.emprunt.mois.every((m) => m.capital !== null && m.capital !== ''));
    case 5: return d.immos.length > 0 && nbAlertes(5) === 0;
    case 6: return d.journal.length > 0 && etatDossier(r.controles) !== 'bloquant';
    case 7: return r.liasse.length > 0 && r.liasse.every((l) => d.liasseFaites[cleLiasse(l)]);
    default: return false;
  }
}

function rendreEtapes() {
  $('#liste-etapes').innerHTML = ETAPES.map((e) => {
    const faite = etapeFaite(e.n, resultat);
    return `<button type="button" class="etape-lien ${faite ? 'faite' : ''}" data-etape="${e.n}" ${!vue && e.n === etape ? 'aria-current="step"' : ''}>
      <span class="pastille" aria-hidden="true">${faite && (vue || e.n !== etape) ? '✓' : e.n}</span>
      <span>${esc(e.titre)}<small>${esc(e.sous)}${faite ? ' · fait' : ''}</small></span></button>`;
  }).join('');
  const outils = MODULES.filter((m) => m.menu !== false && m.id !== 'accueil');
  const la = $('#lien-accueil'); if (la) { if (vue === 'accueil') la.setAttribute('aria-current', 'page'); else la.removeAttribute('aria-current'); }
  $('#liste-outils').innerHTML = outils.map((m) => `<button type="button" class="etape-lien outil" data-vue="${m.id}" ${vue === m.id ? 'aria-current="page"' : ''}>
      <span class="pastille" aria-hidden="true">${m.icone || '•'}</span><span>${esc(m.titre)}<small>${esc(m.sous || '')}</small></span></button>`).join('');
}

const entete = (titre, chapo) => `<div><p class="sur-titre">Étape ${etape} sur 7</p><h1>${esc(titre)}</h1><p class="chapo">${chapo}</p></div>`;
const navigation = () => `<div class="navigation">
  ${etape > 1 ? `<button type="button" class="bouton" data-etape="${etape - 1}">← ${esc(ETAPES[etape - 2].titre)}</button>` : '<span></span>'}
  ${etape < 7 ? `<button type="button" class="bouton citron" data-etape="${etape + 1}">${esc(ETAPES[etape].titre)} →</button>` : ''}</div>`;

// ---- étape 1
function vueBien() {
  const d = store.dossier;
  const opt = d.optionSuperSimplifiee;
  return entete('Votre bien', "Quelques informations qui figurent en tête de la liasse. Vous ne les saisissez qu'une fois.") + `
  <section class="carte"><div class="carte-tete"><h2>Le loueur et le logement</h2></div><div class="carte-corps champs">
    ${champ('bien.nom', 'Nom et prénom du loueur', d.bien.nom, { attrs: 'autocomplete="name"' })}
    ${champ('bien.siret', 'Numéro SIRET', d.bien.siret, { aide: '14 chiffres, sur votre avis de situation Insee.', attrs: 'inputmode="numeric" maxlength="17"' })}
    ${champ('bien.adresse', 'Adresse du logement loué', d.bien.adresse)}
    ${champ('bien.domicile', 'Adresse de votre domicile', d.bien.domicile)}
    ${champ('bien.sie', "Service des impôts des entreprises (SIE)", d.bien.sie, { aide: "Indiqué dans votre espace professionnel." })}
    ${champ('annee', "Année déclarée", d.annee, { type: 'number', attrs: 'min="2020" max="2100"' })}
  </div></section>
  <section class="carte"><div class="carte-tete"><h2>Votre situation</h2></div><div class="carte-corps champs">
    <fieldset class="choix"><legend>Avez-vous opté pour la comptabilité super-simplifiée ?</legend>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="true" ${opt === true ? 'checked' : ''}> Oui</label>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="false" ${opt === false ? 'checked' : ''}> Non</label>
    </fieldset>
    ${champ('foyer.autresRevenus', "Autres revenus d'activité du foyer (€)", d.foyer.autresRevenus, { nombre: true, aide: 'Salaires, pensions, autres bénéfices, en net imposable. Sert à vérifier que vous restez LMNP.' })}
  </div></section>` + navigation();
}

// ---- étape 2
function vueReprise() {
  const r = store.dossier.reprise, v = resultat.valeurs;
  const f = (k, label, aide) => champ('reprise.' + k, label, r[k], { nombre: true, aide });
  return entete("Reprise de l'an dernier", "Recopiez les soldes de votre liasse de l'année précédente. Première année au réel ? Laissez vide et passez à l'étape suivante.") + `
  <section class="carte"><div class="carte-tete"><h2>Le bilan au 1er janvier</h2></div><div class="carte-corps champs">
    ${f('brut', 'Valeur des biens (brut)', 'Liasse N−1, 2033-A case 028.')}
    ${f('amort', 'Amortissements cumulés', 'Liasse N−1, 2033-A case 030.')}
    ${f('capitaux', 'Capitaux propres', 'Liasse N−1, 2033-A case 142.')}
    ${f('emprunt', "Capital restant dû de l'emprunt", 'Liasse N−1, 2033-A case 156.')}
  </div></section>
  <div class="etat ${v.ecart_ouv === 0 ? 'pret' : 'bloquant'}"><span>${v.ecart_ouv === 0 ? 'Bilan d’ouverture équilibré.' : `Écart de ${euros(v.ecart_ouv)} : valeur des biens − amortissements doit égaler capitaux propres + emprunt.`}</span></div>
  <section class="carte"><div class="carte-tete"><h2>Ce qui se reporte d'une année sur l'autre</h2></div><div class="carte-corps champs">
    ${f('ard', 'Amortissements mis de côté (art. 39 C)', "État de suivi joint à la liasse N−1, « restant à déduire ».")}
    ${f('deficit', 'Déficits LMNP non encore utilisés', 'Votre déclaration de revenus, cases 5GA à 5GJ.')}
    ${f('alur', 'Fonds travaux ALUR réintégré (cumul)', 'Cotisations pas encore utilisées par le syndic.')}
    ${f('pv', "Amortissements de l'immeuble déduits (cumul)", 'Utile en cas de vente, pour la plus-value.')}
  </div></section>` + navigation();
}

// ---- étape 3
function vueJournal() {
  const d = store.dossier, v = resultat.valeurs;
  const lignes = [...d.journal].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
  const opts = (sel) => `<option value="">— choisir —</option>` + ['produit', 'charge', 'fiscal', 'immobilisation', 'hors_resultat'].map((t) => {
    const lab = { produit: 'Recettes', charge: 'Dépenses', fiscal: 'Fonds ALUR', immobilisation: 'Achat amortissable', hors_resultat: 'Hors résultat' }[t];
    return `<optgroup label="${lab}">` + CATEGORIES.filter((c) => c.type === t).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.label)}</option>`).join('') + '</optgroup>';
  }).join('');
  const rows = lignes.map((l) => {
    const p = `journal#${l.id}`;
    const hors = l.date && !l.date.startsWith(String(d.annee));
    return `<tr class="${hors ? 'hors' : ''}">
      <td><input type="date" aria-label="Date" data-bind="${p}.date" value="${esc(l.date)}"></td>
      <td><input aria-label="Libellé" data-bind="${p}.libelle" value="${esc(l.libelle)}"></td>
      <td><select aria-label="Catégorie" data-bind="${p}.categorie">${opts(l.categorie)}</select></td>
      <td class="num"><input aria-label="Montant en euros" class="nombre" inputmode="decimal" data-nombre data-bind="${p}.montant" value="${esc(nombrePourSaisie(l.montant))}"></td>
      <td class="justif">${l.justificatif && l.justificatif !== 'Sans justificatif (récurrence)'
        ? `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${l.id}" title="${esc(l.justificatif)}" aria-label="Ouvrir le justificatif de ${esc(l.libelle)}">Ouvrir</button> `
        : (l.justificatif ? '<span class="note">Sans justificatif</span> ' : '')}<button type="button" class="bouton petit" data-action="j-preparer" data-ligne="${l.id}" aria-label="Joindre un justificatif à ${esc(l.libelle)}">Joindre</button></td>
      <td><button type="button" class="bouton petit danger" data-suppr-journal="${l.id}" aria-label="Supprimer la ligne ${esc(l.libelle)}">✕</button></td></tr>`;
  }).join('');
  return entete('Recettes et dépenses', "Notez chaque loyer et chaque dépense liée au logement. Le montant est toujours positif : c'est la catégorie qui dit si c'est une recette ou une dépense.") + `
  <div class="tuiles">
    <div class="tuile"><p>Recettes</p><strong>${euros(v.p218 + v.p230)}</strong></div>
    <div class="tuile"><p>Charges (hors emprunt)</p><strong>${euros(v.c242 - v.assurance + v.c244)}</strong></div>
    <div class="tuile"><p>Mois de loyer</p><strong>${v.moisLoyer} / 12</strong></div>
    <div class="tuile"><p>Seuil LMP (23 000 €)</p><strong>${Math.round((v.recettes / (d.foyer.seuilLMP || 23000)) * 100)} %</strong></div>
  </div>
  <section class="carte"><div class="carte-tete"><h2>Ajouter les loyers de l'année</h2></div><div class="carte-corps">
    <form id="form-loyers" class="champs">
      <div class="champ"><label for="l-hc">Loyer mensuel hors charges (€)</label><input id="l-hc" inputmode="decimal" class="nombre" required></div>
      <div class="champ"><label for="l-ch">Charges mensuelles (€)</label><input id="l-ch" inputmode="decimal" class="nombre" value="0"></div>
      <div class="champ"><label for="l-j">Jour du paiement</label><input id="l-j" type="number" min="1" max="28" value="5"></div>
      <div class="champ"><label class="sr-only" for="l-ok">Créer</label><button id="l-ok" class="bouton plein" type="submit">Créer les 12 mois</button><span class="aide">Les mois déjà saisis ne sont pas recréés. Pour que les loyers se créent tout seuls chaque mois : <button type="button" class="lien-bouton" data-vue="reglages">réglez le bail</button>.</span></div>
    </form></div></section>
  <section class="carte"><div class="carte-tete"><h2>Journal ${d.annee}</h2>
    <button type="button" class="bouton plein" id="ajout-journal">+ Nouvelle ligne</button></div>
    ${lignes.length ? `<div class="defile"><table class="grille journal"><colgroup><col class="c-date"><col class="c-lib"><col class="c-cat"><col class="c-mt"><col><col class="c-sup"></colgroup><thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Catégorie</th><th scope="col" class="num">Montant</th><th scope="col">Justificatif</th><th scope="col"><span class="sr-only">Supprimer</span></th></tr></thead><tbody>${rows}</tbody></table></div>`
      : '<p class="vide">Aucune ligne pour l\'instant. Commencez par les loyers, juste au-dessus.</p>'}
  </section>` + navigation();
}

// ---- étape 4
function vueEmprunt() {
  const d = store.dossier, v = resultat.valeurs;
  const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  let crd = Number(d.reprise.emprunt) || 0;
  const rows = d.emprunt.mois.map((m, i) => {
    crd -= Number(m.capital) || 0;
    const c = (k, lab) => `<td class="num"><input class="nombre" inputmode="decimal" aria-label="${lab} — ${MOIS[i]}" data-nombre data-bind="emprunt.mois.${i}.${k}" value="${esc(nombrePourSaisie(m[k]))}"></td>`;
    return `<tr><th scope="row">${MOIS[i]}</th>${c('capital', 'Capital remboursé')}${c('interets', 'Intérêts')}${c('assurance', 'Assurance emprunteur')}<td class="num">${euros(crd, 2)}</td></tr>`;
  }).join('');
  return entete("L'emprunt", "Recopiez chaque mois la ligne du tableau d'amortissement de votre banque. Seuls les intérêts et l'assurance sont des charges : le capital remboursé n'en est pas une.") + `
  <section class="carte"><div class="carte-tete"><h2>Tableau d'amortissement ${d.annee}</h2></div>
  <div class="defile"><table class="grille"><thead><tr><th scope="col">Mois</th><th scope="col" class="num">Capital remboursé</th><th scope="col" class="num">Intérêts</th><th scope="col" class="num">Assurance emprunteur</th><th scope="col" class="num">Capital restant dû</th></tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td>Total</td><td class="num">${euros(v.capRemb, 2)}</td><td class="num">${euros(v.interets, 2)}</td><td class="num">${euros(v.assurance, 2)}</td><td class="num">${euros(v.crdCalcule, 2)}</td></tr></tfoot></table></div></section>
  <section class="carte"><div class="carte-tete"><h2>Contrôle de fin d'année</h2></div><div class="carte-corps champs">
    ${champ('emprunt.crdBanque', 'Capital restant dû au 31/12 selon la banque (€)', d.emprunt.crdBanque, { nombre: true, aide: 'Pour vérifier que les 12 lignes sont justes.' })}
    ${champ('foyer.rembN1', "Capital à rembourser l'an prochain (€)", d.foyer.rembN1, { nombre: true, aide: 'Somme des 12 échéances suivantes, part capital. Sert à la case 195 du bilan.' })}
  </div></section>` + navigation();
}

// ---- étape 5
function vueImmos() {
  const d = store.dossier;
  const immos = calculerImmos(d);
  const v = resultat.valeurs;
  const rows = immos.map((im) => {
    const p = `immos#${im.id}`;
    const pb = im.problemes.length ? `<br><small class="note">${esc(im.problemes.join(' · '))}</small>` : '';
    return `<tr>
      <td><input aria-label="Désignation" data-bind="${p}.designation" value="${esc(im.designation)}">${pb}</td>
      <td><select aria-label="Nature" data-bind="${p}.poste">${POSTES.map((x) => `<option value="${x.id}" ${x.id === im.poste ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></td>
      <td><input type="date" aria-label="Mise en service" data-bind="${p}.miseEnService" value="${esc(im.miseEnService)}"></td>
      <td class="num"><input class="nombre" inputmode="decimal" aria-label="Valeur" data-nombre data-bind="${p}.valeur" value="${esc(nombrePourSaisie(im.valeur))}"></td>
      <td class="num"><input class="nombre" inputmode="decimal" aria-label="Durée en années" data-nombre data-bind="${p}.duree" value="${esc(nombrePourSaisie(im.duree))}"></td>
      <td class="num"><input class="nombre" inputmode="decimal" aria-label="Amortissements cumulés au 1er janvier" data-nombre data-bind="${p}.cumulDebut" value="${esc(nombrePourSaisie(im.cumulDebut))}"></td>
      <td class="num">${euros(im.dotation, 2)}</td><td class="num">${euros(im.valeurNette, 2)}</td>
      <td><button type="button" class="bouton petit danger" data-suppr-immo="${im.id}" aria-label="Supprimer ${esc(im.designation)}">✕</button></td></tr>`;
  }).join('');
  return entete('Biens amortis', "Le logement, les gros travaux et les meubles de plus de 500 € ne sont pas des charges : leur prix se déduit par morceaux, chaque année, sur leur durée d'utilisation. C'est l'amortissement.") + `
  <div class="tuiles">
    <div class="tuile"><p>Amortissements de l'année</p><strong>${euros(v.c254)}</strong></div>
    <div class="tuile"><p>Déduits cette année</p><strong>${euros(v.dot_ded)}</strong></div>
    <div class="tuile"><p>Mis de côté (39 C)</p><strong>${euros(v.r318)}</strong></div>
  </div>
  <section class="carte"><div class="carte-tete"><h2>Vos biens</h2><button type="button" class="bouton plein" id="ajout-immo">+ Ajouter un bien</button></div>
  ${immos.length ? `<div class="defile"><table class="grille"><thead><tr><th scope="col">Désignation</th><th scope="col">Nature</th><th scope="col">Mise en service</th><th scope="col" class="num">Valeur</th><th scope="col" class="num">Durée (ans)</th><th scope="col" class="num">Cumul au 1er janv.</th><th scope="col" class="num">Dotation ${d.annee}</th><th scope="col" class="num">Valeur nette</th><th scope="col"><span class="sr-only">Supprimer</span></th></tr></thead><tbody>${rows}</tbody>
  <tfoot><tr><td colspan="3">Total</td><td class="num">${euros(v.brut_fin)}</td><td></td><td class="num">${euros(v.amo_deb)}</td><td class="num">${euros(v.c254)}</td><td class="num">${euros(v.imm_net)}</td><td></td></tr></tfoot></table></div>`
    : '<p class="vide">Aucun bien. Ajoutez le terrain, le logement découpé en composants, puis les meubles.</p>'}
  </section>` + navigation();
}

// ---- étape 6
function vueControles() {
  const etat = etatDossier(resultat.controles);
  const libelle = { pret: 'Prêt à déclarer', a_revoir: 'À revoir', bloquant: 'Bloquant' }[etat];
  const ordre = { alerte: 0, verifier: 1, ok: 2 };
  const cs = [...resultat.controles].sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);
  const nb = (n) => resultat.controles.filter((c) => c.niveau === n).length;
  return entete('Vérifications', "L'appli relit tout votre dossier. Une alerte se corrige avant de déclarer ; un point « à vérifier » se lit et se comprend, il peut être normal.") + `
  <div class="etat ${etat}"><span class="gros">${libelle}</span><span>${nb('alerte')} alerte(s) · ${nb('verifier')} point(s) à vérifier · ${nb('ok')} contrôle(s) OK</span></div>
  <section class="carte">${cs.map((c) => `<div class="controle"><span class="niveau ${c.niveau}">${{ ok: 'OK', verifier: 'À vérifier', alerte: 'Alerte' }[c.niveau]}</span>
    <div><strong>${esc(c.titre)}</strong><p>${esc(c.detail)}</p></div>
    ${c.niveau !== 'ok' ? `<button type="button" class="bouton petit" data-etape="${c.etape}">Aller à l'étape ${c.etape}</button>` : '<span></span>'}</div>`).join('')}</section>` + navigation();
}

// ---- étape 7
const cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
function vueLiasse() {
  const d = store.dossier;
  const forms = [...new Set(resultat.liasse.map((l) => l.form))];
  if (!forms.includes(ongletLiasse)) ongletLiasse = forms[0];
  const lignes = resultat.liasse.filter((l) => l.form === ongletLiasse);
  const faites = resultat.liasse.filter((l) => d.liasseFaites[cleLiasse(l)]).length;
  const etat = etatDossier(resultat.controles);
  const v = resultat.valeurs;
  const val = (x) => (typeof x === 'number' ? new Intl.NumberFormat('fr-FR').format(x) : esc(x));
  return entete('Liasse à recopier', "Ouvrez impots.gouv.fr, espace professionnel, rubrique « Déclarer un résultat », et recopiez chaque case dans l'ordre. Une case à 0 reste vide. Cochez au fur et à mesure.") + `
  ${etat === 'bloquant' ? '<div class="etat bloquant"><span>Il reste des alertes : corrigez-les à l\'étape 6 avant de déclarer.</span></div>' : ''}
  <div class="tuiles">
    <div class="tuile"><p>Résultat comptable</p><strong>${euros(v.r310)}</strong></div>
    <div class="tuile"><p>Résultat fiscal</p><strong>${v.rf < 0 ? 'Déficit ' + euros(-v.rf) : euros(v.rf)}</strong></div>
    <div class="tuile"><p>Cases recopiées</p><strong>${faites} sur ${resultat.liasse.length}</strong></div>
  </div>
  <div class="onglets" role="tablist" aria-label="Formulaires">${forms.map((f) => `<button type="button" role="tab" aria-selected="${f === ongletLiasse}" data-onglet="${esc(f)}">${esc(f)}</button>`).join('')}</div>
  <section class="carte" role="tabpanel" aria-label="${esc(ongletLiasse)}"><div class="defile"><table class="grille"><thead><tr><th scope="col">Fait</th><th scope="col">Case</th><th scope="col">Libellé du formulaire</th><th scope="col" class="num">À saisir</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>
  ${lignes.map((l) => { const k = cleLiasse(l); const ok = !!d.liasseFaites[k]; return `<tr class="${ok ? 'fait' : ''}"><td><input type="checkbox" data-liasse="${esc(k)}" ${ok ? 'checked' : ''} aria-label="Case ${esc(l.case)} recopiée"></td><td class="case-num">${esc(l.case)}</td><td>${esc(l.label)}</td><td class="valeur">${val(l.valeur)}</td><td class="note">${esc(l.aide)}</td></tr>`; }).join('')}
  </tbody></table></div></section>
  <div class="navigation"><button type="button" class="bouton" data-etape="6">← Vérifications</button><button type="button" class="bouton plein" id="imprimer">Imprimer ou garder en PDF</button></div>`;
}

const VUES = [null, vueBien, vueReprise, vueJournal, vueEmprunt, vueImmos, vueControles, vueLiasse];

// ---------------------------------------------------------------- encarts « Pourquoi ? »
const POURQUOI = {
  1: ["Pourquoi ces informations ?", "La liasse fiscale est la déclaration de résultat de votre activité de location meublée. Elle commence par l'identité de l'entreprise : en LMNP, c'est vous, avec votre numéro SIRET."],
  2: ["Pourquoi reprendre l'an dernier ?", "Une comptabilité se continue d'une année sur l'autre : le bilan de fin d'année dernière est le point de départ de cette année. Si les deux ne se raccordent pas, la liasse sera fausse."],
  3: ["Pourquoi tout noter ?", "Au régime réel, vous déduisez vos vraies charges de vos loyers. Chaque catégorie correspond à une ligne de la liasse 2033-B : vous n'avez pas à connaître les numéros de case."],
  4: ["Pourquoi pas le capital ?", "Rembourser le capital, c'est payer votre logement, pas une charge. Les intérêts et l'assurance emprunteur, eux, se déduisent. Le capital restant dû apparaît au bilan."],
  5: ["Pourquoi amortir ?", "Le logement s'use : chaque année, une part de son prix est déduite des loyers. Mais en LMNP, l'amortissement ne peut pas créer de déficit. La part en trop est mise de côté et servira les années suivantes, sans limite de durée."],
  6: ["Pourquoi vérifier ?", "Une liasse cohérente, c'est un bilan qui s'équilibre, des charges bien classées et des reprises justes. L'appli fait ces contrôles pour vous, comme le ferait un relecteur."],
  7: ["Et après ?", "Gardez le certificat de dépôt. Le résultat se reporte ensuite sur votre déclaration de revenus, annexe 2042-C-PRO. Déposez la liasse en premier : la case sera alors préremplie."],
};

function rendreAside() {
  const [t, p] = POURQUOI[etape];
  const verif = resultat.controles.filter((c) => c.etape === etape && c.niveau !== 'ok');
  $('#aside').innerHTML = `<div class="pourquoi"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>
    ${etape === 3 ? '<div class="encart"><h3>Charge ou achat amortissable ?</h3><p>Un objet de plus de 500 € ne passe pas en charge : choisissez « Achat amortissable » et ajoutez-le aussi à l\'étape 5.</p></div>' : ''}
    ${verif.length ? `<div class="encart jaune"><h3>${verif.length} point(s) à regarder ici</h3><p>${verif.map((c) => esc(c.titre)).join(' · ')}</p></div>` : ''}
`;
}

// ---------------------------------------------------------------- fil d'étapes (piste C : pas de colonne à gauche)
function filEtapes(mod) {
  const marches = ETAPES.map((e) => {
    const faite = etapeFaite(e.n, resultat);
    const ici = !mod && e.n === etape;
    return `<button type="button" class="fil-marche ${faite ? 'faite' : ''} ${ici ? 'ici' : ''}" data-etape="${e.n}" ${ici ? 'aria-current="step"' : ''} title="${e.n}. ${esc(e.titre)}"><span class="sr-only">Étape ${e.n} : ${esc(e.titre)}${faite ? ' (faite)' : ''}</span></button>`;
  }).join('');
  const ou = mod ? esc(mod.titre) : `Étape ${etape} sur 7 · ${esc(ETAPES[etape - 1].titre)}`;
  return `<nav class="fil" aria-label="Étapes"><button type="button" class="fil-retour" data-vue="accueil">← Tableau de bord</button>
    <div class="fil-marches">${marches}</div><span class="fil-ou">${ou}</span></nav>`;
}

// ---------------------------------------------------------------- bulles d'aide « ? »
let nBulle = 0;
function bullesAide(racine) {
  racine.querySelectorAll('.champ > .aide, .champ > fieldset + .aide').forEach((span) => {
    const champEl = span.closest('.champ');
    const label = champEl.querySelector('label, legend');
    if (!label || !span.textContent.trim()) return;
    const id = 'bulle-' + (++nBulle);
    const tete = document.createElement('div');
    tete.className = 'champ-tete';
    label.replaceWith(tete);
    tete.append(label);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bulle-btn';
    btn.textContent = '?';
    btn.setAttribute('aria-label', 'Aide : ' + label.textContent.trim());
    btn.setAttribute('aria-describedby', id);
    btn.setAttribute('aria-expanded', 'false');
    const bulle = document.createElement('div');
    bulle.className = 'bulle';
    bulle.id = id;
    bulle.setAttribute('role', 'tooltip');
    bulle.innerHTML = span.innerHTML; // texte écrit par l'appli, déjà échappé
    tete.append(btn, bulle);
    span.remove();
  });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('.bulle-btn');
  document.querySelectorAll('.bulle-btn[aria-expanded="true"]').forEach((x) => { if (x !== b) x.setAttribute('aria-expanded', 'false'); });
  if (b) b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.bulle-btn[aria-expanded="true"]').forEach((x) => x.setAttribute('aria-expanded', 'false')); });

// ---------------------------------------------------------------- rendu global
function rendre() {
  resultat = calculer(store.dossier);
  const actif = document.activeElement;
  const focus = actif && (actif.dataset.bind || actif.id) ? { bind: actif.dataset.bind, id: actif.id } : null;
  const mod = vue && MODULES.find((m) => m.id === vue);
  document.body.classList.toggle('vue-accueil', vue === 'accueil');
  $('#principal').innerHTML = (vue === 'accueil' ? '' : filEtapes(mod)) + (mod ? mod.rendre(ctx) : VUES[etape]());
  bullesAide($('#principal'));
  rendreEtapes();
  if (mod) $('#aside').innerHTML = mod.aside ? mod.aside(ctx) : '';
  else rendreAside();
  $('#dossier-nom').textContent = `Déclaration ${store.dossier.annee} · ${store.dossier.bien.nom || 'Nouveau dossier'}`;
  $('#btn-enregistrer').classList.toggle('modifie', store.modifie);
  $('#btn-enregistrer').title = store.modifie ? 'Des modifications ne sont pas encore enregistrées dans votre fichier' : 'Dossier enregistré';
  const heure = store.derniereSauvegarde ? store.derniereSauvegarde.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  $('#etat-sauvegarde').textContent = store.erreurAuto
    || (store.auto ? (store.modifie ? 'Enregistrement…' : `Enregistré automatiquement dans ${store.nomFichier}${heure ? ' à ' + heure : ''}.`)
    : (store.modifie ? (store.nomFichier ? `Modifications non enregistrées dans ${store.nomFichier}.` : 'Enregistrez votre dossier une fois : ensuite, tout s\'enregistre automatiquement (Chrome, Edge).')
    : (heure ? `Enregistré à ${heure}.` : '')));
  $('#etat-sauvegarde').classList.toggle('alerte-sauvegarde', !!store.erreurAuto);
  if (focus) {
    const el = focus.bind ? document.querySelector(`[data-bind="${CSS.escape(focus.bind)}"]`) : document.getElementById(focus.id);
    if (el && el !== document.activeElement) el.focus({ preventScroll: true });
  }
}

function allerA(n) {
  if (typeof n === 'string' && !/^\d$/.test(n)) { vue = n; history.replaceState(null, '', '#vue-' + n); }
  else { vue = null; etape = Number(n); history.replaceState(null, '', '#etape-' + etape); }
  rendre();
  window.scrollTo({ top: 0 });
  $('#principal').focus({ preventScroll: true });
}

// ---------------------------------------------------------------- événements
document.addEventListener('change', (e) => {
  const el = e.target;
  for (const m of MODULES) if (m.onChange && m.onChange(el, ctx, e)) return;
  if (el.dataset.liasse !== undefined) {
    store.dossier.liasseFaites[el.dataset.liasse] = el.checked;
    return changer();
  }
  const chemin = el.dataset.bind;
  if (!chemin) return;
  let v = el.value;
  if (el.dataset.nombre !== undefined) v = lireNombre(v);
  else if (chemin === 'annee') v = Number(v) || store.dossier.annee;
  else if (chemin === 'optionSuperSimplifiee') v = v === 'true';
  modifier(chemin, v);
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.etape) return allerA(Number(b.dataset.etape));
  if (b.dataset.vue) return allerA(b.dataset.vue);
  if (b.dataset.action) {
    for (const m of MODULES) if (m.actions && m.actions[b.dataset.action]) return m.actions[b.dataset.action](b, ctx, e);
  }
  if (b.dataset.onglet) { ongletLiasse = b.dataset.onglet; return rendre(); }
  if (b.dataset.supprJournal) {
    store.dossier.journal = store.dossier.journal.filter((l) => l.id !== b.dataset.supprJournal);
    toast('Ligne supprimée.');
    return changer();
  }
  if (b.dataset.supprImmo) {
    store.dossier.immos = store.dossier.immos.filter((l) => l.id !== b.dataset.supprImmo);
    return changer();
  }
  if (b.id === 'ajout-journal') return ouvrirNouvelleLigne(ctx);
  if (b.id === 'ajout-immo') {
    const id = uid();
    store.dossier.immos.push({ id, designation: '', poste: 'autres', miseEnService: '', valeur: null, duree: 5, cumulDebut: 0 });
    changer();
    document.querySelector(`[data-bind="immos#${id}.designation"]`)?.focus();
    return;
  }
  if (b.id === 'imprimer') return window.print();
});

document.addEventListener('submit', (e) => {
  for (const m of MODULES) if (m.onSubmit && m.onSubmit(e.target, ctx, e)) { e.preventDefault(); return; }
  if (e.target.id !== 'form-loyers') return;
  e.preventDefault();
  const hc = lireNombre($('#l-hc').value), ch = lireNombre($('#l-ch').value) || 0;
  const jour = Math.min(28, Math.max(1, Number($('#l-j').value) || 1));
  if (typeof hc !== 'number' || hc <= 0) return toast('Indiquez le loyer hors charges.');
  const d = store.dossier;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const dejaFaits = new Set(d.journal.filter((l) => l.categorie === 'loyers' && l.date?.startsWith(String(d.annee))).map((l) => Number(l.date.slice(5, 7))));
  let n = 0;
  for (let m = 1; m <= 12; m++) {
    if (dejaFaits.has(m)) continue;
    const date = `${d.annee}-${String(m).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
    d.journal.push({ id: uid(), date, libelle: `Loyer — ${MOIS[m - 1]} ${d.annee}`, categorie: 'loyers', montant: hc, justificatif: '', remarque: '' });
    if (typeof ch === 'number' && ch > 0) d.journal.push({ id: uid(), date, libelle: `Charges — ${MOIS[m - 1]} ${d.annee}`, categorie: 'charges_refact', montant: ch, justificatif: '', remarque: '' });
    n++;
  }
  toast(n ? `${n} mois ajoutés au journal.` : 'Les 12 mois sont déjà saisis.');
  changer();
});

// ---- Fenêtre « Enregistrer mon dossier » : nom, emplacement, options. Tout reste sur l'ordinateur.
$('#btn-enregistrer').addEventListener('click', () => {
  const f = $('#form-enreg');
  const lie = !!store.fichier;
  $('#lieu-meme-label').hidden = !lie;
  $('#enreg-fichier').textContent = store.nomFichier || '';
  $('#lieu-choisir-label').hidden = !choixEmplacementPossible();
  f.elements.nom.value = (store.nomFichier || nomParDefaut()).replace(/\.lmnp$/i, '');
  f.elements.lieu.value = lie ? 'meme' : (choixEmplacementPossible() ? 'choisir' : 'telechargements');
  f.elements.nom.disabled = lie;
  f.elements.copie.checked = copieNavigateur();
  f.elements.date.checked = false;
  $('#dlg-enreg').showModal();
});
$('#form-enreg').addEventListener('change', (e) => {
  const f = e.currentTarget;
  if (e.target.name === 'lieu') f.elements.nom.disabled = f.elements.lieu.value === 'meme';
});
$('#form-enreg').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const lieu = f.elements.lieu.value || 'telechargements';
  choisirCopieNavigateur(f.elements.copie.checked);
  const nom = lieu === 'meme' ? null : nomFichierSur(f.elements.nom.value, { date: f.elements.date.checked });
  $('#dlg-enreg').close();
  if (await enregistrer({ lieu, nom })) {
    if (f.elements.copie.checked) ecrireCopie();
    toast(lieu === 'telechargements' ? `Dossier enregistré dans vos téléchargements : ${store.nomFichier}.` : 'Dossier enregistré sur votre ordinateur.');
  }
});

// ---- Fenêtre « Ma boîte à outils » : les outils en cartes.
const OUTILS_BOITE = [
  ['quittances', 'Quittances', 'Préparer et envoyer'],
  ['recurrences', 'Récurrences', 'Ce qui revient chaque mois'],
  ['reglages', 'Réglages', 'Bailleur, locataire, bail'],
  ['justificatifs', 'Justificatifs', 'Factures et quittances'],
  ['formulaires', 'Formulaires PDF', 'La liasse au format officiel'],
  ['annee', 'Année suivante', 'Reprise des soldes'],
  ['categories', 'Catégories', 'Aide-mémoire du journal'],
];
$('#grille-boite').innerHTML = OUTILS_BOITE.map(([id, t, s2]) => `<button type="button" class="carte-outil" data-vue="${id}"><strong>${esc(t)}</strong><span>${esc(s2)}</span></button>`).join('');
$('#btn-boite').addEventListener('click', () => $('#dlg-boite').showModal());
$('#dlg-boite').addEventListener('click', (e) => { if (e.target.closest('[data-vue]')) $('#dlg-boite').close(); });
for (const dlg of document.querySelectorAll('dialog.dlg-boite, dialog.dlg-enreg')) {
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // clic sur le fond
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fermer]');
  if (b) document.getElementById(b.dataset.fermer)?.close();
});
$('#btn-enregistrer-sous').addEventListener('click', async () => {
  $('#menu-dossier').open = false;
  if (await enregistrer({ sous: true })) toast('Dossier enregistré sur votre ordinateur.');
});
$('#btn-effacer').addEventListener('click', () => {
  $('#menu-dossier').open = false;
  const msg = store.modifie && !store.auto
    ? 'Des modifications ne sont pas enregistrées dans votre fichier : elles seront perdues. Effacer quand même ce dossier de ce navigateur ?'
    : 'Effacer ce dossier de ce navigateur ? Votre fichier .lmnp sur l\'ordinateur n\'est pas touché. À faire sur un ordinateur partagé, avant de partir.';
  if (!confirm(msg)) return;
  remplacer(dossierVide());
  effacerBrouillon();
  store.modifie = false;
  allerA('accueil');
  toast('Ce navigateur ne garde plus aucune donnée de ce dossier.');
});
['btn-ouvrir', 'btn-nouveau'].forEach((id) => $('#' + id).addEventListener('click', () => { $('#menu-dossier').open = false; }));
document.addEventListener('click', (e) => { const m = $('#menu-dossier'); if (m.open && !m.contains(e.target)) m.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#menu-dossier').open = false; });
$('#btn-ouvrir').addEventListener('click', async () => {
  if (store.modifie && !confirm('Votre dossier actuel a des modifications non enregistrées. Ouvrir un autre dossier quand même ?')) return;
  if ('showOpenFilePicker' in window) {
    try {
      const [h] = await window.showOpenFilePicker({ types: [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp', '.json'] } }] });
      await ouvrirDepuisFichier(await h.getFile(), h);
      const auto = await activerAuto(h);
      rendre();
      return toast(auto ? 'Dossier ouvert. Vos modifications s\'enregistreront toutes seules dans ce fichier.' : 'Dossier ouvert.');
    } catch (e) { if (e.name === 'AbortError') return; if (e.message) return toast(e.message); }
  }
  $('#fichier').click();
});
$('#fichier').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try { await ouvrirDepuisFichier(f); toast('Dossier ouvert.'); } catch (err) { toast(err.message); }
  e.target.value = '';
});
$('#btn-nouveau').addEventListener('click', () => {
  if (store.modifie && !confirm('Votre dossier actuel a des modifications non enregistrées. Commencer un nouveau dossier quand même ?')) return;
  remplacer(dossierVide());
  allerA(1);
});
window.addEventListener('beforeunload', (e) => { if (store.modifie) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('hashchange', () => {
  const v = (location.hash.match(/vue-([a-z-]+)/) || [])[1];
  if (v && v !== vue && MODULES.some((m) => m.id === v)) return allerA(v);
  const n = Number((location.hash.match(/etape-(\d)/) || [])[1]); if (n && (vue || n !== etape)) allerA(n);
});

// Contexte donné aux modules (js/vues/*.js)
const ctx = {
  store, changer, modifier, remplacer, toast, uid, calculer,
  get resultat() { return resultat; },
  get dossier() { return store.dossier; },
  aller: (cible) => allerA(cible),
  rendre: () => rendre(),
  enregistrer,
};

abonner(rendre);
for (const m of MODULES) if (m.init) m.init(ctx);
rendre();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
