// Fenêtre « Nouvelle ligne » : saisie guidée d'une recette ou d'une dépense.
import { CATEGORIES, CAT } from './categories.js';
import { esc, lireNombre } from './ui.js';

// Les catégories les plus courantes, en tuiles ; les autres restent dans « Autre catégorie ».
const TUILES = {
  depense: [
    ['taxe_fonciere', 'Taxe foncière', "L'avis de septembre, montant total"],
    ['copro', 'Copropriété', 'Les appels de fonds du syndic'],
    ['pno', 'Assurance du logement', 'Assurance propriétaire non occupant'],
    ['entretien', 'Entretien, réparation', 'Plombier, peinture, remise en état'],
    ['petit_equipement', 'Petit équipement', "500 € ou moins l'objet"],
    ['achat_amortissable', 'Gros achat', 'Meuble de plus de 500 €, travaux'],
  ],
  recette: [
    ['loyers', 'Loyer', 'Le loyer du mois, hors charges'],
    ['charges_refact', 'Charges', 'Les charges payées par le locataire'],
    ['indemn_impayes', 'Assurance loyers impayés', "L'indemnité versée à la place du loyer"],
    ['autres_produits', 'Autre recette', 'Indemnité, remboursement divers'],
  ],
};

let etat = null;

function aujourdhui(annee) {
  const d = new Date();
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return d.getFullYear() === annee ? iso : `${annee}-12-31`;
}

function rendre(ctx) {
  const dlg = document.getElementById('dlg-ligne');
  const tuiles = TUILES[etat.sens].map(([id, t, d]) => `<button type="button" class="nl-tuile" data-nl-cat="${id}" aria-pressed="${etat.categorie === id}"><strong>${esc(t)}</strong><span>${esc(d)}</span></button>`).join('');
  const autres = CATEGORIES.filter((c) => (etat.sens === 'recette' ? c.type === 'produit' : c.type !== 'produit') && !TUILES[etat.sens].some(([id]) => id === c.id));
  const enTuile = TUILES[etat.sens].some(([id]) => id === etat.categorie);
  const aide = etat.categorie && CAT[etat.categorie] ? CAT[etat.categorie].aide : '';
  dlg.innerHTML = `<form method="dialog" class="nl" id="form-nl" novalidate>
    <div class="nl-tete"><h2 id="nl-titre">Nouvelle ligne</h2><button type="button" class="nl-fermer" data-nl="fermer" aria-label="Fermer">✕</button></div>
    <div class="nl-sens" role="group" aria-label="Recette ou dépense">
      <button type="button" data-nl-sens="recette" aria-pressed="${etat.sens === 'recette'}">Recette</button>
      <button type="button" data-nl-sens="depense" aria-pressed="${etat.sens === 'depense'}">Dépense</button>
    </div>
    <fieldset class="nl-cats"><legend>C'est quoi ?</legend><div class="nl-grille">${tuiles}</div>
      <label class="nl-autre">Autre catégorie
        <select id="nl-autre"><option value="">—</option>${autres.map((c) => `<option value="${c.id}" ${!enTuile && etat.categorie === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>
      ${aide ? `<p class="nl-aide">${esc(aide)}</p>` : ''}
      ${etat.categorie === 'achat_amortissable' ? '<p class="nl-aide nl-attention">Un gros achat ne se déduit pas d\'un coup : ajoutez-le aussi à l\'étape 5 « Biens amortis ».</p>' : ''}
    </fieldset>
    <div class="nl-deux">
      <div class="champ"><label for="nl-date">${etat.sens === 'recette' ? 'Mois du loyer ou date' : 'Date de la facture'}</label><input id="nl-date" type="date" value="${esc(etat.date)}" min="${ctx.dossier.annee}-01-01" max="${ctx.dossier.annee}-12-31" required></div>
      <div class="champ"><label for="nl-montant">Montant (€)</label><input id="nl-montant" class="nombre" inputmode="decimal" value="${esc(etat.montant)}" required></div>
    </div>
    <div class="champ"><label for="nl-libelle">Libellé</label><input id="nl-libelle" value="${esc(etat.libelle)}" placeholder="${etat.sens === 'recette' ? 'Loyer de janvier' : 'Plombier — fuite évier'}"></div>
    <div class="champ"><label for="nl-justif">Justificatif (facultatif)</label><input id="nl-justif" type="file" accept="application/pdf,image/*"><span class="note">Pour ranger la facture dans votre dossier de justificatifs, utilisez ensuite « Joindre » sur la ligne.</span></div>
    <p class="nl-erreur" id="nl-erreur" role="alert">${esc(etat.erreur || '')}</p>
    <div class="nl-actions"><button type="button" class="bouton" data-nl="fermer">Annuler</button><button type="submit" class="bouton citron">Enregistrer la ligne</button></div>
  </form>`;
}

function lireFormulaire() {
  etat.date = document.getElementById('nl-date')?.value ?? etat.date;
  etat.montant = document.getElementById('nl-montant')?.value ?? etat.montant;
  etat.libelle = document.getElementById('nl-libelle')?.value ?? etat.libelle;
  const f = document.getElementById('nl-justif')?.files?.[0];
  if (f) etat.justif = f.name;
}

export function ouvrirNouvelleLigne(ctx) {
  let dlg = document.getElementById('dlg-ligne');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'dlg-ligne';
    dlg.className = 'dlg';
    dlg.setAttribute('aria-labelledby', 'nl-titre');
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (e.target === dlg) return dlg.close(); // clic sur le fond
      if (!t) return;
      if (t.dataset.nl === 'fermer') return dlg.close();
      if (t.dataset.nlSens) { lireFormulaire(); etat.sens = t.dataset.nlSens; etat.categorie = ''; etat.erreur = ''; rendre(ctx); return; }
      if (t.dataset.nlCat) {
        lireFormulaire();
        const avant = CAT[etat.categorie]?.label;
        etat.categorie = t.dataset.nlCat;
        if (!etat.libelle || etat.libelle === avant) etat.libelle = TUILES[etat.sens].find(([id]) => id === etat.categorie)?.[1] || CAT[etat.categorie].label;
        etat.erreur = '';
        rendre(ctx);
        document.getElementById('nl-montant')?.focus();
      }
    });
    dlg.addEventListener('change', (e) => {
      if (e.target.id === 'nl-autre') { lireFormulaire(); etat.categorie = e.target.value; rendre(ctx); }
    });
    dlg.addEventListener('submit', (e) => {
      e.preventDefault();
      lireFormulaire();
      const m = lireNombre(etat.montant);
      if (!etat.categorie) etat.erreur = 'Choisissez ce que c\'est.';
      else if (typeof m !== 'number' || m <= 0) etat.erreur = 'Indiquez un montant (par exemple 96,50).';
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(etat.date) || !etat.date.startsWith(String(ctx.dossier.annee))) etat.erreur = `La date doit être en ${ctx.dossier.annee}.`;
      else etat.erreur = '';
      if (etat.erreur) { rendre(ctx); return; }
      ctx.dossier.journal.push({ id: ctx.uid(), date: etat.date, libelle: etat.libelle.trim() || CAT[etat.categorie].label, categorie: etat.categorie, montant: m, justificatif: etat.justif || '', remarque: '' });
      dlg.close();
      ctx.toast('Ligne ajoutée au journal.');
      ctx.changer();
    });
  }
  etat = { sens: 'depense', categorie: '', date: aujourdhui(ctx.dossier.annee), montant: '', libelle: '', justif: '', erreur: '' };
  rendre(ctx);
  dlg.showModal();
  dlg.querySelector('[data-nl-sens="depense"]')?.focus();
}
