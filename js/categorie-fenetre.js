// Fenêtre « Ajouter une catégorie » : ouverte depuis le tri du relevé, une ligne du journal, une nouvelle ligne ou l'outil Catégories.
import { store } from './store.js';
import { $ } from './ui.js';
import { BASES, ajouterPerso } from './categories-perso.js';

let suite = null;
const dlg = () => $('#dlg-cat-perso');
/** sens : 'recette' ou 'depense' (rattachements proposés en premier). apres(id) : appelé une fois la catégorie créée. */
export function ouvrirAjoutCategorie({ sens = 'depense', apres }) {
  preparer();
  suite = apres;
  const types = sens === 'recette' ? ['produit', 'charge'] : ['charge', 'produit'];
  $('#cp-base').replaceChildren(new Option('Choisir…', ''), ...types.map((t) => {
    const g = document.createElement('optgroup');
    g.label = t === 'produit' ? 'Recettes' : 'Dépenses';
    g.append(...BASES.filter((c) => c.type === t).map((c) => new Option(c.label, c.id)));
    return g;
  }));
  $('#cp-nom').value = '';
  $('#cp-erreur').textContent = '';
  dlg().showModal();
  $('#cp-nom').focus();
}
/** Écouteurs posés à la première ouverture : le module se charge aussi hors d'une page (tests). */
let pret = false;
function preparer() {
  if (pret) return;
  pret = true;
  $('#form-cat-perso').addEventListener('submit', (e) => {
    e.preventDefault();
    const r = ajouterPerso(store.dossier, { nom: $('#cp-nom').value, base: $('#cp-base').value });
    if (r.erreur) { $('#cp-erreur').textContent = r.erreur; ($('#cp-nom').value.trim().length < 2 ? $('#cp-nom') : $('#cp-base')).focus(); return; }
    const f = suite;
    suite = null;
    dlg().close();
    f?.(r.id);
  });
  $('#form-cat-perso').addEventListener('input', () => { $('#cp-erreur').textContent = ''; });
  dlg().addEventListener('click', (e) => { if (e.target === dlg()) dlg().close(); });
}
