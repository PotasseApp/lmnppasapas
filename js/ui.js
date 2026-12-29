// Outils d'affichage partagés par tous les écrans.

export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const euros = (n, dec = 0) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(Number(n) || 0) + ' €';
// Affichage dans une case : au centime près (pas de « 3333,333333333 » venu d'un calcul ou d'un fichier).
export const nombrePourSaisie = (n) => (n === null || n === undefined || n === '' ? '' : String(typeof n === 'number' && Number.isFinite(n) ? Math.round(n * 100) / 100 : n).replace('.', ','));
export const dateFr = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '');

/** "1 234,56 €" -> 1234.56 ; "" -> null ; texte illisible gardé tel quel (signalé par les contrôles). */
/**
 * Lit un montant tapé à la française. Renvoie un nombre, null si vide, ou le texte tel quel s'il est illisible
 * (l'appelant le refuse). Règles :
 *  - espaces, espaces insécables et « € » ignorés ; signe moins accepté (« - » ou « − ») ;
 *  - la virgule est le séparateur décimal (« 96,50 ») ;
 *  - point ET virgule : le dernier des deux est la décimale (« 1.550,50 » = 1 550,50 ; « 1,550.50 » = 1 550,50) ;
 *  - point seul suivi de groupes de 3 chiffres = séparateur de milliers (« 1.550 » = 1 550 ; « 1.234.567 ») ;
 *    un point suivi de 1 ou 2 chiffres reste une décimale (« 96.5 »).
 */
export function lireNombre(s) {
  const brut = String(s ?? '');
  let t = brut.replace(/[\s  €]/g, '').replace(/^−/, '-');
  if (t === '') return null;
  if (!/^-?[\d.,]+$/.test(t) || !/\d/.test(t)) return brut.trim();
  const iP = t.lastIndexOf('.'), iV = t.lastIndexOf(',');
  if (iP >= 0 && iV >= 0) {
    const dec = Math.max(iP, iV), mil = dec === iP ? ',' : '.';
    t = t.slice(0, dec).split(mil).join('') + '.' + t.slice(dec + 1);
    if ((t.match(/\./g) || []).length !== 1) return brut.trim();
  } else if (iV >= 0) {
    if ((t.match(/,/g) || []).length !== 1) return brut.trim();
    t = t.replace(',', '.');
  } else if (iP >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.split('.').join('');
  } else if ((t.match(/\./g) || []).length > 1) return brut.trim();
  const n = Number(t);
  return Number.isFinite(n) && Math.abs(n) < 1e12 ? n : brut.trim();
}

/** Vrai si le texte saisi a un point de milliers (« 1.550 ») : l'appli dit alors comment elle l'a lu. */
export const pointDeMilliers = (s) => /^-?\d{1,3}(\.\d{3})+$/.test(String(s ?? '').replace(/[\s  €]/g, ''));

/**
 * Message bref en bas de l'écran. action (facultatif) : { libelle, fn } ajoute un bouton (« Annuler »…) ;
 * le message reste alors affiché plus longtemps. Tout est posé par textContent : msg peut citer une donnée du dossier.
 */
export function toast(msg, { action = null, duree = 2600 } = {}) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.toggle('avec-action', !!action);
  // Fenêtre dont les boutons restent en bas (reprise, relevé) : le message se met en haut, pour ne pas les cacher.
  t.classList.toggle('en-haut', [...document.querySelectorAll('dialog[open] :is(.reprise-pied, .rel-pied)')].some((p) => p.offsetHeight));
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'toast-action';
    b.textContent = action.libelle;
    b.addEventListener('click', () => { clearTimeout(toast.h); t.classList.remove('visible', 'avec-action'); t.textContent = ''; action.fn(); });
    t.append(' ', b);
  }
  // Une fenêtre ouverte passe au-dessus de toute la page : le message doit passer au-dessus d'elle.
  t.removeAttribute('popover');
  if (t.showPopover && document.querySelector('dialog:modal')) { t.setAttribute('popover', 'manual'); t.showPopover(); }
  t.classList.add('visible');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => {
    t.removeAttribute('popover');
    t.classList.remove('visible', 'avec-action');
    if (action) t.textContent = msg;   // le bouton ne reste pas atteignable au clavier une fois le message effacé
  }, action ? Math.max(duree, 10000) : duree);
}

/**
 * Champ de formulaire lié au dossier. chemin : "bien.nom", "gestion.loyerHC", "recurrences#<id>.libelle"…
 * La modification est enregistrée à l'événement « change » par app.js (data-bind).
 */
// ou : où trouver l'information (papier, page, case), toujours visible sous la case. aide : ce que ça veut dire, dans le « ? ».
export const champ = (chemin, label, valeur, { type = 'text', aide = '', nombre = false, attrs = '', ou = '' } = {}) => {
  const id = 'c-' + chemin.replace(/[^a-z0-9]/gi, '-');
  const v = nombre ? nombrePourSaisie(valeur) : valeur ?? '';
  return `<div class="champ"><label for="${id}">${esc(label)}</label>
    <input id="${id}" type="${type}" ${nombre ? 'inputmode="decimal" class="nombre"' : ''} data-bind="${esc(chemin)}" ${nombre ? 'data-nombre' : ''} value="${esc(v)}" ${type === 'date' && !/max=/.test(attrs) ? 'max="2099-12-31" ' : ''}${attrs}>
    ${ou ? `<small class="note case-liasse">${ou}</small>` : ''}${aide ? `<span class="aide">${aide}</span>` : ''}</div>`;
};

/** Liste déroulante liée au dossier. options : [[valeur, libellé], …] */
export const choix = (chemin, label, valeur, options, { aide = '', vide = true } = {}) => {
  const id = 'c-' + chemin.replace(/[^a-z0-9]/gi, '-');
  return `<div class="champ"><label for="${id}">${esc(label)}</label>
    <select id="${id}" data-bind="${esc(chemin)}">${vide ? '<option value="">Choisir…</option>' : ''}${options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(valeur ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    ${aide ? `<span class="aide">${aide}</span>` : ''}</div>`;
};

/** « ? » et sa bulle, à poser dans un cadre en position relative. texte : écrit par l'appli. id : à rattacher à la case (aria-describedby). */
let nBulleTexte = 0;
export const bulleAide = (titre, texte) => {
  const id = 'aide-' + (++nBulleTexte);
  return { id, html: `<button type="button" class="bulle-btn" tabindex="-1" aria-label="Aide : ${esc(titre)}" aria-describedby="${id}" aria-expanded="false">?</button><div class="bulle" id="${id}" role="tooltip">${esc(texte)}</div>` };
};

/** En-tête standard d'un écran. */
let nAideTitre = 0;
/** Titre de page ; la phrase d'introduction (texte écrit par l'appli, déjà échappé) se lit dans le « ? » du titre. */
export const titreAvecAide = (titre, aide) => {
  if (!aide) return `<h1>${esc(titre)}</h1>`;
  const id = 'aide-titre-' + (++nAideTitre);
  return `<h1>${esc(titre)}<button type="button" class="titre-q" aria-label="Aide : ${esc(titre)}" aria-describedby="${id}" aria-expanded="false">?<span class="titre-bulle" id="${id}" role="tooltip">${aide}</span></button></h1>`;
};
export const entete = (surTitre, titre, chapo) => `<div>${surTitre ? `<p class="sur-titre">${esc(surTitre)}</p>` : ''}${titreAvecAide(titre, chapo)}</div>`;
