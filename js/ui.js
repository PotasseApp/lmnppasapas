// Outils d'affichage partagés par tous les écrans.

export const $ = (s) => document.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const euros = (n, dec = 0) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(Number(n) || 0) + ' €';
export const nombrePourSaisie = (n) => (n === null || n === undefined || n === '' ? '' : String(n).replace('.', ','));
export const dateFr = (iso) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-').reverse().join('/') : '');

/** "1 234,56 €" -> 1234.56 ; "" -> null ; texte illisible gardé tel quel (signalé par les contrôles). */
export function lireNombre(s) {
  const t = String(s ?? '').replace(/\s| |€/g, '').replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : t;
}

export function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove('visible'), 2600);
}

/**
 * Champ de formulaire lié au dossier. chemin : "bien.nom", "gestion.loyerHC", "recurrences#<id>.libelle"…
 * La modification est enregistrée à l'événement « change » par app.js (data-bind).
 */
export const champ = (chemin, label, valeur, { type = 'text', aide = '', nombre = false, attrs = '' } = {}) => {
  const id = 'c-' + chemin.replace(/[^a-z0-9]/gi, '-');
  const v = nombre ? nombrePourSaisie(valeur) : valeur ?? '';
  return `<div class="champ"><label for="${id}">${esc(label)}</label>
    <input id="${id}" type="${type}" ${nombre ? 'inputmode="decimal" class="nombre"' : ''} data-bind="${esc(chemin)}" ${nombre ? 'data-nombre' : ''} value="${esc(v)}" ${attrs}>
    ${aide ? `<span class="aide">${aide}</span>` : ''}</div>`;
};

/** Liste déroulante liée au dossier. options : [[valeur, libellé], …] */
export const choix = (chemin, label, valeur, options, { aide = '', vide = true } = {}) => {
  const id = 'c-' + chemin.replace(/[^a-z0-9]/gi, '-');
  return `<div class="champ"><label for="${id}">${esc(label)}</label>
    <select id="${id}" data-bind="${esc(chemin)}">${vide ? '<option value="">— choisir —</option>' : ''}${options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(valeur ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    ${aide ? `<span class="aide">${aide}</span>` : ''}</div>`;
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
