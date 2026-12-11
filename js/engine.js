// Moteur de calcul LMNP au régime réel simplifié.
// Fonctions pures, sans accès au navigateur : le même fichier tourne dans l'appli et dans les tests (Node).
// Traduction des formules du classeur v3 audité (onglets Immobilisations, Calculs, Contrôles, Liasse).

import { CATEGORIES, CAT } from './categories.js';
import { probleme as problemeRecurrence } from './recurrences.js';

// ---------------------------------------------------------------- outils

/** Arrondi à l'euro comme Excel : la moitié s'arrondit en s'éloignant de zéro. */
export function arrondi(x) {
  const n = Number(x) || 0;
  return Math.sign(n) * Math.round(Math.abs(n) + 1e-9);
}

/** Montant en centimes entiers, pour additionner sans erreur de virgule flottante. */
const cts = (x) => Math.round((Number(x) || 0) * 100);
const eur = (c) => c / 100;

/** "2026-03-15" -> {a, m, j} ; null si la date est illisible. */
export function lireDate(s) {
  if (typeof s !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const a = +m[1], mo = +m[2], j = +m[3];
  const d = new Date(Date.UTC(a, mo - 1, j));
  if (d.getUTCFullYear() !== a || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== j) return null;
  return { a, m: mo, j };
}

const cle = (d) => d.a * 10000 + d.m * 100 + d.j;

/** JOURS360 méthode européenne (DAYS360(...;VRAI) du tableur) : le 31 compte comme le 30. */
export function jours360(d1, d2) {
  const j1 = Math.min(d1.j, 30), j2 = Math.min(d2.j, 30);
  return (d2.a - d1.a) * 360 + (d2.m - d1.m) * 30 + (j2 - j1);
}

// ---------------------------------------------------------------- dossier vide

// Année proposée par défaut : l'année en cours à partir de septembre, sinon l'année précédente (celle qu'on déclare au printemps).
const anneeParDefaut = () => { const n = new Date(); return n.getMonth() >= 8 ? n.getFullYear() : n.getFullYear() - 1; };

export function dossierVide(annee = anneeParDefaut()) {
  return {
    format: 'lmnp-pas-a-pas',
    version: 1,
    annee,
    bien: { nom: '', prenom: '', siret: '', adresse: '', domicile: '', sie: '', activite: 'Location meublée non professionnelle' },
    optionSuperSimplifiee: null,
    reprise: { brut: 0, amort: 0, capitaux: 0, emprunt: 0, ard: 0, deficit: 0, alur: 0, pv: 0 },
    foyer: { autresRevenus: null, rembN1: null, seuilLMP: 23000, seuilAlerte: 20000, seuilImmo: 500 },
    journal: [],
    emprunt: { mois: Array.from({ length: 12 }, () => ({ capital: null, interets: null, assurance: null })), crdBanque: null },
    immos: [],
    liasseFaites: {},
    // Gestion locative (réglages du bail) — onglet Paramètres du classeur
    gestion: { mailGestion: '', locNom: '', locMail: '', bailDebut: '', bailType: '', loyerHC: null, charges: null, chargesMode: '', jourPaiement: null, depot: null, irl: '' },
    // Récurrences : { id:'R1', active:true, libelle, categorie, frequence:'mensuelle'|'trimestrielle'|'semestrielle'|'annuelle'|'dates', debut:'AAAA-MM-JJ', fin:'', variable:false, montant, justif:'echeance'|'periode'|'aucun', dates:'15/01, 15/04', lien:'', remarque:'', jusqua:'' }
    recurrences: [],
    // Quittances validées par le bailleur : { id, mois:'AAAA-MM', loyer, charges, paiement, emise, lignes:[ids du journal], fichier }
    quittances: [],
    // Lien avec le dossier de l'année précédente (rempli par « Créer l'année suivante »)
    source: { annee: null, date: null },
  };
}

// ---------------------------------------------------------------- immobilisations

/** Calcule, pour chaque bien, la dotation de l'exercice (linéaire, prorata en jours sur 360). */
export function calculerImmos(dossier) {
  const deb = { a: dossier.annee, m: 1, j: 1 };
  const fin = { a: dossier.annee, m: 12, j: 31 };
  return (dossier.immos || []).map((im) => {
    const d = lireDate(im.miseEnService);
    const v = Number(im.valeur) || 0;
    const du = Number(im.duree) || 0;
    const f = Number(im.cumulDebut) || 0;
    let statut = '';
    if (d) statut = cle(d) > cle(fin) ? 'futur' : (cle(d) >= cle(deb) ? 'acquis' : 'ancien');
    let dotation = 0;
    if (v && d && im.poste !== 'terrains' && du > 0 && statut !== 'futur') {
      const depart = cle(d) > cle(deb) ? d : deb;
      dotation = Math.max(0, Math.min(v - f, (v / du) * (jours360(depart, fin) + 1) / 360));
    }
    const cumulFin = f + dotation;
    const problemes = [];
    if (!v || !im.poste || !d) problemes.push('Ligne incomplète');
    else {
      if (statut === 'futur') problemes.push("Mise en service après la fin de l'exercice");
      if (im.poste === 'terrains' && du > 0) problemes.push("Un terrain ne s'amortit pas");
      if (im.poste !== 'terrains' && du <= 0) problemes.push('Durée manquante');
      if (statut === 'acquis' && f !== 0) problemes.push("Achat de l'année : le cumul au 1er janvier doit être vide");
      if (f > v) problemes.push('Cumul supérieur à la valeur');
      if (statut === 'ancien' && im.poste !== 'terrains' && f === 0) problemes.push("Bien ancien sans cumul d'amortissement");
    }
    return { ...im, statut, dotation, cumulFin, valeurNette: v - cumulFin, problemes };
  });
}

// ---------------------------------------------------------------- calcul principal

export function calculer(dossier) {
  const annee = dossier.annee;
  const R = dossier.reprise;
  const foyer = dossier.foyer;

  // --- journal : totaux par catégorie, lignes de l'exercice seulement
  const parCat = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  const lignes = (dossier.journal || []).map((l) => {
    const d = lireDate(l.date);
    const dansExercice = !!d && d.a === annee;
    const montantLisible = l.montant !== '' && l.montant !== null && l.montant !== undefined && Number.isFinite(Number(l.montant));
    if (dansExercice && montantLisible && CAT[l.categorie]) parCat[l.categorie] += cts(l.montant);
    return { ...l, d, dansExercice, montantLisible };
  });
  const totCat = (id) => eur(parCat[id] || 0);
  const somme = (filtre) => eur(CATEGORIES.filter(filtre).reduce((s, c) => s + parCat[c.id], 0));

  // --- emprunt
  const mois = dossier.emprunt.mois;
  const sEmp = (k) => eur(mois.reduce((s, m) => s + cts(m[k]), 0));
  const capRemb = sEmp('capital'), interets = sEmp('interets'), assurance = sEmp('assurance');
  const crdCalcule = (Number(R.emprunt) || 0) - capRemb;

  // --- immobilisations par poste (2033-C)
  const immos = calculerImmos(dossier);
  const poste = {};
  for (const p of ['terrains', 'constructions', 'autres']) {
    const de = immos.filter((i) => i.poste === p);
    const sum = (f) => de.reduce((s, i) => s + f(i), 0);
    const brutDeb = arrondi(sum((i) => (i.statut === 'ancien' ? Number(i.valeur) || 0 : 0)));
    const brutFin = arrondi(sum((i) => (i.statut === 'ancien' || i.statut === 'acquis' ? Number(i.valeur) || 0 : 0)));
    const amoDeb = arrondi(sum((i) => Number(i.cumulDebut) || 0));
    const amoFin = arrondi(sum((i) => i.cumulFin));
    poste[p] = { brutDeb, brutFin, aug: brutFin - brutDeb, amoDeb, amoFin, dot: amoFin - amoDeb };
  }
  const tot = (k) => poste.terrains[k] + poste.constructions[k] + poste.autres[k];
  const brut_deb = tot('brutDeb'), acq = tot('aug'), brut_fin = tot('brutFin');
  const amo_deb = tot('amoDeb'), c254 = tot('dot'), amo_fin = tot('amoFin');

  // --- compte de résultat (2033-B)
  const p218 = arrondi(somme((c) => c.ligne === 218));
  const p230 = arrondi(somme((c) => c.ligne === 230));
  const p232 = p218 + p230;
  const c242 = arrondi(somme((c) => c.ligne === 242) + assurance);
  const c243 = arrondi(totCat('cfe'));
  const c244 = arrondi(somme((c) => c.ligne === 244));
  const c264 = c242 + c244 + c254;
  const r270 = p232 - c264;
  const c294 = arrondi(interets);
  const r310 = r270 - c294;

  // --- limitation des amortissements (art. 39 C II du CGI)
  const plaf_ch = arrondi(somme((c) => c.plafond39C) + assurance) + c294;
  const plaf = p218 - plaf_ch;
  const dot_ded = Math.min(c254, Math.max(0, plaf));
  const r318 = c254 - dot_ded;

  // --- résultat fiscal
  const r330 = arrondi(somme((c) => c.reintegree));
  const alurCotis = arrondi(totCat('alur'));
  const alur_use = Math.min(arrondi(totCat('alur_utilise')), (Number(R.alur) || 0) + alurCotis);
  const avant_imp = r310 + r318 + r330 - alur_use;
  const ard = Number(R.ard) || 0, deficit = Number(R.deficit) || 0;
  const ard_use = Math.min(ard, Math.max(0, plaf - c254), Math.max(0, avant_imp - deficit));
  const ard_fin = ard + r318 - ard_use;
  const d350 = ard_use + alur_use;
  const rf = r310 + r318 + r330 - d350;
  const def_imp = Math.min(deficit, Math.max(0, rf));
  const def_fin = deficit - def_imp + Math.max(0, -rf);

  // --- bilan (2033-A)
  const imm_net = brut_fin - amo_fin;
  const emp_fin = arrondi(crdCalcule);
  const remb = (Number(R.emprunt) || 0) - emp_fin;
  const prelev = p232 - c242 - c244 - c294 - remb - acq;
  const cap120 = (Number(R.capitaux) || 0) - prelev;
  const cap142 = cap120 + r310;
  const passif = cap142 + emp_fin;
  const ecart = imm_net - passif;
  const ecart_ouv = (Number(R.brut) || 0) - (Number(R.amort) || 0) - (Number(R.capitaux) || 0) - (Number(R.emprunt) || 0);
  const dette_lt = Math.max(0, emp_fin - (Number(foyer.rembN1) || 0));

  // --- suivis
  const alur_fin = (Number(R.alur) || 0) + alurCotis - alur_use;
  const pv_ex = arrondi((dot_ded + ard_use) * (c254 === 0 ? 1 : poste.constructions.dot / c254));
  const pv_fin = (Number(R.pv) || 0) + pv_ex;
  const moisLoyer = new Set(lignes.filter((l) => l.dansExercice && l.categorie === 'loyers' && Number(l.montant) > 0).map((l) => l.d.m)).size;

  const v = {
    annee, poste, brut_deb, acq, brut_fin, amo_deb, c254, amo_fin,
    p218, p230, p232, c242, c243, c244, c264, r270, c294, r310,
    plaf_ch, plaf, dot_ded, r318, r330, alur_use, avant_imp, ard_use, ard_fin, d350, rf, def_imp, def_fin,
    imm_net, emp_fin, remb, prelev, cap120, cap142, passif, ecart, ecart_ouv, dette_lt,
    alur_fin, pv_ex, pv_fin, recettes: p218, moisLoyer,
    capRemb, interets, assurance, crdCalcule, totCat: Object.fromEntries(CATEGORIES.map((c) => [c.id, totCat(c.id)])),
  };
  return { valeurs: v, immos, lignes, controles: controler(dossier, v, lignes, immos), liasse: liasse(dossier, v) };
}

// ---------------------------------------------------------------- contrôles

const fmt = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' €';

function controler(dossier, v, lignes, immos) {
  const out = [];
  const add = (niveau, etape, titre, detail) => out.push({ niveau, etape, titre, detail });
  const F = dossier.foyer;
  const avecMontant = lignes.filter((l) => l.montant !== '' && l.montant !== null && l.montant !== undefined);

  // Statut LMNP / LMP (art. 155 IV du CGI)
  const autres = F.autresRevenus;
  if (v.recettes > F.seuilLMP && autres !== null && v.recettes > autres) {
    add('alerte', 6, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : au-dessus de 23 000 € et des autres revenus d'activité du foyer. Le statut LMP change les cotisations sociales et le régime des plus-values : faites-vous accompagner avant de déclarer.`);
  } else if (v.recettes > F.seuilLMP && autres === null) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : au-dessus de 23 000 €. Indiquez les autres revenus d'activité du foyer pour savoir si vous restez LMNP.`);
  } else if (v.recettes > F.seuilAlerte) {
    add('verifier', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : proches du seuil de 23 000 €.`);
  } else add('ok', 1, 'Statut de loueur professionnel', `Recettes de ${fmt(v.recettes)} : LMNP.`);

  const n = (f) => avecMontant.filter(f).length;
  const sansCat = n((l) => !l.categorie || !CAT[l.categorie]);
  add(sansCat ? 'alerte' : 'ok', 3, 'Lignes sans catégorie', `${sansCat} ligne(s) avec un montant mais sans catégorie.`);
  const sansDate = n((l) => !l.d);
  add(sansDate ? 'alerte' : 'ok', 3, 'Lignes sans date valable', `${sansDate} ligne(s) sans date lisible : elles ne sont pas comptées.`);
  const hors = lignes.filter((l) => l.d && !l.dansExercice);
  add(hors.length ? 'alerte' : 'ok', 3, "Dates hors de l'année", `${hors.length} ligne(s) datée(s) hors de ${v.annee} : elles ne sont pas comptées.`);
  const illisibles = n((l) => !l.montantLisible);
  add(illisibles ? 'alerte' : 'ok', 3, 'Montants illisibles', `${illisibles} montant(s) qui ne sont pas des nombres.`);
  const negatifs = lignes.filter((l) => Number(l.montant) < 0).length;
  add(negatifs ? 'verifier' : 'ok', 3, 'Montants négatifs', `${negatifs} montant(s) négatif(s) : normal seulement pour un remboursement reçu ou un trop-perçu de charges rendu au locataire.`);
  const sansJustif = n((l) => !l.justificatif);
  add(sansJustif ? 'verifier' : 'ok', 3, 'Justificatifs', `${sansJustif} ligne(s) sans justificatif. Les pièces se gardent 6 ans.`);
  add(v.moisLoyer < 12 ? 'verifier' : 'ok', 3, 'Loyers des 12 mois', `${v.moisLoyer} mois sur 12 ont un loyer. Un mois vacant est normal s'il l'était vraiment.`);
  add(v.totCat.taxe_fonciere ? 'ok' : 'verifier', 3, 'Taxe foncière', v.totCat.taxe_fonciere ? `Saisie : ${fmt(v.totCat.taxe_fonciere)}.` : "Pas encore saisie. L'avis arrive en septembre dans l'espace particulier.");
  add(v.c243 ? 'ok' : 'verifier', 3, 'CFE', v.c243 ? `Saisie : ${fmt(v.c243)}.` : "Pas encore saisie. L'avis est dans l'espace professionnel en novembre (exonération possible la première année).");
  const seuil = F.seuilImmo;
  const gros = lignes.filter((l) => l.dansExercice && l.categorie === 'petit_equipement' && Number(l.montant) > seuil).length;
  add(gros ? 'verifier' : 'ok', 3, 'Petit équipement de plus de 500 €', gros ? `${gros} ligne(s) : un objet de plus de 500 € s'amortit. Normal si la ligne regroupe plusieurs petits achats.` : 'Rien à signaler.');

  const jImmo = arrondi(v.totCat.achat_amortissable);
  add(Math.abs(jImmo - v.acq) > 1 ? 'alerte' : 'ok', 5, 'Achats amortissables reportés', `Journal : ${fmt(jImmo)} · biens acquis dans l'année : ${fmt(v.acq)}. Les deux doivent être égaux.`);
  const immoKO = immos.filter((i) => i.problemes.length).length;
  add(immoKO ? 'alerte' : 'ok', 5, 'Biens amortis', immoKO ? `${immoKO} bien(s) à corriger.` : 'Tous les biens sont complets.');

  const nEch = dossier.emprunt.mois.filter((m) => m.capital !== null && m.capital !== '').length;
  const aEmprunt = (Number(dossier.reprise.emprunt) || 0) > 0;
  if (aEmprunt) {
    add(nEch < 12 ? 'verifier' : 'ok', 4, 'Échéances de l\'emprunt', `${nEch} mois sur 12 renseignés.`);
    const b = dossier.emprunt.crdBanque;
    if (v.crdCalcule < 0) add('alerte', 4, 'Capital restant dû', 'Le capital remboursé dépasse le capital dû au 1er janvier.');
    else if (b === null || b === '') add('verifier', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)}. Saisissez le montant de la banque au 31/12 pour le contrôler.`);
    else add(Math.abs(v.crdCalcule - Number(b)) > 1 ? 'alerte' : 'ok', 4, 'Capital restant dû', `Calculé : ${fmt(v.crdCalcule)} · banque : ${fmt(Number(b))}.`);
  }

  const R = dossier.reprise;
  add(v.brut_deb === arrondi(R.brut) ? 'ok' : 'alerte', 2, 'Reprise : valeur des biens', `Biens anciens : ${fmt(v.brut_deb)} · liasse précédente : ${fmt(Number(R.brut) || 0)}.`);
  add(v.amo_deb === arrondi(R.amort) ? 'ok' : 'alerte', 2, 'Reprise : amortissements cumulés', `Biens : ${fmt(v.amo_deb)} · liasse précédente : ${fmt(Number(R.amort) || 0)}.`);
  add(v.ecart_ouv === 0 ? 'ok' : 'alerte', 2, "Reprise : bilan d'ouverture équilibré", `Écart : ${fmt(v.ecart_ouv)} (valeur des biens − amortissements − capitaux propres − emprunt).`);
  add(v.ecart === 0 ? 'ok' : 'alerte', 6, 'Bilan de clôture équilibré', `Actif ${fmt(v.imm_net)} · passif ${fmt(v.passif)}.`);
  if (v.r318 + v.d350 > 0) add('verifier', 6, 'Amortissements limités (art. 39 C)', `Plafond ${fmt(v.plaf)} · non déduits cette année ${fmt(v.r318)} · reportés utilisés ${fmt(v.d350)}. Gardez l'état de suivi.`);
  add(v.rf < 0 ? 'verifier' : 'ok', 6, 'Résultat fiscal', v.rf < 0 ? `Déficit de ${fmt(-v.rf)} : reportable 10 ans sur les seuls bénéfices de location meublée non professionnelle.` : `Bénéfice de ${fmt(v.rf)}.`);
  add(dossier.optionSuperSimplifiee === null ? 'verifier' : 'ok', 1, 'Comptabilité super-simplifiée', dossier.optionSuperSimplifiee === null ? 'À indiquer une fois (voir la case en tête de votre dernière 2031).' : `Option : ${dossier.optionSuperSimplifiee ? 'oui' : 'non'}.`);
  add(F.rembN1 === null && aEmprunt ? 'verifier' : 'ok', 4, 'Capital à rembourser l\'an prochain', F.rembN1 === null && aEmprunt ? 'À indiquer avant de déclarer (case 195 du bilan).' : 'Renseigné.');
  // Contrôles repris du classeur (onglet Contrôles) qui manquaient
  const aCompleter = lignes.filter((l) => l.categorie && (l.montant === null || l.montant === '' || l.montant === undefined) && (!l.d || l.dansExercice)).length;
  add(aCompleter ? 'verifier' : 'ok', 3, 'Montants à compléter', `${aCompleter} ligne(s) avec une catégorie mais sans montant (récurrence à montant variable : à compléter à réception de la facture).`);
  add(v.totCat.pno ? 'ok' : 'verifier', 3, 'Assurance propriétaire non occupant', v.totCat.pno ? `Saisie : ${fmt(v.totCat.pno)}.` : 'Pas encore saisie. Une échéance par an en général.');
  const recsKO = (dossier.recurrences || []).filter((r) => r && problemeRecurrence(r)).length;
  if ((dossier.recurrences || []).length) add(recsKO ? 'verifier' : 'ok', 3, 'Récurrences à corriger', recsKO ? `${recsKO} récurrence(s) signalée(s) dans l'écran Récurrences : à corriger, sinon elles risquent de ne pas être générées.` : 'Toutes les récurrences sont complètes.');
  const alurUtilise = arrondi(v.totCat.alur_utilise), alurDispo = (Number(R.alur) || 0) + arrondi(v.totCat.alur);
  add(alurUtilise > alurDispo ? 'alerte' : (v.alur_use > 0 ? 'verifier' : 'ok'), 3, 'Fonds travaux ALUR',
    alurUtilise > alurDispo ? `Utilisation déclarée (${fmt(alurUtilise)}) supérieure aux cotisations réintégrées (${fmt(alurDispo)}).`
      : (v.alur_use > 0 ? `Déduction de ${fmt(v.alur_use)} (décompte du syndic à conserver). Cumul restant : ${fmt(v.alur_fin)}.` : `Cumul réintégré non utilisé : ${fmt(v.alur_fin)}.`));
  const def = Number(R.deficit) || 0;
  add(def > 0 ? 'verifier' : 'ok', 2, 'Déficits antérieurs', def > 0 ? `Déficits antérieurs de ${fmt(def)} : à ventiler par année d'origine sur la déclaration de revenus (cases 5GA à 5GJ).` : 'Aucun déficit antérieur.');
  const G = dossier.gestion || {};
  if (G.bailType === 'Bail mobilité') add(G.chargesMode === 'Provision' || Number(G.depot) > 0 ? 'verifier' : 'ok', 1, 'Bail mobilité', 'Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit. Vérifiez les réglages.');
  if (dossier.source && dossier.source.annee) add('verifier', 2, 'Reprise à jour', `Soldes repris du dossier ${dossier.source.annee}${dossier.source.date ? ' le ' + String(dossier.source.date).split('-').reverse().join('/') : ''}. Si ce dossier a été corrigé depuis : écran Année suivante, « Mettre à jour les soldes d'ouverture ».`);
  add(autres === null ? 'verifier' : 'ok', 1, "Revenus d'activité du foyer", autres === null ? "À mettre à jour avant de déclarer (test du loueur professionnel)." : 'Renseignés.');
  return out;
}

export function etatDossier(controles) {
  if (controles.some((c) => c.niveau === 'alerte')) return 'bloquant';
  if (controles.some((c) => c.niveau === 'verifier')) return 'a_revoir';
  return 'pret';
}

// ---------------------------------------------------------------- liasse à recopier

function liasse(dossier, v) {
  const L = [];
  const add = (form, c, label, valeur, aide = '') => L.push({ form, case: c, label, valeur, aide });
  const pos = (x) => Math.max(0, x), neg = (x) => Math.max(0, -x);
  const p = v.poste;

  const B = dossier.bien || {};
  add('En-tête', '', 'SIRET', B.siret || '—');
  add('En-tête', '', "Exercice ouvert le", `01/01/${v.annee}`);
  add('En-tête', '', "Exercice clos le", `31/12/${v.annee}`);
  add('En-tête', '', "Durée de l'exercice / de l'exercice précédent (en mois)", '12 / 12');
  add('2033-B', '218', 'Production vendue — services', v.p218, 'Vos loyers et les charges refacturées.');
  add('2033-B', '230', 'Autres produits', v.p230);
  add('2033-B', '232', "Total des produits d'exploitation", v.p232);
  add('2033-B', '242', 'Autres charges externes', v.c242, 'Copropriété, assurances, entretien, petit équipement, frais…');
  add('2033-B', '244', 'Impôts, taxes et versements assimilés', v.c244, 'Taxe foncière et CFE.');
  add('2033-B', '243', 'dont CFE', v.c243, 'Le détail de la CFE, déjà comptée en 244.');
  add('2033-B', '254', 'Dotations aux amortissements', v.c254, "La part de l'année du prix du logement et des meubles.");
  add('2033-B', '264', "Total des charges d'exploitation", v.c264);
  add('2033-B', '270', "Résultat d'exploitation", v.r270, 'Avec le signe moins si négatif.');
  add('2033-B', '294', 'Charges financières', v.c294, "Les intérêts de l'emprunt.");
  add('2033-B', '310', 'Bénéfice ou perte', v.r310, "Avec le signe moins si c'est une perte.");
  add('2033-B', '312', 'Report du bénéfice comptable', pos(v.r310));
  add('2033-B', '314', 'Report du déficit comptable', neg(v.r310));
  add('2033-B', '318', 'Amortissements non déductibles', v.r318, 'Les amortissements ne peuvent pas créer de déficit : la part en trop est mise de côté pour les années suivantes.');
  add('2033-B', '330', 'Réintégrations diverses', v.r330, 'Fonds travaux ALUR et charges non déductibles.');
  add('2033-B', '350', 'Déductions diverses', v.d350, 'Amortissements mis de côté les années précédentes et utilisés cette année, fonds ALUR utilisé.');
  add('2033-B', '352', 'Résultat fiscal avant imputation des déficits — bénéfice', pos(v.rf));
  add('2033-B', '354', 'Résultat fiscal avant imputation des déficits — déficit', neg(v.rf));
  add('2033-B', '370', 'Résultat fiscal après imputation des déficits — bénéfice', pos(v.rf), 'Identique à 352 : les déficits LMNP antérieurs se déduisent sur la déclaration de revenus.');
  add('2033-B', '372', 'Résultat fiscal après imputation des déficits — déficit', neg(v.rf));

  add('2033-A', '028', 'Immobilisations corporelles — brut', v.brut_fin);
  add('2033-A', '030', 'Immobilisations corporelles — amortissements', v.amo_fin);
  add('2033-A', '044', 'Total I — brut', v.brut_fin);
  add('2033-A', '048', 'Total I — amortissements', v.amo_fin);
  add('2033-A', '110', "Total général de l'actif — brut", v.brut_fin);
  add('2033-A', '112', "Total général de l'actif — amortissements", v.amo_fin);
  add('2033-A', '120', 'Capital individuel', v.cap120);
  add('2033-A', '136', "Résultat de l'exercice", v.r310, "Avec le signe moins si c'est une perte.");
  add('2033-A', '142', 'Total I du passif (capitaux propres)', v.cap142);
  add('2033-A', '156', 'Emprunts et dettes assimilées', v.emp_fin);
  add('2033-A', '176', 'Total III (dettes)', v.emp_fin);
  add('2033-A', '180', 'Total général du passif', v.passif, "Doit être égal au total net de l'actif.");
  add('2033-A', '182', "Coût des immobilisations acquises dans l'exercice", v.acq);
  add('2033-A', '195', "Dont dettes à plus d'un an", v.dette_lt);

  for (const [lab, k, c] of [['Terrains', 'terrains', 420], ['Constructions', 'constructions', 430], ['Autres immobilisations corporelles', 'autres', 470]]) {
    add('2033-C', String(c), `${lab} — valeur brute au début`, p[k].brutDeb);
    add('2033-C', String(c + 2), `${lab} — augmentations`, p[k].aug);
    add('2033-C', String(c + 6), `${lab} — valeur brute à la fin`, p[k].brutFin);
  }
  add('2033-C', '490', 'Total — valeur brute au début', v.brut_deb);
  add('2033-C', '492', 'Total — augmentations', v.acq);
  add('2033-C', '496', 'Total — valeur brute à la fin', v.brut_fin);
  for (const [lab, k, c] of [['Constructions', 'constructions', 520], ['Autres immobilisations corporelles', 'autres', 560]]) {
    add('2033-C', String(c), `${lab} — amortissements au début`, p[k].amoDeb);
    add('2033-C', String(c + 2), `${lab} — dotations`, p[k].dot);
    add('2033-C', String(c + 6), `${lab} — amortissements à la fin`, p[k].amoFin);
  }
  add('2033-C', '570', 'Total — amortissements au début', v.amo_deb);
  add('2033-C', '572', 'Total — dotations', v.c254);
  add('2033-C', '576', 'Total — amortissements à la fin', v.amo_fin);

  add('2033-D', '', 'Provisions, amortissements dérogatoires, déficits', 'Néant', 'Aucune provision. Le cadre « déficits reportables » est réservé aux sociétés à l\'IS : ne rien y saisir.');
  add('2033-E', '', 'Effectifs et valeur ajoutée', 'Néant', 'Tableau dû seulement au-delà de 152 500 € de chiffre d\'affaires.');
  add('2033-F', '', 'Composition du capital social', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');
  add('2033-G', '', 'Filiales et participations', 'Non concerné', 'Entreprise individuelle. Cochez « Néant » seulement si l\'écran l\'impose.');

  const opt = dossier.optionSuperSimplifiee;
  add('2031', '', 'Régime', "Simplifié d'imposition", 'Case à cocher en tête du formulaire.');
  add('2031', '', 'Option pour la comptabilité super-simplifiée', opt === null || opt === undefined ? 'À renseigner' : (opt ? 'Cocher' : 'Ne pas cocher'), 'Selon l\'étape 1 (choix à garder d\'une année sur l\'autre).');
  add('2031', '', 'Activité exercée', B.activite || 'Location meublée non professionnelle');
  add('2031', 'C1', 'Résultat fiscal — bénéfice', pos(v.rf), 'Report de la case 370.');
  add('2031', 'C1', 'Résultat fiscal — déficit', neg(v.rf), 'Report de la case 372.');
  add('2031', 'C3', 'Total (même colonne que la ligne 1)', Math.abs(v.rf), 'Même montant que la ligne 1.');
  add('2031', 'C4', 'Bénéfice imposable', pos(v.rf));
  add('2031', 'C4', 'Déficit déductible', neg(v.rf));
  add('2031', 'C7a', 'dont BIC non professionnels — bénéfice', pos(v.rf));
  add('2031', 'C7b', 'dont BIC non professionnels — déficit', neg(v.rf));
  add('2031', 'C9', 'Comptabilité informatisée', 'Oui', 'Logiciel : LMNP pas à pas.');
  add('2031 bis', 'I', 'Autres locations meublées non professionnelles — bénéfice', pos(v.rf), 'Cadre « BIC non professionnels » (annexe « 2031 TER » dans la saisie en ligne).');
  add('2031 bis', 'I', 'Autres locations meublées non professionnelles — déficit', neg(v.rf));

  const R0 = dossier.reprise || {};
  add('Suivi 39 C', '', 'Amortissements non déduits au titre des exercices antérieurs', Number(R0.ard) || 0, 'Annexe de texte libre, à joindre seulement si un montant est non nul.');
  add('Suivi 39 C', '', "Amortissements non déduits au titre de l'exercice", v.r318);
  add('Suivi 39 C', '', 'Limite : loyers acquis diminués des autres charges', v.plaf);
  add('Suivi 39 C', '', 'Imputation des amortissements non déduits antérieurement', v.ard_use, 'Hors fonds ALUR (qui figure en case 350 avec ces amortissements).');
  add('Suivi 39 C', '', 'Amortissements restant à déduire sur les exercices ultérieurs', v.ard_fin);
  add('2042-C-PRO', '5NA', 'Locations meublées non professionnelles au réel — bénéfice', pos(v.rf), '5NA pour le déclarant 1, 5OA pour le déclarant 2.');
  add('2042-C-PRO', '5NY', 'Locations meublées non professionnelles au réel — déficit', neg(v.rf), '5NY pour le déclarant 1, 5OY pour le déclarant 2. Imputable sur les seuls revenus LMNP des 10 années suivantes.');
  add('2042-C-PRO', '5GA…', 'Déficits LMNP des années antérieures non encore déduits', Number(R0.deficit) || 0, 'À ventiler par année d\'origine (cases 5GA à 5GJ).');
  return L;
}
