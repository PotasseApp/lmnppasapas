// Fenêtre « Nouvelle ligne » : saisie guidée d'une recette ou d'une dépense.
import { CATEGORIES, CAT } from './categories.js';
import { esc, lireNombre } from './ui.js';
import { creerLoyersAnnee, moisACreer } from './loyers.js';
import { valeurPerso } from './categories-perso.js';
import { ouvrirAjoutCategorie } from './categorie-fenetre.js';
import { OU_CATEGORIE } from './aides-bilan.js';
import { confirmer } from './confirmer.js';
import { libelleLogement } from './logements.js';

const eur = (n) => `${n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const jourFr = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

// Les catégories les plus courantes, en tuiles ; les autres restent dans « Autre catégorie ».
const TUILES = {
  depense: [
    ['taxe_fonciere', 'Taxe foncière', "L'avis de septembre, total de l'année"],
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
/** Une caution reçue (« Recette ») ou rendue (« Dépense ») : le libellé le dit. */
const nomCaution = (id) => (id !== 'depot_garantie' ? '' : etat.sens === 'recette' ? 'Caution reçue du locataire' : 'Caution rendue au locataire');

function aujourdhui(annee) {
  const d = new Date();
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return d.getFullYear() === annee ? iso : `${annee}-12-31`;
}

// La saisie se fait en trois fenêtres : 1. recette ou dépense ; 2. c'est quoi ? ; 3. les infos, le justificatif, la validation.
function tete(n, titre) {
  return `<div class="nl-tete"><div><p class="nl-pas" aria-hidden="true">Étape ${n} sur 3</p><h2 id="nl-titre">${titre}</h2></div><button type="button" class="nl-fermer" data-nl="fermer" aria-label="Fermer">✕</button></div>
    <div class="nl-progres" aria-hidden="true">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'fait' : ''}"></i>`).join('')}</div>`;
}

// Plusieurs logements : chaque ligne est rattachée à l'un d'eux (une seule liasse additionne tout).
function champLogement(ctx) {
  const L = ctx.dossier.logements || [];
  if (L.length < 2) return '';
  return `<div class="champ"><label for="nl-logement">Logement</label><select id="nl-logement" required>
    <option value="" ${etat.logement ? '' : 'selected'}>Choisir…</option>
    ${L.map((l, i) => `<option value="${esc(l.id)}" ${l.id === etat.logement ? 'selected' : ''}>${esc(l.adresse || `Logement ${i + 1}`)}</option>`).join('')}</select></div>`;
}
function logementChoisi(ctx) {
  const L = ctx.dossier.logements || [];
  if (L.length < 2) return L[0]?.id || '';
  return L.some((l) => l.id === etat.logement) ? etat.logement : null;
}

function rendre(ctx) {
  const dlg = document.getElementById('dlg-ligne');
  const sensLib = etat.sens === 'recette' ? 'Recette' : 'Dépense';
  if (etat.pas === 1) {
    dlg.innerHTML = `<div class="nl">
      ${tete(1, 'Nouvelle ligne : recette ou dépense ?')}
      <div class="nl-choix-sens">
        <button type="button" class="nl-gros" data-nl-sens="recette"><strong>Recette</strong><span>De l'argent qui rentre : loyer, charges payées par le locataire…</span></button>
        <button type="button" class="nl-gros" data-nl-sens="depense"><strong>Dépense</strong><span>De l'argent qui sort : facture, taxe, assurance, travaux…</span></button>
      </div>
      <div class="nl-actions"><button type="button" class="bouton" data-nl="fermer">Annuler</button></div>
    </div>`;
    return;
  }
  if (etat.pas === 2) {
    const tuiles = TUILES[etat.sens].map(([id, t, d]) => `<button type="button" class="nl-tuile" data-nl-cat="${id}" aria-pressed="${etat.categorie === id && !etat.perso}"><strong>${esc(t)}</strong><span>${esc(d)}</span></button>`).join('');
    const miennes = (ctx.dossier.categoriesPerso || []).filter((p) => (CAT[p.base].type === 'produit') === (etat.sens === 'recette')).map((p) => `<button type="button" class="nl-tuile" data-nl-cat="${esc(valeurPerso(p.id))}" aria-pressed="${etat.perso === p.id}"><strong>${esc(p.nom)}</strong><span>${esc(CAT[p.base].label)}</span></button>`).join('');
    const autres = CATEGORIES.filter((c) => (etat.sens === 'recette' ? c.type === 'produit' || c.id === 'depot_garantie' : c.type !== 'produit') && !TUILES[etat.sens].some(([id]) => id === c.id));
    dlg.innerHTML = `<div class="nl">
      ${tete(2, `${sensLib} : c'est quoi ?`)}
      <p class="nl-ajout"><button type="button" class="bouton" data-nl="categorie">+ Ajouter une catégorie</button></p>
      ${miennes ? `<div class="nl-grille" role="group" aria-label="Vos catégories">${miennes}</div>` : ''}
      <div class="nl-grille" role="group" aria-label="C'est quoi ?">${tuiles}</div>
      <label class="nl-autre">Autre catégorie
        <select id="nl-autre"><option value="">—</option>${autres.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
      <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button></div>
    </div>`;
    return;
  }
  const aide = etat.categorie && CAT[etat.categorie] ? CAT[etat.categorie].aide : '';
  const mienne = (ctx.dossier.categoriesPerso || []).find((p) => p.id === etat.perso);
  const nomCat = mienne?.nom || TUILES[etat.sens].find(([id]) => id === etat.categorie)?.[1] || CAT[etat.categorie]?.label || '';
  const loyer = etat.categorie === 'loyers';
  const recap = `<p class="nl-recap"><span>${esc(sensLib)}</span><span>${esc(nomCat)}</span><button type="button" class="nl-lien" data-nl="retour">Changer</button></p>`;
  const periode = loyer ? `<fieldset class="nl-quand"><legend>Pour quelle période ?</legend>
      <label><input type="radio" name="nl-periode" value="mois" ${etat.periode !== 'annee' ? 'checked' : ''}> Un seul mois</label>
      <label><input type="radio" name="nl-periode" value="annee" ${etat.periode === 'annee' ? 'checked' : ''}> Tous les mois de l'année</label>
    </fieldset>` : '';
  if (loyer && etat.periode === 'annee') {
    const debut = Number(etat.debut) || 1;
    // Plusieurs logements : les mois déjà saisis se comptent pour le logement choisi (12 tant qu'il n'est pas choisi).
    const lg = logementChoisi(ctx), n = lg === null ? 13 - debut : moisACreer(ctx.dossier, debut, (ctx.dossier.logements || []).length > 1 ? lg : '');
    dlg.innerHTML = `<form method="dialog" class="nl" id="form-nl" novalidate>
    ${tete(3, 'Les informations')}
    ${recap}
    ${periode}
    <div class="nl-deux">
      ${champLogement(ctx)}
      <div class="champ"><label for="nl-hc">Loyer mensuel hors charges (€)</label><input id="nl-hc" class="nombre" inputmode="decimal" value="${esc(etat.hc)}" autocomplete="off" maxlength="14" required></div>
      <div class="champ"><label for="nl-ch">Charges mensuelles (€)</label><input id="nl-ch" class="nombre" inputmode="decimal" value="${esc(etat.ch)}" autocomplete="off" maxlength="14"></div>
    </div>
    <div class="nl-deux">
      <div class="champ"><label for="nl-jour">Jour du paiement</label><input id="nl-jour" type="number" min="1" max="28" value="${esc(etat.jour)}"></div>
      <div class="champ"><label for="nl-debut">À partir de</label><select id="nl-debut">${MOIS.map((m, i) => `<option value="${i + 1}" ${debut === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
    </div>
    <p class="nl-note">Les mois déjà saisis ne sont pas recréés. Pour que les loyers se créent tout seuls chaque mois, <button type="button" class="lien-bouton" data-nl="bail">remplissez le bail</button>.</p>
    <p class="nl-erreur" id="nl-erreur" role="alert">${esc(etat.erreur || '')}</p>
    <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button><button type="submit" class="bouton citron" ${n ? '' : 'disabled'}>${n ? `Créer ${n === 12 ? 'les 12 mois' : `${n} mois`}` : 'Tous les mois sont déjà saisis'}</button></div>
  </form>`;
    return;
  }
  dlg.innerHTML = `<form method="dialog" class="nl" id="form-nl" novalidate>
    ${tete(3, 'Les informations')}
    ${recap}
    ${periode}
    ${aide ? `<p class="nl-aide">${esc(aide)}</p>` : ''}${OU_CATEGORIE[etat.categorie] ? `<p class="nl-aide"><strong>${esc(OU_CATEGORIE[etat.categorie])}</strong></p>` : ''}
    ${etat.categorie === 'achat_amortissable' ? '<p class="nl-aide nl-attention">Un gros achat ne se déduit pas d\'un coup : il doit aussi figurer à l\'étape 3, « Biens amortis ».</p>' : ''}
    <div class="nl-deux">
      <div class="champ"><label for="nl-date">${etat.sens === 'recette' ? 'Mois du loyer ou date' : 'Date du paiement'}</label><input id="nl-date" type="date" value="${esc(etat.date)}" min="${ctx.dossier.annee}-01-01" max="${ctx.dossier.annee}-12-31" required></div>
      <div class="champ"><label for="nl-montant">Montant (€)</label><input id="nl-montant" class="nombre" inputmode="decimal" value="${esc(etat.montant)}" autocomplete="off" maxlength="14" required></div>
    </div>
    ${champMois(ctx)}
    ${champLogement(ctx)}
    <div class="champ"><label for="nl-libelle">Libellé</label><input id="nl-libelle" value="${esc(etat.libelle)}" maxlength="200" placeholder="${etat.sens === 'recette' ? 'Loyer de janvier' : 'Plombier — fuite évier'}"></div>
    ${etat.sens === 'recette' ? '' : `<p class="note">Date du paiement : le jour où l'argent a quitté votre compte. Facture de ${ctx.dossier.annee} payée seulement en ${ctx.dossier.annee + 1} ? N'ajoutez pas de ligne : notez-la à l'étape 2, « Fournisseurs ».</p>`}
    <p class="note">Justificatif : une fois la ligne ajoutée, utilisez « Joindre » sur la ligne de l'étape 5 pour ranger la facture dans votre dossier de justificatifs.</p>
    <p class="nl-erreur" id="nl-erreur" role="alert">${esc(etat.erreur || '')}</p>
    <div class="nl-actions"><button type="button" class="bouton" data-nl="retour">Retour</button><button type="submit" class="bouton citron">Enregistrer la ligne</button></div>
  </form>`;
}

function choisirCategorie(id, dossier) {
  lireFormulaire();
  const P = dossier?.categoriesPerso || [], mienne = P.find((p) => valeurPerso(p.id) === id), avant = P.find((p) => p.id === etat.perso)?.nom || TUILES[etat.sens]?.find(([x]) => x === etat.categorie)?.[1] || CAT[etat.categorie]?.label;
  etat.perso = mienne?.id || '';
  if (mienne) id = mienne.base;
  etat.categorie = id;
  if (!etat.libelle || etat.libelle === avant || /^Caution (reçue du|rendue au) locataire$/.test(etat.libelle)) etat.libelle = mienne?.nom || TUILES[etat.sens].find(([x]) => x === id)?.[1] || nomCaution(id) || CAT[id].label;
  etat.erreur = '';
  etat.pas = 3;
}

/** Place le curseur au bon endroit de la fenêtre affichée. */
function focusPas(dlg) {
  const cible = etat.pas === 1 ? dlg.querySelector('.nl-gros') : etat.pas === 2 ? (dlg.querySelector('.nl-tuile[aria-pressed="true"]') || dlg.querySelector('.nl-tuile')) : (dlg.querySelector('#nl-hc') || dlg.querySelector('#nl-montant'));
  cible?.focus();
}

/** Pour un loyer ou des charges d'un seul mois, le mois concerné (par défaut celui de la date). */
const MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function champMois(ctx) {
  if (!['loyers', 'charges_refact'].includes(etat.categorie) || etat.periode === 'annee') return '';
  const a = ctx.dossier.annee;
  const options = [`${a - 1}-12`, ...Array.from({ length: 12 }, (_, i) => `${a}-${String(i + 1).padStart(2, '0')}`)];
  const choisi = etat.mois || (typeof etat.date === 'string' ? etat.date.slice(0, 7) : '');
  return `<div class="champ"><label for="nl-mois">Mois concerné</label><select id="nl-mois">
    ${options.map((m) => `<option value="${m}" ${m === choisi ? 'selected' : ''}>${MOIS_NOMS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select>
    <span class="note">Le mois que paie ce loyer. Décembre ${a - 1} payé en janvier ${a} : choisissez « décembre ${a - 1} », puis indiquez à l'étape 2 ce qui reste à recevoir au 31 décembre.</span></div>`;
}

function lireFormulaire() {
  const v = (id, cle) => { const el = document.getElementById(id); if (el) etat[cle] = el.value; };
  v('nl-hc', 'hc'); v('nl-ch', 'ch'); v('nl-jour', 'jour'); v('nl-debut', 'debut');
  etat.date = document.getElementById('nl-date')?.value ?? etat.date;
  etat.montant = document.getElementById('nl-montant')?.value ?? etat.montant;
  etat.libelle = document.getElementById('nl-libelle')?.value ?? etat.libelle;
  etat.logement = document.getElementById('nl-logement')?.value ?? etat.logement;
  etat.mois = document.getElementById('nl-mois')?.value ?? etat.mois;
  const f = document.getElementById('nl-justif')?.files?.[0];
  if (f) etat.justif = f.name;
}

/** categorie : la fenêtre s'ouvre directement sur les informations d'une dépense de cette catégorie. */
export function ouvrirNouvelleLigne(ctx, { categorie = '' } = {}) {
  let dlg = document.getElementById('dlg-ligne');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'dlg-ligne';
    dlg.className = 'dlg';
    dlg.setAttribute('aria-labelledby', 'nl-titre');
    document.body.append(dlg);
    dlg.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.nl === 'fermer') return dlg.close();
      if (t.dataset.nl === 'retour') { lireFormulaire(); etat.erreur = ''; etat.pas = Math.max(1, etat.pas - 1); rendre(ctx); return focusPas(dlg); }
      if (t.dataset.nlSens) {
        if (t.dataset.nlSens !== etat.sens) etat.categorie = etat.perso = '';
        etat.sens = t.dataset.nlSens; etat.erreur = ''; etat.pas = 2; rendre(ctx); return focusPas(dlg);
      }
      if (t.dataset.nlCat) { choisirCategorie(t.dataset.nlCat, ctx.dossier); rendre(ctx); return focusPas(dlg); }
      if (t.dataset.nl === 'categorie') return ouvrirAjoutCategorie({ sens: etat.sens, apres: (id) => { ctx.changer(); choisirCategorie(valeurPerso(id), ctx.dossier); rendre(ctx); focusPas(dlg); } });
      if (t.dataset.nl === 'bail') { dlg.close(); return ctx.aller('reglages'); }
    });
    dlg.addEventListener('change', (e) => {
      if (e.target.id === 'nl-autre' && CAT[e.target.value]) { choisirCategorie(e.target.value); rendre(ctx); focusPas(dlg); }
      if (e.target.name === 'nl-periode') { lireFormulaire(); etat.periode = e.target.value === 'annee' ? 'annee' : 'mois'; etat.erreur = ''; rendre(ctx); dlg.querySelector('input[name="nl-periode"]:checked')?.focus(); }
      if (e.target.id === 'nl-debut' || (e.target.id === 'nl-logement' && etat.periode === 'annee')) { const id = e.target.id; lireFormulaire(); rendre(ctx); dlg.querySelector('#' + id)?.focus(); }
      // Le mois concerné suit la date tant que le bailleur ne l'a pas choisi lui-même.
      if (e.target.id === 'nl-mois') etat.moisChoisi = true;
      if (e.target.id === 'nl-date' && !etat.moisChoisi) {
        const sel = dlg.querySelector('#nl-mois'), m = String(e.target.value || '').slice(0, 7);
        if (sel && [...sel.options].some((o) => o.value === m)) sel.value = m;
      }
    });
    let enCours = false;
    dlg.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (enCours) return;
      lireFormulaire();
      if (etat.categorie === 'loyers' && etat.periode === 'annee') {
        const hc = lireNombre(etat.hc), ch = lireNombre(etat.ch);
        if (typeof hc !== 'number' || hc <= 0) { etat.erreur = 'Indiquez le loyer hors charges (par exemple 610).'; rendre(ctx); return; }
        if (etat.ch !== '' && etat.ch !== '0' && (typeof ch !== 'number' || ch < 0)) { etat.erreur = 'Les charges doivent être un montant (ou 0).'; rendre(ctx); return; }
        const lg = logementChoisi(ctx);
        if (lg === null) { etat.erreur = 'Choisissez le logement.'; rendre(ctx); return; }
        const debut = Number(etat.debut) || 1, nb = moisACreer(ctx.dossier, debut, (ctx.dossier.logements || []).length > 1 ? lg : '');
        const chiffre = typeof ch === 'number' ? ch : 0;
        enCours = true;
        const ok = await confirmer({ titre: 'Récapitulatif', intro: `Voici ${nb > 1 ? `les ${nb} lignes de loyer qui vont être ajoutées` : 'la ligne de loyer qui va être ajoutée'} :`, oui: 'Ajouter', non: 'Modifier',
          lignes: [['Quoi', 'Loyer de chaque mois'], ['De', `${MOIS[debut - 1]} à décembre ${ctx.dossier.annee}`], ['Le', `${Number(etat.jour) || 5} de chaque mois`], ['Loyer hors charges', eur(hc)], ['Charges', eur(chiffre)], ...(lg ? [['Logement', libelleLogement(ctx.dossier, lg)]] : [])],
          note: 'Les mois déjà saisis ne sont pas recréés.' }).finally(() => { enCours = false; });
        if (!ok) return dlg.querySelector('#nl-hc')?.focus();
        const n = creerLoyersAnnee(ctx.dossier, { hc, ch: typeof ch === 'number' ? ch : 0, jour: etat.jour, debut: etat.debut, uid: ctx.uid, logement: lg });
        dlg.close();
        ctx.toast(n ? `${n} mois ajoutés au journal.` : 'Tous les mois sont déjà saisis.');
        ctx.changer();
        return;
      }
      let m = lireNombre(etat.montant);
      // Une caution qui sort (« Dépense ») est une caution rendue : au journal, elle se note en négatif.
      if (etat.sens === 'depense' && etat.categorie === 'depot_garantie' && typeof m === 'number') m = -Math.abs(m);
      if (!etat.categorie) etat.erreur = 'Choisissez ce que c\'est.';
      else if (typeof m !== 'number' || m === 0) etat.erreur = 'Indiquez un montant (par exemple 96,50).';
      // Un montant négatif est un avoir ou un remboursement (trop-perçu, régularisation) : permis, après confirmation.
      else if (m < 0 && ['alur', 'alur_utilise', 'non_deductible', 'achat_amortissable'].includes(etat.categorie)) etat.erreur = 'Pas de montant négatif pour cette catégorie : un avoir se saisit dans la catégorie de la dépense qu\'il rembourse.';
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(etat.date) || !etat.date.startsWith(String(ctx.dossier.annee))) etat.erreur = `La date doit être en ${ctx.dossier.annee}.`;
      else if (logementChoisi(ctx) === null) etat.erreur = 'Choisissez le logement.';
      else etat.erreur = '';
      if (etat.erreur) { if (!etat.categorie) etat.pas = 2; rendre(ctx); return; }
      // Dernière fenêtre : la ligne telle qu'elle sera ajoutée. « Modifier » revient à la saisie, rien n'est perdu.
      const lgId = logementChoisi(ctx), libelle = etat.libelle.trim() || nomCaution(etat.categorie) || CAT[etat.categorie].label;
      const nomPoste = (ctx.dossier.categoriesPerso || []).find((x) => x.id === etat.perso)?.nom || CAT[etat.categorie].label;
      enCours = true;
      const ok = await confirmer({ titre: 'Récapitulatif', intro: 'Voici la ligne qui va être ajoutée :', oui: 'Ajouter', non: 'Modifier',
        lignes: [['Type', etat.sens === 'recette' ? 'Recette' : 'Dépense'], ['Date', jourFr(etat.date)], ['Libellé', libelle], ['Poste', nomPoste], ['Montant', eur(m)],
          ...(lgId ? [['Logement', libelleLogement(ctx.dossier, lgId)]] : []), ['Justificatif', etat.justif || 'Aucun pour l\'instant']],
        note: m < 0 && etat.categorie !== 'depot_garantie' ? 'Montant négatif : c\'est un avoir ou un remboursement, il viendra en déduction.' : '' }).finally(() => { enCours = false; });
      if (!ok) return dlg.querySelector('#nl-montant')?.focus();
      ctx.dossier.journal.push({ id: ctx.uid(), date: etat.date, libelle, categorie: etat.categorie, montant: m, justificatif: etat.justif || '', remarque: '', logement: lgId, ...(etat.perso ? { perso: etat.perso } : {}),
        // Mois concerné écrit seulement s'il diffère du mois de la date : sinon, corriger la date à l'étape 5 suffit.
        ...(['loyers', 'charges_refact'].includes(etat.categorie) && /^\d{4}-(0[1-9]|1[0-2])$/.test(etat.mois || '') && etat.mois !== String(etat.date).slice(0, 7) ? { mois: etat.mois } : {}) });
      dlg.close();
      ctx.changer();
      // Achat amortissable sans son bien : on propose d'aller l'ajouter tout de suite, sinon il serait facile à oublier.
      const aVoir = etat.categorie === 'achat_amortissable' && ctx.resultat.controles.some((c) => c.titre === 'Achats amortissables reportés' && c.niveau === 'alerte' && c.etape === 3);
      if (aVoir) ctx.toast(ctx.resultat.valeurs.acq > 0 ? 'Ligne ajoutée. Vérifiez vos biens à l\'étape 3 : le total des achats de l\'année n\'est pas le même.' : 'Ligne ajoutée. Il reste à ajouter le bien à l\'étape 3.', { action: { libelle: 'Ouvrir l\'étape 3', fn: () => ctx.aller(3) } });
      else ctx.toast('Ligne ajoutée au journal.');
    });
  }
  // Pour les loyers : « Tous les mois de l'année » est proposé d'office tant qu'aucun loyer de l'année n'est saisi.
  const Ls = ctx.dossier.logements || [];
  const periode = (Ls.length > 1 ? Ls.some((l) => moisACreer(ctx.dossier, 1, l.id) === 12) : moisACreer(ctx.dossier, 1) === 12) ? 'annee' : 'mois';
  etat = { perso: '', mois: '', moisChoisi: false, logement: '', pas: 1, sens: '', categorie: '', date: aujourdhui(ctx.dossier.annee), montant: '', libelle: '', justif: '', erreur: '', periode, hc: '', ch: '0', jour: '5', debut: '1' };
  if (CAT[categorie]?.type === 'charge') { etat.sens = 'depense'; etat.categorie = categorie; etat.libelle = CAT[categorie].label; etat.pas = 3; }
  rendre(ctx);
  dlg.showModal();
  focusPas(dlg);
}
