// Journal de l'étape 5 sur téléphone : une ligne courte par opération, rangée par mois ; toucher une ligne ouvre sa fenêtre.
// Sur ordinateur, le tableau de js/app.js, rangé par mois lui aussi (regrouperMois). Les cases de la fenêtre s'enregistrent dès qu'on les quitte (data-bind).
import { esc, euros, nombrePourSaisie } from '../ui.js';
import { CAT } from '../categories.js';
import { lienExterne } from '../securite.js';
import { etatPiece, fichiersDe, pieceManquante, logoPiece, legendePieces } from '../pieces.js';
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

/**
 * Lignes rangées par mois, pour le téléphone comme pour l'ordinateur : mêmes mois ouverts des deux côtés.
 * tout : une recherche est en cours, ses résultats ne restent jamais cachés dans un mois fermé.
 */
export function regrouperMois(lignes, { tout = false } = {}) {
  const groupes = new Map();
  for (const l of lignes) { const k = cleMois(l); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(l); }
  const cles = [...groupes.keys()], dernier = cles.filter(Boolean).at(-1);
  // Au départ : tout est ouvert s'il y a peu de mois, sinon le dernier seulement. Ce qui est fermé dit combien il contient.
  const ouvert = (k) => tout || (ouverts.get(k) ?? (cles.length <= 3 || k === dernier || !k));
  return cles.map((k) => { const L = groupes.get(k); return { cle: k, nom: mois(L[0]), lignes: L, plus: total(L, 1), moins: total(L, -1), manquants: L.filter(pieceManquante).length, ouvert: ouvert(k) }; });
}
export const totauxMois = (g) => `<span class="jl-mois-total">${g.plus ? `<span>+${esc(euros(g.plus, 2))}</span>` : ''}${g.moins ? `<span>${esc(euros(g.moins, 2))}</span>` : ''}</span>`;
export const infosMois = (g) => [`${g.lignes.length} ligne${g.lignes.length > 1 ? 's' : ''}`, g.manquants ? `${g.manquants} sans justificatif` : 'justificatifs complets'].join(' · ');

export function listeJournal(lignes, d, { libelle, tout = false, aPlat = false }) {
  const G = regrouperMois(lignes, { tout }), ferme = G.some((g) => !g.ouvert);
  const plusieurs = d.logements.length > 1;
  const ligne = (l) => {
    const cat = nomCategorieLigne(d, l), mt = montantSigne(l);
    const manque = [!l.date && 'date', !cat && 'catégorie', !mt && 'montant'].filter(Boolean);
    const quoi = [l.date ? `${l.date.slice(8, 10)}/${l.date.slice(5, 7)}` : '', cat, plusieurs ? libelle(l.logement) || 'Logement à choisir' : ''].filter(Boolean).join(' · ');
    const alerte = l.date && !l.date.startsWith(String(d.annee)) ? `Hors de ${d.annee}` : manque.length ? `À compléter : ${manque.join(', ')}` : '';
    return `<li${l.aRevoir === true ? ' class="a-revoir"' : ''}><button type="button" class="jl-ligne" data-jl="${esc(l.id)}" aria-haspopup="dialog">${logoPiece(l)}<span class="jl-qui"><strong>${esc(l.libelle || 'Sans libellé')}</strong><small>${esc(quoi)}</small>${alerte ? `<span class="jl-alerte">${esc(alerte)}</span>` : ''}${l.aRevoir === true ? '<span class="revoir-marque">À revoir</span>' : ''}</span><span class="jl-montant${CAT[l.categorie]?.type === 'produit' ? ' credit' : ''}">${esc(mt || '—')}</span></button></li>`;
  };
  // Trié sur une autre colonne que la date : une seule liste, dans l'ordre choisi.
  if (aPlat) return `<div class="jl-liste"><ul class="jl-plat">${lignes.map(ligne).join('')}</ul>${legendePieces()}</div>`;
  return `<div class="jl-liste">${G.length > 1 && !tout ? `<p class="jl-tout"><button type="button" class="lien-bouton" id="jl-tout" data-ouvrir="${ferme}">${ferme ? 'Tout déplier' : 'Tout replier'}</button></p>` : ''}
    ${G.map((g) => `<details class="jl-bloc" data-mois="${esc(g.cle)}" ${g.ouvert ? 'open' : ''}><summary class="jl-mois"><span class="jl-mois-nom"><strong>${esc(g.nom)}</strong><small>${infosMois(g)}</small></span>${totauxMois(g)}</summary><ul>${g.lignes.map(ligne).join('')}</ul></details>`).join('')}${legendePieces()}</div>`;
}

/** « Je l'ai » : la pièce existe, sans être jointe dans l'appli. */
export const caseJeLai = (l) => `<label class="je-lai"><input type="checkbox" data-bind="journal#${esc(l.id)}.enMain" ${l.enMain === true ? 'checked' : ''} aria-label="J'ai le justificatif de ${esc(l.libelle || 'cette ligne')}"> Je l'ai</label>`;

/** Tableau de l'étape 5 : un fichier, il s'ouvre ; plusieurs, leur liste est dans la fenêtre de la ligne. Aucun : « Je l'ai ». */
export function boutonPieces(l) {
  const L = fichiersDe(l), qui = esc(l.libelle || 'cette ligne');
  if (!L.length) return `${caseJeLai(l)} `;
  if (L.length === 1) {
    const lien = lienExterne(L[0]);
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" title="${esc(L[0])}" aria-label="${lien ? 'Ouvrir le lien vers un site Internet, justificatif' : 'Ouvrir le justificatif'} de ${qui}">${lien ? 'Lien' : 'Ouvrir'}</button> `;
  }
  return `<button type="button" class="bouton petit" data-jl="${esc(l.id)}" aria-haspopup="dialog" title="${esc(L.map((x) => x.split('/').pop()).join(' + '))}" aria-label="Voir les ${L.length} justificatifs de ${qui}">${L.length} fichiers</button> `;
}

/** Liste des fichiers d'une ligne : ouvrir, retirer. */
function listePieces(l) {
  return `<ul class="jl-pieces" aria-label="Justificatifs de cette ligne">${fichiersDe(l).map((c) => {
    const lien = lienExterne(c), nom = lien ? `Lien vers le site ${lien.hote}` : c.split('/').pop();
    return `<li><span class="jl-piece-nom">${esc(nom)}</span>${apiDossierDisponible() || lien ? `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" data-chemin="${esc(c)}" aria-label="Ouvrir ${esc(nom)}">Ouvrir</button>` : ''}<button type="button" class="bouton petit" data-action="j-retirer" data-ligne="${esc(l.id)}" data-chemin="${esc(c)}" aria-label="Retirer ${esc(nom)} de cette ligne">Retirer</button></li>`;
  }).join('')}</ul>`;
}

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
    <label class="revoir-fenetre"><input type="checkbox" data-bind="${p}.aRevoir" ${l.aRevoir === true ? 'checked' : ''}> À revoir plus tard <small>La ligne reste surlignée en jaune jusqu'à ce que vous décochiez.</small></label>
    <p class="note">Le montant est positif, pour une recette comme pour une dépense. Un montant négatif est un avoir ou un remboursement.</p>
    ${banque ? `<p class="note jl-banque">Sur le relevé : ${esc(banque)}</p>` : ''}
    <div class="jl-justif">${logoPiece(l)}<span class="jl-justif-quoi">${!piece ? 'Justificatif' : fichiersDe(l).length > 1 ? `${fichiersDe(l).length} justificatifs joints` : '1 justificatif joint'}</span>
      ${!piece ? caseJeLai(l) : ''}<button type="button" class="bouton" data-action="j-preparer" data-ligne="${esc(l.id)}">${piece ? '+ Ajouter un fichier' : 'Joindre'}</button></div>
    ${piece ? listePieces(l) : ''}
    ${piece ? (fichiersDe(l).every((c) => lienExterne(c) || c.includes('/')) ? '' : '<p class="note">Sa copie est dans les téléchargements de votre appareil, sous ce nom. Gardez-la 6 ans.</p>') : '<p class="note">« Je l\'ai » : la pièce est chez vous, sur papier ou dans vos mails. Gardez-la 6 ans.</p>'}
    <div class="dlg-actions"><button type="button" class="bouton danger" data-suppr-journal="${esc(l.id)}">Supprimer</button><button type="button" class="bouton plein" data-fermer="dlg-jl">Terminé</button></div>`;
}
