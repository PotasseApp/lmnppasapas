// Fenêtre « Rattacher des justificatifs » : un fichier à la fois, le document à gauche, sa ligne du journal à droite.
// Chrome, Edge et Opera sur ordinateur : la personne crée une fois son dossier de justificatifs (où elle veut, le nom qu'elle
// veut). L'appli lit ce dossier et ses sous-dossiers. Un fichier posé en haut du dossier est rangé (année, puis catégorie) ;
// un fichier que la personne a rangé elle-même dans un sous-dossier ne bouge pas : sa ligne reçoit son chemin.
// Firefox, Safari, téléphones (ou au choix) : même fenêtre, on choisit plusieurs fichiers d'un coup ; copies renommées
// dans les téléchargements. Rien n'est envoyé sur Internet. Aucun texte n'est mis en HTML : textContent seulement.
import { MARQUE_IMAGE, MAX_FICHIERS, CONSIGNE_CHOIX, proposer, indices, lignesExercice, messageAccesRefuse } from './a-traiter.js';
import {
  cheminJustificatif, appliquerJustificatif, copierDansDossier, telechargerCopie, nomLibre, nomsPris,
  typeOuvrableSur, apiDossierDisponible, surTelephone } from './justificatifs.js';
import { lireToutLeDossier } from './dossier-justificatifs.js';
import { MAX_PIECES, fichiersDe, retirerPiece } from './pieces.js';
import { CATEGORIES, CAT } from './categories.js';
import { lireChoix, nomCategorieLigne, valeurPerso } from './categories-perso.js';
import { libelleLogement } from './logements.js';
import { euros, dateFr, lireNombre, nombrePourSaisie } from './ui.js';
import { lirePdf } from './lecture-pdf.js';
import { lireImage, lirePdfScanne, arreterOcr } from './lecture-image.js';
import { montrerApercu, visionneuse } from './apercu.js';

const TYPES = 'application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.heic,.heif,.webp';
const LISTE_MAX = 60;   // lignes montrées d'un coup dans la liste à choisir

// ---------------------------------------------------------------- petite fabrique d'éléments

function el(tag, attrs = {}, ...enfants) {
  const x = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'classe') x.className = v;
    else if (k === 'texte') x.textContent = v;
    else if (k.startsWith('on')) x.addEventListener(k.slice(2), v);
    else if (v === true) x.setAttribute(k, '');
    else x.setAttribute(k, String(v));
  }
  for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) x.append(e);
  return x;
}
const bouton = (texte, fn, classe = 'bouton', attrs = {}) => el('button', { type: 'button', classe, texte, onclick: fn, ...attrs });
const s1 = (n, un, des = `${un}s`) => `${n} ${n > 1 ? des : un}`;
const montantLigne = (l) => (typeof l.montant === 'number' ? euros(l.montant, 2) : 'à compléter');
const libelleLigne = (l) => `${l.date ? dateFr(l.date) : 'sans date'} · ${l.libelle || '(sans libellé)'} · ${montantLigne(l)}`;
const sansAccents = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------------------------------------------------------------- la fenêtre

let dlg = null, corps = null, erreur = null, champ = null, vue = null;
let ctxF = null, acces = null;
// État : { vue, info, dossier, source: 'boite' | 'fichiers', entrees: [...], suite: [...], n, note, occupe, forcerTelechargement, creation, recherche }
// Une entrée par fichier : { f, dir, nom, chemin, lu, photo, prop, ids, touche, fait, enPlace }
//   photo : lecture du texte d'une photo ou d'un scan, faite pendant que la fenêtre est ouverte : { etape: 'attente' | 'encours' | 'finie', part, etat }
//   touche : la personne a choisi ou enlevé une ligne elle-même, une lecture qui arrive après n'y change rien
//   fait : { chemin, ids, propagees } une fois rattaché ; enPlace : chemin du fichier s'il n'a plus à être copié ni déplacé.
let s = null;

function fenetre() {
  if (dlg) return dlg;
  dlg = el('dialog', { classe: 'dlg-enreg dlg-bien dlg-a-traiter', id: 'dlg-a-traiter', 'aria-labelledby': 't-a-traiter' });
  const x = bouton('✕', () => { if (!s?.occupe) dlg.close(); }, 'dlg-fermer', { 'aria-label': 'Fermer' });
  dlg.append(el('div', { classe: 'dlg-tete' }, el('h2', { id: 't-a-traiter', tabindex: '-1', texte: 'Rattacher des justificatifs' }), x));
  corps = el('div', { classe: 'at-corps' });
  erreur = el('p', { classe: 'nl-erreur', role: 'alert' });
  champ = el('input', { type: 'file', multiple: true, accept: TYPES, hidden: true, id: 'at-fichiers', 'aria-label': 'Choisir les fichiers des justificatifs' });
  champ.addEventListener('change', () => {
    const liste = [...(champ.files || [])];
    if (liste.length) commencer(liste.map((f) => ({ f, dir: null, nom: f.name, chemin: f.name })), 'fichiers');
  });
  dlg.append(erreur, corps, champ);
  // Les cases de cette fenêtre ne sont pas des cases du dossier : l'écoute générale de js/app.js n'a rien à en faire.
  for (const t of ['change', 'input']) dlg.addEventListener(t, (e) => e.stopPropagation());
  // Échap : rien pendant une copie (bloqué à la touche : un deuxième Échap passerait outre « cancel ») ; dans « Nouvelle ligne », retour au fichier.
  dlg.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (s?.occupe) e.preventDefault();
    else if (s?.creation) { e.preventDefault(); s.creation = null; dire(''); panneau('#at-nouvelle'); }
  });
  dlg.addEventListener('cancel', (e) => { if (s?.occupe) e.preventDefault(); });
  dlg.addEventListener('close', () => {
    const neuf = s?.dossierChoisi;
    vue?.vider(); vue = null; arreterOcr();
    champ.value = ''; s = null;
    // Dossier créé ou changé : le bouton de la page prend son nom (« Lire le dossier « … » »).
    if (neuf) { ctxF?.rendre?.(); document.querySelector('[data-action=at-ouvrir]')?.focus(); }
  });
  document.body.append(dlg);
  return dlg;
}

function dire(texte) { erreur.textContent = texte || ''; }
function montrer(...enfants) { corps.replaceChildren(...enfants.flat().filter((e) => e !== null && e !== undefined && e !== false)); }
/** Écrans simples (départ, lecture, bilan) : petite fenêtre. Rapprochement : presque tout l'écran. */
function taille(large) {
  dlg.classList.toggle('at-large', large);
  if (!large) { vue?.vider(); vue = null; }
}

/** Mode de lecture : le dossier de justificatifs (Chrome, Edge, Opera sur ordinateur) ou des fichiers choisis. */
const modeDossier = () => apiDossierDisponible();

/**
 * Ouvre la fenêtre. a = accès au dossier de justificatifs, fourni par js/vues/justificatifs.js :
 * { racine(), perm(), autoriser() → 'granted'|…, choisir() → { racine } | { erreur } }
 */
export function ouvrirATraiter(ctx, a, { lire = false } = {}) {
  ctxF = ctx; acces = a;
  fenetre();
  depart();
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('h2').focus();
  // Bouton « Lire le dossier « … » » : le dossier existe déjà, on le lit tout de suite (le clic vaut geste pour l'accord du navigateur).
  if (lire && modeDossier() && acces.racine()) lireDossier();
}

function choisirFichiers() { dire(''); champ.value = ''; champ.click(); }
function depart(info = '') { s = { vue: 'depart', info, dossierChoisi: s?.dossierChoisi }; dire(''); vueDepart(); }

function vueDepart() {
  taille(false);
  const intro = el('p', { classe: 'dlg-intro', texte: 'L’appli lit vos factures et vous les montre une par une : le document à gauche, la ligne qui lui correspond à droite. Vous vérifiez, puis vous confirmez : rien n’est rattaché sans vous.' });
  const info = s.info ? el('p', { classe: 'etat pret at-info', role: 'status', texte: s.info }) : null;
  if (!modeDossier()) {
    montrer(intro, info,
      el('ol', { classe: 'at-etapes' },
        el('li', { texte: 'Cliquez sur « Choisir les fichiers ».' }),
        el('li', { texte: surTelephone() ? 'Touchez chaque facture (PDF ou photo) pour la sélectionner, puis « Ouvrir » ou « OK ».' : 'Sélectionnez toutes vos factures d’un coup : maintenez la touche Ctrl (Cmd sur Mac) enfoncée en cliquant sur chacune, puis « Ouvrir ».' }),
        el('li', { texte: 'Pour chaque fichier, vérifiez la ligne proposée, puis « Rattacher ».' })),
      el('p', { classe: 'note', texte: `PDF ou photos, 10 Mo au plus chacun. Une copie renommée (date, catégorie, libellé) de chaque fichier rattaché ira dans vos téléchargements.${surTelephone() ? '' : ' Avec Chrome, Edge ou Opera sur un ordinateur, l’appli peut aussi lire et ranger un dossier de justificatifs.'}` }),
      el('div', { classe: 'dlg-actions' }, bouton('Annuler', () => dlg.close()), bouton('Choisir les fichiers', choisirFichiers, 'bouton plein', { id: 'at-choisir' })));
    return;
  }
  const racine = acces.racine();
  if (!racine) {
    montrer(intro, info,
      el('h3', { classe: 'at-titre', texte: 'D’abord, votre dossier de justificatifs (une seule fois)' }),
      el('p', { texte: 'Vous le créez où vous voulez, avec le nom que vous voulez, ou vous prenez celui que vous avez déjà, même avec des sous-dossiers.' }),
      el('p', { classe: 'at-consigne', texte: CONSIGNE_CHOIX }),
      el('div', { classe: 'dlg-actions' }, bouton('Choisir des fichiers à la place', choisirFichiers, 'bouton', { id: 'at-choisir' }), bouton('Créer mon dossier de justificatifs', choisirTravail, 'bouton plein', { id: 'at-travail' })));
    return;
  }
  const accord = acces.perm() === 'granted';
  montrer(intro, info,
    el('ol', { classe: 'at-etapes' },
      el('li', {}, 'Mettez vos factures (PDF ou photos) dans votre dossier ', el('strong', { texte: `« ${racine.name} »` }), ' sur votre ordinateur, avec ou sans sous-dossiers.'),
      el('li', { texte: 'Cliquez sur « Lire le dossier ».' }),
      el('li', { texte: 'Pour chaque fichier, vérifiez la ligne proposée, puis « Rattacher ». Vos sous-dossiers restent comme vous les avez rangés ; un fichier posé en haut du dossier est rangé dans un sous-dossier de l’année puis de la catégorie.' })),
    accord ? null : el('p', { classe: 'note', texte: `Le navigateur va demander l’accès à « ${racine.name} » : acceptez (« Modifier les fichiers »).` }),
    el('div', { classe: 'dlg-actions' },
      bouton('Changer de dossier', choisirTravail, 'lien-bouton at-changer', { id: 'at-travail' }),
      bouton('Choisir des fichiers à la place', choisirFichiers, 'bouton', { id: 'at-choisir' }),
      bouton('Lire le dossier', lireDossier, 'bouton plein', { id: 'at-lire' })));
}

async function choisirTravail() {
  dire('');
  const r = await acces.choisir();
  if (!dlg.open) return;
  if (r.erreur) { dire(r.erreur); vueDepart(); return; }
  s.dossierChoisi = true;
  s.info = `C’est prêt : votre dossier de justificatifs est « ${r.racine.name} ». Mettez-y vos factures, puis cliquez sur « Lire le dossier ».`;
  vueDepart();
}

async function lireDossier() {
  dire('');
  const racine = acces.racine();
  if (!racine) return vueDepart();
  if ((await acces.autoriser()) !== 'granted') { if (dlg.open) { dire(messageAccesRefuse(racine.name)); vueDepart(); } return; }
  if (!dlg.open) return;
  const d = ctxF.dossier, moi = s, etat = el('p', { classe: 'at-progres', role: 'status', texte: 'Lecture du dossier et de ses sous-dossiers…' });
  montrer(etat);
  let lu;
  try {
    lu = await lireToutLeDossier(racine, { deja: d.journal.flatMap(fichiersDe), annee: d.annee, avancer: (n) => { etat.textContent = `Lecture du dossier et de ses sous-dossiers : ${s1(n, 'fichier trouvé', 'fichiers trouvés')}…`; } });
  } catch (e) {
    if (s !== moi) return;
    vueDepart();
    dire(`Le dossier « ${racine.name} » n’a pas pu être lu (${e?.message || e?.name || 'erreur'}). A-t-il été déplacé ou renommé ? Cliquez sur « Changer de dossier », ou choisissez les fichiers à la place.`);
    return;
  }
  if (s !== moi) return;   // fenêtre fermée ou recommencée pendant la lecture
  const notes = [
    lu.rattaches && `${s1(lu.rattaches, 'fichier déjà rattaché, pas remontré', 'fichiers déjà rattachés, pas remontrés')}.`,
    lu.autresAnnees.length && `${lu.autresAnnees.length > 1 ? 'Dossiers' : 'Dossier'} ${lu.autresAnnees.map((x) => `« ${x} »`).join(', ')} : ${lu.autresAnnees.length > 1 ? 'autres années' : 'autre année'}, pas ${lu.autresAnnees.length > 1 ? 'lus' : 'lu'} (votre déclaration est celle de ${d.annee}).`,
    lu.autres && `${s1(lu.autres, 'fichier qui n’est ni un PDF ni une photo, laissé de côté', 'fichiers qui ne sont ni des PDF ni des photos, laissés de côté')}.`,
    lu.coupe && 'Ce dossier est trop grand : tout n’a pas été lu. Choisissez un dossier qui ne contient que vos justificatifs.',
  ].filter(Boolean);
  if (!lu.fichiers.length) {
    vueDepart();
    dire(`${lu.rattaches ? `Tout est déjà rattaché dans « ${racine.name} »` : `Aucune facture à rattacher dans « ${racine.name} »`}. ${lu.rattaches ? '' : 'Mettez-y vos factures (PDF ou photos), puis cliquez de nouveau sur « Lire le dossier ». '}${notes.join(' ')}${lu.ecartes.length ? ` Pas lus : ${lu.ecartes.slice(0, 5).map((x) => `${x.chemin} (${x.pourquoi})`).join(' ; ')}${lu.ecartes.length > 5 ? '…' : ''}` : ''}`.trim());
    return;
  }
  commencer(lu.fichiers.map((x) => ({ ...x, enPlace: x.chemin.includes('/') ? x.chemin : '' })), 'boite', notes, lu.ecartes);
}

/** Lit les fichiers (texte des PDF), fait les propositions et montre le premier. Au-delà de MAX_FICHIERS, la suite vient après. */
async function commencer(entrees, source, notes = [], ecartes = []) {
  dire('');
  taille(false);
  arreterOcr();
  const d = ctxF.dossier, lot = entrees.slice(0, MAX_FICHIERS);
  const moi = s = { vue: 'lecture', dossier: d, source, entrees: lot, suite: entrees.slice(MAX_FICHIERS), notes, ecartes, n: 0, occupe: false, garde: 0, creation: null, recherche: '', tout: false, dossierChoisi: s?.dossierChoisi };
  const etat = el('p', { classe: 'at-progres', role: 'status', texte: 'Lecture des fichiers…' });
  montrer(etat);
  for (const [i, e] of lot.entries()) {
    etat.textContent = `Lecture des fichiers : ${i + 1} sur ${lot.length}…`;
    e.lu = await lirePdf(e.f);
    if (s !== moi) return;
  }
  if (ctxF.dossier !== d) return depart('Un autre dossier a été ouvert entre-temps : recommencez.');
  const props = proposer(lot.map((e) => e.f), d, lot.map((e) => e.lu.texte || null));
  lot.forEach((e, i) => { e.prop = props[i]; e.ids = props[i].choix ? [props[i].choix] : []; e.fait = null; e.enPlace ||= ''; e.touche = false; e.photo = e.prop.statut !== 'ignore' && ['sans_texte', 'pas_pdf'].includes(e.lu.etat) ? { etape: 'attente', part: 0, etat: '' } : null; });
  s.vue = 'rapprochement';
  aller(0);
  lirePhotos(moi);
}

/**
 * Photos et PDF scannés : leur texte est lu dans ce navigateur pendant que la personne travaille (quelques secondes chacun),
 * le fichier affiché d'abord. Une lecture de photo peut se tromper d'un chiffre : elle propose une ligne « à vérifier », jamais plus.
 */
async function lirePhotos(moi) {
  for (;;) {
    const attend = (e) => e.photo?.etape === 'attente' && !e.fait, e = attend(moi.entrees[moi.n]) ? moi.entrees[moi.n] : moi.entrees.find(attend);
    if (s !== moi || !e) return;
    e.photo.etape = 'encours'; rafraichir(e);
    const r = await (e.lu.etat === 'pas_pdf' ? lireImage : lirePdfScanne)(e.f, { avancer: (part) => { e.photo.part = part; const x = s === moi && courante() === e && dlg.querySelector('#at-photo-part'); if (x) x.textContent = `${Math.round(part * 100)} %`; } });
    if (s !== moi) return;
    e.photo.etape = 'finie'; e.photo.etat = r.etat;
    if (r.etat === 'ok') {
      e.lu = { ...e.lu, texte: MARQUE_IMAGE + r.texte, relus: r.relus };
      if (!e.fait) {
        const p = proposer(moi.entrees.map((x) => x.f), moi.dossier, moi.entrees.map((x) => x.lu.texte || null))[moi.entrees.indexOf(e)];
        if (p.statut === 'sur') { p.statut = 'verifier'; p.coche = false; }
        e.prop = p;
        if (!e.touche) e.ids = p.choix ? [p.choix] : [];
      }
    }
    rafraichir(e);
  }
}
/** Redessine la moitié droite si ce fichier est affiché, sans déranger une recherche ou une saisie en cours. */
function rafraichir(e) {
  if (s?.vue !== 'rapprochement' || courante() !== e || e.fait || s.occupe || !dlg.querySelector('#at-droite')) return;
  if (s.creation) { if (s.creation.touchee) return; s.creation = { ...depuisFichier(e), choix: s.creation.choix }; }
  const id = dlg.contains(document.activeElement) ? document.activeElement.id : '';
  panneau(id ? `#${CSS.escape(id)}` : '');
}

// ---------------------------------------------------------------- rapprochement : le document à gauche, la ligne à droite

const ETIQUETTES = { sur: ['Correspond', 'ok'], verifier: ['À vérifier', 'verif'], aucun: ['À choisir', 'neutre'], ignore: ['Pas utilisable', 'neutre'], doublon: ['Doublon ?', 'verif'] };
const courante = () => s.entrees[s.n];
const restantes = () => s.entrees.filter((e) => !e.fait && e.prop.statut !== 'ignore');
const marque = (e) => (e.fait ? '✓ ' : '');

/** Le fichier suivant qui n'est pas encore rattaché, en repartant du début s'il le faut ; -1 si tout est fait. */
function prochain() {
  const N = s.entrees.length;
  for (let k = 1; k <= N; k++) { const i = (s.n + k) % N, e = s.entrees[i]; if (!e.fait && e.prop.statut !== 'ignore') return i; }
  return -1;
}
function aller(i, { entete = true } = {}) {
  if (!s || s.occupe) return;
  s.n = i; s.creation = null; s.recherche = ''; s.tout = false;
  dire('');
  vueRapprochement();
  if (entete) dlg.querySelector('#at-titre-fichier')?.focus({ preventScroll: true });
}
function suivant() { const i = prochain(); if (i < 0 || i === s.n && courante().fait) vueFin(); else aller(i); }

function vueRapprochement() {
  taille(true);
  const e = courante(), N = s.entrees.length, faits = s.entrees.filter((x) => x.fait).length;
  const sel = el('select', { id: 'at-fichier', 'aria-label': 'Aller à un fichier' }, s.entrees.map((x, i) => el('option', { value: i, texte: `${marque(x)}${i + 1}. ${x.chemin}` })));
  sel.value = String(s.n);
  sel.addEventListener('change', () => aller(Number(sel.value)));
  const barre = el('div', { classe: 'at-barre' },
    bouton('‹ Précédent', () => aller((s.n + N - 1) % N), 'bouton', { id: 'at-precedent', disabled: N < 2 }),
    el('div', { classe: 'at-ou-suis-je' }, sel, el('span', { classe: 'note', role: 'status', texte: `Fichier ${s.n + 1} sur ${N} · ${s1(faits, 'rattaché', 'rattachés')}` })),
    bouton('Suivant ›', () => aller((s.n + 1) % N), 'bouton', { id: 'at-suivant', disabled: N < 2 }),
    bouton('Terminer', vueFin, 'lien-bouton', { id: 'at-terminer' }));
  const infoDoc = el('p', { classe: 'note at-doc-info', role: 'status' }), pages = el('div', { classe: 'at-pages', id: 'at-pages', tabindex: '0', 'aria-label': `Document : ${e.nom}` });
  const doc = el('section', { classe: 'at-doc', 'aria-labelledby': 'at-titre-fichier' },
    el('div', { classe: 'at-doc-tete' },
      el('h3', { id: 'at-titre-fichier', tabindex: '-1', texte: e.nom }),
      bouton('Agrandir', () => agrandir(e), 'bouton petit', { id: 'at-agrandir', 'aria-label': `Agrandir ${e.nom}` })),
    e.chemin.includes('/') && s.source === 'boite' ? el('p', { classe: 'note at-doc-chemin', texte: `Dans : ${e.chemin.split('/').slice(0, -1).join(' › ')}` }) : null,
    infoDoc, pages);
  const droite = el('section', { classe: 'at-droite', id: 'at-droite', 'aria-label': 'Ligne de Recettes et dépenses' });
  montrer(barre, el('div', { classe: 'at-deux' }, doc, droite, el('div', { classe: 'at-pied', id: 'at-pied' })));
  panneau();
  vue?.vider();
  vue = visionneuse(pages, (t) => { infoDoc.textContent = t; }, 'Ouvrez-le depuis votre ordinateur pour le vérifier.');
  dessiner(e, infoDoc);
}

async function dessiner(e, info) {
  const v = vue, type = await typeOuvrableSur(e.f).catch(() => null);
  if (v !== vue) return;
  if (type) await v.montrer(e.nom, new Blob([e.f], { type }));
  else info.textContent = /\.hei[cf]$/i.test(e.nom) ? 'Photo d’iPhone (HEIC) : ce navigateur ne sait pas l’afficher. Ouvrez-la depuis votre ordinateur pour la vérifier ; elle peut quand même être rattachée.' : 'Ce fichier ne peut pas être montré ici (ni PDF, ni image courante). Ouvrez-le depuis votre ordinateur pour le vérifier.';
}

async function agrandir(e) {
  const type = await typeOuvrableSur(e.f).catch(() => null);
  if (!type) { dire(`« ${e.nom} » ne peut pas être montré ici.`); return; }
  const b = new Blob([e.f], { type });
  await montrerApercu(e.nom, b, () => {
    const url = URL.createObjectURL(b), a = el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
}

/** Une ligne du journal en entier : une case pour la date, une pour le prix, une pour le libellé, une pour la catégorie. */
function cases(l) {
  const d = ctxF.dossier, L = fichiersDe(l);
  const c = (nom, valeur, classe = '') => el('div', { classe: `at-case ${classe}` }, el('dt', { texte: nom }), el('dd', { texte: valeur }));
  return el('dl', { classe: 'at-cases' },
    c('Date', l.date ? dateFr(l.date) : 'sans date'), c('Prix', montantLigne(l), 'at-prix'), c('Libellé', l.libelle || '(sans libellé)', 'at-tout'),
    c('Catégorie', nomCategorieLigne(d, l) || 'à choisir', 'at-tout'),
    d.logements.length > 1 ? c('Logement', l.logement ? libelleLogement(d, l.logement) : 'à choisir', 'at-tout') : null,
    L.length ? c(L.length > 1 ? 'Justificatifs déjà joints' : 'Justificatif déjà joint', L.map((x) => x.split('/').pop()).join(' + '), 'at-tout at-deja') : null);
}

const lignesTriees = () => lignesExercice(ctxF.dossier).slice().sort((a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999')));

/** La moitié droite : ce qui correspond, les autres lignes, « Ajouter une ligne », et le bouton qui confirme. */
function panneau(focus = '') {
  const zone = dlg.querySelector('#at-droite'), e = courante(), d = ctxF.dossier;
  if (!zone) return;
  const ligne = (id) => d.journal.find((l) => l.id === id);
  e.ids = e.ids.filter(ligne);
  // Le bas (ce qui confirme) est à part : il reste toujours visible, et ne cache jamais une case.
  const poser = (...x) => {
    const L = x.flat().filter(Boolean), pied = L.filter((k) => k.classList.contains('at-pied'));
    zone.replaceChildren(...L.filter((k) => !pied.includes(k)));
    dlg.querySelector('#at-pied').replaceChildren(...pied.flatMap((k) => [...k.childNodes]));
    if (focus) dlg.querySelector(focus)?.focus();
  };
  if (e.prop.statut === 'ignore') return poser(el('p', { classe: 'etat a_revoir' }, el('span', { texte: `${e.prop.note} Il ne peut pas être rattaché.` })), el('div', { classe: 'at-pied' }, el('div', { classe: 'dlg-actions' }, bouton('Fichier suivant', suivant, 'bouton plein', { id: 'at-passer' }))));
  if (e.fait) return poser(...panneauFait(e, ligne));
  if (s.creation) return poser(...formulaire(e));
  const [etiq, genre] = e.ids.length && e.prop.choix !== e.ids[0] ? ['Choisi par vous', 'ok'] : ETIQUETTES[e.ids.length || e.prop.statut !== 'verifier' && e.prop.statut !== 'sur' ? e.prop.statut : 'aucun'];
  const note = e.prop.note.replace(/^(Correspond|À vérifier)[\s\u00a0]: ./, (x) => x.at(-1).toUpperCase());
  const lecture = { protege: 'Ce PDF est protégé par un mot de passe : l’appli n’a pu lire que son nom.', abime: 'Ce PDF est abîmé : l’appli n’a pu lire que son nom.', trop_long: 'Ce PDF est trop long à lire : seul son nom a servi.' }[e.lu.etat];
  const choisies = e.ids.map((id) => { const l = ligne(id); return el('li', { 'data-at-choisie': id }, cases(l), bouton('Ce n’est pas cette ligne', () => { e.ids = e.ids.filter((x) => x !== id); e.touche = true; panneau('#at-recherche'); }, 'lien-bouton', { 'aria-label': `Enlever la ligne ${libelleLigne(l)}` })); });
  // Les autres : d'abord celles qui ressemblent au fichier ; une recherche, ou « Voir toutes les lignes », montre le reste.
  const champRecherche = el('input', { type: 'search', id: 'at-recherche', maxlength: 100, autocomplete: 'off', placeholder: 'Libellé, montant, date…', value: s.recherche });
  const liste = el('div', { id: 'at-autres' });
  const majListe = () => liste.replaceChildren(...autresLignes(e));
  champRecherche.addEventListener('input', () => { s.recherche = champRecherche.value; s.tout = false; majListe(); });
  majListe();
  poser(
    el('p', { classe: 'at-statut' }, el('span', { classe: `j-etiquette ${genre}`, texte: etiq }), ' ', etiq === 'Choisi par vous' ? '' : note),
    e.homonyme ? el('p', { classe: 'note', texte: 'Une ligne porte déjà un fichier de ce nom. Est-ce le même document ? Si oui, passez-le.' }) : null,
    etatPhoto(e) || (lecture ? el('p', { classe: 'note', texte: lecture }) : null),
    e.ids.length ? el('h3', { classe: 'at-titre', texte: e.ids.length > 1 ? `Ce fichier sera rattaché à ces ${e.ids.length} lignes` : 'Ce fichier sera rattaché à cette ligne' }) : null,
    e.ids.length ? el('ul', { classe: 'at-choisies' }, choisies) : null,
    el('div', { classe: 'at-nouvelle' }, bouton('+ Ajouter une ligne', () => { s.creation = depuisFichier(e); panneau('#at-n-date'); }, 'bouton', { id: 'at-nouvelle' }), el('span', { classe: 'note', texte: 'La dépense n’est pas encore dans votre tableau ? Créez-la ici, avec ce fichier.' })),
    el('div', { classe: 'champ at-chercher' }, el('label', { for: 'at-recherche', texte: e.ids.length ? 'Ce fichier vaut aussi pour une autre ligne ?' : 'Choisissez la ligne' }), champRecherche),
    liste,
    piedRattacher(e));
}

/** Où en est la lecture du texte d'une photo ou d'un scan. Rien à dire pour un PDF ordinaire. */
function etatPhoto(e) {
  const p = e.photo;
  if (!p) return null;
  const quoi = e.lu.etat === 'pas_pdf' ? 'la photo' : 'la page scannée';
  if (p.etape !== 'finie') return el('p', { classe: 'note at-photo', role: 'status' }, p.etape === 'encours' ? `L’appli lit ${quoi}, ici, sur votre appareil : ` : `L’appli va lire ${quoi} (quelques secondes). `, p.etape === 'encours' ? el('span', { id: 'at-photo-part', texte: `${Math.round(p.part * 100)} %` }) : null, ' Vous pouvez déjà choisir la ligne.');
  return el('p', { classe: 'note at-photo' }, {
    ok: 'Texte lu sur une image : un chiffre peut être faux. Comparez le prix et la date avec le document.',
    illisible: `L’appli n’a pas réussi à lire ${quoi} (floue, sombre ou trop petite) : seul son nom a servi.`,
    pas_lisible_ici: 'Photo d’iPhone (HEIC) : ce navigateur ne sait pas l’ouvrir, seul son nom a servi. Sur l’iPhone, choisissez Réglages, Appareil photo, Formats, « Le plus compatible » pour les prochaines.',
    trop_long: `La lecture de ${quoi} a été trop longue : seul son nom a servi.`,
    panne: `Le lecteur de photos n’a pas pu démarrer (pas d’Internet la première fois ?) : seul le nom du fichier a servi.`,
  }[p.etat]);
}

function autresLignes(e) {
  const toutes = lignesTriees().filter((l) => !e.ids.includes(l.id)), parId = new Map(toutes.map((l) => [l.id, l]));
  const d = ctxF.dossier, q = sansAccents(s.recherche.trim()), tout = s.tout;
  const proches = e.prop.candidats.map((c) => parId.get(c.id)).filter(Boolean);
  const texte = (l) => sansAccents([l.libelle, nomCategorieLigne(d, l), dateFr(l.date), montantLigne(l), typeof l.montant === 'number' ? nombrePourSaisie(l.montant) : '', l.remarque].join(' ')).replace(/[\u00a0\u202f]/g, ' ');
  const trouvees = q ? toutes.filter((l) => q.split(/\s+/).every((m) => texte(l).includes(m))) : tout ? toutes : proches;
  const rang = (l) => el('li', {}, el('button', { type: 'button', classe: 'at-ligne', 'data-at-ligne': l.id, 'aria-label': `${e.ids.length ? 'Ajouter aussi' : 'Choisir'} la ligne ${libelleLigne(l)}`, onclick: () => { e.ids.push(l.id); e.touche = true; s.recherche = ''; s.tout = false; panneau('#at-rattacher'); } },
    el('span', { classe: 'at-l-date', texte: l.date ? dateFr(l.date) : 'sans date' }), el('span', { classe: 'at-l-prix', texte: montantLigne(l) }),
    el('span', { classe: 'at-l-lib' }, el('strong', { texte: l.libelle || '(sans libellé)' }), el('small', { texte: [nomCategorieLigne(d, l) || 'sans catégorie', fichiersDe(l).length ? `${s1(fichiersDe(l).length, 'justificatif')} déjà` : ''].filter(Boolean).join(' · ') }))));
  const titre = q ? (trouvees.length ? `${s1(trouvees.length, 'ligne trouvée', 'lignes trouvées')}` : 'Aucune ligne ne correspond à votre recherche.') : tout ? `Toutes les lignes (${toutes.length})` : proches.length ? 'Lignes qui ressemblent à ce fichier' : '';
  return [titre ? el('p', { classe: 'note at-liste-titre', role: 'status', texte: titre }) : null,
    trouvees.length ? el('ul', { classe: 'at-lignes' }, trouvees.slice(0, LISTE_MAX).map(rang)) : null,
    trouvees.length > LISTE_MAX ? el('p', { classe: 'note', texte: `Les ${LISTE_MAX} premières seulement : précisez la recherche.` }) : null,
    !q && !tout && toutes.length > proches.length ? bouton(`Voir toutes les lignes (${toutes.length})`, () => { s.tout = true; s.recherche = ''; panneau('.at-ligne'); }, 'lien-bouton', { id: 'at-toutes' }) : null,
  ].filter(Boolean);
}

/** Où iront les fichiers : 'dossier' (accès donné ou à demander) ou 'telechargements'. */
const rangement = () => (s.forcerTelechargement || !modeDossier() || !acces.racine() ? 'telechargements' : 'dossier');

function piedRattacher(e) {
  const ou = e.enPlace ? 'Ce fichier reste où il est.' : rangement() === 'dossier'
    ? `Il sera rangé dans « ${acces.racine().name} », par année puis catégorie${s.source === 'boite' ? '' : ' ; l’original reste où il est'}.` : 'Une copie renommée ira dans vos téléchargements.';
  const b = bouton(e.ids.length > 1 ? `Rattacher aux ${e.ids.length} lignes` : 'Rattacher', () => rattacher(e), 'bouton plein', { id: 'at-rattacher', 'aria-disabled': e.ids.length ? null : 'true' });
  return el('div', { classe: 'at-pied' }, el('p', { classe: 'note at-ou', texte: ou }), el('div', { classe: 'dlg-actions' }, bouton('Passer', suivant, 'bouton', { id: 'at-passer' }), b));
}

function panneauFait(e, ligne) {
  const L = e.fait.ids.map(ligne).filter(Boolean);
  return [
    el('p', { classe: 'etat pret at-info', role: 'status', texte: `Rattaché à ${s1(L.length, 'ligne')}.${e.fait.propagees ? ` Il vaut aussi pour ${s1(e.fait.propagees, 'autre échéance', 'autres échéances')} de la même récurrence.` : ''}` }),
    e.fait.pleines.length ? el('p', { classe: 'at-alerte', texte: `Pas ajouté à ${e.fait.pleines.map(ligne).filter(Boolean).map(libelleLigne).join(' ; ')} : déjà ${MAX_PIECES} justificatifs, le maximum.` }) : null,
    el('ul', { classe: 'at-choisies' }, L.map((l) => el('li', {}, cases(l)))),
    el('p', { classe: 'note j-chemin', texte: e.fait.chemin }),
    el('div', { classe: 'at-pied' }, el('div', { classe: 'dlg-actions' },
      bouton(e.fait.nouvelle ? 'Annuler, et retirer la ligne ajoutée' : 'Annuler ce rattachement', () => detacher(e), 'bouton', { id: 'at-detacher' }),
      bouton(restantes().length ? 'Fichier suivant' : 'Terminer', suivant, 'bouton plein', { id: 'at-passer' }))),
  ];
}

/** Remet les lignes et les récurrences comme avant ce rattachement ; une ligne ajoutée avec ce fichier part aussi. Le fichier reste où il a été rangé. */
function detacher(e) {
  const d = ctxF.dossier, { chemin, avant, nouvelle } = e.fait;
  if (d !== s.dossier) return;
  for (const l of [...d.journal]) {
    if (!fichiersDe(l).includes(chemin)) continue;
    const [premier, autres] = avant.lignes.get(l.id) || [''];
    if (fichiersDe({ justificatif: premier, autresPieces: autres }).includes(chemin)) continue;   // elle l'avait déjà avant
    retirerPiece(l, chemin);
    if (l.id === nouvelle && !fichiersDe(l).length) d.journal.splice(d.journal.indexOf(l), 1);
    else if (!l.justificatif && premier) l.justificatif = premier;   // la mention « Sans justificatif (récurrence) » revient
  }
  for (const r of d.recurrences || []) if (r.lien === chemin) r.lien = avant.liens.get(r.id) || '';
  e.ids = e.fait.ids.filter((id) => d.journal.some((l) => l.id === id)); e.enPlace = chemin; e.fait = null;
  ctxF.changer();
  vueRapprochement();
  dlg.querySelector(e.ids.length ? '#at-rattacher' : '#at-nouvelle')?.focus();
}

// ---------------------------------------------------------------- « Ajouter une ligne », avec ce fichier

/** Valeurs de départ du formulaire : seulement ce que le fichier dit sans ambiguïté. Le reste est proposé à côté, à choisir. */
// Un montant lu sur une photo n'est écrit d'avance que si les deux lectures de la page sont d'accord (relus) ; sinon il est seulement proposé.
function depuisFichier(e) {
  const d = ctxF.dossier, lu = indices(e.nom, e.lu.texte || '', d.annee), an = String(d.annee);
  const dates = lu.dates.filter((x) => x.iso.startsWith(an)), m = lu.montants.find((x) => x.sur && (!e.lu.relus || e.lu.relus.includes(Math.round(x.valeur * 100)))), j = dates.find((x) => x.sur);
  return { date: j?.iso || '', montant: m ? nombrePourSaisie(m.valeur) : '', libelle: lu.libelle || '', choix: '', logement: d.logements.length > 1 ? '' : d.logements[0].id, montants: lu.montants, dates, horsAnnee: lu.dates.length > 0 && !dates.length ? lu.dates[0].iso : '' };
}

function formulaire(e) {
  const c = s.creation, d = ctxF.dossier;
  const entree = (id, nom, attrs, cle) => { const x = el('input', { id, value: c[cle], ...attrs }); x.addEventListener('input', () => { c[cle] = x.value; c.touchee = true; }); x.addEventListener('change', () => { c[cle] = x.value; }); return el('div', { classe: 'champ' }, el('label', { for: id, texte: nom }), x); };
  const puces = (liste, texte, cle, valeur, id) => (liste.length ? el('p', { classe: 'at-puces' }, el('span', { classe: 'note', texte: 'Lu dans le fichier : ' }), liste.slice(0, 5).map((x) => bouton(texte(x), () => { c[cle] = valeur(x); c.touchee = true; const i = dlg.querySelector(id); i.value = c[cle]; i.focus(); }, 'bouton petit'))) : null);
  const cat = el('select', { id: 'at-n-cat' }, el('option', { value: '', texte: 'Choisir…' }),
    d.categoriesPerso?.length ? el('optgroup', { label: 'Vos catégories' }, d.categoriesPerso.map((p) => el('option', { value: valeurPerso(p.id), texte: p.nom }))) : null,
    [['charge', 'Dépenses'], ['produit', 'Recettes'], ['immobilisation', 'Achat amortissable'], ['fiscal', 'Fonds ALUR'], ['hors_resultat', 'Hors résultat']].map(([t, nom]) => el('optgroup', { label: nom }, CATEGORIES.filter((x) => x.type === t).map((x) => el('option', { value: x.id, texte: x.label })))));
  const aide = el('p', { classe: 'note', id: 'at-n-aide' });
  const majAide = () => { const { categorie } = lireChoix(d, c.choix); aide.textContent = CAT[categorie]?.aide || ''; };
  cat.value = c.choix; majAide();
  cat.addEventListener('change', () => { c.choix = cat.value; majAide(); });
  let lg = null;
  if (d.logements.length > 1) {
    const x = el('select', { id: 'at-n-logement' }, el('option', { value: '', texte: 'Choisir…' }), d.logements.map((l) => el('option', { value: l.id, texte: libelleLogement(d, l.id) })));
    x.value = c.logement; x.addEventListener('change', () => { c.logement = x.value; });
    lg = el('div', { classe: 'champ' }, el('label', { for: 'at-n-logement', texte: 'Logement' }), x);
  }
  return [
    el('h3', { classe: 'at-titre', texte: 'Nouvelle ligne, avec ce fichier' }),
    e.photo?.etape === 'encours' || e.photo?.etape === 'attente' ? etatPhoto(e) : el('p', { classe: 'note', texte: e.photo?.etat === 'ok' ? 'Lu sur une photo : un chiffre peut être faux. Vérifiez chaque case sur le document.' : 'Vérifiez chaque case sur le document.' }),
    el('div', { classe: 'at-formulaire' },
      entree('at-n-date', `Date du paiement (en ${d.annee})`, { type: 'date', min: `${d.annee}-01-01`, max: `${d.annee}-12-31` }, 'date'),
      puces(c.dates, (x) => `${dateFr(x.iso)}${x.quoi ? ` (${x.quoi})` : ''}`, 'date', (x) => x.iso, '#at-n-date'),
      c.horsAnnee ? el('p', { classe: 'note', texte: `Le fichier porte la date du ${dateFr(c.horsAnnee)}, hors de ${d.annee}. Seules les sommes payées en ${d.annee} se notent ici.` }) : null,
      entree('at-n-montant', 'Prix (€)', { classe: 'nombre', inputmode: 'decimal', autocomplete: 'off', maxlength: 14 }, 'montant'),
      puces(c.montants, (x) => `${euros(x.valeur, 2)}${x.quoi ? ` (${x.quoi})` : ''}`, 'montant', (x) => nombrePourSaisie(x.valeur), '#at-n-montant'),
      entree('at-n-libelle', 'Libellé', { maxlength: 200, autocomplete: 'off', placeholder: 'Plombier, fuite évier' }, 'libelle'),
      el('div', { classe: 'champ' }, el('label', { for: 'at-n-cat', texte: 'Catégorie' }), cat), aide, lg),
    e.ids.length ? el('p', { classe: 'note', texte: `Le fichier sera aussi rattaché à : ${e.ids.map((id) => libelleLigne(d.journal.find((l) => l.id === id))).join(' ; ')}.` }) : null,
    el('div', { classe: 'at-pied' }, el('div', { classe: 'dlg-actions' },
      bouton('Annuler', () => { s.creation = null; dire(''); panneau('#at-nouvelle'); }, 'bouton', { id: 'at-n-annuler' }),
      bouton('Ajouter la ligne et rattacher', () => creer(e), 'bouton plein', { id: 'at-n-creer' }))),
  ];
}

function creer(e) {
  if (s.occupe || performance.now() < s.garde) return;
  const c = s.creation, d = ctxF.dossier, m = lireNombre(c.montant), { categorie, perso } = lireChoix(d, c.choix);
  const faute = !/^\d{4}-\d{2}-\d{2}$/.test(c.date) ? ['Indiquez la date du paiement.', '#at-n-date']
    : !c.date.startsWith(String(d.annee)) ? [`Cette date n’est pas en ${d.annee} : seules les sommes payées dans l’année se notent ici.`, '#at-n-date']
    : typeof m !== 'number' || m === 0 ? ['Indiquez le prix, par exemple 120,50.', '#at-n-montant']
    : !CAT[categorie] ? ['Choisissez la catégorie.', '#at-n-cat']
    : d.logements.length > 1 && !d.logements.some((l) => l.id === c.logement) ? ['Choisissez le logement.', '#at-n-logement'] : null;
  if (faute) { dire(faute[0]); dlg.querySelector(faute[1])?.focus(); return; }
  rattacher(e, { id: ctxF.uid(), date: c.date, libelle: c.libelle.trim().slice(0, 200) || d.categoriesPerso?.find((p) => p.id === perso)?.nom || CAT[categorie].label, categorie, montant: m, justificatif: '', remarque: '', logement: c.logement || d.logements[0].id, ...(perso ? { perso } : {}) });
}

// ---------------------------------------------------------------- rattacher

/** Ce que portent les lignes et les récurrences, pour pouvoir tout remettre comme avant (« Annuler ce rattachement »). */
const photographier = (d) => ({ lignes: new Map(d.journal.map((l) => [l.id, [l.justificatif, l.autresPieces]])), liens: new Map((d.recurrences || []).map((r) => [r.id, r.lien])) });

/**
 * Range le fichier si besoin, puis l'inscrit dans les lignes choisies (et dans la nouvelle ligne, s'il y en a une).
 * « occupe » est posé avant la première attente : un deuxième clic ne peut ni recommencer la copie, ni créer la ligne deux fois.
 */
async function rattacher(e, nouvelle = null) {
  const moi = s;
  if (!moi || moi.occupe || performance.now() < moi.garde) return;
  moi.occupe = true;
  let fini = false;
  try { fini = await ranger(e, nouvelle, moi); } finally { moi.occupe = false; }
  if (!fini) return;
  // La fenêtre a pu se fermer pendant la copie : le rattachement est fait, on le dit sur la page.
  if (s !== moi) { ctxF.toast(`« ${e.nom} » est rattaché.`, { duree: 5000 }); return; }
  moi.creation = null;
  const reste = prochain();
  if (reste < 0) return vueFin();
  aller(reste);
  // Le bouton du fichier suivant est au même endroit : un double clic ne doit pas le rattacher sans qu'on l'ait vu.
  moi.garde = performance.now() + 700;
}

/** Renvoie true si le fichier est rattaché. */
async function ranger(e, nouvelle, moi) {
  const d = ctxF.dossier;
  if (d !== moi.dossier) { dire('Un autre dossier a été ouvert entre-temps : rien n’a été rattaché. Fermez cette fenêtre et recommencez.'); return false; }
  const ids = [...e.ids, ...(nouvelle ? [nouvelle.id] : [])];
  if (!ids.length) { dire('Choisissez d’abord la ligne, ou ajoutez-en une.'); dlg.querySelector('#at-recherche')?.focus(); return false; }
  dire('');
  const ou = rangement(), racine = acces.racine();
  if (!e.enPlace && ou === 'dossier' && (await acces.autoriser()) !== 'granted') {
    if (s !== moi) return false;
    dire(messageAccesRefuse(racine.name));
    erreur.append(' ', bouton('Mettre les copies dans mes téléchargements à la place', () => { s.forcerTelechargement = true; dire(''); panneau('#at-rattacher'); }, 'bouton', { id: 'at-vers-telechargements' }));
    return false;
  }
  const premiere = e.ids.length ? d.journal.find((l) => l.id === e.ids[0]) : nouvelle;
  if (s !== moi || ctxF.dossier !== d || !premiere) return false;
  let chemin = e.enPlace, original = true;
  try {
    if (!chemin) {
      const { dossiers, nom } = cheminJustificatif(d.annee, premiere, e.nom, e.f.type, ids.length - 1);
      if (ou === 'dossier') {
        chemin = await copierDansDossier(racine, dossiers, nom, e.f);
        // Posé en haut du dossier : il est déplacé. La copie est écrite en entier avant de retirer l'original.
        if (moi.source === 'boite') try { await e.dir.removeEntry(e.nom); } catch { original = false; }
      } else { chemin = nomLibre(nom, nomsPris(d)); telechargerCopie(e.f, chemin); await pause(300); }
    }
  } catch (x) {
    dire(`« ${e.nom} » n’a pas pu être rangé (${x?.message || x?.name || 'erreur'}) : rien n’a été rattaché.`);
    return false;
  }
  e.enPlace = chemin;
  if (ctxF.dossier !== d) { dire(`Un autre dossier a été ouvert entre-temps : ce fichier n’a pas été rattaché.${ou === 'dossier' ? ` Il est rangé ici : ${chemin}.` : ''}`); return false; }
  const avant = photographier(d);
  if (nouvelle) d.journal.push(nouvelle);
  const r = appliquerJustificatif(d, ids, chemin, { periode: true });
  if (!r.faites.length) { dire(`${ids.length > 1 ? 'Ces lignes ont' : 'Cette ligne a'} déjà ${MAX_PIECES} justificatifs, le maximum : retirez-en un d’abord, dans Recettes et dépenses.`); return false; }
  e.ids = r.faites;
  e.fait = { chemin, ids: r.faites, pleines: r.pleines, propagees: r.propagees, original, nouvelle: nouvelle?.id || '', avant };
  ctxF.changer();
  return true;
}

// ---------------------------------------------------------------- bilan

function vueFin() {
  dire('');
  taille(false);
  const d = ctxF.dossier, faits = s.entrees.filter((e) => e.fait), restent = restantes(), ligne = (id) => d.journal.find((l) => l.id === id);
  const gardes = faits.filter((e) => e.fait.original === false);
  montrer(
    el('p', { classe: 'etat pret at-info', role: 'status', texte: faits.length ? `${faits.length > 1 ? `${faits.length} justificatifs rattachés` : '1 justificatif rattaché'}.` : 'Aucun justificatif n’a été rattaché.' }),
    faits.length ? el('ul', { classe: 'at-liste at-faits' }, faits.map((e) => el('li', {}, el('strong', { texte: e.nom }), ` → ${e.fait.ids.map(ligne).filter(Boolean).map(libelleLigne).join(' ; ')}`, e.fait.nouvelle ? ' (ligne ajoutée)' : '', e.fait.pleines.length ? ` (pas sur ${s1(e.fait.pleines.length, 'autre ligne, déjà pleine', 'autres lignes, déjà pleines')})` : '', ' ', bouton('Revoir', () => aller(s.entrees.indexOf(e)), 'lien-bouton', { 'aria-label': `Revoir ${e.nom}` })))) : null,
    gardes.length ? el('p', { classe: 'at-alerte', texte: `L’original est resté en haut de « ${acces.racine()?.name} », supprimez-le vous-même : ${gardes.map((e) => e.nom).join(', ')}.` }) : null,
    restent.length ? el('p', {}, `${s1(restent.length, 'fichier n’est pas encore rattaché', 'fichiers ne sont pas encore rattachés')}. Vous les retrouverez la prochaine fois. `, bouton('Les revoir maintenant', () => { s.n = s.entrees.indexOf(restent[0]); aller(s.n); }, 'lien-bouton', { id: 'at-revoir' })) : null,
    s.suite.length ? el('p', {}, `Il y a encore ${s1(s.suite.length, 'fichier')} à lire dans ce dossier. `, bouton('Lire la suite', () => commencer(s.suite, s.source, s.notes, s.ecartes), 'bouton', { id: 'at-lire-suite' })) : null,
    s.ecartes.length ? el('div', {}, el('p', { classe: 'at-alerte', texte: 'Pas lus :' }), el('ul', { classe: 'at-liste' }, s.ecartes.slice(0, 50).map((x) => el('li', {}, el('strong', { texte: x.chemin }), ` : ${x.pourquoi}.`)))) : null,
    s.notes.map((t) => el('p', { classe: 'note', texte: t })),
    faits.length ? el('p', { classe: 'note', texte: 'Pensez à enregistrer votre dossier (la disquette, en haut à droite).' }) : null,
    el('div', { classe: 'dlg-actions' }, bouton('Rattacher d’autres justificatifs', () => depart(), 'bouton'), bouton('Fermer', () => dlg.close(), 'bouton plein', { id: 'at-fermer' })));
  dlg.querySelector('h2').focus();
}
