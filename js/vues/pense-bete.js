// Outil « Pense-bête » : la liste de la personne, à cocher au fil de l'année. Chaque point peut être rattaché à une
// catégorie : l'appli dit combien de lignes de l'année la concernent. Données et règles : js/pense-bete.js.
import { entete, esc, euros } from '../ui.js';
import { CATEGORIES, CAT } from '../categories.js';
import { valeurPerso } from '../categories-perso.js';
import { EXEMPLES, PENSE_BETE_MAX, TEXTE_MAX, nouvelId, lignesDuPoste } from '../pense-bete.js';
import { confirmer } from '../confirmer.js';

const liste = (d) => { if (!Array.isArray(d.penseBete)) d.penseBete = []; return d.penseBete; };

function options(d, v) {
  const miennes = (d.categoriesPerso || []).map((p) => `<option value="${esc(valeurPerso(p.id))}" ${v === valeurPerso(p.id) ? 'selected' : ''}>${esc(p.nom)}</option>`).join('');
  const officielles = CATEGORIES.filter((c) => !['alur_utilise', 'terrains', 'constructions', 'autres'].includes(c.id) && CAT[c.id]).map((c) => `<option value="${esc(c.id)}" ${v === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('');
  return `<option value="">Aucune catégorie</option>${miennes ? `<optgroup label="Vos catégories">${miennes}</optgroup>` : ''}<optgroup label="Catégories de l'appli">${officielles}</optgroup>`;
}

function point(d, x, i) {
  const L = lignesDuPoste(d, x.poste);
  const info = !x.poste ? '' : L.n ? `${L.n} ligne${L.n > 1 ? 's' : ''} en ${d.annee} · ${euros(L.total, 2)}` : `Aucune ligne en ${d.annee} pour l'instant`;
  return `<li class="pb-point${x.fait ? ' fait' : ''}">
    <input type="checkbox" id="pb-fait-${esc(x.id)}" data-pb-fait="${esc(x.id)}" ${x.fait ? 'checked' : ''} aria-label="Fait : ${esc(x.texte || `point ${i + 1}`)}">
    <div class="pb-corps">
      <label class="sr-only" for="pb-texte-${esc(x.id)}">Point ${i + 1}</label>
      <textarea id="pb-texte-${esc(x.id)}" class="pb-texte" rows="2" data-pb-texte="${esc(x.id)}" maxlength="${TEXTE_MAX}" placeholder="Par exemple : facture d'eau de la copropriété">${esc(x.texte)}</textarea>
      <div class="pb-poste"><label for="pb-poste-${esc(x.id)}">Catégorie</label><select id="pb-poste-${esc(x.id)}" data-pb-poste="${esc(x.id)}">${options(d, x.poste)}</select>${info ? `<span class="note">${esc(info)}</span>` : ''}</div>
    </div>
    <button type="button" class="bouton petit danger" data-action="pbSupprimer" data-id="${esc(x.id)}" aria-label="Retirer : ${esc(x.texte || `point ${i + 1}`)}">✕</button></li>`;
}

export default {
  id: 'pense-bete',
  titre: 'Pense-bête',
  sous: 'ce qu\'il ne faut pas oublier',
  icone: '✓',
  rendre(ctx) {
    const d = ctx.dossier, L = liste(d), faits = L.filter((x) => x.fait && x.texte).length, avecTexte = L.filter((x) => x.texte).length;
    const corps = L.length
      ? `<p class="pb-compte">${faits} point${faits > 1 ? 's' : ''} coché${faits > 1 ? 's' : ''} sur ${avecTexte}.${faits ? ' <button type="button" class="lien-bouton" data-action="pbDecocher">Tout décocher</button>' : ''}</p>
        <ul class="pb-liste">${L.map((x, i) => point(d, x, i)).join('')}</ul>`
      : `<p class="vide">Votre pense-bête est vide. Notez-y ce que vous devez penser à chercher pour votre déclaration : une facture annuelle, un avis d'impôt, une règle à retenir.</p>
        <p><button type="button" class="bouton plein" data-action="pbExemples">Partir d'exemples</button> <span class="note">${EXEMPLES.length} points courants, à garder, changer ou effacer.</span></p>`;
    return `<div class="m-pense-bete">
    ${entete('Outils', 'Pense-bête', `Votre liste de ce qu'il ne faut pas oublier pour ${d.annee}. Cochez un point quand c'est fait. Elle est gardée dans votre fichier ; l'année suivante, la même liste revient, toute décochée.`)}
    <section class="carte"><div class="carte-tete"><h2>Votre liste ${esc(d.annee)}</h2><button type="button" class="bouton plein" data-action="pbAjouter" ${L.length >= PENSE_BETE_MAX ? 'disabled' : ''}>+ Ajouter un point</button></div>
    <div class="carte-corps">${corps}</div></section></div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>À quoi sert la catégorie ?</h3><p>Rattachez un point à une catégorie : l'appli vous dit combien de lignes de l'année s'y trouvent. « Aucune ligne » : la facture n'est peut-être pas encore notée à l'étape 5.</p>
      <p>La catégorie ne change rien à votre déclaration : c'est un repère pour vous.</p></div>`;
  },
  actions: {
    pbAjouter: (b, ctx) => {
      const L = liste(ctx.dossier);
      if (L.length >= PENSE_BETE_MAX) return;
      const id = nouvelId(L);
      L.push({ id, texte: '', poste: '', fait: false });
      ctx.changer(); ctx.rendre();
      document.getElementById(`pb-texte-${id}`)?.focus();
    },
    pbExemples: (b, ctx) => {
      const L = liste(ctx.dossier);
      for (const [texte, poste] of EXEMPLES) if (L.length < PENSE_BETE_MAX) L.push({ id: nouvelId(L), texte, poste, fait: false });
      ctx.changer();
      ctx.toast(`${EXEMPLES.length} points ajoutés : gardez, changez ou retirez ce qui ne vous concerne pas.`);
    },
    pbDecocher: (b, ctx) => { liste(ctx.dossier).forEach((x) => { x.fait = false; }); ctx.changer(); },
    pbSupprimer: async (b, ctx) => {
      const d = ctx.dossier, x = liste(d).find((y) => y.id === b.dataset.id);
      if (!x) return;
      if (x.texte && !(await confirmer({ titre: 'Retirer ce point ?', lignes: [['Point', x.texte]], oui: 'Retirer', danger: true }))) return;
      if (ctx.dossier !== d) return;
      d.penseBete = liste(d).filter((y) => y.id !== x.id);
      ctx.changer();
    },
  },
  onChange(el, ctx) {
    const ds = el.dataset || {}, id = ds.pbFait || ds.pbTexte || ds.pbPoste;
    if (!id) return false;
    const x = liste(ctx.dossier).find((y) => y.id === id);
    if (!x) return true;
    if (ds.pbFait) x.fait = el.checked;
    if (ds.pbTexte) x.texte = String(el.value).replace(/\s+/g, ' ').trim().slice(0, TEXTE_MAX);
    if (ds.pbPoste) x.poste = el.value;
    ctx.changer();
    return true;
  },
};
