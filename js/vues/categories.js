// Module « Catégories » : aide-mémoire du journal, comme l'onglet « Catégories » du classeur.
// Chaque catégorie est rattachée à une ligne du compte de résultat (2033-B).
import { entete, esc, euros } from '../ui.js';
import { CATEGORIES, POSTE_2033B } from '../categories.js';
import { regles } from '../millesimes/index.js';

const TYPES = { produit: 'Recette', charge: 'Dépense', fiscal: 'Fiscal', immobilisation: 'Achat amortissable', hors_resultat: 'Hors résultat' };
const ouiNon = (b) => (b ? '<span class="c-oui">Oui</span>' : '<span class="c-non">Non</span>');

export default {
  id: 'categories',
  titre: 'Catégories',
  sous: 'aide-mémoire du journal',
  icone: '≡',
  rendre(ctx) {
    const tot = (ctx.resultat && ctx.resultat.valeurs && ctx.resultat.valeurs.totCat) || {};
    const an = ctx.dossier.annee;
    const KB = regles(an).cases['2033-B'];
    const lignes = CATEGORIES.map((c) => {
      const t = Number(tot[c.id]) || 0;
      return `<tr>
        <th scope="row">${esc(c.label)}</th>
        <td><span class="c-type c-${esc(c.type)}">${esc(TYPES[c.type] || c.type)}</span></td>
        <td class="num">${c.ligne ? esc(KB[POSTE_2033B[c.ligne]]) : '<span class="c-non" aria-label="aucune">—</span>'}</td>
        <td>${ouiNon(c.plafond39C)}</td>
        <td>${ouiNon(c.reintegree)}</td>
        <td class="c-aide">${esc(c.aide)}</td>
        <td class="num c-total">${t ? euros(t, 2) : '<span class="c-non" aria-label="zéro">—</span>'}</td></tr>`;
    }).join('');
    return `<div class="m-categories">
    ${entete('Outils', 'Catégories du journal', 'Chaque catégorie est rattachée à une ligne du compte de résultat (2033-B). Vous choisissez la catégorie dans le journal : l’appli range le montant dans la bonne case de la liasse.')}
    <section class="carte"><div class="carte-tete"><h2>Les ${CATEGORIES.length} catégories et leur total ${esc(an)}</h2></div>
      <div class="defile"><table class="grille c-table">
        <caption class="sr-only">Catégories du journal : type, ligne de la 2033-B, plafond 39 C, réintégration, usage et total de l’exercice ${esc(an)}</caption>
        <thead><tr><th scope="col">Catégorie</th><th scope="col">Type</th><th scope="col" class="num">Ligne 2033-B</th><th scope="col">Dans le plafond 39 C</th><th scope="col">Réintégrée fiscalement</th><th scope="col">À utiliser pour…</th><th scope="col" class="num">Total de l’exercice</th></tr></thead>
        <tbody>${lignes}</tbody>
      </table></div>
      <p class="c-note"><strong>Intérêts d’emprunt et assurance emprunteur :</strong> ils se saisissent à l’étape 4 « L’emprunt », pas dans le journal. <button type="button" class="bouton petit" data-etape="4">Aller à l’étape 4</button></p>
    </section>
    </div>`;
  },
  aside(ctx) {
    const KB = regles(ctx?.dossier?.annee).cases['2033-B'];
    return `<div class="pourquoi"><h3>Comment lire ce tableau</h3>
      <p><strong>Ligne 2033-B :</strong> la case du compte de résultat où le montant est reporté. ${esc(KB.productionServices)} : recettes ; ${esc(KB.autresProduits)} : autres produits ; ${esc(KB.chargesExternes)} : charges externes ; ${esc(KB.impots)} : impôts et taxes.</p>
      <p><strong>Plafond 39 C :</strong> en LMNP, l’amortissement ne peut pas créer de déficit. Les charges marquées « Oui » réduisent la part d’amortissement déductible ; le reste est mis de côté pour les années suivantes.</p>
      <p><strong>Réintégrée :</strong> comptée en charge, puis ajoutée au résultat fiscal car non déductible.</p></div>
      <div class="encart"><h3>Un doute sur une dépense ?</h3><p>Un objet de plus de 500 € ou des travaux qui améliorent le logement ne sont pas des charges : choisissez « Achat amortissable » et ajoutez le bien à l’étape 5.</p></div>`;
  },
};
