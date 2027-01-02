// Interface « pas à pas ». Rendu en HTML simple, recalcul complet à chaque modification.
import { pl, nomLoueur } from './mots.js';
import { AIDE_POSTE } from './aides-bilan.js';
import { assemblerAdresse, codePostalValide, decouperAdresse } from './adresse.js';
import { aideSuperSimplifiee, figureFormulaires, rappelFormulaires, exempleBilan } from './figure-formulaires.js';
import { calculer, aUnEmprunt, pretADemander, etatDossier, calculerImmos, dossierVide, POSTES_ACTIF, POSTES_PASSIF } from './engine.js';
import { regles } from './millesimes/index.js';
import { nettoyerDeficits } from './deficits.js';
import { CATEGORIES, CAT, POSTES } from './categories.js';
import { libelleLogement, detailParLogement, MAX_LOGEMENTS } from './logements.js';
import { lireInscription, store, abonner, modifier, changer, remplacer, enregistrer, ouvrirDepuisFichier, uid, DUREE_MEUBLE, activerAuto, copieNavigateur, choisirCopieNavigateur, nomFichierSur, nomParDefaut, choixEmplacementPossible, ecrireCopie, effacerStockage, noterEffacement, confierContact, effacementRecent, surveillerOnglets, oublierAutreOnglet, estProtege, proteger, surMotDePasse } from './store.js';
import { chiffrementPossible, critiquer } from './chiffre.js';
import { oublierTout } from './justificatifs.js';

import { $, esc, euros, nombrePourSaisie, dateFr, lireNombre, pointDeMilliers, toast, champ, titreAvecAide, bulleAide } from './ui.js';
import { filtrerJournal, nettoyerFiltres, filtresActifs, trierJournal, FILTRES_VIDES } from './filtres.js';
import { MODULES } from './vues/index.js';
import { caseChangee, caseFaite, cleLiasse, estValidee, etapeFaite as regleEtape, manques, pointsManquants, rappels, valider } from './etapes.js';
import { cibleControle } from './cibles.js';
import { bienVide, cartesBiens, fenetreBien, questionsBiens, totalBiens } from './biens.js';
import { FORMULAIRE_EXEMPLE } from './vues/formulaires.js';
import { boutonDossier } from './vues/justificatifs.js';
import { lignesDuPoste } from './pense-bete.js';
import { demanderBail } from './vues/reglages.js';
import { salutation } from './salutation.js';
import { typographie } from './typo.js';
import { ouvrirNouvelleLigne } from './nouvelle-ligne.js';
import { ouvrirCollageEmprunt } from './emprunt-fenetre.js';
import { genererFEC } from './fec.js';
import { guideDepot } from './depot.js';
import { reference, afficherReference, verifierCode, lireCodes, adressePaiement, adresseCodePerdu, adresseRenoncer, venteActive, estPayant, MAX_CODES, enVente } from './licence.js';
import { VENTE } from './licence-cles.js';
import { prixDuJour, phraseLancement } from './prix.js';
import { ouvrirReleve } from './releve-fenetre.js';
import { listeJournal, fenetreLigne, boutonPieces, oublierMois, retenirMois, ouvrirTousLesMois, regrouperMois, infosMois, totauxMois } from './vues/journal.js';
import { etatPiece, logoPiece } from './pieces.js';
import { confirmer } from './confirmer.js';
import { lireChoix, choixLigne, valeurPerso, nomCategorieLigne } from './categories-perso.js';
import { ouvrirAjoutCategorie } from './categorie-fenetre.js';
import { apprendre, libelleBanque, montantBanque } from './habitudes.js';
import { etapeDuHash, borneEtape } from './securite.js';
export { lireNombre };

// Encadrement (clickjacking) : affichée dans le cadre d'une autre page, l'appli ne démarre pas.
// Aucun écran n'est rendu, aucun bouton n'est branché ; js/anti-cadrage.js garde la page masquée.
let encadree = true;
try { encadree = window.self !== window.top; } catch { encadree = true; }
if (encadree) throw new Error('LMNP pas à pas ne s\'affiche pas dans le cadre d\'une autre page.');

// ---------------------------------------------------------------- étapes
const ETAPES = [
  { n: 1, titre: 'Votre bien', sous: 'identité, année, foyer' },
  { n: 2, titre: "Reprise de l'an dernier", sous: 'soldes de la liasse N−1' },
  { n: 3, titre: 'Biens amortis', sous: 'logement, meubles, travaux' },
  { n: 4, titre: "L'emprunt", sous: 'intérêts et assurance' },
  { n: 5, titre: 'Recettes et dépenses', sous: 'loyers, charges, taxes' },
  { n: 6, titre: 'Vérifications', sous: 'ce qui manque ou cloche' },
  { n: 7, titre: 'Liasse à recopier', sous: '2031 et 2033, case par case' },
];

let etape = etapeDuHash(location.hash) || 1;   // bornée de 1 à 7 : « #etape-8 » ne vide plus l'écran
let vue = (location.hash.match(/vue-([a-z-]+)/) || [])[1] || (location.hash ? null : 'accueil');
// « Locataire et bail » est une carte de l'écran Quittances ; ses liens gardent leur nom.
const estEcran = (v) => v === 'reglages' || MODULES.some((m) => m.id === v && m.rendre);
if (vue && !estEcran(vue)) vue = null;
if (vue === 'reglages') { vue = 'quittances'; demanderBail(); }
let ongletLiasse = '2033-B';
let resultat = calculer(store.dossier);

const etapesOuvertes = () => { const L = [1, 2, 3, 4, 5, 6].filter((n) => !etapeFaite(n, resultat)); return `${L.length > 1 ? 'étapes' : 'étape'} ${L.join(', ')}`; };
const etapeFaite = (n, r) => regleEtape(n, store.dossier, r);   // règle unique : js/etapes.js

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

const entete = (titre, chapo, apres = '') => apres
  ? `<div class="titre-ligne"><div>${titreAvecAide(titre, chapo)}</div>${apres}</div>`
  : `<div>${titreAvecAide(titre, chapo)}</div>`;
let filtres = { ...FILTRES_VIDES };
/** En bas de chaque étape : ce que la personne a dit (« tout est rempli »), avec de quoi revenir dessus. */
function etatValidation() {
  if (etape > 6) return '';
  if (etapeFaite(etape, resultat)) return `<p class="validation faite"><span>Vous avez confirmé que cette étape est terminée.</span> <button type="button" class="bouton petit" data-rouvrir="${etape}">Ce n'est pas fini</button></p>`;
  return `<p class="validation"><span>${manques(etape, store.dossier, resultat).length ? 'Cette étape n\'est pas terminée.' : 'Cette étape attend votre confirmation.'}</span> <button type="button" class="bouton petit" data-valider="${etape}" aria-haspopup="dialog">Valider cette étape</button></p>`;
}
const navigation = () => `${etatValidation()}<div class="navigation nav-bas">
  ${etape > 1 ? `<button type="button" class="bouton" data-etape="${etape - 1}">${esc(ETAPES[etape - 2].titre)}</button>` : '<span></span>'}
  ${etape < 7 ? `<button type="button" class="bouton citron" data-suivante="${etape + 1}">${esc(ETAPES[etape].titre)}</button>` : ''}</div>`;

/** Options « logement » d'une ligne ou d'un bien (avec « Non attribué » si la valeur est vide). */
function optsLogement(sel) {
  const d = store.dossier;
  return (sel ? '' : '<option value="" selected>— non attribué —</option>') + d.logements.map((x) => `<option value="${esc(x.id)}" ${x.id === sel ? 'selected' : ''}>${esc(libelleLogement(d, x.id))}</option>`).join('');
}

/** Adresse en trois cases ; le dossier garde une seule ligne. Ce qui n'est pas encore complet reste tel que tapé. */
const adresseEnCours = new Map();
function champAdresse(chemin, titre, valeur, { ou = '', aide = '', domicile = false } = {}) {
  const tape = adresseEnCours.get(chemin), A = tape && assemblerAdresse(tape) === (valeur || '') ? tape : decouperAdresse(valeur);
  const id = 'c-' + chemin.replace(/[^a-z0-9]/gi, '-'), auto = domicile ? ['address-line1', 'postal-code', 'address-level2'] : ['off', 'off', 'off'];
  const c = (part, label, i, attrs = '') => `<div class="champ adr-${part}"><label for="${id}-${part}">${label}</label><input id="${id}-${part}" type="text" data-adresse="${esc(chemin)}" data-part="${part}" value="${esc(A[part])}" autocomplete="${auto[i]}" ${attrs}></div>`;
  return `<fieldset class="adresse"><legend>${esc(titre)}</legend>${ou ? `<small class="note case-liasse">${ou}</small>` : ''}${aide ? `<small class="note case-liasse">${aide}</small>` : ''}
    <div class="adresse-cases">${c('rue', 'Numéro et rue', 0, 'maxlength="130" placeholder="12 rue des Lilas"')}${c('cp', 'Code postal', 1, 'inputmode="numeric" maxlength="10" placeholder="72000"')}${c('ville', 'Ville', 2, 'maxlength="55" placeholder="Le Mans"')}</div></fieldset>`;
}
/** Une des trois cases a changé : l'adresse entière est réécrite dans le dossier. */
function changerAdresse(el) {
  const chemin = el.dataset.adresse, A = {};
  for (const x of el.closest('.adresse').querySelectorAll('[data-part]')) A[x.dataset.part] = x.value.replace(/\s+/g, ' ').trim();
  if (el.dataset.part === 'cp') {
    if (/^\d[\d ]*$/.test(A.cp)) A.cp = A.cp.replace(/ /g, '');
    if (!codePostalValide(A.cp)) toast('Un code postal français a 5 chiffres, par exemple 72000. Adresse à l\'étranger ? Vous pouvez continuer.', { duree: 6000 });
  }
  adresseEnCours.set(chemin, A);
  modifier(chemin, assemblerAdresse(A));
}

// ---- étape 1 : plusieurs logements = une seule activité, une seule liasse (un onglet par logement)
let logementActif = '';
function blocLogements() {
  const d = store.dossier, L = d.logements;
  if (!L.some((l) => l.id === logementActif)) logementActif = L[0].id;
  const i = L.findIndex((l) => l.id === logementActif), l = L[i];
  const nb = (id) => d.journal.filter((x) => x.logement === id).length + d.immos.filter((x) => x.logement === id).length;
  return `<section class="carte"><div class="carte-tete"><h2>${L.length > 1 ? `Vos ${L.length} logements` : 'Le logement loué'}</h2></div><div class="carte-corps">
    <div class="biens-onglets" role="group" aria-label="Logements">${L.map((x, k) => `<button type="button" class="bien-onglet" data-logement="${esc(x.id)}" aria-pressed="${x.id === logementActif}">${esc(libelleLogement(d, x.id))}</button>`).join('')}
      ${L.length < MAX_LOGEMENTS ? '<button type="button" class="bien-onglet bien-ajout" id="ajout-logement">+ Ajouter un bien</button>' : ''}</div>
    ${champAdresse(`logements#${l.id}.adresse`, L.length > 1 ? `Adresse du logement ${i + 1}` : 'Adresse du logement loué', l.adresse, { ou: 'Où : sur le bail.', aide: i === 0 ? 'Elle figure en tête de la liasse et sur les quittances.' : '' })}
    ${L.length > 1 ? `<p class="aide">Il y a une seule liasse pour tous vos logements meublés. Indiquez le logement sur chaque recette, dépense ou bien amorti : vous verrez le détail de chacun à l'étape 7.</p>
      ${i > 0 ? `<button type="button" class="bouton petit danger" data-suppr-logement="${esc(l.id)}">Retirer ce logement${nb(l.id) ? ` (${pl(nb(l.id), 'ligne ou bien repasse', 'lignes et biens repassent')} au logement 1)` : ''}</button>` : ''}` : ''}
  </div></section>`;
}

function vueBien() {
  const d = store.dossier;
  const opt = d.optionSuperSimplifiee;
  return entete('Votre bien', "Quelques informations qui figurent en tête de la liasse. Vous ne les saisissez qu'une fois.") + `
  <section class="carte"><div class="carte-tete"><h2>Le loueur</h2></div><div class="carte-corps champs champs-2">
    ${champ('bien.nom', 'Nom', d.bien.nom, { aide: 'Avec votre prénom, il apparaît en tête de la liasse.', ou: 'Où : votre avis de situation Insee, gratuit sur avis-situation-sirene.insee.fr avec votre SIRET. Écrivez-le pareil.', attrs: 'autocomplete="family-name" maxlength="150"' })}
    ${champ('bien.prenom', 'Prénom', d.bien.prenom, { ou: 'Où : sur le même avis Insee.', attrs: 'autocomplete="given-name" maxlength="40"' })}
    ${champ('gestion.mailGestion', 'Votre adresse mail (facultatif)', d.gestion?.mailGestion, { type: 'email', aide: 'Pour préremplir « Nous écrire ». Elle reste dans votre dossier.', ou: 'Pas obligatoire : elle ne figure pas sur la liasse.', attrs: 'autocomplete="email" maxlength="200"' })}
    ${champ('bien.siret', 'Numéro SIRET', d.bien.siret, { aide: 'Le numéro de votre activité de location, donné par l\'Insee à la création.', ou: 'Où : 14 chiffres, en haut de la page 2033-A de votre dernière liasse. Pas de liasse ? Cherchez votre nom sur annuaire-entreprises.data.gouv.fr. Location jamais déclarée ? Demandez d\'abord un SIRET sur le Guichet unique de l\'INPI (gratuit).', attrs: 'inputmode="numeric" maxlength="17"' })}
    ${champAdresse('bien.domicile', 'Adresse de votre domicile', d.bien.domicile, { domicile: true, ou: 'Où : votre avis d\'impôt sur le revenu. C\'est chez vous, pas le logement loué.' })}
    ${champ('bien.sie', "Service des impôts des entreprises (SIE)", d.bien.sie, { aide: 'Le bureau des impôts qui suit votre location. Son nom commence par « SIE ».', ou: 'Où : votre avis de CFE, dans votre espace professionnel sur impots.gouv.fr. Pas encore d\'avis ? Laissez vide : ce n\'est pas bloquant.' })}
    ${champ('annee', "Année déclarée", d.annee, { type: 'number', ou: `L'année des loyers, pas celle où vous déclarez. Exemple : les loyers de ${d.annee} se déclarent au printemps ${d.annee + 1}, écrivez ${d.annee}.`, attrs: 'min="2020" max="2100"' })}
  </div></section>
  ${blocLogements()}
  <section class="carte"><div class="carte-tete"><h2>Votre situation</h2></div><div class="carte-corps champs champs-2">
    <fieldset class="choix toute-largeur"><legend>Avez-vous choisi la comptabilité super-simplifiée pour ${d.annee} ?</legend>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="true" ${opt === true ? 'checked' : ''}> Oui</label>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="false" ${opt === false ? 'checked' : ''}> Non</label>
      <label><input type="radio" name="opt" data-bind="optionSuperSimplifiee" value="" ${opt !== true && opt !== false ? 'checked' : ''}> Je ne sais pas encore</label>
      ${aideSuperSimplifiee(d.annee)}
    </fieldset>
    <fieldset class="choix"><legend>Louez-vous à la nuitée ou à la semaine (location de courte durée, type plateforme) ?</legend>
      <label><input type="radio" name="cd" data-bind="bien.courteDuree" value="non" ${d.bien.courteDuree === 'non' ? 'checked' : ''}> Non, bail d'au moins un mois</label>
      <label><input type="radio" name="cd" data-bind="bien.courteDuree" value="oui" ${d.bien.courteDuree === 'oui' ? 'checked' : ''}> Oui</label>
      <small class="note case-liasse">Où : la durée écrite sur le bail. Bail d'un an, bail étudiant de 9 mois ou bail mobilité : Non. Airbnb ou Booking : Oui.</small>
    </fieldset>
    ${champ('bien.debutActivite', "Date de début de la location meublée", d.bien.debutActivite, { type: 'date', aide: "Le premier exercice s'ouvre à cette date.", ou: 'Où : la date de début du tout premier bail meublé, même ancienne.' })}
    ${champ('foyer.autresRevenus', `Autres revenus du foyer en ${d.annee} : salaires, retraites, bénéfices (€)`, d.foyer.autresRevenus, { nombre: true, aide: 'Sert à vérifier que vous restez loueur NON professionnel. La règle compare vos loyers aux autres revenus du foyer, après l\'abattement de 10 %.', ou: `Où : la fiche de paie de décembre ${d.annee}, ligne « cumul net imposable », moins 10 %. Plusieurs employeurs : la dernière fiche de chacun. Additionnez toutes les personnes de votre déclaration de revenus, et ajoutez les retraites (moins 10 % aussi) et les autres bénéfices. Ne comptez pas vos loyers. Aucun autre revenu : écrivez 0. Pas encore la fiche de décembre ? Laissez vide et revenez-y.` })}
  </div></section>` + navigation();
}

// ---- étape 2 (et assistant « Recopier ma liasse ») : blocs de saisie réutilisables
// Un zéro s'affiche en grisé (placeholder) : sinon on tape devant « 0 » et 15 000 devient 150 000.
const champR = (k, label, aide, ou = '') => champ('reprise.' + k, label, store.dossier.reprise[k] || null, { nombre: true, aide, ou, attrs: 'placeholder="0"' });
const anneePrec = () => store.dossier.annee - 1;

function blocBilanPrincipal() {
  const n = anneePrec(), v = resultat.valeurs;
  if (store.dossier.reprise.premierReel) {
    return `<p class="aide">Pas de liasse l'an dernier : l'ouverture est calculée depuis vos biens (étape 3) et votre emprunt.
      ${store.dossier.immos.length ? `Biens ${euros(v.brut_deb)}, amortissements de la période au micro-BIC ${euros(v.amo_deb)}, capital d'ouverture ${euros(v.ouvCap)}.` : "Saisissez ici les soldes ci-dessous. Le reste se calculera quand vous aurez ajouté vos biens. Rien à saisir ? Passez à l'étape 3."}</p>
      ${champR('emprunt', "Capital restant dû de l'emprunt au 1er janvier", 'Ce qu\'il vous restait à rembourser ce jour-là.', `Où : le tableau d'amortissement de votre banque, colonne « Capital restant dû », ligne de décembre ${n}. Pas de prêt : laissez à zéro.`)}`;
  }
  // Le numéro de la case reste sous les yeux ; le « ? » dit ce qu'elle veut dire.
  const bilan = (k, label, c, aide) => champR(k, label, aide, c);
  return `<p class="note toute-largeur">Bilan de votre liasse ${n}, page 2033-A.</p>
    ${bilan('brut', 'Valeur des biens (brut)', 'Case 028 (colonne 1)', 'Le prix de tous vos biens (terrain, logement, meubles), avant amortissement.')}
    ${bilan('amort', 'Amortissements cumulés', 'Case 030 (colonne 2)', 'Tout ce qui a déjà été amorti depuis le début.')}
    ${bilan('capitaux', 'Capitaux propres (total I du passif)', 'Case 142. Montant négatif (entre parenthèses ou avec un moins) : tapez un moins devant.', 'Votre part : ce que valent vos biens, une fois les dettes retirées.')}
    ${cautionVisible() ? bilan('emprunt', 'Emprunts et dettes assimilées', 'Case 156, sans la caution notée plus bas', 'Ce qu\'il restait à rembourser sur votre prêt.')
    : bilan('emprunt', 'Emprunts et dettes assimilées', 'Case 156, telle quelle. Vide : laissez à zéro, c\'est normal sans prêt.', 'Ce qu\'il restait à rembourser sur votre prêt. Recopiez le montant tel quel, même s\'il comprend la caution de votre locataire.')}`;
}

/** La caution n'a sa ligne que si elle est déjà comptée à part (ancien dossier, année suivante), ou sans liasse à recopier. Sinon : la case 156, telle quelle. */
function cautionVisible() {
  const { reprise: R, cloture: C } = store.dossier;
  return Number(R.bilan.depot) > 0 || (C.depot !== null && C.depot !== undefined && C.depot !== '');
}

function blocAutresPostes({ cloture = true } = {}) {
  const d = store.dossier, n = anneePrec(), B = d.reprise.bilan, C = d.cloture;
  const passif = POSTES_PASSIF.filter((p) => p.cle !== 'depot' || d.reprise.premierReel || cautionVisible());
  const ligne = (p) => {
    const v0 = B[p.cle], v1 = C[p.cle], aide = bulleAide(p.label, AIDE_POSTE[p.cle]);
    return `<tr><th scope="row">${esc(p.label)}&nbsp;${aide.html}<br><small class="note">2033-A, case ${p.c}${p.cle === 'depot' ? ', avec le prêt' : ''}</small></th>
      <td class="num"><input class="nombre" inputmode="decimal" data-nombre aria-label="${esc(p.label)} au 31/12/${n}" aria-describedby="${aide.id}" data-bind="reprise.bilan.${p.cle}" value="${esc(nombrePourSaisie(v0 || null))}" placeholder="0"></td>
      ${cloture ? `<td class="num"><input class="nombre" inputmode="decimal" data-nombre aria-label="${esc(p.label)} au 31/12/${d.annee}" data-bind="cloture.${p.cle}" value="${esc(nombrePourSaisie(v1))}" placeholder="${esc(nombrePourSaisie(v0 || 0))}"></td>` : ''}</tr>`;
  };
  return `<div class="defile"><table class="grille postes-bilan"><thead><tr><th scope="col">Poste</th><th scope="col" class="num">Au 31/12/${n}</th>${cloture ? `<th scope="col" class="num">Au 31/12/${d.annee}</th>` : ''}</tr></thead>
    <tbody><tr class="sous-titre"><th colspan="${cloture ? 3 : 2}">À l'actif</th></tr>${POSTES_ACTIF.map((p) => ligne(p)).join('')}
    <tr class="sous-titre"><th colspan="${cloture ? 3 : 2}">Au passif</th></tr>${passif.map((p) => ligne(p)).join('')}</tbody></table></div>
    ${cloture ? `<p class="note">Dans la colonne ${d.annee}, une case vide veut dire « même montant qu'au 1er janvier ». Un loyer ou une facture réglés depuis ? Écrivez 0. Pour la banque, indiquez toujours le solde au 31/12 : il est en bas du relevé de décembre ${d.annee}. Pas de compte réservé à la location : écrivez 0.</p>
    <p class="note">Un loyer de décembre payé en janvier va en « loyers à recevoir » : il compte dans les recettes de ${d.annee}. De même, une facture de ${d.annee} payée l'an prochain va en « fournisseurs ».</p>` : ''}`;
}

function blocDeficits() {
  const d = store.dossier, N = d.annee;
  const liste = d.reprise.deficits || [];
  const montant = (a) => liste.find((l) => l.annee === a)?.montant ?? null;
  const lettres = 'ABCDEFGHIJ';
  // Sur la déclaration de l'an dernier (revenus N−1) : 5GA = N−11 … 5GJ = N−2, et 5NY = déficit de N−1 lui-même.
  const caseAvant = (a) => (a === N - 1 ? '5NY' : `5G${lettres[a - (N - 11)]}`);
  const lignes = Array.from({ length: 10 }, (_, i) => N - 10 + i).map((a, i) => `<tr><th scope="row">Déficit de ${a}<br><small class="note">l'an dernier : case ${caseAvant(a)}, moins ce qui a été déduit</small></th>
    <td class="num"><input class="nombre" inputmode="decimal" data-nombre data-deficit="${a}" aria-label="Déficit de ${a} non encore déduit" value="${esc(nombrePourSaisie(montant(a)))}" placeholder="0"></td>
    <td><small class="note">case 5G${lettres[i]} cette année</small></td></tr>`).join('');
  const vieux = liste.filter((l) => l.annee < N - 10);
  return `<p class="encart"><strong>Tout est à zéro ? C'est normal.</strong> Si votre location a fait un bénéfice chaque année, vous n'avez aucun déficit à reporter : laissez tout vide et continuez.</p>
    <p>Un déficit se cherche sur la <strong>2042-C-PRO</strong> (Cerfa n° 11222), l'annexe de votre déclaration de revenus de l'an dernier, cases 5GA à 5GJ et 5NY. Il n'est pas dans le bilan de la liasse.</p>
    <details class="aide-annexe"><summary>Je ne trouve pas cette annexe</summary><p class="note">Sur impots.gouv.fr, espace particulier, ouvrez la déclaration de revenus de l'an dernier : l'annexe est dans le même document, après les premières pages. Elle n'y est pas ? Regardez la ligne 7 du formulaire 2031 de chacune de vos liasses, sur 10 ans. Bénéfice (7a) : rien à noter pour cette année-là. Déficit (7b) : notez-le sur la ligne de son année, moins ce qui a déjà été déduit depuis.</p>
      <p class="note">Attention : le résultat de votre location devait être reporté sur cette annexe. Si elle manque vraiment, demandez aux impôts s'il faut corriger la déclaration de l'an dernier.</p></details>
    <p class="note">Les déficits LMNP servent pendant 10 ans, sur vos seuls revenus de location meublée. Notez, année par année, ce qui n'a pas encore été déduit. Pour le savoir : regardez la case 5NA de la même page (5OA pour le déclarant 2). Vide : recopiez les déficits tels quels. Un bénéfice : retirez-le de vos déficits, en commençant par le plus ancien.</p>
    <div class="defile"><table class="grille deficits"><thead><tr><th scope="col">Année d'origine</th><th scope="col" class="num">Reste à déduire</th><th scope="col">Sur la déclaration ${N + 1}</th></tr></thead><tbody>${lignes}</tbody></table></div>
    ${vieux.length ? `<p class="etat a_revoir"><span>Déficits de plus de 10 ans ignorés : ${vieux.map((l) => `${l.annee} (${euros(l.montant)})`).join(', ')}.</span></p>` : ''}
    ${!liste.length && Number(d.reprise.deficit) > 0 ? `<p class="etat bloquant"><span>Ancien total sans année : ${euros(d.reprise.deficit)}. Ventilez-le par année ci-dessus.</span></p>` : ''}`;
}

function blocSuivis() {
  // Où le trouver, toujours sous les yeux ; le « ? » dit à quoi ça sert.
  const N = store.dossier.annee, premier = store.dossier.reprise.premierReel;
  const suivi = (k, label, ou, aide) => champR(k, label, aide, premier ? '' : ou);
  return `<p class="encart toute-largeur">${premier ? '<strong>Laissez tout à zéro.</strong> C\'est votre première année au réel : rien ne se reporte encore.' : '<strong>Les deux premières cases sont souvent à zéro, c\'est normal.</strong> La troisième se remplit presque toujours, dès que votre logement a été amorti.'}</p>
    ${suivi('ard', 'Amortissements mis de côté (art. 39 C)', 'Où : la page « article 39 C » jointe à la liasse, ligne « amortissements restant à déduire ». Page absente ? Regardez la case 318 de la 2033-B, sur toutes vos liasses. Toujours vide : laissez à zéro. Un montant : additionnez les cases 318, puis retirez les amortissements déjà repris dans le détail de la case 350.', 'L\'amortissement ne peut pas créer de déficit. Ce qui dépasse est mis de côté et se déduit plus tard, sans limite de durée.')}
    ${suivi('alur', 'Fonds travaux ALUR réintégré (cumul)', `Où : 2033-B, détail de la case 330, « fonds travaux ». Additionnez toutes vos années au réel jusqu'à ${N - 1}. Pas de copropriété, ou rien dans ce détail : laissez à zéro.`, 'Vos cotisations au fonds de travaux de la copropriété. Elles se déduisent le jour où le syndic les utilise : retirez ce qui a déjà servi.')}
    ${suivi('pv', "Amortissements de l'immeuble déjà déduits (cumul depuis le début)", `Où : 2033-C, case 522 (constructions). Additionnez toutes vos années au réel jusqu'à ${N - 1}, sans la période au micro-BIC. Une année où la case 318 de la 2033-B est remplie : comptez seulement 522 × (254 − 318) ÷ 254.`, 'Aucun effet sur l\'impôt de cette année. Depuis 2025, ce cumul entre dans le calcul de la plus-value le jour où vous vendez : gardez-le exact.')}`;
}

function etatOuverture() {
  const v = resultat.valeurs, d = store.dossier;
  if (d.reprise.premierReel && !d.immos.length) return '';   // rien à équilibrer tant que les biens (étape 3) ne sont pas saisis
  return `<div class="etat ${v.ouv_ok ? 'pret' : 'bloquant'}" id="etat-ouverture" role="status" tabindex="-1"><span>${v.ecart_ouv === 0 ? 'Bilan d’ouverture équilibré.' : v.ouv_ok ? `Bilan d’ouverture équilibré, à ${euros(Math.abs(v.ecart_ouv))} près : l’arrondi de la liasse précédente est absorbé dans le capital.` : `Écart de ${euros(v.ecart_ouv)} : l'actif (biens nets + autres postes d'actif) doit égaler le passif (capitaux propres + emprunt + autres dettes).`}</span></div>`;
}

/** Étape 2 pas encore commencée : l'appli ne sait pas d'où partir, la fenêtre de choix s'ouvre toute seule. */
const repriseAChoisir = () => { const { source, reprise: R } = store.dossier; return !source?.annee && typeof R.premierReel !== 'boolean' && !(Number(R.brut) > 0); };
function proposerReprise() { if (!vue && etape === 2 && repriseAChoisir() && !document.querySelector('dialog[open]')) $('#dlg-choix-reprise').showModal(); }
/** Réponse donnée dans la fenêtre, rappelée en tête du bilan, avec de quoi la changer. */
function choixReprise() {
  if (store.dossier.source?.annee || repriseAChoisir()) return '';
  return `<span class="note">${store.dossier.reprise.premierReel ? 'Première année au réel' : `Vous recopiez votre liasse ${anneePrec()}`} <button type="button" class="lien-bouton" id="changer-reprise" aria-haspopup="dialog">Changer</button></span>`;
}

function vueReprise() {
  return entete("Reprise de l'an dernier", "Recopiez les chiffres de votre liasse de l'an dernier. Si c'est votre première année au réel, cliquez sur « Commencer pas à pas ».", '<button type="button" class="bouton plein" id="ouvrir-reprise" aria-haspopup="dialog">Commencer pas à pas</button>') + `
  <section class="carte"><div class="carte-tete"><h2>Le bilan au 1er janvier</h2>${choixReprise()}</div><div class="carte-corps champs">${blocBilanPrincipal()}</div></section>
  <section class="carte"><div class="carte-tete"><h2>Autres postes du bilan</h2></div><div class="carte-corps">${blocAutresPostes()}</div></section>
  ${etatOuverture()}
  <section class="carte"><div class="carte-tete"><h2>Déficits non encore déduits, par année</h2></div><div class="carte-corps">${blocDeficits()}</div></section>
  <section class="carte"><div class="carte-tete"><h2>Ce qui se reporte d'une année sur l'autre</h2></div><div class="carte-corps champs">${blocSuivis()}</div></section>` + navigation();
}

// ---- étape 5
const optsMiennes = (sel) => (store.dossier.categoriesPerso?.length ? `<optgroup label="Vos catégories">${store.dossier.categoriesPerso.map((p) => `<option value="${esc(valeurPerso(p.id))}" ${valeurPerso(p.id) === sel ? 'selected' : ''}>${esc(p.nom)}</option>`).join('')}</optgroup>` : '');
const optsCategorie = (sel) => `<option value="">Choisir…</option>${optsMiennes(sel)}` + ['produit', 'charge', 'fiscal', 'immobilisation', 'hors_resultat'].map((t) => {
  const lab = { produit: 'Recettes', charge: 'Dépenses', fiscal: 'Fonds ALUR', immobilisation: 'Achat amortissable', hors_resultat: 'Hors résultat' }[t];
  return `<optgroup label="${lab}">` + CATEGORIES.filter((c) => c.type === t).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.label)}</option>`).join('') + '</optgroup>';
}).join('');
/** Étape 5 : le pense-bête, repliable, avec ses cases à cocher (ouvert tant qu'il reste des points, sauf si la personne le replie). */
let penseBeteOuvert = null;
function rappelPenseBete(d) {
  const L = (d.penseBete || []).filter((x) => x.texte), reste = L.filter((x) => !x.fait).length, faits = L.length - reste;
  if (!L.length) return '<p class="pb-rappel pb-vide"><span class="pb-rappel-titre">Pense-bête</span> Notez ce qu\'il ne faut pas oublier pour votre déclaration (taxe foncière, assurance, CFE…). <button type="button" class="lien-bouton" data-vue="pense-bete">Créer mon pense-bête</button></p>';
  // Sur téléphone, replié au départ : la liste pousserait le journal loin vers le bas.
  const ouvert = penseBeteOuvert ?? (reste > 0 && !window.matchMedia('(max-width: 760px)').matches);
  const info = (x) => { const n = lignesDuPoste(d, x.poste); return n ? `<span class="note">${n.n ? `${n.n} ligne${n.n > 1 ? 's' : ''} · ${euros(n.total, 2)}` : 'aucune ligne'}</span>` : ''; };
  return `<details class="pb-etape" id="pb-etape" ${ouvert ? 'open' : ''}><summary><span class="pb-rappel-titre">Pense-bête</span> <span class="pb-etape-compte">${faits} sur ${L.length} coché${faits > 1 ? 's' : ''}${reste ? ` · ${reste} à faire` : ' · tout est fait'}</span></summary>
    <ul class="pb-mini">${L.map((x) => `<li class="${x.fait ? 'fait' : ''}"><label><input type="checkbox" data-pb-fait="${esc(x.id)}" ${x.fait ? 'checked' : ''}> <span>${esc(x.texte)}</span></label>${info(x)}</li>`).join('')}</ul>
    <p class="pb-etape-lien"><button type="button" class="lien-bouton" data-vue="pense-bete">Modifier le pense-bête</button></p></details>`;
}
document.addEventListener('toggle', (e) => { if (e.target.id === 'pb-etape') penseBeteOuvert = e.target.open; }, true);
let filtresOuverts = false;   // sur téléphone, les filtres sont repliés
let menuColonne = null;       // sur ordinateur, le menu de colonne ouvert (il reste ouvert quand l'écran se redessine)
let defilementMenu = { col: null, haut: 0 };   // ce qui a défilé dans ce menu : gardé quand l'écran se redessine (une case cochée)
const MOIS_NOMS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const LIB_TRI = { date: ['Du plus ancien au plus récent', 'Du plus récent au plus ancien'], libelle: ['De A à Z', 'De Z à A'], poste: ['De A à Z', 'De Z à A'], montant: ['Du plus petit au plus grand', 'Du plus grand au plus petit'] };
const NOM_COL = { date: 'Date', libelle: 'Libellé', poste: 'Catégorie', montant: 'Montant', justif: 'Justificatif' };
/** Titre de colonne avec son menu « trier et filtrer », comme dans un tableur. */
function titreColonne(col, f, postes) {
  const actif = { date: f.mois, libelle: f.texte, poste: f.postes.length || f.type, montant: f.min !== '' || f.max !== '', justif: f.justif }[col] || f.tri.replace('-', '') === col;
  const tri = LIB_TRI[col] ? `<p class="th-menu-titre">Trier</p>${LIB_TRI[col].map((t, i) => { const v = i ? `-${col}` : col; return `<button type="button" class="th-tri" data-tri="${v}" aria-pressed="${(f.tri || 'date') === v}">${t}</button>`; }).join('')}` : '';
  const corps = {
    date: `<label class="th-menu-titre" for="fc-mois">Mois</label><select id="fc-mois"><option value="">Toute l'année</option>${MOIS_NOMS.map((m, i) => { const v = String(i + 1).padStart(2, '0'); return `<option value="${v}" ${f.mois === v ? 'selected' : ''}>${m}</option>`; }).join('')}</select>`,
    libelle: `<label class="th-menu-titre" for="fc-texte">Chercher</label><input id="fc-texte" type="search" maxlength="100" value="${esc(f.texte)}" placeholder="Un mot du libellé">`,
    poste: `<p class="th-menu-titre">Type</p>${[['', 'Toutes'], ['recettes', 'Recettes'], ['depenses', 'Dépenses'], ['amortissable', 'Achats amortissables'], ['hors', 'Hors résultat']].map(([v, t]) => `<label><input type="radio" name="fc-type" value="${v}" ${f.type === v ? 'checked' : ''}> ${t}</label>`).join('')}<p class="th-menu-titre">Catégories</p><p class="th-cases"><button type="button" class="lien-bouton" data-th-cases="tout">Tout sélectionner</button><button type="button" class="lien-bouton" data-th-cases="aucun">Effacer</button></p><div class="th-postes">${postes.map((p, i) => `<label><input type="checkbox" name="fc-poste" id="fc-poste-${i}" value="${esc(p)}" ${!f.postes.length || f.postes.includes(p) ? 'checked' : ''}> ${esc(p)}</label>`).join('')}</div>`,
    montant: `<p class="th-menu-titre">Entre</p><div class="th-deux"><input id="fc-min" class="nombre" inputmode="decimal" aria-label="Montant minimum" placeholder="min." value="${esc(f.min === '' ? '' : nombrePourSaisie(f.min))}"><span>et</span><input id="fc-max" class="nombre" inputmode="decimal" aria-label="Montant maximum" placeholder="max." value="${esc(f.max === '' ? '' : nombrePourSaisie(f.max))}"></div>`,
    justif: `<p class="th-menu-titre">Afficher</p>${[['', 'Toutes les lignes'], ['avec', 'Avec justificatif'], ['sans', 'Sans justificatif']].map(([v, t]) => `<label><input type="radio" name="fc-justif" value="${v}" ${f.justif === v ? 'checked' : ''}> ${t}</label>`).join('')}`,
  }[col];
  return `<span class="th-nom">${NOM_COL[col]}</span><details class="th-f" data-col="${col}"${menuColonne === col ? ' open' : ''}><summary class="th-f-bouton${actif ? ' actif' : ''}" aria-label="Trier et filtrer la colonne ${NOM_COL[col]}${actif ? ' (filtre actif)' : ''}"><span aria-hidden="true"></span></summary><div class="th-menu" popover="manual" role="group" aria-label="${NOM_COL[col]}">${tri}${corps}<button type="button" class="lien-bouton th-effacer" data-th-effacer="${col}">Retirer ce filtre</button></div></details>`;
}
function vueJournal() {
  const d = store.dossier, v = resultat.valeurs;
  const SEUILS = regles(d.annee).seuils;   // seuils du millésime de l'année du dossier (js/millesimes)
  const nomL = (l) => nomCategorieLigne(d, l), F = nettoyerFiltres(filtres);
  const lignes = trierJournal(d.journal, F.tri, nomL);
  const toutes = lignes.length;
  const visibles = filtrerJournal(lignes, F, nomL), aPlat = !!F.tri, actifs = filtresActifs(F);
  const postes = [...new Set(d.journal.map(nomL).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'fr'));
  const nbRevoir = d.journal.filter((l) => l.aRevoir === true).length;
  const plusieurs = d.logements.length > 1;
  const ligneTableau = (l) => {
    const p = `journal#${esc(l.id)}`;   // identifiants échappés comme toute donnée du dossier
    const hors = l.date && !l.date.startsWith(String(d.annee));
    return `<tr class="${[hors && 'hors', l.aRevoir === true && 'a-revoir'].filter(Boolean).join(' ')}">
      <td><input type="date" max="2099-12-31" aria-label="Date" data-bind="${p}.date" value="${esc(l.date)}"></td>
      <td><input aria-label="Libellé" data-bind="${p}.libelle" value="${esc(l.libelle)}"></td>
      <td><select aria-label="Catégorie" data-bind="${p}.categorie">${optsCategorie(choixLigne(d, l))}</select></td>${plusieurs ? `
      <td><select aria-label="Logement" data-bind="${p}.logement">${optsLogement(l.logement)}</select></td>` : ''}
      <td class="num"><input aria-label="Montant en euros" class="nombre" inputmode="decimal" data-nombre data-bind="${p}.montant" value="${esc(nombrePourSaisie(l.montant))}"></td>
      <td class="justif"><div>${logoPiece(l)} ${boutonPieces(l)}<button type="button" class="bouton petit" data-action="j-preparer" data-ligne="${esc(l.id)}" aria-label="${etatPiece(l) === 'joint' ? 'Ajouter un autre justificatif à' : 'Joindre un justificatif à'} ${esc(l.libelle)}">${etatPiece(l) === 'joint' ? '+ Ajouter' : 'Joindre'}</button></div></td>
      <td class="revoir-td"><label class="revoir-case" title="À revoir plus tard"><input type="checkbox" data-bind="${p}.aRevoir" ${l.aRevoir === true ? 'checked' : ''} aria-label="À revoir plus tard : ${esc(l.libelle || 'cette ligne')}"><span aria-hidden="true">À revoir</span></label></td>
      <td><button type="button" class="bouton petit danger" data-suppr-journal="${esc(l.id)}" aria-label="Supprimer la ligne ${esc(l.libelle)}">✕</button></td></tr>`;
  };
  // Sur ordinateur aussi, un bloc par mois : un bouton qui ouvre ou ferme, le nombre de lignes et les totaux.
  const G = regrouperMois(visibles, { tout: actifs }), colonnes = plusieurs ? 8 : 7, ferme = G.some((g) => !g.ouvert);
  // Trié sur une autre colonne que la date : une seule liste, sans les mois.
  const rows = aPlat ? `<tbody>${visibles.map(ligneTableau).join('')}</tbody>` : G.map((g) => `<tbody class="jt-mois${g.ouvert ? ' ouvert' : ''}" data-mois="${esc(g.cle)}"><tr class="jt-mois-tr"><th colspan="${colonnes}" scope="rowgroup"><button type="button" class="jt-mois-bouton" data-bascule-mois="${esc(g.cle)}" aria-expanded="${g.ouvert}"><span class="jl-mois-nom"><strong>${esc(g.nom)}</strong><small>${infosMois(g)}</small></span>${totauxMois(g)}</button></th></tr>${g.ouvert ? g.lignes.map(ligneTableau).join('') : ''}</tbody>`).join('');
  const sens = F.tri.startsWith('-') ? 1 : 0, colTri = F.tri.replace('-', '');
  const etatFiltre = actifs || aPlat ? `<p class="jl-etat-filtre" role="status">${actifs ? `Filtre actif : ${visibles.length} ligne${visibles.length > 1 ? 's' : ''} sur ${toutes}.` : ''}${aPlat ? ` Trié par ${NOM_COL[colTri].toLowerCase()} : ${LIB_TRI[colTri][sens].toLowerCase()}.` : ''} <button type="button" class="lien-bouton" id="jl-tout-effacer">${aPlat && !actifs ? 'Revenir à l\'ordre des dates' : 'Tout effacer'}</button></p>` : '';
  // « À revoir » : une simple case, toujours au même endroit, sur ordinateur comme sur téléphone.
  const infoRevoir = `<label class="jl-revoir-info"><input type="checkbox" id="jl-case-revoir" ${F.revoir ? 'checked' : ''}> <span>Voir seulement les lignes <span class="revoir-marque">À revoir</span> (${nbRevoir})</span></label>`;
  const toutLarge = !aPlat && G.length > 1 && !actifs ? `<p class="jl-tout jt-tout"><button type="button" class="lien-bouton" id="jl-tout-large" data-ouvrir="${ferme}">${ferme ? 'Tout déplier' : 'Tout replier'}</button></p>` : '';
  return entete('Recettes et dépenses', "Notez chaque loyer et chaque dépense liée au logement. Le montant est positif : c'est la catégorie qui dit si c'est une recette ou une dépense. Un moins devant : un remboursement, ou une caution rendue.", '<span class="entete-actions"><button type="button" class="bouton" id="import-releve">Importer un relevé bancaire</button><button type="button" class="bouton" id="rec-ajouter" data-action="recAjouter">+ Ajouter une récurrence</button><button type="button" class="bouton plein" id="ajout-journal">+ Nouvelle ligne</button></span>') + `
  ${rappelPenseBete(d)}
  <div class="tuiles">
    <div class="tuile"><p>Recettes</p><strong>${euros(v.p218 + v.p230)}</strong></div>
    <div class="tuile"><p>Charges (hors emprunt)</p><strong>${euros(v.c242 - v.assurance + v.c244)}</strong></div>
    <div class="tuile"><p>Mois de loyer</p><strong>${v.moisLoyer} / 12</strong></div>
    <div class="tuile"><p>Seuil LMP (${euros(SEUILS.lmp)})</p><strong>${Math.round((v.recettes / SEUILS.lmp) * 100)} %</strong></div>
  </div>
  <section class="carte"><div class="carte-tete"><h2>Journal ${d.annee}</h2>${boutonDossier()}</div>
    ${toutes ? `<div class="carte-corps jl-filtres"><button type="button" class="bouton jl-filtrer" id="jl-filtrer" aria-expanded="${filtresOuverts}" aria-controls="filtres-journal">${filtresOuverts ? 'Fermer la recherche' : 'Rechercher ou filtrer'}</button><form class="champs filtres-journal${filtresOuverts || filtresActifs({ ...filtres, revoir: '' }) ? ' ouverts' : ''}" id="filtres-journal" role="search" aria-label="Filtrer le journal">
      <div class="champ"><label for="f-rech">Rechercher</label><input id="f-rech" type="search" maxlength="100" placeholder="Libellé, fournisseur…" value="${esc(filtres.texte)}"></div>
      <div class="champ"><label for="f-type">Type</label><select id="f-type">${[['', 'Tout'], ['recettes', 'Recettes'], ['depenses', 'Dépenses'], ['amortissable', 'Achats amortissables'], ['hors', 'Hors résultat']].map(([v, t]) => `<option value="${v}" ${filtres.type === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="champ"><label for="f-mois">Mois</label><select id="f-mois"><option value="">Toute l'année</option>${['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'].map((m, i) => { const v = String(i + 1).padStart(2, '0'); return `<option value="${v}" ${filtres.mois === v ? 'selected' : ''}>${m}</option>`; }).join('')}</select></div>
      <div class="champ"><label for="f-tri">Trier</label><select id="f-tri">${[['', 'Par date, du plus ancien'], ['-date', 'Par date, du plus récent'], ['libelle', 'Libellé, de A à Z'], ['poste', 'Catégorie, de A à Z'], ['montant', 'Montant, du plus petit'], ['-montant', 'Montant, du plus grand']].map(([v, t]) => `<option value="${v}" ${F.tri === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="champ"><label for="f-justif">Justificatif</label><select id="f-justif">${[['', 'Tous'], ['avec', 'Avec justificatif'], ['sans', 'Sans justificatif']].map(([v, t]) => `<option value="${v}" ${filtres.justif === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    </form></div>` : ''}
    ${toutes ? `<div class="jl-etats">${infoRevoir}${etatFiltre}</div>` : ''}
    ${toutes && !visibles.length ? '<p class="vide">Aucune ligne ne correspond à ces filtres.</p>' : ''}
    ${toutes ? `${visibles.length ? listeJournal(visibles, d, { tout: actifs, aPlat, libelle: (id) => id && libelleLogement(d, id) }) : ''}<div class="journal-large">${toutLarge}<div class="defile"><table class="grille journal${plusieurs ? ' avec-logement' : ''}"><colgroup><col class="c-date"><col class="c-lib"><col class="c-cat">${plusieurs ? '<col class="c-log">' : ''}<col class="c-mt"><col><col class="c-rev"><col class="c-sup"></colgroup><thead><tr><th scope="col">${titreColonne('date', F, postes)}</th><th scope="col">${titreColonne('libelle', F, postes)}</th><th scope="col">${titreColonne('poste', F, postes)}</th>${plusieurs ? '<th scope="col">Logement</th>' : ''}<th scope="col" class="num">${titreColonne('montant', F, postes)}</th><th scope="col">${titreColonne('justif', F, postes)}</th><th scope="col"><span class="sr-only">À revoir plus tard</span></th><th scope="col"><span class="sr-only">Supprimer</span></th></tr></thead>${rows}</table></div></div>`
      : (toutes ? '' : '<p class="vide">Aucune ligne pour l\'instant. Cliquez sur « + Nouvelle ligne » : pour les loyers, choisissez Recette puis Loyer, et créez les 12 mois d\'un coup.</p>')}
  </section>` + navigation();
}

// ---- étape 4
/** « Avez-vous un prêt ? » : posée tant qu'aucun montant d'emprunt n'est saisi, pour qu'un prêt oublié ne passe pas en silence. */
function questionPret() {
  const d = store.dossier, c156 = d.reprise.premierReel !== true && Number(d.reprise.emprunt) > 0;
  if (!pretADemander(d)) return '';
  return `<section class="carte"><div class="carte-corps"><fieldset class="choix"><legend>Avez-vous un prêt pour ce logement ?</legend>
      <label><input type="radio" name="pret" data-bind="emprunt.aucun" value="false" ${d.emprunt.aucun === false ? 'checked' : ''}> Oui</label>
      <label><input type="radio" name="pret" data-bind="emprunt.aucun" value="true" ${d.emprunt.aucun === true ? 'checked' : ''}> Non</label>
    </fieldset>
    ${d.emprunt.aucun === true && c156 ? `<p class="aide">${aUnEmprunt(d) ? `Pourtant, la case 156 de votre liasse indique ${euros(d.reprise.emprunt)} : c'est trop pour une simple caution. Relisez-la à l'étape 2, ou répondez Oui.` : `C'est noté. Les ${euros(d.reprise.emprunt)} de la case 156 sont donc comptés comme la caution de votre locataire. Passez à l'étape 5.`}</p>` : d.emprunt.aucun === true ? "<p class=\"aide\">C'est noté : vous n'avez rien à remplir ici, passez à l'étape 5.</p>" : ''}
    ${d.emprunt.aucun === false && !c156 ? `<p class="aide">Prêt déjà en cours au 1er janvier ${d.annee} : indiquez le capital restant dû à l'étape 2. Prêt obtenu en ${d.annee} : indiquez le montant débloqué ci-dessous.</p>` : ''}
    </div></section>`;
}
/** Assurance du prêt : dans le tableau de la banque, payée à part (elle va alors dans les dépenses), ou aucune. */
function questionAssurance() {
  const d = store.dossier, v = resultat.valeurs, ou = d.emprunt.ouAssurance, part = v.totCat.assurance_pret;
  if (d.emprunt.aucun === true && !v.capRemb && !v.assurance) return '';
  const choix = [['banque', 'Dans le tableau de ma banque', 'Le tableau a une colonne « Assurance ».'], ['part', 'Payée à part, à un assureur', "Elle n'est pas dans le tableau : elle va dans vos dépenses."], ['deux', 'Les deux', 'Plusieurs prêts ou plusieurs assureurs.'], ['non', "Je n'ai pas d'assurance", 'Rien à remplir.']];
  const suite = ou === 'part' || ou === 'deux' ? `<p class="aide">${part ? `<strong>C'est bon : ${euros(part, 2)} dans vos dépenses de ${d.annee}.</strong> Un autre prélèvement ? Ajoutez-le ici.` : "Ajoutez-la maintenant : l'échéancier de l'assureur donne le montant et les dates."}</p>
      <p class="j-boutons"><button type="button" class="bouton${part ? '' : ' plein'}" data-action="recAssurancePret">Même montant chaque mois</button> <button type="button" class="bouton" id="ligne-assurance">Un seul paiement</button></p>`
    : ou === 'non' ? "<p class=\"aide\">C'est noté : aucune assurance à déduire.</p>" : '';
  const double = v.assurance && (ou === 'part' || ou === 'non') ? `<p class="etat a_revoir"><span>Il reste ${euros(v.assurance, 2)} dans la colonne « Assurance » du tableau ci-dessous. ${ou === 'part' ? 'Pour ne pas la compter deux fois, videz cette colonne.' : 'Videz-la, ou changez votre réponse.'}</span></p>` : '';
  return `<section class="carte"><div class="carte-corps"><fieldset class="choix choix-large"><legend>Où est l'assurance de votre prêt ?</legend>
      ${choix.map(([x, t, a]) => `<label><input type="radio" name="ou-assurance" data-bind="emprunt.ouAssurance" value="${x}" ${ou === x ? 'checked' : ''}> <span>${t}<small>${a}</small></span></label>`).join('')}
    </fieldset>${suite}${double}</div></section>`;
}
function vueEmprunt() {
  const d = store.dossier, v = resultat.valeurs;
  const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const K = v.caution, repris = v.emprunt_ouv;
  let crd = repris + (Number(d.emprunt.nouveau) || 0);
  // Assurance payée à part, ou pas d'assurance : la colonne disparaît du tableau, sauf si elle contient encore des montants.
  const avecAss = !['part', 'non'].includes(d.emprunt.ouAssurance) || !!v.assurance;
  const rows = d.emprunt.mois.map((m, i) => {
    crd -= Number(m.capital) || 0;
    const c = (k, lab) => `<td class="num"><input class="nombre" inputmode="decimal" aria-label="${lab} — ${MOIS[i]}" data-nombre data-bind="emprunt.mois.${i}.${k}" value="${esc(nombrePourSaisie(m[k]))}"></td>`;
    return `<tr><th scope="row">${MOIS[i]}</th>${c('capital', 'Capital remboursé')}${c('interets', 'Intérêts')}${avecAss ? c('assurance', 'Assurance emprunteur') : ''}<td class="num">${euros(crd, 2)}</td></tr>`;
  }).join('');
  return entete("L'emprunt", "Le tableau d'amortissement de votre banque suffit : ajoutez le fichier, l'appli le lit. Seuls les intérêts et l'assurance sont des charges : le capital remboursé n'en est pas une.") + `
  ${questionPret()}
  ${questionAssurance()}
  <section class="carte"><div class="carte-tete"><h2>Emprunt au 1er janvier ${d.annee}</h2></div><div class="carte-corps champs">
    <p class="aide">Capital restant dû repris de l'an dernier : <strong>${euros(repris, 2)}</strong> (étape 2${K.etat === 'deduite' ? `, case 156 moins ${euros(K.montant, 2)} de caution rendue` : ''}).</p>
    ${champ('emprunt.nouveau', `Emprunt débloqué en ${d.annee} (€)`, d.emprunt.nouveau, { nombre: true, aide: 'Le montant versé par la banque pour l\'achat du logement ou des travaux.', ou: `Où : votre offre de prêt, ou le relevé de compte du jour du versement. Pas de nouveau prêt en ${d.annee} : laissez vide.` })}
  </div></section>
  <section class="carte"><div class="carte-tete"><h2>Tableau d'amortissement ${d.annee}</h2><button type="button" class="bouton plein" id="coller-emprunt" aria-haspopup="dialog">Ajouter le tableau de la banque</button></div>
  <p class="aide carte-corps emp-astuce"><strong>Où : sur le site ou l'appli de votre banque</strong>, rubrique « Prêts » ou « Crédits », document « Tableau d'amortissement » ou « Échéancier ». Introuvable ? Demandez-le à votre conseiller. Choisissez ensuite le fichier (PDF, Excel ou CSV) : les 12 mois se remplissent, avec le capital restant dû et le capital à rembourser l'an prochain. Vous pouvez aussi tout saisir à la main ; un mois sans capital remboursé ? Écrivez 0. Pas de colonne « Assurance » dans votre tableau ? Répondez à la question au-dessus.</p>
  <div class="defile"><table class="grille prets"><thead><tr><th scope="col">Mois</th><th scope="col" class="num">Capital remboursé</th><th scope="col" class="num">Intérêts</th>${avecAss ? '<th scope="col" class="num">Assurance emprunteur</th>' : ''}<th scope="col" class="num">Capital restant dû</th></tr></thead>
  <tbody>${rows}</tbody><tfoot><tr><td>Total</td><td class="num">${euros(v.capRemb, 2)}</td><td class="num">${euros(v.interets, 2)}</td>${avecAss ? `<td class="num">${euros(v.assurance, 2)}</td>` : ''}<td class="num">${euros(v.crdCalcule, 2)}</td></tr></tfoot></table></div></section>
  <section class="carte"><div class="carte-tete"><h2>Contrôle de fin d'année</h2></div><div class="carte-corps champs">
    ${champ('emprunt.crdBanque', 'Capital restant dû au 31/12 selon la banque (€)', d.emprunt.crdBanque, { nombre: true, aide: 'Pour vérifier que les 12 lignes sont justes.', ou: `Où : tableau de la banque, colonne « Capital restant dû », ligne de décembre ${d.annee}, une fois l'échéance payée. Prêt fini : écrivez 0.` })}
    ${champ('foyer.rembN1', "Capital à rembourser l'an prochain (€)", d.foyer.rembN1, { nombre: true, aide: 'Sert à la case 195 du bilan.', ou: `Où : tableau de la banque, colonne « Capital » ou « Capital amorti ». Additionnez les 12 lignes de ${d.annee + 1}. Pas de prêt, ou prêt fini : écrivez 0. Avec le fichier de la banque, c'est rempli tout seul.` })}
  </div></section>` + navigation();
}

// ---- étape 3
function vueImmos() {
  const d = store.dossier;
  const immos = calculerImmos(d);
  const v = resultat.valeurs;
  return entete('Biens amortis', "Le logement, les gros travaux et les meubles de plus de 500 € ne sont pas des charges : leur prix se déduit par morceaux, chaque année, sur leur durée d'utilisation. C'est l'amortissement.") + `
  <div class="tuiles">
    <div class="tuile"><p>Amortissements de l'année</p><strong>${euros(v.c254)}</strong></div>
    <div class="tuile"><p>Déduits cette année</p><strong>${euros(v.dot_ded)}</strong></div>
    <div class="tuile"><p>Mis de côté (39 C)</p><strong>${euros(v.r318)}</strong></div>
  </div>
  ${encartBudget()}
  <section class="carte"><div class="carte-tete"><h2>Vos biens</h2><button type="button" class="bouton plein" id="ajout-immo">+ Ajouter un bien</button></div>
  <div class="carte-corps">${immos.length ? cartesBiens(immos, d, { libelle: (id) => libelleLogement(d, id) }) + totalBiens([['Valeur totale', v.brut_fin], ['Déjà amorti au 1er janvier', v.amo_deb], [`Amorti en ${d.annee}`, v.c254], ['Reste (valeur nette)', v.imm_net]])
    : '<p class="vide">Aucun bien pour l\'instant. Ajoutez le terrain, le logement (en une ou plusieurs parties), puis les meubles.</p>'}</div>
  </section>
  ${questionsBiens(d.annee)}` + navigation();
}

// ---- étape 6
/** Budget 2027 : le message de l'étape 6, repris en clair là où il compte (biens amortis, liasse). */
function encartBudget() {
  const c = resultat.controles.find((x) => x.titre === 'Budget 2027' && x.niveau === 'verifier');
  return c ? `<div class="encart jaune"><h3>${esc(c.titre)}</h3><p>${esc(c.detail)}</p></div>` : '';
}

/** Bouton d'un point à corriger : la case en cause si on la connaît, sinon son étape ou son écran (Récurrences…). */
function boutonControle(c) {
  if (c.niveau === 'ok') return '<span></span>';
  const t = cibleControle(c, store.dossier, resultat);
  if (t.vue === 'reglages') return '<button type="button" class="bouton petit" data-vue="reglages">Ouvrir Locataire et bail</button>';
  const ecran = t.vue && MODULES.find((m) => m.id === t.vue);
  if (ecran) return `<button type="button" class="bouton petit" data-vue="${ecran.id}">Ouvrir ${esc(ecran.titre)}</button>`;
  if (t.sel || t.ouvrir) return `<button type="button" class="bouton petit" data-voir="${resultat.controles.indexOf(c)}" aria-label="${esc(libelleVoir(t))} : ${esc(c.titre)}">${libelleVoir(t)}</button>`;
  return t.etape === 6 ? '<span></span>' : `<button type="button" class="bouton petit" data-etape="${t.etape}">Aller à l'étape ${t.etape}</button>`;
}

// ---- « Voir la case » : on va à l'étape, la case vient au milieu de l'écran, en surbrillance, prête à être remplie.
const libelleVoir = (t) => (t.ouvrir ? 'Répondre' : !t.sel ? `Aller à l'étape ${t.etape}` : /^#ajout-/.test(t.sel[0]) ? 'Y aller' : t.sel.length > 1 ? 'Voir les cases' : 'Voir la case');
let surbrillance = [];
function marquerCases() {
  document.querySelectorAll('.a-voir').forEach((x) => x.classList.remove('a-voir'));
  let premiere = null;
  for (const sel of surbrillance) for (const el of document.querySelectorAll(sel)) {
    const cadre = el.type === 'radio' ? el.closest('fieldset') : el;
    cadre.classList.add('a-voir');
    const j = /^journal#(.+)\.\w+$/.exec(el.dataset.bind || '');
    if (j) document.querySelector(`[data-jl="${CSS.escape(j[1])}"]`)?.classList.add('a-voir');
    premiere = premiere || { el, cadre };
  }
  return premiere;
}
function montrerCase(t) {
  document.querySelectorAll('dialog[open]').forEach((x) => x.close());
  if (t.vue) return allerA(t.vue);
  if (t.logement) logementActif = t.logement;
  if (t.etape === 5) ouvrirTousLesMois(store.dossier.journal);
  if (t.etape === 5) filtres = { ...FILTRES_VIDES };   // une ligne filtrée resterait introuvable
  allerA(t.etape);
  if (t.ouvrir === 'reprise') { if (!$('#dlg-choix-reprise').open) $('#dlg-choix-reprise').showModal(); return; }
  surbrillance = t.sel || [];
  if (t.bien) ouvrirBien(t.bien, { sortie: /\.(sortie|prixSortie)"\]$/.test(t.sel[0]) });
  let p = marquerCases();
  if (!p) return;
  // Téléphone : la case est dans la fenêtre de la ligne. La première ligne en cause s'ouvre, les autres restent surlignées.
  const ligne = !p.el.getClientRects().length && /^journal#(.+)\.\w+$/.exec(p.el.dataset.bind || '');
  if (ligne) {
    ouvrirLigne(ligne[1]);
    const el = $('#dlg-jl').querySelector(`[data-bind="${CSS.escape(p.el.dataset.bind)}"]`);
    if (!el) return;
    p = { el, cadre: el };
  }
  p.cadre.scrollIntoView({ block: 'center' });
  p.el.focus({ preventScroll: true });
}

function vueControles() {
  const etat = etatDossier(resultat.controles);
  const libelle = { pret: 'Prêt à déclarer', a_revoir: 'À revoir', bloquant: 'À corriger' }[etat];
  const ordre = { alerte: 0, verifier: 1, ok: 2 };
  const cs = [...resultat.controles].sort((a, b) => ordre[a.niveau] - ordre[b.niveau]);
  const nb = (n) => resultat.controles.filter((c) => c.niveau === n).length;
  return entete('Vérifications', "L'appli relit tout votre dossier. Corrigez les alertes avant de déclarer. Relisez les points « à vérifier » : ils peuvent être normaux.") + `
  <div class="etat ${etat}"><span class="gros">${libelle}</span><span>${[[nb('alerte'), 'alerte à corriger', 'alertes à corriger'], [nb('verifier'), 'point à vérifier', 'points à vérifier'], [nb('ok'), 'contrôle bon', 'contrôles bons']].filter(([n]) => n).map(([n, s, p]) => `${n} ${n > 1 ? p : s}`).join(', ')}</span></div>
  <section class="carte">${cs.map((c) => `<div class="controle"><span class="niveau ${c.niveau}">${{ ok: 'OK', verifier: 'À vérifier', alerte: 'Alerte' }[c.niveau]}</span>
    <div><strong>${esc(c.titre)}</strong><p>${esc(c.detail)}</p></div>
    ${boutonControle(c)}</div>`).join('')}</section>` + navigation();
}

// Détail indicatif par logement (la liasse reste unique)
function blocDetailLogements() {
  const d = store.dossier;
  if (d.logements.length < 2) return '';
  const det = detailParLogement(d, resultat);
  return `<section class="carte"><div class="carte-tete"><h2>Détail par logement</h2><span class="note">Pour votre suivi : la liasse additionne tout</span></div>
    <div class="defile"><table class="grille par-logement"><thead><tr><th scope="col">Logement</th><th scope="col" class="num">Recettes</th><th scope="col" class="num">Dépenses</th><th scope="col" class="num">Amortissements</th><th scope="col" class="num">Solde</th></tr></thead>
    <tbody>${det.map((x) => `<tr><th scope="row">${esc(x.libelle)}</th><td class="num">${euros(x.recettes)}</td><td class="num">${euros(x.depenses)}</td><td class="num">${euros(x.dotations)}</td><td class="num">${euros(x.solde)}</td></tr>`).join('')}</tbody></table></div>
    <p class="note carte-corps">Les intérêts et l'assurance de l'emprunt (étape 4), les variations du bilan et les reports fiscaux restent communs : le total des soldes n'est donc pas le résultat de la liasse.</p></section>`;
}

// ---- déblocage (js/licence.js)
// Vente fermée (js/licence-cles.js) : tout est ouvert. Sinon la déclaration (liasse, PDF, FEC) et chaque option
// s'ouvrent avec un code lié au SIRET et à l'année. Le dossier, ses résultats et son enregistrement restent toujours
// accessibles sans payer.
const venteOuverte = venteActive(VENTE);
if (venteOuverte) { const a = $('#lien-renoncer'); a.href = adresseRenoncer(VENTE); a.parentElement.hidden = false; }
const construireAcces = (achetes, reste = {}) => ({
  ouvert: !estPayant(VENTE, 'declaration') || achetes.includes('declaration'),
  quittances: !estPayant(VENTE, 'quittances') || achetes.includes('quittances'),
  reference: '', raison: '', ...reste,
});
let acces = construireAcces([]);
let cleAcces = null;
function majAcces() {
  if (!venteOuverte) return;
  const { bien, annee, licences = [] } = store.dossier;
  const cle = JSON.stringify([bien.siret, annee, licences]);
  if (cle === cleAcces) return;
  cleAcces = cle;
  acces = construireAcces([]);
  Promise.all([reference(bien.siret, annee), ...licences.map((c) => verifierCode(c, { siret: bien.siret, annee, vente: VENTE }))]).then(([ref, ...codes]) => {
    if (cle !== cleAcces) return;   // autre dossier, ou SIRET corrigé entre-temps
    acces = construireAcces(codes.flatMap((v) => (v.ok ? v.produits : [])), { reference: ref, raison: codes.some((v) => v.ok) ? '' : codes.at(-1)?.raison || '' });
    rendre();
  }, () => {
    if (cle !== cleAcces) return;
    acces = construireAcces([], { raison: "Ce navigateur ne permet pas de vérifier un code. Ouvrez l'appli dans une version récente de Chrome, Edge, Firefox ou Safari." });
    rendre();
  });
}

/** Carte « Débloquer » : la même pour la déclaration (étape 7, formulaires) et pour l'option Quittances. */
function blocDeblocage(produit = 'declaration') {
  const d = store.dossier, P = VENTE.produits, prix = esc(prixDuJour(P[produit])), offre = phraseLancement(P[produit]);
  const declaration = produit === 'declaration';
  const pret = !declaration || etapeFaite(6, resultat);
  const titre = declaration ? `Débloquer la déclaration ${esc(d.annee)}` : `Option Quittances ${esc(d.annee)}`;
  const texte = declaration
    ? `Vous voyez un aperçu : le formulaire ${esc(FORMULAIRE_EXEMPLE)} est complet, les montants des autres sont cachés. Pour ${prix} €, vous avez toutes les cases, les PDF et le FEC de cette année. Vous pouvez corriger et réimprimer autant de fois que vous voulez.`
    : `Pour ${prix} €, l'option ouvre toutes les quittances de l'année ${esc(d.annee)} : les loyers à confirmer, la quittance en PDF, l'envoi au locataire et le suivi des envois.`;
  const suite = !acces.reference
    ? (acces.raison ? '' : '<p>Le code est lié à votre SIRET : indiquez-le d\'abord. <button type="button" class="bouton petit" data-etape="1">Aller à l\'étape 1</button></p>')
    : !enVente(VENTE, produit, d.annee) ? `<p><strong>La déclaration ${esc(d.annee)} n'est pas encore en vente.</strong> Elle le sera quand les formulaires officiels de l'année seront parus et vérifiés dans l'appli. En attendant, vous pouvez tout saisir.</p>`
    : !pret ? `<p>Pas encore terminé : ${esc(etapesOuvertes())}. Finissez avant de payer : vous achetez une déclaration prête à déposer. <button type="button" class="bouton petit" data-etape="6">Voir les vérifications</button></p>`
      : `<p>Référence de votre dossier : <strong class="ref-licence">${esc(afficherReference(acces.reference))}</strong></p>
      <p class="boutons"><a class="bouton plein" href="${esc(adressePaiement(VENTE, acces.reference, d.annee, produit))}" target="_blank" rel="noopener noreferrer">Payer ${prix} €</a></p>
      ${offre ? `<p class="note">${esc(offre)}</p>` : ''}
      <p class="aide">La page de paiement reçoit cette référence, calculée à partir de votre SIRET, et l'année. Jamais vos chiffres.${declaration && estPayant(VENTE, 'quittances') && enVente(VENTE, 'quittances', d.annee) && !acces.quittances ? ` Vous pourrez y ajouter l'option Quittances (${esc(prixDuJour(P.quittances))} €).` : ''}</p>`;
  return `<section class="carte deblocage" aria-labelledby="t-deblocage"><div class="carte-tete"><h2 id="t-deblocage">${titre}</h2></div>
    <div class="carte-corps"><p>${texte}</p>
    ${suite}
    <form id="form-licence" class="form-licence"><label for="licence-code">Votre code</label>
      <div class="ligne-licence champ"><input type="text" id="licence-code" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="LMNP1.…" ${acces.raison ? 'aria-invalid="true" aria-describedby="licence-message"' : ''}><button type="submit" class="bouton">Débloquer</button></div>
      <p class="licence-message" id="licence-message" role="status">${esc(acces.raison)}</p></form>
    <p><a href="${esc(adresseCodePerdu(VENTE))}" target="_blank" rel="noopener noreferrer">J'ai perdu mon code</a></p></div></section>`;
}

document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'form-licence') return;
  e.preventDefault();
  const colles = lireCodes($('#licence-code').value);
  const { bien, annee } = store.dossier;
  const generation = store.generation;
  const verifier = (c) => verifierCode(c, { siret: bien.siret, annee, vente: VENTE });
  const [lus, gardes] = await Promise.all([Promise.all(colles.map(verifier)), Promise.all(store.dossier.licences.map(async (c) => [c, await verifier(c)]))]);
  if (generation !== store.generation || bien.siret !== store.dossier.bien.siret || annee !== store.dossier.annee) return;
  // La liste est relue ici, après les vérifications : un autre code a pu être ajouté entre-temps.
  const L = store.dossier.licences;
  const bons = colles.filter((_, i) => lus[i].ok), nouveaux = bons.filter((c) => !L.includes(c));
  if (!nouveaux.length) {
    // Un code refusé n'est pas gardé dans le dossier, et ne remplace pas un code déjà enregistré.
    const m = $('#licence-message');
    if (m) m.textContent = bons.length ? 'Ce code est déjà enregistré dans votre dossier.' : lus[0].raison;
    $('#licence-code')?.setAttribute('aria-invalid', 'true');
    return;
  }
  // Seuls partent les codes non reconnus (clé remplacée). Un code d'une autre année ou d'un autre SIRET reste : il
  // resservira si l'année ou le SIRET revient. Au-delà de la limite, ceux-là partent en premier.
  const etat = new Map(gardes);
  const valables = L.filter((c) => { const v = etat.get(c); return !v || v.ok || v.authentique; });
  const utiles = valables.filter((c) => etat.get(c)?.ok !== false), autres = valables.filter((c) => !utiles.includes(c));
  const place = Math.max(0, MAX_CODES - utiles.length - nouveaux.length);
  store.dossier.licences = [...(place ? autres.slice(-place) : []), ...utiles, ...nouveaux].slice(-MAX_CODES);
  changer();
  const ouverts = [...new Set(lus.filter((v, i) => nouveaux.includes(colles[i])).flatMap((v) => v.produits))];
  const reste = colles.length - bons.length;
  toast(`Débloqué pour ${annee} : ${ouverts.map((p) => VENTE.produits[p].nom).join(', ')}. ${nouveaux.length > 1 ? 'Les codes sont gardés' : 'Le code est gardé'} dans votre dossier : enregistrez-le.${reste ? ` ${reste > 1 ? `${reste} autres codes collés ne sont` : 'Un autre code collé n\'est'} pas pour ce dossier : à coller dans le dossier de son année et de son SIRET.` : ''}`, { duree: reste ? 10000 : 6000 });
});

// ---- étape 7
function vueLiasse() {
  const d = store.dossier;
  const forms = [...new Set(resultat.liasse.map((l) => l.form))];
  if (!forms.includes(ongletLiasse)) ongletLiasse = forms[0];
  const lignes = resultat.liasse.filter((l) => l.form === ongletLiasse);
  const faites = resultat.liasse.filter((l) => caseFaite(d, l)).length;
  const changees = resultat.liasse.filter((l) => caseChangee(d, l));
  const etat = etatDossier(resultat.controles);
  const v = resultat.valeurs;
  const masque = !acces.ouvert && ongletLiasse !== FORMULAIRE_EXEMPLE;
  const val = (x) => (masque ? '•••' : typeof x === 'number' ? new Intl.NumberFormat('fr-FR').format(x) : esc(x));
  return entete('Liasse à recopier', "Suivez le guide ci-dessous et recopiez chaque case sur impots.gouv.fr. Une case à 0 reste vide. Cochez au fur et à mesure.") + `
  ${etat === 'bloquant' ? '<div class="etat bloquant"><span>Il reste des alertes : corrigez-les à l\'étape 6 avant de déclarer.</span></div>'
    : etapeFaite(6, resultat) ? '' : `<div class="etat a_revoir"><span>Pas encore terminé : ${esc(etapesOuvertes())}. À finir avant de déclarer.</span></div>`}
  ${encartBudget()}
  ${changees.length ? `<div class="etat a_revoir" role="status"><span>${pl(changees.length, 'case a changé', 'cases ont changé')} depuis que vous ${changees.length > 1 ? 'les avez recopiées' : "l'avez recopiée"} (${[...new Set(changees.map((l) => l.form))].map(esc).join(', ')}) : corrigez sur impots.gouv.fr, puis recochez.</span></div>` : ''}
  <div class="tuiles">
    <div class="tuile"><p>Résultat comptable</p><strong>${euros(v.r310)}</strong></div>
    <div class="tuile"><p>Résultat fiscal</p><strong>${v.rf < 0 ? 'Déficit ' + euros(-v.rf) : euros(v.rf)}</strong></div>
    <div class="tuile"><p>Cases recopiées</p><strong>${faites} sur ${resultat.liasse.length}</strong></div>
  </div>
  ${acces.ouvert ? '' : blocDeblocage()}
  ${blocDetailLogements()}
  ${guideDepot(d, resultat, { masque: !acces.ouvert })}
  <div class="onglets" role="tablist" aria-label="Formulaires">${forms.map((f) => `<button type="button" role="tab" aria-selected="${f === ongletLiasse}" data-onglet="${esc(f)}">${esc(f)}</button>`).join('')}</div>
  <section class="carte" role="tabpanel" aria-label="${esc(ongletLiasse)}"><div class="defile"><table class="grille liasse"><thead><tr><th scope="col">Fait</th><th scope="col">Case</th><th scope="col">Libellé du formulaire</th><th scope="col" class="num">À saisir</th><th scope="col">Ce que ça veut dire</th></tr></thead><tbody>
  ${lignes.map((l) => { const k = cleLiasse(l), ok = caseFaite(d, l), avant = caseChangee(d, l) && !masque ? d.liasseFaites[k] : ''; return `<tr class="${ok ? 'fait' : ''}"><td><input type="checkbox" data-liasse="${esc(k)}" ${ok ? 'checked' : ''} aria-label="Case ${esc(l.case)} recopiée"></td><td class="case-num">${esc(l.case)}</td><td>${esc(l.label.replace(' — ', ' : '))}</td><td class="valeur">${val(l.valeur)}${Number.isFinite(l.valeur) && !masque ? `<button type="button" class="bouton petit btn-copie" data-copie="${l.valeur}" aria-label="Copier ${esc(l.case)} : ${val(l.valeur)}">Copier</button>` : ''}</td><td class="note">${esc(masque ? String(l.aide).replace(/[-−]?\d[\d\s]*(,\d+)?\s?€/g, '••• €') : l.aide)}${avant ? `<br><strong>Montant changé : vous aviez recopié ${esc(avant)}.</strong>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div></section>
  <section class="carte fec-carte"><div class="carte-tete"><h2>Fichier des écritures comptables (FEC)</h2>${acces.ouvert ? '<button type="button" class="bouton" id="telecharger-fec">Télécharger le FEC</button>' : '<span class="note">Après le paiement</span>'}</div>
    <p class="aide carte-corps">C'est votre comptabilité au format officiel. Gardez-le avec votre liasse : l'administration peut le demander en cas de contrôle. Il ne s'envoie pas avec la déclaration.</p>
    <div class="carte-corps fec-message" id="fec-message" role="status" hidden></div></section>
  <div class="navigation nav-bas"><button type="button" class="bouton" data-etape="6">Vérifications</button>${acces.ouvert ? '<button type="button" class="bouton plein" data-vue="formulaires">La liasse en PDF</button>' : ''}</div>`;
}

// FEC : produit seulement si le dossier est prêt ; sinon, la raison est dite. Messages écrits par textContent.
function telechargerFEC() {
  if (!acces.ouvert) return;
  const zone = $('#fec-message');
  let f;
  const dire = (titre, liste, classe) => {
    zone.hidden = false;
    zone.className = `carte-corps fec-message ${classe}`;
    zone.replaceChildren();
    const p = document.createElement('p');
    p.textContent = titre;
    zone.append(p);
    if (liste.length) {
      const ul = document.createElement('ul');
      for (const x of liste) { const li = document.createElement('li'); li.textContent = x; ul.append(li); }
      zone.append(ul);
    }
  };
  try { f = genererFEC(store.dossier); } catch (e) {
    console.error(e);
    return dire('Le FEC n\'a pas pu être produit : une incohérence a été détectée dans le dossier. Rien n\'a été téléchargé ; signalez-nous ce dossier.', [], 'encart jaune');
  }
  if (!f.ok) return dire('Le FEC n\'est pas encore prêt :', f.erreurs, 'encart jaune');
  const url = URL.createObjectURL(new Blob([f.texte], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = f.nomFichier; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  dire(`FEC téléchargé : ${f.nomFichier} (${f.ecritures.length} écritures). Ses totaux correspondent à votre liasse.`, f.avertissements, 'encart');
}

const VUES = [null, vueBien, vueReprise, vueImmos, vueEmprunt, vueJournal, vueControles, vueLiasse];

// ---------------------------------------------------------------- tableaux plus larges que l'écran
// La première colonne reste en place (css) ; un bord estompé et une phrase disent qu'il y a une suite à droite.
function bordsTableau(z) {
  const reste = z.scrollWidth - z.clientWidth - z.scrollLeft;
  z.classList.toggle('large', z.scrollWidth - z.clientWidth > 2);
  z.classList.toggle('suite', reste > 2);
  z.classList.toggle('glisse', z.scrollLeft > 2);
}
document.addEventListener('scroll', (e) => { if (e.target.classList?.contains('defile')) bordsTableau(e.target); }, { capture: true, passive: true });
const tailles = new ResizeObserver((L) => { for (const x of L) bordsTableau(x.target); });
const nouveauxTableaux = () => document.querySelectorAll('.defile:not([data-suivi])').forEach((z) => { z.dataset.suivi = '1'; tailles.observe(z); });
new MutationObserver(nouveauxTableaux).observe(document.body, { childList: true, subtree: true });
typographie();

// ---------------------------------------------------------------- fil d'étapes
// Outils : les cartes de « Ma boîte à outils », et la barre en haut des écrans d'outils.
const OUTILS_BOITE = [
  ['quittances', 'Quittances', 'Locataire, bail, quittances'],
  ['recurrences', 'Récurrences', 'Ce qui revient chaque mois'],
  ['justificatifs', 'Justificatifs', 'Factures et quittances'],
  ['annee', 'Année suivante', 'Reprise des soldes'],
  ['categories', 'Catégories', 'Aide-mémoire du journal'],
  ['pense-bete', 'Pense-bête', 'Ce qu\'il ne faut pas oublier'],
];
// Téléphone : une petite maison à la place de « Tableau de bord ».
const RETOUR = '<button type="button" class="fil-retour" data-vue="accueil"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg><span>Tableau de bord</span></button>';
/** Sur un outil, la barre montre les outils : boutons sur ordinateur, liste à ouvrir sur téléphone. */
function filOutils(mod) {
  const boutons = OUTILS_BOITE.map(([id, t]) => `<button type="button" class="fil-outil${id === mod.id ? ' ici' : ''}" data-vue="${id}" ${id === mod.id ? 'aria-current="page"' : ''}>${esc(t)}</button>`).join('');
  return `<div class="m-accueil fil-accueil"><nav class="fil heros fil-des-outils" aria-label="Outils">${RETOUR}
    <div class="fil-outils" role="group" aria-label="Les outils">${boutons}</div>
    <details class="fil-outils-tel"><summary><span class="sr-only">Changer d'outil. Vous êtes dans </span><span class="fil-tel-nom">${esc(mod.titre)}</span></summary><div class="fil-outils-liste">${boutons}</div></details></nav></div>`;
}
function filEtapes(mod) {
  if (mod && OUTILS_BOITE.some(([id]) => id === mod.id)) return filOutils(mod);
  const n = mod ? 7 : etape;   // « La liasse en PDF » fait partie de l'étape 7
  // Ordinateur et téléphone : « Étape 3 sur 7 » s'ouvre sur la liste, avec les noms et ce qui est fait ; sept traits montrent l'avancement.
  // Le nom de l'étape en cours ne s'écrit dans la barre que sur ordinateur (sur téléphone, c'est déjà le titre, juste dessous).
  const lignes = ETAPES.map((e) => {
    const faite = etapeFaite(e.n, resultat);
    return `<button type="button" class="fil-etape${e.n === n ? ' ici' : ''}${faite ? ' faite' : ''}" data-etape="${e.n}" ${e.n === n ? 'aria-current="step"' : ''}><span class="fil-etape-n" aria-hidden="true">${e.n}</span><span>${esc(e.titre)}</span>${faite ? '<span class="fil-etape-ok">Fait</span>' : ''}</button>`;
  }).join('');
  const tel = `<details class="fil-outils-tel"><summary><span class="fil-tel-nom">Étape ${n} sur 7<span class="fil-tel-titre"> · ${esc(ETAPES[n - 1].titre)}</span></span><span class="sr-only">, choisir une autre étape</span></summary><div class="fil-etapes-liste">${lignes}</div></details>
    <div class="fil-traits" aria-hidden="true">${ETAPES.map((e) => `<i class="${e.n === n ? 'ici' : ''}${etapeFaite(e.n, resultat) ? ' faite' : ''}"></i>`).join('')}</div>`;
  // Sur ordinateur, à droite : valider l'étape, puis passer à la suivante (sur téléphone, les boutons du bas).
  const suite = mod ? '<button type="button" class="bouton citron fil-suivant" data-etape="7">Retour à l\'étape 7</button>' : etape < 7
    ? `<button type="button" class="bouton citron fil-suivant" data-suivante="${etape + 1}" ${etapeFaite(etape, resultat) ? `aria-label="Étape suivante : ${esc(ETAPES[etape].titre)}">Étape suivante` : '>Valider cette étape'}</button>`
    : acces.ouvert ? '<button type="button" class="bouton citron fil-suivant" data-vue="formulaires">La liasse en PDF</button>' : '';
  return `<div class="m-accueil fil-accueil"><nav class="fil heros fil-des-etapes" aria-label="Étapes">${RETOUR}
    ${tel}${suite}</nav></div>`;
}

// ---------------------------------------------------------------- bulles d'aide « ? »
let nBulle = 0;
/** Un écran redessiné (case remplie juste avant) ne doit pas refermer la bulle qu'on vient d'ouvrir : à appeler avant, puis après le dessin. */
function garderBulle(racine) {
  const cle = (b) => b.getAttribute('aria-label'), toutes = () => [...racine.querySelectorAll('.bulle-btn, .titre-q')];
  const b = toutes().find((x) => x.getAttribute('aria-expanded') === 'true');
  if (!b) return () => {};
  const nom = cle(b), rang = toutes().filter((x) => cle(x) === nom).indexOf(b);
  return () => {
    const n = toutes().filter((x) => cle(x) === nom)[rang];
    if (n) { n.setAttribute('aria-expanded', 'true'); placerBulle(n); }
  };
}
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
    // Hors de l'ordre de Tab : on passe d'une case à la suivante sans s'arrêter sur « ? ». L'aide reste lue par les
    // lecteurs d'écran (rattachée à la case) et s'ouvre à la souris ou au doigt.
    btn.tabIndex = -1;
    const saisie = champEl.querySelector('input, select, textarea');
    if (saisie) saisie.setAttribute('aria-describedby', [saisie.getAttribute('aria-describedby'), id].filter(Boolean).join(' '));
    const bulle = document.createElement('div');
    bulle.className = 'bulle';
    bulle.id = id;
    bulle.setAttribute('role', 'tooltip');
    bulle.innerHTML = span.innerHTML; // texte écrit par l'appli, déjà échappé
    tete.append(btn, bulle);
    span.remove();
  });
}
/** La bulle s'ouvre au-dessus de son « ? », pointe dessus et ne cache pas la case à remplir. Sans place au-dessus : à droite du « ? », ou dessous. */
function placerBulle(b) {
  const bulle = b.matches('.titre-q') ? b.querySelector('.titre-bulle') : b.nextElementSibling;
  if (!bulle || !bulle.offsetWidth) return;
  bulle.classList.remove('dessous');
  const cadre = b.closest('dialog')?.getBoundingClientRect() || { left: 0, right: document.documentElement.clientWidth, top: 0 };
  // Au-dessus du nom de la case, même quand il tient sur deux lignes : jamais dessus.
  const q = b.getBoundingClientRect(), haut = b.matches('.titre-q') ? q.top : Math.min(q.top, b.parentElement.getBoundingClientRect().top + 3), w = bulle.offsetWidth, h = bulle.offsetHeight, base = bulle.offsetParent.getBoundingClientRect();
  const milieu = q.left + q.width / 2;
  const x = Math.max(cadre.left + 10, Math.min(milieu - 28, cadre.right - 10 - w));
  const dessous = b.matches('.titre-q') || haut - h - 10 < cadre.top + 4;
  bulle.classList.toggle('dessous', dessous);
  bulle.style.left = `${x - base.left}px`;
  bulle.style.top = `${(dessous ? q.bottom + 9 : haut - h - 9) - base.top}px`;
  bulle.style.visibility = 'visible';
  bulle.style.setProperty('--pointe', `${Math.max(8, Math.min(w - 20, milieu - x - 6))}px`);
}
for (const ev of ['pointerover', 'focusin']) document.addEventListener(ev, (e) => { const b = e.target.closest?.('.bulle-btn, .titre-q'); if (b) placerBulle(b); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('.bulle-btn, .titre-q');
  document.querySelectorAll('.bulle-btn[aria-expanded="true"], .titre-q[aria-expanded="true"]').forEach((x) => { if (x !== b) x.setAttribute('aria-expanded', 'false'); });
  if (b) { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); placerBulle(b); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.bulle-btn[aria-expanded="true"], .titre-q[aria-expanded="true"]').forEach((x) => x.setAttribute('aria-expanded', 'false')); });

// ---------------------------------------------------------------- bandeaux d'avis (au-dessus de la page)
// Construits par le DOM (textContent), sans innerHTML : leur texte peut citer une valeur lue dans un fichier.
function bandeauAvis(classe, titre, lignes, boutons) {
  const boite = document.createElement('div');
  boite.className = 'avis ' + classe;
  boite.setAttribute('role', classe === 'bloquant' ? 'alert' : 'status');
  const texte = document.createElement('div');
  const t = document.createElement('strong');
  t.textContent = titre;
  texte.append(t);
  if (lignes.length === 1) { const p = document.createElement('p'); p.textContent = lignes[0]; texte.append(p); }
  else if (lignes.length) { const ul = document.createElement('ul'); for (const l of lignes) { const li = document.createElement('li'); li.textContent = l; ul.append(li); } texte.append(ul); }
  const actions = document.createElement('div');
  actions.className = 'avis-actions';
  for (const [libelle, action, id] of boutons) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bouton petit'; b.textContent = libelle;
    if (id) b.id = id;
    b.addEventListener('click', action);
    actions.append(b);
  }
  boite.append(texte, actions);
  return boite;
}

function rendreAvis() {
  const zone = $('#avis-zone');
  if (!zone) return;
  const bandeaux = [];
  if (store.avis && store.avis.length) {
    bandeaux.push(bandeauAvis('a_revoir', 'À lire : ce dossier a été corrigé à l\'ouverture', store.avis,
      [['J\'ai compris', () => { store.avis = []; rendre(); }, 'avis-compris']]));
  }
  // Autre onglet de l'appli : une seule copie de travail pour tous les onglets, il faut le savoir.
  if (store.autreOnglet === 'modifie') {
    bandeaux.push(bandeauAvis('bloquant', 'Un autre onglet vient de modifier la copie de travail de ce navigateur',
      ['Les onglets de LMNP pas à pas partagent une seule copie de travail. Si vous rechargez cette page, c\'est le dossier de l\'autre onglet qui s\'affichera. Enregistrez ce dossier dans son fichier pour ne rien perdre, et travaillez dans un seul onglet.'],
      [['Garder ce dossier-ci', () => { ecrireCopie(); oublierAutreOnglet(); }, 'onglet-garder'],
        ['Afficher celui de l\'autre onglet', () => { if (!store.modifie || confirm('Ce dossier a des modifications non enregistrées dans votre fichier : elles seront perdues. Afficher quand même le dossier de l\'autre onglet ?')) { store.modifie = false; location.reload(); } }, 'onglet-recharger']]));
  } else if (store.autreOnglet === 'efface') {
    bandeaux.push(bandeauAvis('bloquant', 'La copie de travail a été effacée depuis un autre onglet',
      ['Cet onglet affiche encore le dossier. Sur un ordinateur partagé, fermez-le, ou choisissez Dossier, « Ordinateur partagé… », puis « Tout effacer maintenant ». Sinon, enregistrez ce dossier dans son fichier.'],
      [['J\'ai compris', () => oublierAutreOnglet(), 'onglet-compris']]));
  } else if (store.autreOnglet === 'ouvert') {
    bandeaux.push(bandeauAvis('a_revoir', 'LMNP pas à pas est ouvert dans un autre onglet de ce navigateur',
      ['Les deux onglets partagent une seule copie de travail : le dernier qui modifie l\'emporte. Travaillez dans un seul onglet, ou enregistrez chaque dossier dans son fichier.'],
      [['J\'ai compris', () => oublierAutreOnglet(), 'onglet-compris']]));
  }
  zone.replaceChildren(...bandeaux);
  zone.hidden = bandeaux.length === 0;
}

// ---------------------------------------------------------------- ce que le navigateur garde
/** Le dossier affiché n'a été ni ouvert depuis un fichier ni enregistré pendant cette visite, et il n'est pas vide. */
function jamaisEnregistreIci() {
  if (store.nomFichier || store.derniereSauvegarde) return false;
  return JSON.stringify(store.dossier) !== JSON.stringify(dossierVide(store.dossier.annee));
}

function majConfidentialite() {
  const garde = copieNavigateur();
  $('#etat-copie').textContent = garde || store.auto ? '' : 'Rien n\'est gardé dans ce navigateur : enregistrez votre fichier avant de fermer.';
  $('#btn-confid-mode').hidden = estProtege();
  if (estProtege()) { $('#confid-etat').textContent = 'Votre dossier a un mot de passe : ce navigateur n\'en garde aucune copie.'; return; }
  $('#confid-etat').textContent = garde ? 'Réglage actuel : ce navigateur garde une copie de travail.' : 'Réglage actuel : ce navigateur ne garde rien.';
  $('#btn-confid-mode').textContent = garde ? 'Ne rien garder dans ce navigateur' : 'Garder une copie dans ce navigateur';
}

/** Active ou coupe la copie de travail du navigateur. Couper efface aussi l'accès mémorisé au dossier des justificatifs. */
async function reglerCopie(garder) {
  choisirCopieNavigateur(garder);
  if (garder) ecrireCopie();
  else {
    // Sans copie, un dossier jamais enregistré dans un fichier n'existe plus que dans cet onglet : le signaler à la fermeture.
    if (jamaisEnregistreIci()) store.modifie = true;
    await oublierTout();
  }
  rendre();
}

/** Efface tout ce que l'appli garde dans ce navigateur, puis recharge la page pour vider aussi la mémoire des écrans. */
async function effacerNavigateur() {
  const perdu = (store.modifie && !store.auto) || jamaisEnregistreIci();
  const msg = (perdu
    ? 'Ce dossier a des modifications qui ne sont pas enregistrées dans un fichier : elles seront perdues.\n\n'
    : '')
    + 'Effacer de ce navigateur le dossier affiché, sa copie de travail, vos réglages et l\'accès mémorisé au dossier des justificatifs ?\n\n'
    + 'Les fichiers enregistrés sur l\'ordinateur (dossier .lmnp, quittances, justificatifs, téléchargements) ne sont pas supprimés. À faire sur un ordinateur partagé, avant de partir.';
  if (!confirm(msg)) return false;
  effacerStockage();
  await oublierTout();
  store.modifie = false;          // pas d'avertissement « modifications non enregistrées » au rechargement
  noterEffacement();
  history.replaceState(null, '', '#vue-accueil');
  location.reload();              // seul moyen sûr de vider l'état gardé en mémoire par chaque écran
  return true;
}

// ---------------------------------------------------------------- rendu global
let generationVue = store.generation;
function rendre() {
  // Autre dossier : rien de ce qu'un écran avait retenu du précédent ne doit rester —
  // soldes lus dans un fichier N−1, dossier N+1 en attente, quittance en cours, filtres, saisies refusées.
  if (generationVue !== store.generation) {
    generationVue = store.generation;
    adresseEnCours.clear();
    messageAccueil = null;
    filtres = { ...FILTRES_VIDES }; menuColonne = null;
    ongletLiasse = '2033-B';
    oublierMois();
    for (const m of MODULES) if (typeof m.reinitialiser === 'function') m.reinitialiser();
  }
  resultat = calculer(store.dossier);
  majAcces();
  const actif = document.activeElement;
  // On garde aussi ce qui est en cours de frappe dans la case active (pas encore validé) : sinon un redessin le perdrait.
  const enFrappe = actif && actif.tagName === 'INPUT' && !['checkbox', 'radio', 'file'].includes(actif.type);
  const focus = actif && (actif.dataset.bind || actif.id) ? { bind: actif.dataset.bind, radio: actif.type === 'radio' ? actif.value : null, id: actif.id, debut: actif.selectionStart, fin: actif.selectionEnd, valeur: enFrappe ? actif.value : null, defaut: enFrappe ? actif.defaultValue : null } : null;
  const mod = vue && MODULES.find((m) => m.id === vue);
  document.body.classList.toggle('vue-accueil', vue === 'accueil');
  document.body.classList.toggle('vue-etape', !vue);   // étape : toute la largeur
  const rouvrirBulle = garderBulle($('#principal'));
  $('#principal').innerHTML = (vue === 'accueil' ? '' : filEtapes(mod)) + (mod ? mod.rendre(ctx) : VUES[etape]());
  bullesAide($('#principal'));
  rouvrirBulle();
  // Titre de l'onglet : l'étape ou l'outil en cours (pratique avec plusieurs onglets, lu par les lecteurs d'écran).
  document.title = `${vue === 'accueil' ? 'Tableau de bord' : mod ? mod.titre : `Étape ${etape} · ${ETAPES[etape - 1].titre}`} — LMNP pas à pas`;
  rendreEtapes();
  // Étapes 1 à 5 : ce qui manque est dit par la fenêtre « Valider cette étape », avec un bouton vers la case ; tout se relit à l'étape 6.
  $('#aside').innerHTML = mod?.aside ? mod.aside(ctx) : '';
  $('#dossier-nom').textContent = `Déclaration ${store.dossier.annee} · ${nomLoueur(store.dossier.bien) || 'Nouveau dossier'}`;
  $('#btn-enregistrer').classList.toggle('modifie', store.modifie);
  const heure = store.derniereSauvegarde ? store.derniereSauvegarde.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  // La disquette dit aussi quand a eu lieu le dernier enregistrement (infobulle et lecteurs d'écran).
  const etatDisquette = store.modifie ? 'modifications non enregistrées' : (heure ? `dernier enregistrement à ${heure}` : 'rien à enregistrer');
  $('#btn-enregistrer').title = `Enregistrer sur mon ordinateur (${etatDisquette})`;
  $('#btn-enregistrer').setAttribute('aria-label', `Enregistrer sur mon ordinateur, ${etatDisquette}`);
  // Mêmes mots partout : « À enregistrer » ou « Enregistré dans… ».
  $('#etat-sauvegarde').textContent = store.erreurAuto
    || (store.modifie ? (store.auto ? 'Enregistrement…' : `À enregistrer${store.nomFichier && !store.telecharge ? ` dans ${store.nomFichier}` : ''} : cliquez sur la disquette, en haut à droite.`)
    : heure ? `Enregistré dans ${store.nomFichier} à ${heure}${store.telecharge ? ' (dans vos téléchargements)' : ''}.` : store.nomFichier ? `${store.nomFichier} est ouvert.` : '');
  $('#etat-sauvegarde').classList.toggle('alerte-sauvegarde', !!store.erreurAuto);
  rendreAvis();
  majConfidentialite();
  if (focus) {
    const el = focus.bind ? document.querySelector(`[data-bind="${CSS.escape(focus.bind)}"]${focus.radio === null ? '' : `[value="${CSS.escape(focus.radio)}"]`}`) : document.getElementById(focus.id);
    if (el && el !== document.activeElement) {
      // Valeur tapée mais pas encore validée : on la remet (le « change » partira normalement à la sortie de la case).
      if (focus.valeur !== null && focus.valeur !== focus.defaut && el.tagName === 'INPUT') el.value = focus.valeur;
      el.focus({ preventScroll: true });
      if (typeof focus.debut === 'number' && typeof el.setSelectionRange === 'function') { try { el.setSelectionRange(focus.debut, focus.fin); } catch { /* champ sans curseur (date, nombre) */ } }
    }
  }
  if (surbrillance.length) marquerCases();
  placerMenuColonne();
}

const hashEcran = () => (vue ? '#vue-' + vue : '#etape-' + etape);
if (!location.hash) history.replaceState({ ecran: true }, '', hashEcran());   // le premier écran a aussi son adresse : on peut y revenir
function allerA(n) {
  surbrillance = [];
  if (n !== 'accueil') messageAccueil = null;
  const bail = n === 'reglages';
  if (bail) { demanderBail(); n = 'quittances'; }
  if (typeof n === 'string' && !/^\d$/.test(n)) vue = n;
  else { vue = null; etape = borneEtape(n); }
  // Chaque écran entre dans l'historique : le bouton retour du navigateur (ou du téléphone) revient à l'écran d'avant.
  if (location.hash !== hashEcran()) history.pushState({ ecran: true }, '', hashEcran());
  rendre();
  window.scrollTo({ top: 0 });
  $('#principal').focus({ preventScroll: true });
  if (bail) { $('#carte-bail summary').focus({ preventScroll: true }); $('#carte-bail').scrollIntoView({ block: 'start' }); }
  proposerReprise();
}

// ---------------------------------------------------------------- événements
// Filtres du journal (étape 5) : ils ne touchent pas au dossier, seulement à l'affichage.
const CHAMPS_FILTRE = { 'f-rech': 'texte', 'f-type': 'type', 'f-mois': 'mois', 'f-justif': 'justif', 'f-tri': 'tri' };
function majFiltre(e) {
  const cle = CHAMPS_FILTRE[e.target.id];
  if (!cle || !e.target.closest('#filtres-journal')) return false;
  filtres = nettoyerFiltres({ ...filtres, [cle]: e.target.value });
  rendre();
  return true;
}
document.addEventListener('input', (e) => { if (e.target.id === 'f-rech') majFiltre(e); else if (e.target.id === 'fc-texte') majColonne(e.target); });
/**
 * Place le menu de colonne ouvert sous son bouton. Il s'affiche dans la couche du dessus du navigateur (popover) : ni les
 * bandeaux des mois, ni les colonnes figées, ni la bulle d'aide ne peuvent passer devant lui.
 */
function placerMenuColonne() {
  const f = menuColonne && document.querySelector(`.th-f[data-col="${menuColonne}"][open]`);
  if (!f) { defilementMenu = { col: null, haut: 0 }; return; }
  const m = f.querySelector('.th-menu'), b = f.querySelector('summary').getBoundingClientRect();
  if (!b.width) return;
  if (m.showPopover && !m.matches(':popover-open')) m.showPopover();
  if (defilementMenu.col !== menuColonne) defilementMenu = { col: menuColonne, haut: 0 };
  const garde = defilementMenu.haut;
  m.style.left = `${Math.round(Math.max(8, Math.min(b.left, window.innerWidth - m.offsetWidth - 8)))}px`;
  // Pas assez de place dessous : le menu s'ouvre au-dessus du bouton. Bouton sorti de l'écran : le menu reste au bord, entier.
  const H = window.innerHeight, bas = Math.min(Math.max(b.bottom, 4), H - 4), sommet = Math.min(Math.max(b.top, 4), H - 4);
  const dessous = H - bas - 16, dessus = sommet - 16;
  m.style.maxHeight = '';
  const haut = m.scrollHeight + m.offsetHeight - m.clientHeight, versLeBas = dessous >= Math.min(haut, 320) || dessous >= dessus;
  const place = Math.min(haut, Math.max(160, versLeBas ? dessous : dessus));
  m.style.top = `${Math.round(Math.max(8, Math.min(versLeBas ? bas + 4 : sommet - 4 - place, H - place - 8)))}px`;
  m.style.maxHeight = `${Math.round(place)}px`;
  m.scrollTop = garde;
  defilementMenu.haut = garde;
}
function fermerMenus() {
  menuColonne = null;
  defilementMenu = { col: null, haut: 0 };
  for (const f of document.querySelectorAll('.th-f[open]')) { const m = f.querySelector('.th-menu'); if (m.hidePopover && m.matches(':popover-open')) m.hidePopover(); f.open = false; }
}
window.addEventListener('resize', placerMenuColonne);
document.addEventListener('scroll', (e) => {
  // Défiler DANS le menu ne le replace pas (il remonterait tout seul) : on retient seulement où il en est.
  if (e.target.classList?.contains('th-menu')) { if (e.target.closest('.th-f')?.dataset.col === menuColonne) defilementMenu = { col: menuColonne, haut: e.target.scrollTop }; return; }
  placerMenuColonne();
}, { capture: true, passive: true });
/** Menus de colonne (ordinateur) : le menu reste ouvert, la case garde le curseur. */
function majColonne(el) {
  const f = el.closest('.th-f'), col = f?.dataset.col;
  if (!col) return false;
  const v = {};
  if (el.id === 'fc-mois') v.mois = el.value;
  else if (el.id === 'fc-texte') v.texte = el.value;
  else if (el.name === 'fc-poste') { const cases = [...f.querySelectorAll('[name="fc-poste"]')], cochees = cases.filter((c) => c.checked).map((c) => c.value); v.postes = cochees.length === cases.length ? [] : cochees.length ? cochees : ['\u0000']; }
  else if (el.id === 'fc-min' || el.id === 'fc-max') v[el.id.slice(3)] = lireNombre(el.value) ?? '';
  else if (el.name === 'fc-justif') v.justif = el.value;
  else if (el.name === 'fc-type') v.type = el.value;
  else return false;
  filtres = nettoyerFiltres({ ...filtres, ...v });
  menuColonne = col;
  const id = el.id, pos = el.selectionStart;
  rendre();
  const x = document.getElementById(id);
  if (x) { x.focus({ preventScroll: true }); if (pos !== null && x.setSelectionRange && x.type !== 'number') try { x.setSelectionRange(pos, pos); } catch { /* case sans curseur */ } }
  return true;
}
document.addEventListener('click', (e) => {
  const s = e.target.closest('.th-f-bouton');
  if (s) {
    // Ouverture faite ici, d'un coup : le menu n'apparaît jamais à moitié placé.
    e.preventDefault();
    const f = s.parentElement, ouvrir = !f.open;
    fermerMenus();
    if (ouvrir) { menuColonne = f.dataset.col; f.open = true; placerMenuColonne(); }
    return;
  }
  // Un bouton du menu redessiné n'est plus dans la page : ce n'est pas un clic à côté.
  if (menuColonne && e.target.isConnected && !e.target.closest('.th-f')) fermerMenus();
});
// Quitter le menu avec la touche Tab le ferme aussi.
document.addEventListener('focusin', (e) => { if (menuColonne && !e.target.closest('.th-f')) fermerMenus(); });
// Échap ferme le menu de colonne (avant que la case de recherche ne se vide, comme le font certains navigateurs).
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuColonne) { e.preventDefault(); e.stopPropagation(); const f = document.querySelector(`.th-f[data-col="${menuColonne}"]`); fermerMenus(); f?.querySelector('summary').focus(); } }, true);
// Un clic (ou Entrée) sur un mois : son état est retenu. « toggle » ne convient pas : il part aussi quand l'écran se redessine.
document.addEventListener('click', (e) => { const m = e.target.closest('.jl-mois')?.parentElement; if (m && !filtresActifs(filtres)) retenirMois(m.dataset.mois, !m.open); });
document.addEventListener('submit', (e) => { if (e.target.id === 'filtres-journal') e.preventDefault(); }, true);
function montantValide(el) {
  const v = lireNombre(el.value);
  if (v === null || typeof v === 'number') {
    el.removeAttribute('aria-invalid');
    if (typeof v === 'number' && pointDeMilliers(el.value)) toast(`« ${el.value.trim()} » lu comme ${euros(v, 2)}.`);
    return true;
  }
  el.setAttribute('aria-invalid', 'true');
  toast(`« ${String(v).slice(0, 30)} » n'est pas un montant : tapez des chiffres, par exemple 1 550,50. Rien n'a été enregistré.`);
  return false;
}

document.addEventListener('change', (e) => {
  saisieEnCours = true;
  try { surChangement(e); } finally { saisieEnCours = false; }
});
// Date tapée au clavier : le navigateur prévient à chaque chiffre de l'année (0002, 0020, 0202, 2023). On n'enregistre pas une
// année à moitié tapée, et on ne redessine rien tant que le curseur est dans la case : sinon il repart au jour.
let dateTapee = null, dateGardee = '';   // la case, et la dernière valeur déjà prise en compte
const suivie = (el) => !!(el.dataset.bind || el.dataset.reglage || el.id === 'rec-limite');
const dateIncomplete = (el) => el.validity.badInput || (el.value !== '' && !/^(19|20)\d\d-/.test(el.value));
const enTrainDeDater = () => !!dateTapee && document.activeElement === dateTapee;
document.addEventListener('keydown', (e) => {
  const el = e.target;
  if (el.type !== 'date' || !suivie(el) || el === dateTapee || ['Tab', 'Escape', 'Enter', 'Shift'].includes(e.key)) return;
  dateTapee = el; dateGardee = el.value;
}, true);
document.addEventListener('focusout', (e) => {
  const el = e.target;
  if (el !== dateTapee) return;
  dateTapee = null;
  if (dateIncomplete(el)) { dessinEnAttente = true; toast('Date incomplète : tapez le jour, le mois et les quatre chiffres de l\'année, par exemple 15/03/2023.'); }
  else if (el.value !== dateGardee) { saisieEnCours = true; try { surChangement({ target: el }); } finally { saisieEnCours = false; } }   // date effacée, ou tapée sans dernier « change »
  if (dessinEnAttente) dessinerBientot();
}, true);
/** Redessine une fois le curseur posé, et jamais entre l'appui et le relâchement d'un bouton. */
function dessinerBientot() {
  dessinEnAttente = true;
  if (!boutonEnfonce) setTimeout(() => { if (dessinEnAttente && !boutonEnfonce && !enTrainDeDater()) { dessinEnAttente = false; rendre(); planifierReprise(); } }, 0);
}
function surChangement(e) {
  const el = e.target;
  // Pendant la frappe, l'élément actif peut être « body » le temps que le navigateur passe du mois au jour : on compare la case.
  if (el === dateTapee) { if (dateIncomplete(el) || el.id === 'rec-limite') return; dateGardee = el.value; }
  surbrillance = surbrillance.filter((x) => !el.matches(x));   // case remplie : elle n'est plus à chercher
  if (el.id === 'jl-case-revoir') { filtres = nettoyerFiltres({ ...filtres, revoir: el.checked ? 'oui' : '' }); rendre(); return; }
  if (CHAMPS_FILTRE[el.id] && el.id !== 'f-rech' && majFiltre(e)) return;
  if (el.closest?.('.th-f') && el.id !== 'fc-texte' && majColonne(el)) return;
  for (const m of MODULES) if (m.onChange && m.onChange(el, ctx, e)) return;
  if (el.dataset.liasse !== undefined) {
    const cle = el.dataset.liasse, F = store.dossier.liasseFaites;
    const l = resultat.liasse.find((x) => cleLiasse(x) === cle);
    if (!el.checked) delete F[cle];
    else F[cle] = l ? String(l.valeur) : true;   // case de la liasse : le montant recopié ; étape du dépôt : vrai
    return changer();
  }
  // Champ chiffré : un texte illisible n'est JAMAIS enregistré (il compterait 0 sans prévenir) ; le champ est signalé.
  if (el.dataset.nombre !== undefined && !montantValide(el)) return;
  if (el.dataset.deficit) {
    // Déficit d'une année d'origine : la liste est reconstruite proprement (années entières, montants positifs).
    const a = Number(el.dataset.deficit), m = lireNombre(el.value);
    const autres = (store.dossier.reprise.deficits || []).filter((l) => l.annee !== a);
    store.dossier.reprise.deficits = nettoyerDeficits(typeof m === 'number' && m > 0 ? [...autres, { annee: a, montant: m }] : autres, store.dossier.annee);
    if (store.dossier.reprise.deficits.length) store.dossier.reprise.deficit = 0;   // l'ancien total sans année n'a plus lieu d'être
    return changer();
  }
  if (el.dataset.adresse) return changerAdresse(el);
  const chemin = el.dataset.bind;
  if (!chemin) return;
  let v = el.value;
  if (el.dataset.nombre !== undefined) v = lireNombre(v);
  else if (chemin === 'annee') {
    v = Number(v);
    if (!(Number.isInteger(v) && v >= 2000 && v <= 2100)) { el.setAttribute('aria-invalid', 'true'); toast('Année illisible : tapez une année entre 2000 et 2100.'); return; }
    el.removeAttribute('aria-invalid');
  }
  else if (chemin === 'optionSuperSimplifiee') v = v === 'true' ? true : (v === 'false' ? false : null);   // Retour à « non renseigné »
  else if (chemin === 'bien.siret') {
    // 14 chiffres (espaces tolérés), ou vide.
    const s = String(v).replace(/\s/g, '');
    if (s && !/^\d{14}$/.test(s)) { el.setAttribute('aria-invalid', 'true'); toast('Le SIRET doit avoir 14 chiffres.'); return; }
    el.removeAttribute('aria-invalid'); v = s;
  }
  else if (chemin.endsWith('.dejaPossede') || chemin.endsWith('.enMain') || chemin.endsWith('.aRevoir')) v = el.checked;
  else if (chemin === 'reprise.premierReel' || chemin === 'emprunt.aucun') v = v === 'true';
  if (chemin === 'reprise.ard') store.dossier.reprise.ardImm = null;   // montant corrigé à la main : la part de l'immeuble n'est plus connue
  // Catégorie corrigée sur une ligne importée du relevé : c'est elle qui sera proposée la prochaine fois.
  const ligne = /^journal#(.+)\.categorie$/.exec(chemin), l = ligne && store.dossier.journal.find((x) => x.id === ligne[1]);
  if (l) {
    const choix = v, { categorie, perso } = lireChoix(store.dossier, v);
    delete l.perso;
    if (perso) l.perso = perso;   // une catégorie ajoutée : son nom sur la ligne, sa catégorie de rattachement pour la liasse
    v = categorie;
    if (v && libelleBanque(l)) apprendre(store.dossier, libelleBanque(l), montantBanque({ ...l, categorie: v }), choix);
  }
  modifier(chemin, v);
}

/**
 * Supprime une ligne du journal ou un bien amorti : jamais en un seul clic.
 * 1. fenêtre de l'appli qui montre ce qui va disparaître, sauf pour une ligne encore vide ;
 * 2. bouton « Annuler » pendant dix secondes, qui remet l'élément à sa place.
 */
async function supprimerElement(liste, id, message, question) {
  const dossier = store.dossier;
  const trouve = dossier[liste].find((x) => x.id === id);
  if (!trouve) return;
  const q = question(trouve);
  if (q && !(await confirmer({ ...q, oui: 'Supprimer', danger: true }))) return;
  const rang = dossier[liste].findIndex((x) => x.id === id);
  if (store.dossier !== dossier || rang < 0) return;   // dossier changé ou ligne déjà partie pendant la question
  const element = dossier[liste][rang];
  dossier[liste] = dossier[liste].filter((x) => x.id !== id);
  toast(message, { action: { libelle: 'Annuler', fn: () => {
    // Seulement si c'est toujours le même dossier, et si l'élément n'y est pas déjà revenu.
    if (store.dossier !== dossier || dossier[liste].some((x) => x.id === id)) return;
    dossier[liste].splice(Math.min(rang, dossier[liste].length), 0, element);
    changer();
    toast('Suppression annulée.');
  } } });
  changer();
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.etape) return allerA(Number(b.dataset.etape));
  if (b.dataset.suivante) return etapeFaite(etape, resultat) ? allerA(Number(b.dataset.suivante)) : ouvrirValidation(etape, Number(b.dataset.suivante));
  if (b.dataset.valider) return ouvrirValidation(Number(b.dataset.valider));
  if (b.dataset.rouvrir) { valider(Number(b.dataset.rouvrir), store.dossier, resultat, false); changer(); toast('Étape rouverte.'); $('.validation button')?.focus(); return; }
  if (b.dataset.vue) return allerA(b.dataset.vue);
  if (b.dataset.voir) { const c = resultat.controles[Number(b.dataset.voir)]; if (c) montrerCase(cibleControle(c, store.dossier, resultat)); return; }
  if (b.dataset.bien) return ouvrirBien(b.dataset.bien);
  if (b.dataset.action) {
    // Seulement une action déclarée par le module : « constructor » ou « toString » ne sont pas des actions.
    for (const m of MODULES) if (m.actions && Object.prototype.hasOwnProperty.call(m.actions, b.dataset.action)) return m.actions[b.dataset.action](b, ctx, e);
  }
  if (b.dataset.onglet) { ongletLiasse = b.dataset.onglet; return rendre(); }
  if (b.dataset.supprJournal) {
    return supprimerElement('journal', b.dataset.supprJournal, 'Ligne supprimée.',
      (l) => (l.libelle || l.montant || l.date ? { titre: 'Supprimer cette ligne ?', lignes: [['Date', l.date ? dateFr(l.date) : ''], ['Libellé', l.libelle], ['Poste', nomCategorieLigne(store.dossier, l)], ['Montant', typeof l.montant === 'number' ? euros(l.montant, 2) : '']],
        note: 'Elle disparaît de vos recettes et dépenses. Le justificatif joint, s\'il y en a un, reste sur votre ordinateur.' } : null));
  }
  if (b.dataset.supprImmo) {
    return supprimerElement('immos', b.dataset.supprImmo, 'Bien supprimé.',
      (i) => (i.designation || i.valeur ? { titre: 'Supprimer ce bien ?', lignes: [['Bien', i.designation], ['Valeur', typeof i.valeur === 'number' ? euros(i.valeur, 2) : '']], note: 'Son amortissement et son cumul disparaissent du dossier.' } : null));
  }
  if (b.id === 'ajout-journal') return ouvrirNouvelleLigne(ctx);
  if (b.id === 'ligne-assurance') return ouvrirNouvelleLigne(ctx, { categorie: 'assurance_pret' });
  if (b.dataset.tri) { filtres = nettoyerFiltres({ ...filtres, tri: b.dataset.tri }); menuColonne = null; rendre(); return; }
  // Catégories : « Effacer » décoche toutes les cases (on coche ensuite celles qu'on veut), « Tout sélectionner » les recoche. Le menu reste ouvert.
  if (b.dataset.thCases) { filtres = nettoyerFiltres({ ...filtres, postes: b.dataset.thCases === 'tout' ? [] : ['\u0000'] }); menuColonne = 'poste'; rendre(); document.querySelector(`[data-th-cases="${b.dataset.thCases}"]`)?.focus(); return; }
  if (b.dataset.thEffacer) { const c = b.dataset.thEffacer; filtres = nettoyerFiltres({ ...filtres, ...({ date: { mois: '' }, libelle: { texte: '' }, poste: { postes: [], type: '' }, montant: { min: '', max: '' }, justif: { justif: '' } }[c]), ...(filtres.tri.replace('-', '') === c ? { tri: '' } : {}) }); menuColonne = null; rendre(); return; }
  if (b.id === 'jl-tout-effacer') { filtres = { ...FILTRES_VIDES }; menuColonne = null; rendre(); return; }
  if (b.id === 'jl-filtrer') { filtresOuverts = !filtresOuverts; if (!filtresOuverts) filtres = { ...FILTRES_VIDES }; rendre(); return; }
  if (b.dataset.jl) return ouvrirLigne(b.dataset.jl);
  if (b.id === 'jl-tout' || b.id === 'jl-tout-large') { ouvrirTousLesMois(store.dossier.journal, b.dataset.ouvrir === 'true'); rendre(); $(`#${b.id}`)?.focus(); return; }
  if (b.dataset.basculeMois !== undefined) { const k = b.dataset.basculeMois; retenirMois(k, b.getAttribute('aria-expanded') !== 'true'); rendre(); $(`[data-bascule-mois="${CSS.escape(k)}"]`)?.focus(); return; }
  if (b.dataset.catPerso !== undefined) {
    const l = store.dossier.journal.find((x) => x.id === b.dataset.catPerso);
    return ouvrirAjoutCategorie({ sens: CAT[l?.categorie]?.type === 'produit' ? 'recette' : 'depense', apres: (id) => {
      const p = store.dossier.categoriesPerso.find((x) => x.id === id);
      if (l) {
        l.perso = id; l.categorie = p.base;
        if (libelleBanque(l)) apprendre(store.dossier, libelleBanque(l), montantBanque(l), valeurPerso(id));
      }
      changer();
      toast(`Catégorie « ${p.nom} » ajoutée.`);
    } });
  }
  if (b.id === 'import-releve') return ouvrirReleve();
  if (b.dataset.logement !== undefined && b.classList.contains('bien-onglet')) {
    logementActif = b.dataset.logement;
    rendre();
    document.querySelector(`.bien-onglet[data-logement="${CSS.escape(logementActif)}"]`)?.focus();
    return;
  }
  if (b.id === 'ajout-logement') {
    const L = store.dossier.logements;
    if (L.length >= MAX_LOGEMENTS) return;
    // Le premier logement garde ses lignes : jusqu'ici, tout lui revenait implicitement.
    if (L.length === 1) {
      for (const x of store.dossier.journal) if (!x.logement) x.logement = L[0].id;
      for (const x of store.dossier.immos) if (!x.logement) x.logement = L[0].id;
      for (const x of store.dossier.recurrences || []) if (!x.logement) x.logement = L[0].id;
    }
    const id = uid();
    L.push({ id, adresse: '' });
    logementActif = id;
    changer();
    document.querySelector(`[data-adresse="logements#${CSS.escape(id)}.adresse"]`)?.focus();
    toast('Logement ajouté : indiquez son adresse. Une seule liasse additionnera tous vos logements.');
    return;
  }
  if (b.dataset.supprLogement) {
    const d = store.dossier, id = b.dataset.supprLogement;
    if (d.logements[0].id === id || !d.logements.some((x) => x.id === id)) return;
    const nb = d.journal.filter((x) => x.logement === id).length + d.immos.filter((x) => x.logement === id).length;
    if (nb && !confirm(`${pl(nb, 'ligne ou bien', 'lignes et biens')} de ce logement ${nb > 1 ? 'seront rattachés' : 'sera rattaché'} au logement 1. Continuer ?`)) return;
    for (const x of [...d.journal, ...d.immos, ...(d.recurrences || [])]) if (x.logement === id) x.logement = d.logements[0].id;
    d.logements = d.logements.filter((x) => x.id !== id);
    logementActif = d.logements[0].id;
    changer();
    return;
  }
  if (b.id === 'coller-emprunt') return ouvrirCollageEmprunt();
  if (b.id === 'ajout-immo' || b.dataset.ajoutImmo !== undefined) {
    const id = uid();
    const Ls = store.dossier.logements;
    store.dossier.immos.push({ id, designation: '', poste: 'autres', miseEnService: '', valeur: null, duree: DUREE_MEUBLE, cumulDebut: 0, sortie: '', prixSortie: null,
      logement: Ls.length > 1 ? (Ls.some((x) => x.id === logementActif) ? logementActif : '') : Ls[0].id });
    changer();
    ouvrirBien(id);
    return;
  }
  if (b.id === 'ouvrir-reprise' || b.id === 'changer-reprise') return $('#dlg-choix-reprise').showModal();
  if (b.id === 'telecharger-fec') return telechargerFEC();
  if (b.dataset.copie !== undefined) {
    const t = String(Number(b.dataset.copie));
    if (!navigator.clipboard) return toast(`Copie impossible dans ce navigateur : recopiez ${t}.`);
    navigator.clipboard.writeText(t).then(() => toast(`${t} copié : collez-le sur impots.gouv.fr.`), () => toast(`Copie refusée par le navigateur : recopiez ${t}.`));
    return;
  }
});

document.addEventListener('submit', (e) => {
  for (const m of MODULES) if (m.onSubmit && m.onSubmit(e.target, ctx, e)) { e.preventDefault(); return; }
});

// ---- Fenêtre « Avez-vous tout rempli ? » : c'est la personne qui valide l'étape, jamais l'appli toute seule.
const FIN = {
  1: 'Avez-vous tout rempli sur votre bien\u00a0?', 2: "Avez-vous recopié tous les chiffres de l'an dernier\u00a0?", 3: 'Avez-vous ajouté tous vos biens ?',
  4: "Avez-vous tout rempli sur l'emprunt\u00a0?", 5: 'Avez-vous saisi tous les loyers et toutes les dépenses\u00a0?', 6: 'Avez-vous relu tous les points\u00a0?',
};
let validation = null;   // { n, suite } : étape à confirmer, et étape à ouvrir ensuite
function ouvrirValidation(n, suite = 0) {
  const d = store.dossier, m = pointsManquants(n, d, resultat), rap = rappels(n, d, resultat);
  validation = { n, suite, cibles: (m.length ? m : rap).map((x) => x.cible) };
  const voir = (t, i) => (t && (t.sel || t.ouvrir || t.vue || t.etape !== n) ? `<button type="button" class="bouton petit" data-voir-point="${i}">${t.vue ? 'Ouvrir' : libelleVoir(t)}</button>` : '');
  const liste = (L) => `<ul class="valider-liste">${L.join('')}</ul>`;
  const corps = m.length
    ? `<p class="dlg-intro">Sans cela, l'étape ${n} n'est pas terminée. Vous pouvez y revenir plus tard.</p>${liste(m.map((x, i) => `<li><span>${esc(x.texte)}</span>${voir(x.cible, i)}</li>`))}`
    : `<p class="dlg-intro">${rap.length ? `${rap.length > 1 ? `${rap.length} points à regarder` : 'Un point à regarder'} une dernière fois. Cela peut être normal, vous seul le savez.` : "Rien d'indispensable ne manque. Vous seul savez si tout y est."}</p>
      ${rap.length ? liste(rap.map((x, i) => `<li><span><strong>${esc(x.titre)}</strong> ${esc(x.detail)}</span>${voir(x.cible, i)}</li>`)) : ''}`;
  const boutons = m.length
    ? `${suite ? '<button type="button" class="bouton" data-validation="passer">Passer à la suite</button>' : ''}<button type="button" class="bouton citron" data-validation="non">Je complète</button>`
    : `${suite ? '<button type="button" class="bouton" data-validation="passer">Continuer sans confirmer</button>' : ''}<button type="button" class="bouton" data-validation="non">Non, pas encore</button><button type="button" class="bouton citron" data-validation="oui">Oui, c'est terminé</button>`;
  $('#dlg-valider').innerHTML = `<div class="dlg-tete"><h2 id="t-valider" tabindex="-1">${m.length ? 'Il manque encore quelque chose' : esc(FIN[n])}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-valider" aria-label="Fermer">✕</button></div>
    ${corps}<div class="dlg-actions">${boutons}</div>`;
  $('#dlg-valider').showModal();
  $('#t-valider').focus();
}
$('#dlg-valider').addEventListener('click', (e) => {
  const v = e.target.closest('[data-voir-point]');
  if (v && validation) { const t = validation.cibles[Number(v.dataset.voirPoint)]; validation = null; $('#dlg-valider').close(); return montrerCase(t); }
  const b = e.target.closest('[data-validation]');
  if (!b || !validation) return;
  const { n, suite } = validation;
  validation = null;
  $('#dlg-valider').close();
  const oui = b.dataset.validation === 'oui' && valider(n, store.dossier, resultat);
  if (oui) { changer(); toast(`Étape ${n} terminée.`); }
  if (b.dataset.validation !== 'non' && suite) allerA(suite);
  else if (oui) $('.validation button')?.focus();
});

// ---- Fenêtre « Enregistrer mon dossier » : nom, emplacement, options. Tout reste sur l'ordinateur.
// Premier geste d'un nouveau dossier : créer son fichier. On sait où il est, on remplit ensuite.
let suiteEnregistrement = null, envoiEnCours = false, envoiEnTraitement = false;
/** Demande d'abord où enregistrer, puis lance la suite. Déjà enregistré : la suite, tout de suite. */
function enregistrerDabord(suite) {
  if (store.fichier || store.nomFichier) return suite();
  suiteEnregistrement = suite;
  $('#btn-enregistrer').click();
}
$('#dlg-enreg').addEventListener('close', () => {
  // Fermée sans enregistrer : on n'empêche pas de regarder, mais on le dit.
  if (envoiEnCours) { envoiEnCours = false; return; }
  if (!suiteEnregistrement) return;
  const suite = suiteEnregistrement;
  suiteEnregistrement = null;
  suite();
  toast('Votre dossier n\'est pas encore enregistré : si vous fermez la page, il est perdu. Pour l\'enregistrer : la disquette, en haut à droite.', { duree: 8000 });
});
$('#dlg-enregistre').addEventListener('close', () => { const suite = suiteEnregistrement; suiteEnregistrement = null; suite?.(); });
function confirmerEnregistrement() {
  $('#ok-nom').textContent = store.nomFichier;
  $('#ok-lieu').textContent = store.auto ? 'dans le dossier que vous avez choisi, sur votre ordinateur' : 'dans les téléchargements de votre appareil';
  $('#ok-lequel').textContent = store.auto ? 'ce fichier' : 'la copie la plus récente, dans vos téléchargements';
  // Une seule consigne, quel que soit le navigateur : la disquette avant de fermer.
  $('#ok-suite').textContent = store.auto ? 'Avant de fermer la page, cliquez sur la disquette, en haut à droite. Entre-temps, ce que vous tapez s\'enregistre aussi tout seul dans ce fichier.'
    : `Avant de fermer la page, cliquez sur la disquette, en haut à droite : une nouvelle copie à jour arrive dans vos téléchargements, avec le jour et l'heure dans son nom.${copieNavigateur() ? '' : ' Sans cela, ce que vous avez tapé depuis est perdu.'}`;
  $('#dlg-enregistre').showModal();
}
/** Ce qui vient d'être fait, avec le nom du fichier : on doit savoir lequel rouvrir. */
function direEnregistre() {
  const h = store.derniereSauvegarde.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const echec = store.nonEcrit ? `Impossible d'écrire dans ${store.nonEcrit} : fichier déplacé, ou autorisation refusée. ` : '';
  if (store.telecharge) toast(`${echec}Nouvelle copie dans vos téléchargements : ${store.nomFichier}. C'est elle qu'il faudra rouvrir ; les anciennes ne changent pas.`, { duree: 9000 });
  else toast(`Enregistré dans ${store.nomFichier} à ${h}.`);
}
// La disquette enregistre. Elle ne pose de question que si l'on ne sait pas encore où (première fois, page rechargée).
let disquetteEnCours = false;
$('#btn-enregistrer').addEventListener('click', async () => {
  if (suiteEnregistrement || !(store.fichier || (store.telecharge && !choixEmplacementPossible()))) return ouvrirEnregistrement();
  if (disquetteEnCours) return;
  disquetteEnCours = true;
  try { if (await enregistrer({ lieu: store.fichier ? 'meme' : 'telechargements' })) direEnregistre(); } finally { disquetteEnCours = false; }
});
/** La fenêtre : nom, emplacement, copie de secours, mot de passe. */
function ouvrirEnregistrement() {
  const f = $('#form-enreg'), premier = !!suiteEnregistrement;
  $('#t-enreg').textContent = premier ? 'D\'abord, créons votre fichier' : 'Enregistrer mon dossier';
  $('#enreg-intro').textContent = premier ? 'Tout ce que vous allez remplir ira dans ce fichier. Il reste sur votre ordinateur, rien n\'est envoyé sur Internet.' : 'Le fichier reste sur votre ordinateur. Rien n\'est envoyé sur Internet.';
  $('#enreg-annuler').textContent = premier ? 'Plus tard' : 'Annuler';
  const lie = !!store.fichier;
  $('#enreg-lieux').hidden = !lie;
  $('#enreg-fichier').textContent = store.nomFichier || '';
  f.elements.nom.value = (store.telecharge ? store.nomFichier.replace(/ \d{4}-\d\d-\d\d \d\dh\d\d\.lmnp$/, '') : store.nomFichier || nomParDefaut()).replace(/\.lmnp$/i, '');
  f.elements.lieu.value = lie ? 'meme' : 'autre';
  f.elements.nom.disabled = lie;
  f.elements.copie.disabled = false;
  f.elements.copie.checked = copieNavigateur();   // vide au départ : c'est à la personne de choisir
  $('#enreg-mdp-label').hidden = !chiffrementPossible();
  f.elements.protege.checked = estProtege();
  montrerMotDePasse(false);
  montrerLieu();
  $('#dlg-enreg').showModal();
}
/** Où ira le fichier. La fenêtre est la même partout ; seule cette phrase dépend du navigateur. */
function montrerLieu() {
  const nom = !store.fichier && !store.telecharge && store.nomFichier;
  $('#enreg-lieu-note').textContent = $('#form-enreg').elements.lieu.value === 'meme' ? ''
    : !choixEmplacementPossible() ? 'Il arrivera dans vos téléchargements, avec le jour et l\'heure à la fin du nom.'
    : nom ? `Pour mettre à jour ${nom} : après « Enregistrer », choisissez ce fichier et acceptez de le remplacer.`
    : 'Après « Enregistrer », choisissez où le ranger : dans Documents, par exemple.';
}
/** Partie « mot de passe » de la fenêtre : les deux cases pour en choisir un, ou l'état s'il y en a déjà un. */
function montrerMotDePasse(changer) {
  const f = $('#form-enreg'), oui = f.elements.protege.checked, saisir = oui && (changer || !estProtege());
  $('#enreg-mdp').hidden = !oui;
  $('#enreg-mdp-etat').hidden = saisir;
  $('#enreg-mdp-champs').hidden = !saisir;
  $('#enreg-mdp-erreur').textContent = '';
  f.elements.mdp.value = ''; f.elements.mdp2.value = '';
  // Avec un mot de passe, aucune copie en clair dans le navigateur : la case se vide. Sans mot de passe : le choix fait avant revient.
  const copie = f.elements.copie;
  if (oui && !copie.disabled) { copie.dataset.choix = copie.checked ? 'oui' : ''; copie.checked = false; }
  if (!oui && copie.disabled) copie.checked = copie.dataset.choix === 'oui';
  copie.disabled = oui;
  if (saisir && changer) f.elements.mdp.focus();
}
$('#enreg-mdp-changer').addEventListener('click', () => montrerMotDePasse(true));
$('#form-enreg').addEventListener('change', (e) => {
  const f = e.currentTarget;
  if (e.target.name === 'protege') montrerMotDePasse(e.target.checked && !estProtege());
  if (e.target.name === 'lieu') { f.elements.nom.disabled = f.elements.lieu.value === 'meme'; montrerLieu(); }
});
$('#form-enreg').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  if (envoiEnTraitement) return;   // double clic
  const lieu = f.elements.lieu.value === 'meme' ? 'meme' : choixEmplacementPossible() ? 'choisir' : 'telechargements';
  const gardait = copieNavigateur();
  const veut = f.elements.protege.checked, choisit = veut && !$('#enreg-mdp-champs').hidden;
  if (choisit) {
    const defaut = critiquer(f.elements.mdp.value, f.elements.mdp2.value);
    $('#enreg-mdp-erreur').textContent = defaut;
    if (defaut) { f.elements.mdp.focus(); return; }
  }
  envoiEnTraitement = true;
  if (choisit) await proteger(f.elements.mdp.value);
  else if (!veut && estProtege()) await proteger(null);
  f.elements.mdp.value = ''; f.elements.mdp2.value = '';
  if (!estProtege()) choisirCopieNavigateur(f.elements.copie.checked);
  const nom = lieu === 'meme' ? null : nomFichierSur(f.elements.nom.value);
  envoiEnCours = true;
  $('#dlg-enreg').close();
  let fait = false;
  try { fait = await enregistrer({ lieu, nom }); } finally { envoiEnTraitement = false; }
  if (!fait && suiteEnregistrement) { if (estProtege()) montrerMotDePasse(false); $('#dlg-enreg').showModal(); }   // emplacement non choisi : on repose la question, avec le nom déjà tapé
  if (fait) {
    if (f.elements.copie.checked) ecrireCopie();
    if (suiteEnregistrement) confirmerEnregistrement();
    else direEnregistre();
  }
  // Case décochée : comme « Ne rien garder dans ce navigateur » (l'accès mémorisé aux justificatifs est effacé aussi).
  if (!f.elements.copie.checked) {
    if (jamaisEnregistreIci()) store.modifie = true;
    if (gardait) await oublierTout();
    rendre();
  }
});

// ---- Fenêtre « Ce dossier a un mot de passe » : ouverte par la lecture d'un fichier protégé (js/store.js).
surMotDePasse((erreur) => new Promise((repondre) => {
  const dlg = $('#dlg-mdp'), champ = $('#mdp-ouvrir');
  let reponse = null;
  const envoyer = (e) => { e.preventDefault(); if (!champ.value) return; reponse = champ.value; dlg.close(); };
  $('#form-mdp').addEventListener('submit', envoyer);
  dlg.addEventListener('close', () => { $('#form-mdp').removeEventListener('submit', envoyer); champ.value = ''; repondre(reponse); }, { once: true });
  $('#mdp-erreur').textContent = erreur;
  champ.value = '';
  dlg.showModal();
  champ.focus();
}));

for (const [champ, erreur] of [['#mdp-ouvrir', '#mdp-erreur'], ['#enreg-mdp-1', '#enreg-mdp-erreur'], ['#enreg-mdp-2', '#enreg-mdp-erreur']]) $(champ).addEventListener('input', () => { $(erreur).textContent = ''; });

// ---- Fenêtre « Ma boîte à outils » : les outils en cartes.
$('#grille-boite').innerHTML = OUTILS_BOITE.map(([id, t, s2]) => `<button type="button" class="carte-outil" data-vue="${id}"><strong>${esc(t)}</strong><span>${esc(s2)}</span></button>`).join('');
$('#btn-boite').addEventListener('click', () => $('#dlg-boite').showModal());
$('#dlg-boite').addEventListener('click', (e) => { if (e.target.closest('[data-vue]')) $('#dlg-boite').close(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-fermer]');
  if (b) document.getElementById(b.dataset.fermer)?.close();
});
$('#btn-enregistrer-sous').addEventListener('click', () => { $('#menu-dossier').open = false; ouvrirEnregistrement(); });
// Fenêtre « Ce que ce navigateur garde » : avertissement « ordinateur partagé », mode « ne rien garder », effacement.
for (const id of ['btn-confid', 'btn-menu-confid']) $('#' + id).addEventListener('click', () => { $('#menu-dossier').open = false; majConfidentialite(); $('#dlg-confid').showModal(); });
$('#btn-confid-mode').addEventListener('click', async () => {
  const garder = !copieNavigateur();
  await reglerCopie(garder);
  $('#dlg-confid').close();
  toast(garder ? 'Ce navigateur garde maintenant une copie de travail.' : 'Ce navigateur ne garde plus rien : enregistrez votre fichier avant de fermer.', { duree: 6000 });
});
$('#btn-confid-effacer').addEventListener('click', async () => { $('#dlg-confid').close(); await effacerNavigateur(); });
$('#btn-ouvrir').addEventListener('click', () => { $('#menu-dossier').open = false; });
document.addEventListener('click', (e) => { const m = $('#menu-dossier'); if (m.open && !m.contains(e.target)) m.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#menu-dossier').open = false; });
// ---- Bulle « Un souci ? » : ouvre la page « Nous écrire » à part, car l'appli n'a pas le droit d'envoyer quoi que ce soit.
document.addEventListener('click', (e) => {
  const c = $('#contact'), lien = e.target.closest('[data-contact]');
  if (c.open && !c.contains(e.target)) c.open = false;
  if (!lien) return;
  // L'étape et la version passent par l'adresse ; le prénom et le mail, seulement par ce navigateur, et contact.js les efface aussitôt lus.
  const ou = vue ? (vue === 'accueil' ? '' : 'outils') : `etape-${etape}`;
  lien.href = `contact.html#${new URLSearchParams({ motif: lien.dataset.contact, ou, v: $('.version-appli').textContent.replace(/^v/, '') })}`;
  confierContact();
  c.open = false;
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#contact').open) { $('#contact').open = false; $('#contact summary').focus(); } });
// Ctrl+S (Cmd+S sur Mac) : enregistrer le dossier, comme dans un traitement de texte.
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') { e.preventDefault(); $('#btn-enregistrer').click(); }
});
// ---- Assistant « Recopier ma liasse de l'an dernier » : une fenêtre par partie de la liasse, avec contrôle.
let pasReprise = 0;
const PAS_REPRISE = [
  { titre: 'Pour commencer : vous' },
  { titre: 'Ce qu\'il vous faut' },
  { titre: 'Le bilan de l\'an dernier' },
  { titre: 'Vos biens et leurs amortissements' },
  { titre: 'Les déficits non encore déduits' },
  { titre: 'Ce qui se reporte encore' },
  { titre: 'Tout est repris ?' },
];
function controleReprise(n) {
  const v = resultat.valeurs, R = store.dossier.reprise;
  if (n === 2) return v.ouv_ok ? '' : `Le bilan ne tombe pas juste : écart de ${euros(v.ecart_ouv)}. Vérifiez chaque montant, ou un poste oublié (banque, dette).`;
  if (n === 3) {
    const pb = calculerImmos(store.dossier).filter((i) => i.problemes.length && i.statut !== 'acquis');
    if (pb.length) return `${pl(pb.length, 'bien incomplet', 'biens incomplets')} : ${pb.map((i) => i.designation || 'sans nom').join(', ')}.`;
    if (!v.repBrut.ok) return `Total des valeurs : ${euros(v.brut_deb)}, alors que le bilan indique ${euros(Number(R.brut) || 0)} (case 028).`;
    if (!v.repAmort.ok) return `Total des cumuls : ${euros(v.amo_deb)}, alors que le bilan indique ${euros(Number(R.amort) || 0)} (case 030).`;
  }
  return '';
}
function biensReprise() {
  const d = store.dossier, v = resultat.valeurs, immos = calculerImmos(d);
  return `${immos.length ? cartesBiens(immos, d, { avant: true, libelle: (id) => libelleLogement(d, id) }) : '<p class="vide">Aucun bien pour l\'instant.</p>'}
    ${totalBiens([['Valeurs (doit égaler la case 028)', v.brut_deb], ['Cumuls (doit égaler la case 030)', v.amo_deb]])}
    ${[v.repBrut, v.repAmort].some((x) => x.ok && x.ecart) ? `<p class="note" role="status">Écart de ${[v.repBrut, v.repAmort].filter((x) => x.ok && x.ecart).map((x) => euros(Math.abs(x.ecart))).join(' et ')} avec votre liasse : c'est un arrondi, vous n'avez rien à corriger.</p>` : ''}
    <button type="button" class="bouton" data-ajout-immo>+ Ajouter un bien</button>`;
}
// ---- Fenêtre d'un bien amorti (étape 3, et reprise de la liasse) : chaque case s'enregistre dès qu'on la quitte.
let bienOuvert = null;
function ouvrirBien(id, { sortie = false } = {}) {
  bienOuvert = id;
  const dlg = $('#dlg-bien');
  rendreBien(sortie);
  if (!dlg.open && bienOuvert) dlg.showModal();
  dlg.scrollTop = 0;
  dlg.querySelector('[data-bind$=".designation"]')?.focus();
}
function rendreBien(sortie = false) {
  const dlg = $('#dlg-bien');
  if (!bienOuvert) return;
  const im = calculerImmos(store.dossier).find((x) => x.id === bienOuvert);
  if (!im) { bienOuvert = null; if (dlg.open) dlg.close(); return; }   // supprimé, ou autre dossier ouvert
  const rouvrirBulle = garderBulle(dlg);
  redessiner(dlg, dlg, () => fenetreBien(im, store.dossier, { options: optsLogement, sortie: sortie || !!dlg.querySelector('.bien-sortie')?.open && dlg.open }));
  bullesAide(dlg);
  rouvrirBulle();
  marquerCases();
}
$('#dlg-bien').addEventListener('close', () => {
  const id = bienOuvert;
  bienOuvert = null;
  surbrillance = [];
  if (!id) return;
  const d = store.dossier, im = d.immos.find((x) => x.id === id);
  if (im && bienVide(im)) { d.immos = d.immos.filter((x) => x !== im); changer(); return; }
  document.querySelector(`dialog[open] [data-bien="${CSS.escape(id)}"], #principal [data-bien="${CSS.escape(id)}"]`)?.focus();
});
// ---- Fenêtre d'une ligne du journal (étape 5, sur téléphone)
let ligneOuverte = null;
function ouvrirLigne(id) {
  ligneOuverte = id;
  const dlg = $('#dlg-jl');
  rendreLigne();
  if (!dlg.open && ligneOuverte) dlg.showModal();
  dlg.scrollTop = 0;
}
function rendreLigne() {
  const dlg = $('#dlg-jl');
  if (!ligneOuverte) return;
  const d = store.dossier, l = d.journal.find((x) => x.id === ligneOuverte);
  if (!l) { ligneOuverte = null; if (dlg.open) dlg.close(); return; }   // supprimée, ou autre dossier ouvert
  redessiner(dlg, dlg, () => fenetreLigne(l, { categories: optsCategorie(choixLigne(d, l)), logements: d.logements.length > 1 ? optsLogement(l.logement) : '' }));
  marquerCases();
}
$('#dlg-jl').addEventListener('close', () => {
  const id = ligneOuverte;
  ligneOuverte = null;
  if (id) document.querySelector(`[data-jl="${CSS.escape(id)}"]`)?.focus();
});
/** Première partie des deux assistants, la plus facile : nom, prénom, adresse du domicile (les mêmes cases qu'à l'étape 1). */
function blocVous() {
  const b = store.dossier.bien;
  return `<p>On commence par le plus facile. Ces informations iront en tête de votre liasse. Elles restent dans votre fichier.</p><div class="champs champs-2">
    ${champ('bien.prenom', 'Prénom', b.prenom, { attrs: 'autocomplete="given-name" maxlength="40"' })}
    ${champ('bien.nom', 'Nom', b.nom, { ou: 'Le nom du propriétaire qui déclare la location, écrit comme sur son avis d\'impôt.', attrs: 'autocomplete="family-name" maxlength="150"' })}
    ${champAdresse('bien.domicile', 'Adresse de votre domicile', b.domicile, { domicile: true, ou: 'Là où vous habitez, pas le logement loué.' })}</div>`;
}
/** Déjà remplie (inscription, étape 1, assistant rouvert) : on passe tout de suite à la suite. « Retour » y ramène. */
const vousRempli = () => { const b = store.dossier.bien; return !!(b.nom && b.prenom && b.domicile); };
function corpsReprise() {
  const n = store.dossier.annee - 1, i = pasReprise, total = PAS_REPRISE.length;
  const erreur = controleReprise(i);
  const contenu = [
    blocVous,
    () => `<p>Vous allez recopier votre liasse ${n} (faite par vous, un comptable ou un autre logiciel). Gardez ces documents sous la main :</p>
      <ul class="liste-docs"><li><strong>La liasse ${n}</strong> : le document qui porte les numéros 2031 et 2033-A à 2033-G. Si vous êtes au réel depuis plus d'un an, gardez aussi les liasses d'avant.</li>
      <li><strong>Le tableau d'amortissement</strong> (ou « état des immobilisations ») : une ligne par bien. Votre comptable le remet avec la liasse.</li>
      <li><strong>La page « article 39 C »</strong>, jointe à la liasse. Elle peut être absente ou vide. L'appli vous dira où regarder à la place.</li>
      <li><strong>La 2042-C-PRO</strong>, annexe de votre déclaration de revenus ${n} : dans votre espace particulier, sur impots.gouv.fr.</li></ul>
      <h3>Où lire ces numéros ?</h3>${figureFormulaires()}
      <p>Comptez 15 minutes. Chaque case vous dit où regarder, et quoi faire si vous ne trouvez rien.</p>`,
    () => `<p>Recopiez les cases indiquées. Un « ? » explique chaque ligne.</p>${exempleBilan()}<div class="champs champs-bilan">${blocBilanPrincipal()}</div><p>Les autres lignes sont souvent vides : ne recopiez que celles qui ont un montant sur votre liasse.</p>${blocAutresPostes({ cloture: false })}${etatOuverture()}`,
    () => `<p class="encart"><strong>Prenez le tableau d'amortissement</strong> (ou « état des immobilisations ») remis par votre comptable avec la liasse. Vous ne l'avez pas ? Demandez-le-lui : la liasse ne donne que les totaux, pas le détail de chaque bien.</p><p>Une carte par ligne de ce tableau : terrain (jamais amorti), chaque partie du logement (gros œuvre, toiture, aménagements intérieurs…), puis les meubles. Le « ? » d'une carte explique ce qu'elle contient. Le cumul est celui au 31/12/${n}.</p>${biensReprise()}`,
    () => `${rappelFormulaires()}${blocDeficits()}`,
    () => `${rappelFormulaires()}<div class="champs champs-bilan">${blocSuivis()}</div>`,
    () => {
      const cs = resultat.controles.filter((c) => c.etape === 2 || c.titre.startsWith('Reprise'));
      const ok = [2, 3].every((k) => !controleReprise(k));
      return `<div class="etat ${ok ? 'pret' : 'bloquant'}" role="status"><span>${ok ? `Votre liasse ${n} est reprise. Le bilan d'ouverture et le détail des biens tombent juste.` : 'Il reste un écart : revenez à la partie signalée.'}</span></div>
        <ul class="liste-docs">${cs.map((c) => `<li><span class="niveau ${c.niveau}">${{ ok: 'OK', verifier: 'À vérifier', alerte: 'Alerte' }[c.niveau]}</span> ${esc(c.titre)} — ${esc(c.detail)}</li>`).join('')}</ul>`;
    },
  ][i]();
  return `<div class="nl">
    <div class="nl-tete"><div><p class="nl-pas" aria-hidden="true">Partie ${i + 1} sur ${total}</p><h2 id="t-reprise">${esc(PAS_REPRISE[i].titre)}</h2></div><button type="button" class="nl-fermer" data-fermer="dlg-reprise" aria-label="Fermer (vos saisies sont gardées)">✕</button></div>
    <div class="nl-progres nl-progres-${total}" aria-hidden="true">${PAS_REPRISE.map((_, k) => `<i class="${k <= i ? 'fait' : ''}"></i>`).join('')}</div>
    <p class="sr-only">Partie ${i + 1} sur ${total}.</p>
    <div class="reprise-contenu">${contenu}</div>
    <div class="reprise-pied">${erreur ? `<p class="nl-erreur" role="alert" tabindex="-1">${esc(erreur)}</p>` : ''}
    <div class="nl-actions">${i > 0 ? '<button type="button" class="bouton" data-reprise="retour">Retour</button>' : '<span></span>'}
      ${i < total - 1 ? `<button type="button" class="bouton citron" data-reprise="suivant" ${erreur ? 'aria-disabled="true"' : ''}>${i === 1 ? 'C\'est parti' : 'Suivant'}</button>` : '<button type="button" class="bouton citron" data-reprise="fin">Terminer</button>'}</div></div>
  </div>`;
}
/** Redessine une fenêtre sans perdre la case active ni ce qu'on est en train d'y taper. */
function redessiner(dlg, zone, html) {
  const a = document.activeElement;
  const garde = a && dlg.contains(a) ? { bind: a.dataset.bind, radio: a.type === 'radio' ? a.value : null, deficit: a.dataset.deficit, adresse: a.dataset.adresse, part: a.dataset.part, rep: a.dataset.reprise, debut: a.selectionStart, fin: a.selectionEnd, valeur: a.tagName === 'INPUT' ? a.value : null, defaut: a.tagName === 'INPUT' ? a.defaultValue : null } : null;
  zone.innerHTML = html();
  if (garde) {
    const sel = garde.bind ? `[data-bind="${CSS.escape(garde.bind)}"]${garde.radio === null ? '' : `[value="${CSS.escape(garde.radio)}"]`}` : garde.deficit ? `[data-deficit="${CSS.escape(garde.deficit)}"]` : garde.adresse ? `[data-adresse="${CSS.escape(garde.adresse)}"][data-part="${CSS.escape(garde.part)}"]` : garde.rep ? `[data-reprise="${CSS.escape(garde.rep)}"]` : null;
    const el = sel && dlg.querySelector(sel);
    if (el) { if (garde.valeur !== null && garde.valeur !== garde.defaut && el.tagName === 'INPUT') el.value = garde.valeur; el.focus({ preventScroll: true }); if (typeof garde.debut === 'number' && el.setSelectionRange) { try { el.setSelectionRange(garde.debut, garde.fin); } catch { /* champ sans curseur */ } } }
  }
}
function rendreReprise() {
  const dlg = $('#dlg-reprise');
  if (!dlg.open) return;
  const rouvrirBulle = garderBulle(dlg);
  redessiner(dlg, $('#reprise-corps'), corpsReprise);
  dlg.querySelectorAll('.champs-bilan').forEach(bullesAide);
  rouvrirBulle();
}
// Fenêtres dont les boutons restent en bas : la case active (touche Tab, clavier du téléphone) ne reste jamais dessous.
function degagerCase(e) {
  const dlg = e.currentTarget, pied = dlg.querySelector('.reprise-pied, .rel-pied'), el = e.target;
  // Bouton pressé à la souris : ne rien faire bouger entre l'appui et le relâchement, sinon le clic se perd.
  if (!pied?.offsetHeight || pied.contains(el) || el === dlg || !el.matches(':focus-visible')) return;
  const r = el.getBoundingClientRect(), haut = dlg.getBoundingClientRect().top + 12, bas = pied.getBoundingClientRect().top - 12;
  if (r.bottom > bas) dlg.scrollTop += Math.min(r.bottom - bas, r.top - haut);
  else if (r.top < haut) dlg.scrollTop -= haut - r.top;
}
for (const id of ['#dlg-reprise', '#dlg-zero', '#dlg-releve']) $(id).addEventListener('focusin', degagerCase);
/** Fin d'un assistant : retour au tableau de bord, qui dit ce qui est fait et quelle étape remplir maintenant. */
let messageAccueil = null;   // { fait, etape, quoi } ; effacé dès qu'on ouvre une étape
const A_REMPLIR = { 1: 'votre nom, votre SIRET et vos adresses', 2: 'le bilan au 1er janvier', 3: 'vos biens amortis', 4: 'votre prêt', 5: 'vos loyers et vos dépenses', 6: 'les derniers contrôles' };
function retourAccueil(fait) {
  const suite = vousRempli();   // nom et domicile déjà notés dans l'assistant : l'étape 1 est commencée
  const n = [1, 2, 3, 4, 5].find((e) => !etapeFaite(e, store.dossier, resultat)) || 6;
  messageAccueil = { fait, etape: n, titre: ETAPES[n - 1].titre, quoi: n === 1 && suite ? 'votre SIRET, l\'adresse du logement et votre situation' : A_REMPLIR[n], commencee: n === 1 && suite, confirmer: n < 6 && !manques(n, store.dossier, resultat).length };
  allerA('accueil');
}
function ouvrirReprise() {
  pasReprise = vousRempli() ? 1 : 0;
  $('#dlg-reprise').showModal();
  rendreReprise();
  const cases = [...$('#reprise-corps').querySelectorAll('.reprise-contenu input')];
  (cases.find((c) => !c.value) || $('#dlg-reprise').querySelector('[data-reprise="suivant"]'))?.focus();
}
// Fenêtre fermée : ses cases ne restent pas dans la page, elles ont les mêmes noms que celles des étapes.
$('#dlg-reprise').addEventListener('close', () => { $('#reprise-corps').replaceChildren(); });
$('#dlg-reprise').addEventListener('click', (e) => {
  const b = e.target.closest('[data-reprise]');
  if (!b) return;
  const dlg = $('#dlg-reprise');
  if (b.dataset.reprise === 'retour') pasReprise = Math.max(0, pasReprise - 1);
  if (b.dataset.reprise === 'suivant') {
    // Le message est déjà écrit juste au-dessus des boutons : on y mène, sans le répéter par-dessus « Retour ».
    if (controleReprise(pasReprise)) { dlg.querySelector('.nl-erreur')?.focus(); return; }
    pasReprise = Math.min(PAS_REPRISE.length - 1, pasReprise + 1);
  }
  if (b.dataset.reprise === 'fin') {
    dlg.close();
    retourAccueil(`Votre liasse ${store.dossier.annee - 1} est recopiée.`);
    return;
  }
  rendreReprise();
  dlg.scrollTop = 0;   // avant de choisir la case : sur un écran bas, degagerCase la remonte au-dessus des boutons
  dlg.querySelector('.reprise-contenu input, .reprise-contenu select, [data-reprise="suivant"], [data-reprise="fin"]')?.focus();
});

// ---- Fenêtre de départ : nouveau dossier, dossier en cours, liasse de l'an dernier, ancien dossier.
let apresOuverture = null;   // 'annee' : après l'ouverture de l'ancien dossier, aller à « Année suivante »
function suiteOuverture() {
  const a = apresOuverture;
  apresOuverture = null;
  if (a === 'annee') { allerA('annee'); toast('Ancien dossier ouvert. Créez maintenant le dossier de l\'année suivante.'); }
}
let identite = null;          // prénom et nom saisis à l'inscription (jamais envoyés ailleurs que dans le dossier)
function dossierDepart() {
  const d = dossierVide();
  if (identite) { d.bien.prenom = identite.prenom; d.bien.nom = identite.nom.toUpperCase(); }
  return d;
}
function ouvrirDepart() {
  const p = identite?.prenom || store.dossier.bien.prenom;
  $('#t-depart').textContent = p ? `${salutation()} ${p}, par quoi commence-t-on ?` : 'Par quoi commence-t-on ?';
  $('#dlg-depart').showModal();
}
$('#dlg-depart').addEventListener('click', (e) => {
  const dlg = $('#dlg-depart');
  const b = e.target.closest('[data-depart]');
  if (!b) return;
  const choix = b.dataset.depart;
  const vierge = !store.depuisBrouillon && !store.fichier && !store.modifie;
  if ((choix === 'nouveau' || choix === 'liasse') && store.modifie && !confirm('Votre dossier actuel a des modifications non enregistrées. Commencer un nouveau dossier quand même ?')) return;
  dlg.close();
  if (choix === 'nouveau') { remplacer(dossierDepart()); allerA(1); enregistrerDabord(() => $('#principal').focus({ preventScroll: true })); return; }
  if (choix === 'liasse') { const d = dossierDepart(); d.reprise.premierReel = false; remplacer(d); allerA(2); enregistrerDabord(ouvrirReprise); return; }
  if (choix === 'ancien') apresOuverture = 'annee';
  if (vierge) store.modifie = false;
  $('#btn-ouvrir').click();
});
$('#btn-depart').addEventListener('click', () => { $('#menu-dossier').open = false; ouvrirDepart(); });

$('#btn-ouvrir').addEventListener('click', async () => {
  if (store.modifie && !confirm('Votre dossier actuel a des modifications non enregistrées. Ouvrir un autre dossier quand même ?')) return;
  if ('showOpenFilePicker' in window) {
    try {
      const [h] = await window.showOpenFilePicker({ types: [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp', '.json'] } }] });
      await ouvrirDepuisFichier(await h.getFile(), h);
      const auto = await activerAuto(h);
      rendre();
      suiteOuverture();
      return toast(auto ? 'Dossier ouvert.' : 'Dossier ouvert. Avant de fermer, cliquez sur la disquette. Si le navigateur demande l\'autorisation de modifier le fichier, acceptez.');
    } catch (e) { if (e.name === 'AbortError') return; if (e.message) return toast(e.message); }
  }
  $('#fichier').click();
});
$('#fichier').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try { await ouvrirDepuisFichier(f); toast('Dossier ouvert.'); suiteOuverture(); } catch (err) { toast(err.message); }
  e.target.value = '';
});
window.addEventListener('beforeunload', (e) => { if (store.modifie) { e.preventDefault(); e.returnValue = ''; } });
window.addEventListener('hashchange', () => {
  // Retour alors qu'une fenêtre est ouverte : il ferme la fenêtre, l'écran ne bouge pas.
  // (Une adresse tapée ou un lien n'a pas la marque « ecran » : on y va.)
  const fenetre = history.state?.ecran && [...document.querySelectorAll('dialog[open]')].pop();
  if (fenetre) {
    if (fenetre.dispatchEvent(new Event('cancel', { cancelable: true }))) fenetre.close();
    if (location.hash !== hashEcran()) history.pushState({ ecran: true }, '', hashEcran());
    return;
  }
  if (!location.hash) { vue = 'accueil'; history.replaceState({ ecran: true }, '', hashEcran()); return rendre(); }
  const v = (location.hash.match(/vue-([a-z-]+)/) || [])[1];
  if (v && v !== vue && estEcran(v)) return allerA(v);
  const n = etapeDuHash(location.hash); if (n && (vue || n !== etape)) allerA(n);
});

// Contexte donné aux modules (js/vues/*.js)
const ctx = {
  dessinerBientot: () => dessinerBientot(),
  get messageAccueil() { return messageAccueil; },
  store, changer, modifier, remplacer, toast, uid, calculer,
  get resultat() { return resultat; },
  get dossier() { return store.dossier; },
  get acces() { return acces; },
  blocDeblocage,
  aller: (cible) => allerA(cible),
  rendre: () => rendre(),
  ouvrirLigne: (id) => ouvrirLigne(id),
  enregistrer,
  fenetre: (dlg, html) => { redessiner(dlg, dlg, () => html); bullesAide(dlg); },
};

// Clic juste après une saisie : la saisie est enregistrée au « mousedown » (perte du focus) ; si l'écran était redessiné
// à ce moment, le bouton visé disparaîtrait avant le « click » et le clic serait perdu. Le calcul est donc fait tout
// de suite (les actions du clic voient les bons chiffres), et le dessin attend la fin du clic.
let boutonEnfonce = false, dessinEnAttente = false, secours = 0;
document.addEventListener('pointerdown', (e) => {
  // Seulement un clic sur un bouton, un lien, un choix ou une case à cocher : une liste déroulante, un calendrier ou un sélecteur de fichier
  // peuvent ne jamais renvoyer « pointerup ».
  if (!e.target.closest?.('button, a[href], [role="button"], summary, label:has(input[type="radio"], input[type="checkbox"])')) return;
  boutonEnfonce = true;
  clearTimeout(secours);
  secours = setTimeout(finClic, 600); // bouton relâché hors de la fenêtre : on redessine quand même
}, true);
function finClic() {
  if (!boutonEnfonce) return;
  boutonEnfonce = false;
  clearTimeout(secours);
  // après la distribution du « click » (qui suit « pointerup ») : setTimeout
  if (dessinEnAttente) setTimeout(() => { if (dessinEnAttente) { dessinEnAttente = false; rendre(); planifierReprise(); } }, 0);
}
document.addEventListener('keydown', finClic, true);
document.addEventListener('pointerup', finClic, true);
// Liste ouverte dans la barre : cliquer ailleurs, ou Échap, la referme.
const fermerListes = (sauf) => document.querySelectorAll('.fil-outils-tel[open]').forEach((x) => { if (!x.contains(sauf)) x.open = false; });
document.addEventListener('click', (e) => fermerListes(e.target));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermerListes(null); });
document.addEventListener('pointercancel', finClic, true);
// Saisie validée par Tab : l'événement « change » part AVANT que le curseur passe à la case suivante. Redessiner tout
// de suite remplacerait cette case suivante et la frappe d'après serait perdue (1 valeur sur 36 au clavier). Le calcul
// est immédiat ; le dessin attend que le curseur soit posé, puis le remet sur la bonne case.
let saisieEnCours = false, dessinDiffere = 0;
abonner(() => {
  if (boutonEnfonce || (enTrainDeDater() && generationVue === store.generation)) { resultat = calculer(store.dossier); dessinEnAttente = true; return; }
  if (saisieEnCours) {
    resultat = calculer(store.dossier);
    clearTimeout(dessinDiffere);
    dessinDiffere = setTimeout(() => { if (!boutonEnfonce && !enTrainDeDater()) { rendre(); planifierReprise(); } else dessinEnAttente = true; }, 0);
    return;
  }
  dessinEnAttente = false;
  rendre();
  planifierReprise();
});
// Après le recalcul (rendre), et une fois le focus posé par Tab : sinon le message d'écart a une saisie de retard.
let repriseEnAttente = 0;
function planifierReprise() { clearTimeout(repriseEnAttente); repriseEnAttente = setTimeout(() => { rendreReprise(); rendreBien(); rendreLigne(); }, 0); }
for (const m of MODULES) if (m.init) m.init(ctx);
identite = lireInscription();
if (identite && !store.depuisBrouillon) remplacer(dossierDepart());
rendre();
// Fenêtre de départ : après l'inscription, ou à la première visite (aucune copie de travail dans ce navigateur).
if (identite || !store.depuisBrouillon) ouvrirDepart(); else proposerReprise();
surveillerOnglets();
if (effacementRecent()) toast('Ce navigateur ne garde plus aucune donnée de l\'appli. Les fichiers enregistrés sur l\'ordinateur ne sont pas touchés.', { duree: 8000 });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // updateViaCache: 'none' : le navigateur ne se sert jamais de son cache HTTP pour vérifier la mise à jour du service worker.
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}

// ---- Étape 2 : choix du point de départ, puis assistant « je recopie ma liasse » ou « je commence de zéro ».
$('#dlg-choix-reprise').addEventListener('click', (e) => {
  const b = e.target.closest('[data-choix]');
  if (!b) return;
  $('#dlg-choix-reprise').close();
  const zero = b.dataset.choix === 'zero';
  if (store.dossier.reprise.premierReel !== zero) { modifier('reprise.premierReel', zero); changer(); }
  enregistrerDabord(() => { if (!zero) return ouvrirReprise(); $('#zero-vous').innerHTML = blocVous(); bullesAide($('#zero-vous')); pasZero = vousRempli() ? 1 : 0; montrerZero(); $('#dlg-zero').showModal(); if (!pasZero) $('#zero-vous').querySelector('input')?.focus(); });
$('#dlg-zero').addEventListener('close', () => { $('#zero-vous').replaceChildren(); });
});
let pasZero = 0;
function montrerZero() {
  const pas = [...document.querySelectorAll('#dlg-zero [data-zero-pas]')];
  pas.forEach((p, i) => { p.hidden = i !== pasZero; });
  document.querySelectorAll('#dlg-zero .nl-progres i').forEach((t, i) => t.classList.toggle('fait', i <= pasZero));
  $('#zero-num').textContent = `Partie ${pasZero + 1} sur ${pas.length}`;
  $('#t-zero').textContent = pas[pasZero].dataset.titre;
  $('#zero-retour').hidden = pasZero === 0;
  $('#zero-suivant').hidden = pasZero === pas.length - 1;
  $('#zero-fin').hidden = pasZero !== pas.length - 1;
}
$('#dlg-zero').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'zero-retour') { pasZero = Math.max(0, pasZero - 1); montrerZero(); }
  if (b.id === 'zero-suivant') { pasZero = Math.min(document.querySelectorAll('#dlg-zero [data-zero-pas]').length - 1, pasZero + 1); montrerZero(); }
  if (b.id === 'zero-fin') { $('#dlg-zero').close(); retourAccueil('C\'est noté.'); }
});
