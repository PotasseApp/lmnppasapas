// Journal de l'étape 5 sur téléphone : une ligne courte par opération, rangée par mois ; toucher une ligne ouvre sa fenêtre.
// Sur ordinateur, le tableau de js/app.js reste. Les cases de la fenêtre s'enregistrent dès qu'on les quitte (data-bind).
import { esc, euros, nombrePourSaisie } from '../ui.js';
import { CAT } from '../categories.js';
import { lienExterne } from '../securite.js';
import { etatPiece, pieceManquante, logoPiece, legendePieces } from '../pieces.js';
import { apiDossierDisponible } from '../justificatifs.js';
import { nomCategorieLigne } from '../categories-perso.js';
import { libelleBanque } from '../habitudes.js';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const mois = (l) => (l.date ? `${MOIS[Number(l.date.slice(5, 7)) - 1]} ${l.date.slice(0, 4)}` : 'Sans date');
/** Montant signé, comme sur un relevé : une recette entre (+), une dépense sort (−). */
export function montantSigne(l) {
  if (typeof l.montant !== 'number') return '';
  const type = CAT[l.categorie]?.type, v = type === 'produit' || type === 'hors_resultat' || !type ? l.montant : -l.montant;
  return `${v > 0 && type === 'produit' ? '+' : ''}${euros(v, 2)}`;
}

// Mois ouverts ou fermés : le choix de la personne tient jusqu'à l'ouverture d'un autre dossier.
const ouverts = new Map();
export const oublierMois = () => ouverts.clear();
export const retenirMois = (cle, ouvert) => ouverts.set(cle, ouvert);
export const ouvrirTousLesMois = (lignes, ouvert = true) => { for (const l of lignes) ouverts.set(cleMois(l), ouvert); };
const cleMois = (l) => (l.date ? l.date.slice(0, 7) : '');
const total = (L, sens) => L.reduce((s, l) => { const v = CAT[l.categorie]?.type === 'produit' ? Number(l.montant) || 0 : ['charge', 'immobilisation'].includes(CAT[l.categorie]?.type) ? -(Number(l.montant) || 0) : 0; return Math.sign(v) === sens ? s + v : s; }, 0);

/** tout : une recherche est en cours, ses résultats ne restent jamais cachés dans un mois fermé. */
export function listeJournal(lignes, d, { libelle, tout = false }) {
  const groupes = new Map();
  for (const l of lignes) { const k = cleMois(l); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(l); }
  const cles = [...groupes.keys()], dernier = cles.filter(Boolean).at(-1);
  // Au départ : tout est ouvert s'il y a peu de mois, sinon le dernier seulement. Ce qui est fermé dit combien il contient.
  const ouvert = (k) => tout || (ouverts.get(k) ?? (cles.length <= 3 || k === dernier || !k));
  const plusieurs = d.logements.length > 1;
  const ligne = (l) => {
    const cat = nomCategorieLigne(d, l), mt = montantSigne(l);
    const manque = [!l.date && 'date', !cat && 'catégorie', !mt && 'montant'].filter(Boolean);
    const quoi = [l.date ? `${l.date.slice(8, 10)}/${l.date.slice(5, 7)}` : '', cat, plusieurs ? libelle(l.logement) || 'Logement à choisir' : ''].filter(Boolean).join(' · ');
    const alerte = l.date && !l.date.startsWith(String(d.annee)) ? `Hors de ${d.annee}` : manque.length ? `À compléter : ${manque.join(', ')}` : '';
    return `<li><button type="button" class="jl-ligne" data-jl="${esc(l.id)}" aria-haspopup="dialog">${logoPiece(l)}<span class="jl-qui"><strong>${esc(l.libelle || 'Sans libellé')}</strong><small>${esc(quoi)}</small>${alerte ? `<span class="jl-alerte">${esc(alerte)}</span>` : ''}</span><span class="jl-montant${CAT[l.categorie]?.type === 'produit' ? ' credit' : ''}">${esc(mt || '—')}</span></button></li>`;
  };
  return `<div class="jl-liste">${cles.length > 1 && !tout ? `<p class="jl-tout"><button type="button" class="lien-bouton" id="jl-tout" data-ouvrir="${cles.some((k) => !ouvert(k))}">${cles.some((k) => !ouvert(k)) ? 'Tout déplier' : 'Tout replier'}</button></p>` : ''}
    ${cles.map((k) => {
    const L = groupes.get(k), plus = total(L, 1), moins = total(L, -1), m = L.filter(pieceManquante).length;
    const infos = [`${L.length} ligne${L.length > 1 ? 's' : ''}`, m ? `${m} sans justificatif` : 'justificatifs complets'].join(' · ');
    return `<details class="jl-bloc" data-mois="${esc(k)}" ${ouvert(k) ? 'open' : ''}><summary class="jl-mois"><span class="jl-mois-nom"><strong>${esc(mois(L[0]))}</strong><small>${infos}</small></span><span class="jl-mois-total">${plus ? `<span>+${esc(euros(plus, 2))}</span>` : ''}${moins ? `<span>${esc(euros(moins, 2))}</span>` : ''}</span></summary><ul>${L.map(ligne).join('')}</ul></details>`;
  }).join('')}${legendePieces()}</div>`;
}

/** « Je l'ai » : la pièce existe, sans être jointe dans l'appli. */
export const caseJeLai = (l) => `<label class="je-lai"><input type="checkbox" data-bind="journal#${esc(l.id)}.enMain" ${l.enMain === true ? 'checked' : ''} aria-label="J'ai le justificatif de ${esc(l.libelle || 'cette ligne')}"> Je l'ai</label>`;

export function fenetreLigne(l, { categories, logements }) {
  const p = `journal#${esc(l.id)}`, banque = libelleBanque(l), piece = etatPiece(l) === 'joint';
  const champ = (id, label, corps) => `<div class="champ"><label for="jl-${id}">${label}</label>${corps}</div>`;
  return `<div class="dlg-tete"><h2 id="t-jl">${esc(l.libelle || 'Votre ligne')}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-jl" aria-label="Fermer">✕</button></div>
    <div class="champs jl-champs">
      ${champ('libelle', 'Libellé', `<input id="jl-libelle" data-bind="${p}.libelle" value="${esc(l.libelle)}" maxlength="200">`)}
      ${champ('categorie', 'Catégorie', `<select id="jl-categorie" data-bind="${p}.categorie">${categories}</select><button type="button" class="lien-bouton jl-plus" data-cat-perso="${esc(l.id)}">+ Ajouter une catégorie</button>`)}
      <div class="jl-deux">${champ('date', 'Date', `<input type="date" max="2099-12-31" id="jl-date" data-bind="${p}.date" value="${esc(l.date)}">`)}
      ${champ('montant', 'Montant (€)', `<input id="jl-montant" class="nombre" inputmode="decimal" data-nombre data-bind="${p}.montant" value="${esc(nombrePourSaisie(l.montant))}">`)}</div>
      ${logements ? champ('logement', 'Logement', `<select id="jl-logement" data-bind="${p}.logement">${logements}</select>`) : ''}
    </div>
    <p class="note">Le montant est positif, pour une recette comme pour une dépense. Un montant négatif est un avoir ou un remboursement.</p>
    ${banque ? `<p class="note jl-banque">Sur le relevé : ${esc(banque)}</p>` : ''}
    <div class="jl-justif">${logoPiece(l)}<span class="jl-justif-quoi">${piece ? `Justificatif joint : ${esc(lienExterne(l.justificatif) ? 'lien vers un site' : l.justificatif.split('/').pop())}` : 'Justificatif'}</span>
      ${!piece ? caseJeLai(l) : apiDossierDisponible() || lienExterne(l.justificatif) ? `<button type="button" class="bouton" data-action="j-ouvrir" data-ligne="${esc(l.id)}">Ouvrir</button>` : ''}<button type="button" class="bouton" data-action="j-preparer" data-ligne="${esc(l.id)}">${piece ? 'Remplacer' : 'Joindre'}</button></div>
    ${piece ? (lienExterne(l.justificatif) || l.justificatif.includes('/') ? '' : '<p class="note">Sa copie est dans les téléchargements de votre appareil, sous ce nom. Gardez-la 6 ans.</p>') : '<p class="note">« Je l\'ai » : la pièce est chez vous, sur papier ou dans vos mails. Gardez-la 6 ans.</p>'}
    <div class="dlg-actions"><button type="button" class="bouton danger" data-suppr-journal="${esc(l.id)}">Supprimer</button><button type="button" class="bouton plein" data-fermer="dlg-jl">Terminé</button></div>`;
}
