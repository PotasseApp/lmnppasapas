// Journal de l'étape 5 sur téléphone : une ligne courte par opération, rangée par mois ; toucher une ligne ouvre sa fenêtre.
// Sur ordinateur, le tableau de js/app.js reste. Les cases de la fenêtre s'enregistrent dès qu'on les quitte (data-bind).
import { esc, euros, nombrePourSaisie } from '../ui.js';
import { CAT } from '../categories.js';
import { lienExterne } from '../securite.js';
import { aJustificatif } from '../filtres.js';
import { libelleBanque } from '../habitudes.js';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const mois = (l) => (l.date ? `${MOIS[Number(l.date.slice(5, 7)) - 1]} ${l.date.slice(0, 4)}` : 'Sans date');
/** Montant signé, comme sur un relevé : une recette entre (+), une dépense sort (−). */
export function montantSigne(l) {
  if (typeof l.montant !== 'number') return '';
  const type = CAT[l.categorie]?.type, v = type === 'produit' || type === 'hors_resultat' || !type ? l.montant : -l.montant;
  return `${v > 0 && type === 'produit' ? '+' : ''}${euros(v, 2)}`;
}

export function listeJournal(lignes, { annee, plusieurs, libelle }) {
  let courant = null;
  return `<ul class="jl-liste">${lignes.map((l) => {
    const m = mois(l), titre = m === courant ? '' : `<li class="jl-mois">${esc(m)}</li>`, cat = CAT[l.categorie], mt = montantSigne(l);
    courant = m;
    const manque = [!l.date && 'date', !cat && 'catégorie', !mt && 'montant'].filter(Boolean);
    const quoi = [l.date ? l.date.slice(8, 10) + '/' + l.date.slice(5, 7) : '', cat?.label || '', plusieurs ? libelle(l.logement) || 'Logement à choisir' : ''].filter(Boolean).join(' · ');
    const alerte = l.date && !l.date.startsWith(String(annee)) ? `Hors de ${annee}` : manque.length ? `À compléter : ${manque.join(', ')}` : '';
    return `${titre}<li><button type="button" class="jl-ligne" data-jl="${esc(l.id)}" aria-haspopup="dialog"><span class="jl-qui"><strong>${esc(l.libelle || 'Sans libellé')}</strong><small>${esc(quoi)}${aJustificatif(l) ? ' · <span class="jl-piece">justificatif</span>' : ''}</small>${alerte ? `<span class="jl-alerte">${esc(alerte)}</span>` : ''}</span><span class="jl-montant${cat?.type === 'produit' ? ' credit' : ''}">${esc(mt || '—')}</span></button></li>`;
  }).join('')}</ul>`;
}

export function fenetreLigne(l, { categories, logements }) {
  const p = `journal#${esc(l.id)}`, banque = libelleBanque(l), piece = aJustificatif(l);
  const champ = (id, label, corps) => `<div class="champ"><label for="jl-${id}">${label}</label>${corps}</div>`;
  return `<div class="dlg-tete"><h2 id="t-jl">${esc(l.libelle || 'Votre ligne')}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-jl" aria-label="Fermer">✕</button></div>
    <div class="champs jl-champs">
      ${champ('libelle', 'Libellé', `<input id="jl-libelle" data-bind="${p}.libelle" value="${esc(l.libelle)}" maxlength="200">`)}
      ${champ('categorie', 'Catégorie', `<select id="jl-categorie" data-bind="${p}.categorie">${categories}</select>`)}
      <div class="jl-deux">${champ('date', 'Date', `<input type="date" id="jl-date" data-bind="${p}.date" value="${esc(l.date)}">`)}
      ${champ('montant', 'Montant (€)', `<input id="jl-montant" class="nombre" inputmode="decimal" data-nombre data-bind="${p}.montant" value="${esc(nombrePourSaisie(l.montant))}">`)}</div>
      ${logements ? champ('logement', 'Logement', `<select id="jl-logement" data-bind="${p}.logement">${logements}</select>`) : ''}
    </div>
    <p class="note">Le montant est positif, pour une recette comme pour une dépense. Un montant négatif est un avoir ou un remboursement.</p>
    ${banque ? `<p class="note jl-banque">Sur le relevé : ${esc(banque)}</p>` : ''}
    <div class="jl-justif"><span>${piece ? `Justificatif : ${esc(lienExterne(l.justificatif) ? 'lien vers un site' : l.justificatif)}` : 'Pas de justificatif.'}</span>
      ${piece ? `<button type="button" class="bouton" data-action="j-ouvrir" data-ligne="${esc(l.id)}">Ouvrir</button>` : ''}<button type="button" class="bouton" data-action="j-preparer" data-ligne="${esc(l.id)}">${piece ? 'Remplacer' : 'Joindre'}</button></div>
    <div class="dlg-actions"><button type="button" class="bouton danger" data-suppr-journal="${esc(l.id)}">Supprimer</button><button type="button" class="bouton plein" data-fermer="dlg-jl">Terminé</button></div>`;
}
