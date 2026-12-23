// Typographie française : une espace qui ne se coupe jamais avant ? ! ; : » € % et après «. Sans cela, sur téléphone, le « ? »
// peut se retrouver seul sur sa ligne. Seul l'affichage change : ni les cases, ni le dossier, ni les fichiers produits.
const AVANT = / (?=[?!;:»€%])/g, APRES = /« /g;
export const typo = (t) => t.replace(AVANT, '\u00a0').replace(APRES, '«\u00a0');

const IGNORES = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION']);
function corriger(noeud) {
  if (noeud.nodeType === 3) {
    if (IGNORES.has(noeud.parentNode?.nodeName)) return;
    const t = noeud.nodeValue, n = typo(t);
    if (n !== t) noeud.nodeValue = n;
    return;
  }
  if (noeud.nodeType !== 1 || IGNORES.has(noeud.nodeName)) return;
  const pas = document.createTreeWalker(noeud, NodeFilter.SHOW_TEXT);
  while (pas.nextNode()) corriger(pas.currentNode);
}

/** Corrige la page, puis tout ce qui s'y ajoute, avant que cela ne s'affiche. */
export function typographie() {
  corriger(document.body);
  new MutationObserver((L) => { for (const m of L) m.addedNodes.forEach(corriger); }).observe(document.body, { childList: true, subtree: true });
}
