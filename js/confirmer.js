// Fenêtre de confirmation de l'appli, à la place de confirm() du navigateur : on voit ce qui va changer, ligne par ligne.
// Se ferme par la croix, par « Annuler » ou par Échap (réponse : non). Aucun texte n'est mis en HTML : textContent seulement.

/**
 * @param {{ titre: string, intro?: string, lignes?: [string, string][], note?: string, oui: string, non?: string, danger?: boolean }} o
 * @returns {Promise<boolean>} true seulement si la personne a cliqué sur le bouton « oui ».
 */
export function confirmer({ titre, intro = '', lignes = [], note = '', oui, non = 'Annuler', danger = false }) {
  const el = (tag, classe, texte) => { const x = document.createElement(tag); if (classe) x.className = classe; if (texte !== undefined) x.textContent = texte; return x; };
  const dlg = el('dialog', 'dlg-enreg dlg-confirmer');
  const id = `t-confirmer-${Date.now().toString(36)}`;
  dlg.setAttribute('aria-labelledby', id);
  const tete = el('div', 'dlg-tete'), h = el('h2', '', titre), x = el('button', 'dlg-fermer', '✕');
  h.id = id; h.tabIndex = -1; x.type = 'button'; x.setAttribute('aria-label', 'Fermer sans rien changer');
  tete.append(h, x); dlg.append(tete);
  if (intro) dlg.append(el('p', 'dlg-intro', intro));
  if (lignes.length) {
    const dl = el('dl', 'confirmer-lignes');
    for (const [k, v] of lignes) dl.append(el('dt', '', k), el('dd', '', v || '—'));
    dlg.append(dl);
  }
  if (note) dlg.append(el('p', 'note', note));
  const actions = el('div', 'dlg-actions'), bNon = el('button', 'bouton', non), bOui = el('button', danger ? 'bouton rouge' : 'bouton citron', oui);
  bNon.type = bOui.type = 'button';
  actions.append(bNon, bOui); dlg.append(actions);
  document.body.append(dlg);
  return new Promise((fin) => {
    let reponse = false;
    x.addEventListener('click', () => dlg.close());
    bNon.addEventListener('click', () => dlg.close());
    bOui.addEventListener('click', () => { reponse = true; dlg.close(); });
    dlg.addEventListener('close', () => { dlg.remove(); fin(reponse); });
    dlg.showModal();
    (danger ? bNon : bOui).focus();   // une suppression n'est jamais le choix tout prêt
  });
}
