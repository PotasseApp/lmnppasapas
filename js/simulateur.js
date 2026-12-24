// Simulateur « micro-BIC ou réel ? » de la page d'accueil.
// Tout est calculé ici, dans le navigateur : rien n'est envoyé ni enregistré.
// Sécurité : saisies lues comme nombres bornés, résultats écrits en textContent uniquement.

import { lireNombre } from './ui.js';
import { typo } from './typo.js';   // l'espace devant « ? », « : », « € » ne se coupe pas

// Barèmes des revenus 2026 (déclaration 2027). Sources : BOFiP ACTU-2025-00127 (seuils micro-BIC 2026 à 2028 :
// 83 600 € ; 15 000 € pour les meublés de tourisme non classés), LFSS 2026 art. 12.
export const BAREME = {
  annee: 2026,
  types: {
    longue: { libelle: 'Location meublée classique (bail d\'habitation, étudiant, mobilité)', plafond: 83600, abattement: 0.5 },
    classe: { libelle: 'Meublé de tourisme classé ou chambre d\'hôtes', plafond: 83600, abattement: 0.5 },
    nonclasse: { libelle: 'Meublé de tourisme non classé (type Airbnb)', plafond: 15000, abattement: 0.3 },
  },
  abattementMinimum: 305,   // CGI art. 50-0 : l'abattement du micro ne descend pas sous 305 €
  prelevementsSociaux: 0.186,
  seuilLMP: 23000,
  partTerrain: 0.15, // estimation courante : 15 % du prix correspond au terrain, non amortissable
  dureeBati: 30,     // années d'amortissement retenues pour le logement (estimation)
  dureeMeubles: 7,   // années d'amortissement retenues pour les meubles (estimation)
  ecartUtile: 100,   // en dessous, les deux régimes « se valent » : le réel demande une liasse, le micro non
  // Budget 2027, voté le 18/12/2026 et pas encore en vigueur : limite de l'amortissement du logement (voir PLAFOND_2027, js/engine.js)
  plafond2027: { longue: { taux: 0.025, plafond: 10000 }, courte: { taux: 0.015, plafond: 5000 } },
};

const MAX = 1e8;
const borne = (v) => (Number.isFinite(v) && v > 0 ? Math.min(v, MAX) : 0);
const arrondi = (v) => Math.round(v);

/** Calcul pur (testable) : renvoie les deux régimes et le verdict. */
export function simuler(e) {
  const t = BAREME.types[e.type] || BAREME.types.longue;
  const recettes = borne(e.recettes);
  const charges = borne(e.charges);
  const interets = borne(e.interets);
  const prix = borne(e.prix);
  const meubles = borne(e.meubles);
  const autres = borne(e.autresRevenus);
  const tmi = [0, 0.11, 0.3, 0.41, 0.45].includes(e.tmi) ? e.tmi : 0.3;
  const taux = tmi + BAREME.prelevementsSociaux;

  // Micro-BIC
  const microPossible = recettes <= t.plafond;
  const baseMicro = Math.max(0, recettes - Math.max(recettes * t.abattement, BAREME.abattementMinimum));
  const impotMicro = baseMicro * taux;

  // Réel (simplifié) : les amortissements ne peuvent pas créer de déficit ; l'excédent est reporté.
  const avantAmort = recettes - charges - interets;
  const bati = prix * (1 - BAREME.partTerrain), amortBati = bati / BAREME.dureeBati, amortMeubles = meubles / BAREME.dureeMeubles;
  const amortAnnuel = amortBati + amortMeubles;
  const amortUtilise = Math.min(amortAnnuel, Math.max(0, avantAmort));
  const baseReel = Math.max(0, avantAmort - amortUtilise);
  const impotReel = baseReel * taux;
  const deficit = Math.max(0, -avantAmort);
  const amortReporte = amortAnnuel - amortUtilise;

  const courteDuree = t !== BAREME.types.longue;
  const lmp = recettes > BAREME.seuilLMP && recettes > autres;
  const ecart = impotMicro - impotReel;
  // Avec la limite votée (budget 2027) : le même calcul, amortissement du logement plafonné
  const L = courteDuree ? BAREME.plafond2027.courte : BAREME.plafond2027.longue;
  const amort2027 = Math.min(amortBati, bati * L.taux, L.plafond) + amortMeubles;
  const ecart2027 = impotMicro - Math.max(0, avantAmort - amort2027) * taux;
  let verdict;
  if (lmp) verdict = 'lmp';
  else if (courteDuree && recettes > BAREME.seuilLMP) verdict = 'cotisations';   // CSS art. L.611-1 6° : même sans être LMP
  else if (!microPossible) verdict = 'plafond';
  else if (ecart >= BAREME.ecartUtile) verdict = 'reel';
  else if (ecart > 0) verdict = 'proche';
  else verdict = 'micro';

  return {
    type: t, recettes, prix, tmi, taux, microPossible,
    baseMicro: arrondi(baseMicro), impotMicro: arrondi(impotMicro),
    amortAnnuel: arrondi(amortAnnuel), amortUtilise: arrondi(amortUtilise), amortReporte: arrondi(amortReporte),
    baseReel: arrondi(baseReel), impotReel: arrondi(impotReel), deficit: arrondi(deficit),
    ecart: arrondi(ecart), ecart2027: arrondi(ecart2027), lmp, verdict,
  };
}

// ---------------------------------------------------------------- interface
const eur = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + '\u00a0€';
/** Montant tapé (même lecture que dans l'appli : « 9 600 € », « 9.600 », « 1 200,50 ») ; null si vide, NaN si illisible ou négatif. */
const lire = (form, nom) => {
  const n = lireNombre(form.elements[nom]?.value);
  return n === null ? null : typeof n === 'number' && n >= 0 && n <= MAX ? n : NaN;
};
const NOMS = { recettes: 'les loyers', charges: 'les charges', interets: 'les intérêts', prix: 'le prix d\'achat', meubles: 'la valeur des meubles', autres: 'les autres revenus' };
/** Première saisie à corriger, ou null : { champ, message }. Rien n'est compté pour zéro en silence. */
function aCorriger(form) {
  for (const [champ, nom] of Object.entries(NOMS)) if (Number.isNaN(lire(form, champ))) return { champ, message: `Le montant saisi pour ${nom} n'est pas lisible. Écrivez seulement des chiffres, par exemple 9 600.` };
  const recettes = lire(form, 'recettes');
  if (!recettes) return { champ: 'recettes', message: 'Indiquez au moins le montant de vos loyers sur l\'année.' };
  if (recettes > BAREME.seuilLMP && lire(form, 'autres') === null) return { champ: 'autres', message: `Au-dessus de ${eur(BAREME.seuilLMP)} de loyers, la réponse dépend des autres revenus d'activité du foyer. Indiquez-les, même 0.` };
  return null;
}

function afficher(zone, r) {
  zone.replaceChildren();
  const ajout = (tag, cls, texte) => { const el = document.createElement(tag); if (cls) el.className = cls; if (texte != null) el.textContent = typo(texte); zone.append(el); return el; };

  const titres = {
    lmp: 'Attention : vous seriez loueur professionnel (LMP)',
    cotisations: 'Attention : vous relevez des cotisations sociales',
    plafond: 'Vos loyers dépassent le plafond du micro-BIC',
    proche: 'Les deux régimes se valent à peu près',
    reel: `Le régime réel vous ferait économiser environ ${eur(r.ecart)} par an`,
    micro: 'Le micro-BIC semble suffisant pour vous',
  };
  document.getElementById('t-resultat').textContent = typo(titres[r.verdict]);
  const v = ajout('div', 'sim-verdict sim-' + r.verdict);
  const p = document.createElement('p');
  p.textContent = typo({
    lmp: `Vos loyers dépassent ${eur(BAREME.seuilLMP)} et vos autres revenus d'activité. Le statut LMP a ses propres règles (cotisations sociales, plus-values) : LMNP pas à pas ne le couvre pas. Parlez-en à un professionnel.`,
    cotisations: `En courte durée, au-delà de ${eur(BAREME.seuilLMP)} de loyers, les cotisations sociales des indépendants s'appliquent, même sans être loueur professionnel. LMNP pas à pas ne couvre pas ce cas. Parlez-en à un professionnel.`,
    plafond: `Le plafond est de ${eur(r.type.plafond)} pour ce type de location. Le réel est obligatoire si vous le dépassiez déjà les deux années précédentes. Sinon, vous pouvez encore être au micro-BIC cette année. LMNP pas à pas vous guide pour déclarer au réel.`,
    proche: `Le réel ne vous ferait gagner qu'environ ${eur(r.ecart)} par an, et il demande une comptabilité et une liasse. Le micro-BIC est plus simple. Refaites le calcul si vous prévoyez des travaux ou un emprunt.`,
    reel: 'Au réel, vous déduisez vos vraies charges et l\'amortissement du logement et des meubles. LMNP pas à pas vous guide, étape par étape, pour tout déclarer vous-même.',
    micro: 'Avec vos chiffres, l\'abattement forfaitaire du micro-BIC est plus avantageux que vos charges réelles. Vous n\'avez pas de liasse à faire : tenez le registre de vos recettes et déclarez vos loyers. LMNP pas à pas sert au régime réel : vous n\'en avez pas besoin pour l\'instant.',
  }[r.verdict]);
  v.append(p);
  const attention = (texte, lien) => {
    const q = document.createElement('p'); q.className = 'sim-manque'; q.textContent = typo(texte);
    if (lien) { const a = document.createElement('a'); a.href = lien[1]; a.textContent = lien[0]; q.append(' ', a); }
    v.append(q);
  };
  // Sans le prix, le réel est forcément sous-estimé : le dire, plutôt que conclure.
  if (['micro', 'proche'].includes(r.verdict) && r.sansPrix) attention('Vous n\'avez pas indiqué le prix du logement. Au réel, il compte souvent beaucoup : réessayez avec ce montant avant de choisir.');
  if (r.prix > 0 && r.recettes < r.prix * 0.015) attention('Ces loyers sont très bas pour ce prix : avez-vous bien indiqué le total des 12 mois ?');
  if (r.verdict === 'reel') attention(`Déjà au micro-BIC ? Le réel se demande à l'avance : pour les loyers de ${BAREME.annee + 1}, écrivez au service des impôts avant la fin de la déclaration du printemps ${BAREME.annee + 1}.`, ['Comment faire', 'faq.html#option-reel']);

  // L'appli sert au régime réel : elle n'est proposée que si le réel convient.
  document.getElementById('sim-commencer').hidden = !['reel', 'plafond'].includes(r.verdict);
  // Loueur professionnel, cotisations sociales : le taux n'est plus celui-ci. Mieux vaut aucun chiffre qu'un chiffre faux.
  if (['lmp', 'cotisations'].includes(r.verdict)) return;

  const t = ajout('table', 'sim-tableau');
  const corps = document.createElement('tbody'); t.append(corps);
  const ligne = (a, b, c, fort) => { const tr = document.createElement('tr'); if (fort) tr.className = 'sim-fort'; for (const x of [a, b, c]) { const td = document.createElement(x === a ? 'th' : 'td'); td.textContent = x; tr.append(td); } corps.append(tr); };
  const tete = document.createElement('thead'); const trh = document.createElement('tr');
  for (const x of ['', 'Micro-BIC', 'Réel']) { const th = document.createElement('th'); th.textContent = x; th.scope = 'col'; trh.append(th); }
  tete.append(trh); t.prepend(tete);
  ligne('Montant imposé', eur(r.baseMicro), eur(r.baseReel));
  ligne(`Impôt + prélèvements (${(Math.round(r.taux * 1000) / 10).toLocaleString('fr-FR')}\u00a0%)`, eur(r.impotMicro), eur(r.impotReel), true);

  const n = ajout('ul', 'sim-notes');
  const note = (x) => { const li = document.createElement('li'); li.textContent = typo(x); n.append(li); };
  note(`Amortissement estimé : ${eur(r.amortAnnuel)} par an (logement hors terrain sur ${BAREME.dureeBati} ans, meubles sur ${BAREME.dureeMeubles} ans)` + (r.amortReporte > 0 ? `, dont ${eur(r.amortReporte)} gardés pour les années suivantes.` : '.'));
  if (r.deficit > 0) note(`Vos charges dépassent vos loyers de ${eur(r.deficit)} : ce déficit se reporte sur vos loyers meublés des 10 années suivantes.`);
  if (r.verdict !== 'micro' && r.ecart2027 !== r.ecart) note(`Budget 2027 : une limite d'amortissement est votée, mais pas encore en vigueur. Avec elle, ${r.ecart2027 > 0 ? `l'avantage du réel serait d'environ ${eur(r.ecart2027)} par an` : 'le micro-BIC redeviendrait plus avantageux'}.`);
  if (r.type === BAREME.types.classe) note('Chambre d\'hôtes : des cotisations sociales peuvent être dues même avec peu de loyers. Vérifiez auprès de l\'Urssaf.');
  note('À la revente, les amortissements déduits augmentent la plus-value imposable.');
  note(`Estimation sur les barèmes des revenus ${BAREME.annee}, sans valeur de conseil.`);
}

(() => {
  if (typeof document === 'undefined') return; // chargé par les tests, hors navigateur
  const dlg = document.getElementById('dlg-simu');
  const ouvrir = document.getElementById('ouvrir-simu');
  const form = document.getElementById('form-simu');
  const zone = document.getElementById('sim-resultat');
  const res = document.getElementById('dlg-resultat');
  if (!dlg || !res || !ouvrir || !form || !zone || typeof dlg.showModal !== 'function') { if (ouvrir) ouvrir.hidden = true; return; }
  // Au doigt, entrer d'office dans un champ ouvrirait le clavier et cacherait la moitié de la fenêtre.
  const auDoigt = window.matchMedia('(pointer: coarse)');
  const saisir = () => { dlg.showModal(); dlg.scrollTop = 0; if (auDoigt.matches) document.getElementById('fermer-simu').focus(); else form.elements.recettes.focus(); };
  ouvrir.addEventListener('click', saisir);
  // Le résultat a sa propre fenêtre. « Réessayer » rouvre les questions avec les réponses déjà saisies.
  document.getElementById('sim-modifier').addEventListener('click', () => { res.close(); saisir(); });
  document.getElementById('fermer-resultat').addEventListener('click', () => res.close());
  document.getElementById('sim-commencer').addEventListener('click', () => res.close());   // js/chemin.js ouvre « Créer mon accès »
  res.addEventListener('click', (e) => { if (e.target === res) res.close(); });
  res.addEventListener('close', () => ouvrir.focus());
  document.getElementById('fermer-simu').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => ouvrir.focus());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const erreur = document.getElementById('sim-erreur');
    form.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
    const mal = aCorriger(form);
    if (mal) { const c = form.elements[mal.champ]; erreur.textContent = mal.message; erreur.hidden = false; c.setAttribute('aria-invalid', 'true'); c.focus(); return; }
    erreur.hidden = true;
    const r = simuler({
      type: form.elements.type.value,
      recettes: lire(form, 'recettes'), charges: lire(form, 'charges'), interets: lire(form, 'interets'),
      prix: lire(form, 'prix'), meubles: lire(form, 'meubles'), autresRevenus: lire(form, 'autres'),
      tmi: Number(form.elements.tmi.value),
    });
    r.sansPrix = !lire(form, 'prix');
    afficher(zone, r);
    dlg.close();
    res.showModal();
    res.scrollTop = 0;   // le résultat se lit depuis son titre
    document.getElementById('t-resultat').focus({ preventScroll: true });
  });
})();
