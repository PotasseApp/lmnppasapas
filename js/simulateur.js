// Simulateur « micro-BIC ou réel ? » de la page d'accueil.
// Tout est calculé ici, dans le navigateur : rien n'est envoyé ni enregistré.
// Sécurité : saisies lues comme nombres bornés, résultats écrits en textContent uniquement.

// Barèmes des revenus 2026 (déclaration 2027). Sources : BOFiP ACTU-2025-00127 (seuils micro-BIC 2026 à 2028 :
// 83 600 € ; 15 000 € pour les meublés de tourisme non classés), LFSS 2026 art. 12.
export const BAREME = {
  annee: 2026,
  types: {
    longue: { libelle: 'Location meublée classique (bail d\'habitation, étudiant, mobilité)', plafond: 83600, abattement: 0.5 },
    classe: { libelle: 'Meublé de tourisme classé ou chambre d\'hôtes', plafond: 83600, abattement: 0.5 },
    nonclasse: { libelle: 'Meublé de tourisme non classé (type Airbnb)', plafond: 15000, abattement: 0.3 },
  },
  prelevementsSociaux: 0.186,
  seuilLMP: 23000,
  partTerrain: 0.15, // estimation courante : 15 % du prix correspond au terrain, non amortissable
  dureeBati: 30,     // années d'amortissement retenues pour le logement (estimation)
  dureeMeubles: 7,   // années d'amortissement retenues pour les meubles (estimation)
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
  const baseMicro = recettes * (1 - t.abattement);
  const impotMicro = baseMicro * taux;

  // Réel (simplifié) : les amortissements ne peuvent pas créer de déficit ; l'excédent est reporté.
  const avantAmort = recettes - charges - interets;
  const amortAnnuel = (prix * (1 - BAREME.partTerrain)) / BAREME.dureeBati + meubles / BAREME.dureeMeubles;
  const amortUtilise = Math.min(amortAnnuel, Math.max(0, avantAmort));
  const baseReel = Math.max(0, avantAmort - amortUtilise);
  const impotReel = baseReel * taux;
  const deficit = Math.max(0, -avantAmort);
  const amortReporte = amortAnnuel - amortUtilise;

  const lmp = recettes > BAREME.seuilLMP && recettes > autres;
  const ecart = impotMicro - impotReel;
  let verdict;
  if (lmp) verdict = 'lmp';
  else if (!microPossible) verdict = 'reel-oblige';
  else if (ecart > 0) verdict = 'reel';
  else verdict = 'micro';

  return {
    type: t, recettes, tmi, taux, microPossible,
    baseMicro: arrondi(baseMicro), impotMicro: arrondi(impotMicro),
    amortAnnuel: arrondi(amortAnnuel), amortUtilise: arrondi(amortUtilise), amortReporte: arrondi(amortReporte),
    baseReel: arrondi(baseReel), impotReel: arrondi(impotReel), deficit: arrondi(deficit),
    ecart: arrondi(ecart), lmp, verdict,
  };
}

// ---------------------------------------------------------------- interface
const eur = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + '\u00a0€';
const lire = (form, nom) => {
  const brut = String(form.elements[nom]?.value ?? '').replace(/\s/g, '').replace(',', '.');
  const n = Number(brut);
  return Number.isFinite(n) ? n : 0;
};

function afficher(zone, r) {
  zone.replaceChildren();
  const ajout = (tag, cls, texte) => { const el = document.createElement(tag); if (cls) el.className = cls; if (texte != null) el.textContent = texte; zone.append(el); return el; };

  const titres = {
    lmp: 'Attention : vous seriez loueur professionnel (LMP)',
    'reel-oblige': 'Le régime réel est obligatoire pour vous',
    reel: `Le régime réel vous ferait économiser environ ${eur(r.ecart)} par an`,
    micro: 'Le micro-BIC semble suffisant pour vous',
  };
  document.getElementById('t-resultat').textContent = titres[r.verdict];
  const v = ajout('div', 'sim-verdict sim-' + r.verdict);
  const p = document.createElement('p');
  p.textContent = {
    lmp: `Vos loyers dépassent ${eur(BAREME.seuilLMP)} et vos autres revenus d'activité. Le statut LMP a ses propres règles (cotisations sociales, plus-values) : LMNP pas à pas ne le couvre pas. Parlez-en à un professionnel.`,
    'reel-oblige': `Vos loyers dépassent le plafond du micro-BIC (${eur(r.type.plafond)} pour ce type de location) : vous devez déclarer au réel. LMNP pas à pas vous guide pour le faire vous-même.`,
    reel: 'Au réel, vous déduisez vos vraies charges et l\'amortissement du logement et des meubles. LMNP pas à pas vous guide, étape par étape, pour tout déclarer vous-même.',
    micro: 'Avec vos chiffres, l\'abattement forfaitaire du micro-BIC est plus avantageux que vos charges réelles. Vous n\'avez pas de liasse à faire : tenez le registre de vos recettes et déclarez vos loyers. LMNP pas à pas sert au régime réel : vous n\'en avez pas besoin pour l\'instant.',
  }[r.verdict];
  v.append(p);
  if (r.verdict === 'micro' && r.sansPrix) {   // sans le prix, le réel est forcément sous-estimé : le dire, plutôt que conclure
    const q = document.createElement('p');
    q.className = 'sim-manque';
    q.textContent = 'Vous n\'avez pas indiqué le prix du logement. Au réel, il compte souvent beaucoup : réessayez avec ce montant avant de choisir.';
    v.append(q);
  }

  const t = ajout('table', 'sim-tableau');
  const corps = document.createElement('tbody'); t.append(corps);
  const ligne = (a, b, c, fort) => { const tr = document.createElement('tr'); if (fort) tr.className = 'sim-fort'; for (const x of [a, b, c]) { const td = document.createElement(x === a ? 'th' : 'td'); td.textContent = x; tr.append(td); } corps.append(tr); };
  const tete = document.createElement('thead'); const trh = document.createElement('tr');
  for (const x of ['', 'Micro-BIC', 'Réel']) { const th = document.createElement('th'); th.textContent = x; th.scope = 'col'; trh.append(th); }
  tete.append(trh); t.prepend(tete);
  ligne('Montant imposé', r.microPossible ? eur(r.baseMicro) : 'non autorisé', eur(r.baseReel));
  ligne(`Impôt + prélèvements (${(Math.round(r.taux * 1000) / 10).toLocaleString('fr-FR')} %)`, r.microPossible ? eur(r.impotMicro) : '—', eur(r.impotReel), true);

  const n = ajout('ul', 'sim-notes');
  const note = (x) => { const li = document.createElement('li'); li.textContent = x; n.append(li); };
  note(`Amortissement estimé : ${eur(r.amortAnnuel)} par an (logement hors terrain sur ${BAREME.dureeBati} ans, meubles sur ${BAREME.dureeMeubles} ans)` + (r.amortReporte > 0 ? `, dont ${eur(r.amortReporte)} gardés pour les années suivantes.` : '.'));
  if (r.deficit > 0) note(`Vos charges dépassent vos loyers de ${eur(r.deficit)} : ce déficit se reporte sur vos loyers meublés des 10 années suivantes.`);
  note('À la revente, les amortissements déduits augmentent la plus-value imposable.');
  note(`Estimation sur les barèmes des revenus ${BAREME.annee}, sans valeur de conseil.`);

  // L'appli sert au régime réel : elle n'est proposée que si le réel convient.
  const cta = document.getElementById('sim-commencer');
  cta.hidden = !(r.verdict === 'reel' || r.verdict === 'reel-oblige');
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
    if (lire(form, 'recettes') <= 0) { erreur.textContent = 'Indiquez au moins le montant de vos loyers sur l\'année.'; erreur.hidden = false; form.elements.recettes.setAttribute('aria-invalid', 'true'); form.elements.recettes.focus(); return; }
    erreur.hidden = true; form.elements.recettes.removeAttribute('aria-invalid');
    const r = simuler({
      type: form.elements.type.value,
      recettes: lire(form, 'recettes'), charges: lire(form, 'charges'), interets: lire(form, 'interets'),
      prix: lire(form, 'prix'), meubles: lire(form, 'meubles'), autresRevenus: lire(form, 'autres'),
      tmi: Number(form.elements.tmi.value),
    });
    r.sansPrix = lire(form, 'prix') <= 0;
    afficher(zone, r);
    dlg.close();
    res.showModal();
    res.scrollTop = 0;   // le résultat se lit depuis son titre
    document.getElementById('t-resultat').focus({ preventScroll: true });
  });
})();
