// Relevé importé : fenêtre « Répartir entre plusieurs postes ». Une ligne par poste (poste + montant) ; écrire un montant met
// le reste dans la dernière ligne pas encore remplie à la main ; « Reste à répartir » doit arriver à 0,00 € pour valider.
// Se ferme par la croix, « Annuler » ou Échap (rien n'est changé). Aucun HTML écrit en texte : éléments créés un à un.

import { euros, lireNombre, nombrePourSaisie } from './ui.js';
import { PARTS_MAX, resteARepartir, verifierRepartition, deduire } from './repartition.js';

/**
 * @param {{ nom: string, date: string, montant: number, parts?: {c: string, m: number}[], choix: [string, string][], dossier: object, proposee?: string }} o
 *   choix : [valeur, nom] des postes possibles ; proposee : poste de la première ligne quand il n'y a pas encore de répartition.
 * @returns {Promise<{c: string, m: number}[] | null>} la répartition validée, ou null.
 */
export function ouvrirRepartition({ nom, date, montant, parts, choix, dossier, proposee = '' }) {
  const total = Math.abs(montant);
  let P = parts && parts.length >= 2 ? parts.map((p) => ({ ...p })) : [{ c: proposee, m: total }, { c: '', m: 0 }];
  let touches = parts && parts.length >= 2 ? P.map((_, i) => i) : [];
  const el = (tag, attrs = {}, ...enfants) => {
    const x = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== false && v !== undefined) x.setAttribute(k, v === true ? '' : v);
    x.append(...enfants.filter((e) => e !== null && e !== undefined));
    return x;
  };
  const dlg = el('dialog', { class: 'dlg-enreg dlg-repartir', 'aria-labelledby': 'rep-titre' });
  const liste = el('ol', { class: 'rep-lignes', id: 'rep-lignes' }), reste = el('p', { class: 'rep-reste', id: 'rep-reste', 'aria-live': 'polite' }), erreur = el('p', { class: 'nl-erreur', id: 'rep-erreur', role: 'alert' });
  const bAjouter = el('button', { type: 'button', class: 'bouton', 'data-rep': 'ajouter' }, '+ Ajouter un poste');
  dlg.append(
    el('div', { class: 'dlg-tete' }, el('h2', { id: 'rep-titre', tabindex: '-1' }, 'Répartir entre plusieurs postes'), el('button', { type: 'button', class: 'dlg-fermer', 'data-rep': 'fermer', 'aria-label': 'Fermer sans rien changer' }, '✕')),
    el('p', { class: 'rep-quoi' }, el('strong', {}, nom), ' ', el('span', { class: 'note' }, date), ' ', el('span', { class: `rel-montant${montant > 0 ? ' credit' : ''}` }, euros(total, 2))),
    el('p', { class: 'aide' }, "Une ligne par poste. Quand vous écrivez un montant, l'appli met ce qui reste dans la dernière ligne que vous n'avez pas encore remplie."),
    liste, el('p', {}, bAjouter), reste, erreur,
    el('p', { class: 'note' }, "La prochaine fois, une opération du même nom sera proposée avec les mêmes montants. Si le montant a changé, l'appli vous demandera de répartir de nouveau."),
    el('div', { class: 'dlg-actions' }, el('button', { type: 'button', class: 'bouton', 'data-rep': 'annuler' }, 'Annuler'), el('button', { type: 'button', class: 'bouton citron', 'data-rep': 'valider' }, 'Valider la répartition')),
  );
  const dessinerLignes = () => {
    liste.replaceChildren(...P.map((p, i) => {
      const sel = el('select', { id: `rep-c-${i}`, 'data-rep-c': String(i) }, el('option', { value: '' }, 'Choisir un poste…'), ...choix.map(([val, lib]) => el('option', { value: val, selected: val === p.c }, lib)));
      return el('li', { class: 'rep-ligne' },
        el('div', { class: 'champ' }, el('label', { for: `rep-c-${i}` }, `Poste ${i + 1}`), sel),
        el('div', { class: 'champ rep-m' }, el('label', { for: `rep-m-${i}` }, 'Montant (€)'), el('input', { id: `rep-m-${i}`, class: 'nombre', inputmode: 'decimal', autocomplete: 'off', maxlength: '14', 'data-rep-m': String(i), value: nombrePourSaisie(Number.isFinite(p.m) ? p.m : '') })),
        P.length > 2 ? el('button', { type: 'button', class: 'bouton petit danger', 'data-rep-suppr': String(i), 'aria-label': `Retirer le poste ${i + 1}` }, '✕') : el('span'));
    }));
    bAjouter.disabled = P.length >= PARTS_MAX;
    majReste();
  };
  const majReste = () => {
    const r = resteARepartir(P, total);
    reste.textContent = r === 0 ? 'Reste à répartir : 0,00 €. Tout tombe juste.' : r > 0 ? `Reste à répartir : ${euros(r, 2)}` : `Trop réparti : ${euros(-r, 2)} de plus que l'opération`;
    reste.classList.toggle('juste', r === 0);
  };
  document.body.append(dlg);
  dessinerLignes();
  return new Promise((fin) => {
    let reponse = null;
    dlg.addEventListener('input', (e) => {
      const i = e.target.dataset.repM;
      if (i === undefined) return;
      const k = Number(i), v = lireNombre(e.target.value);
      P[k].m = Number.isFinite(v) ? Math.round(v * 100) / 100 : NaN;
      if (!touches.includes(k)) touches.push(k);
      P = deduire(P, total, k, touches);
      P.forEach((p, j) => { if (j !== k) dlg.querySelector(`#rep-m-${j}`).value = nombrePourSaisie(Number.isFinite(p.m) ? p.m : ''); });
      erreur.textContent = '';
      majReste();
    });
    dlg.addEventListener('change', (e) => { const i = e.target.dataset.repC; if (i !== undefined) { P[Number(i)].c = e.target.value; erreur.textContent = ''; } });
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.rep === 'fermer' || b.dataset.rep === 'annuler') return dlg.close();
      if (b.dataset.rep === 'ajouter' && P.length < PARTS_MAX) {
        P.push({ c: '', m: Math.max(0, resteARepartir(P, total)) });
        dessinerLignes();
        dlg.querySelector(`#rep-c-${P.length - 1}`).focus();
        return;
      }
      if (b.dataset.repSuppr !== undefined) {
        const k = Number(b.dataset.repSuppr);
        P.splice(k, 1);
        touches = touches.filter((t) => t !== k).map((t) => (t > k ? t - 1 : t));
        dessinerLignes();
        return;
      }
      if (b.dataset.rep === 'valider') {
        const v = verifierRepartition(P, montant, dossier);
        if (!v.ok) { erreur.textContent = v.erreurs.join(' '); return; }
        reponse = P.map((p) => ({ c: p.c, m: Math.round(p.m * 100) / 100 }));
        dlg.close();
      }
    });
    dlg.addEventListener('close', () => { dlg.remove(); fin(reponse); });
    dlg.showModal();
    dlg.querySelector('#rep-c-0').focus();
  });
}
