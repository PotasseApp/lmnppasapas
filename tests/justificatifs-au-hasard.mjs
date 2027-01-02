// Justificatifs fabriqués au hasard (graine fixe) : fournisseurs, mises en page et écritures de montants et de dates mélangés, et des pièges
// (ligne absente du journal, autre ligne du même montant, montant HT ou acompte égal à une autre ligne, facture de l'année d'avant).
// On connaît la vraie ligne de chaque document : une proposition cochée sur une autre ligne est une faute.

const p2 = (n) => String(n).padStart(2, '0');
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const FOURNISSEURS = [
  ['EDF électricité', 'energie', 'EDF\nVotre facture d\'électricité'], ['Engie gaz', 'energie', 'ENGIE\nGaz naturel'], ['Eau de la ville', 'energie', 'SERVICE DES EAUX'],
  ['Box internet', 'internet', 'FIBRE EXEMPLE\nAbonnement box internet'], ['Plombier', 'entretien', 'MARTINET PLOMBERIE SARL au capital de 8 000,00 €'],
  ['Électricien', 'entretien', 'VOLTA ÉLECTRICITÉ GÉNÉRALE'], ['Peintre', 'entretien', 'COULEURS EXEMPLE, peinture'], ['Syndic', 'copro', 'CABINET EXEMPLE, syndic de copropriété'],
  ['Assurance PNO', 'pno', 'ASSURANCE EXEMPLE\nPropriétaire non occupant (PNO)'], ['Ramonage', 'entretien', 'RAMONAGE DU VAL'], ['Serrurier', 'entretien', 'SERRURERIE EXPRESS'],
];

function hasard(graine) {
  let x = graine >>> 0;
  const f = () => { x = (x + 0x6d2b79f5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { f, entier: (a, b) => a + Math.floor(f() * (b - a + 1)), parmi: (L) => L[Math.floor(f() * L.length)], oui: (p) => f() < p };
}
const plusJours = (iso, n) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);

/** Écritures d'un montant en centimes. */
const ecrireMontant = (h, c, nom = false) => {
  const e = Math.floor(c / 100), d = p2(c % 100), mil = (s) => String(e).replace(/(?=(?:\d{3})+$)(?!^)/g, s);
  return h.parmi(nom ? [`${e},${d}`, `${e}.${d}`, `${e},${d}€`, `${e}€${d}`, `${mil(' ')},${d}`, `${e}.${d} EUR`, `EUR ${e}.${d}`] : [`${mil(' ')},${d} €`, `${mil('\u202f')},${d}\u00a0€`, `${mil('.')},${d} €`, `${e},${d} EUR`, `${mil(' ')},${d}`, `${mil(',')}.${d} €`, `${e}€${d}`]);
};
const ecrireDate = (h, iso, nom = false) => {
  const [a, m, j] = iso.split('-'), mois = MOIS[m - 1];
  return h.parmi(nom ? [iso, `${a}_${m}_${j}`, `${j}-${m}-${a}`, `${j}.${m}.${a}`, `${Number(j)} ${mois} ${a}`, `${a}${m}${j}`, `${j}-${m}-${a.slice(2)}`] : [`${j}/${m}/${a}`, `${j}/${m}/${a.slice(2)}`, `${Number(j)} ${mois} ${a}`, `${Number(j)} ${mois.toUpperCase()} ${a}`, `${j}.${m}.${a}`, `${j}-${m}-${a}`]);
};

/** Un dossier de 2026 et ses documents : { dossier, docs: [{ nom, texte, vrai (id ou null) }] }. */
export function fabriquer(graine) {
  const h = hasard(graine), journal = [], docs = [];
  const M = (c) => ecrireMontant(h, c), D = (d) => ecrireDate(h, d);
  let n = 0;
  const ligne = (date, libelle, categorie, c) => { const id = `l${n++}`; if (date.startsWith('2026')) journal.push({ id, date, libelle, categorie, montant: c / 100 }); return date.startsWith('2026') ? id : null; };
  for (let k = 0; k < 14; k++) {
    const [lib, cat, entete] = h.parmi(FOURNISSEURS), mensuel = h.oui(0.35), ttc = h.entier(1200, 250000), ht = Math.round(ttc / h.parmi([1.2, 1.1, 1.055])), tva = ttc - ht;
    const acompte = h.oui(0.15) ? Math.round(ttc * 0.3) : 0, du = ttc - acompte, delai = h.entier(0, 20);
    const base = `2026-${p2(h.entier(1, 12))}-${p2(h.entier(1, 28))}`, mois = mensuel ? [0, 30, 61, 91].slice(0, h.entier(2, 4)) : [0];
    for (const decal of mois) {
      const emission = plusJours(h.oui(0.08) ? plusJours(base, -365) : base, decal), paiement = plusJours(emission, delai);
      // La ligne n'est pas toujours saisie : c'est là qu'une autre ligne ressemblante ne doit pas être prise pour la bonne.
      const vrai = h.oui(0.7) ? ligne(paiement, h.parmi([lib, `PRLV ${lib.toUpperCase()}`, `${lib} ${MOIS[paiement.slice(5, 7) - 1]}`]), cat, du) : null;
      if (h.oui(0.12)) ligne(plusJours(emission, h.entier(-20, 30)), h.parmi(FOURNISSEURS.filter((x) => x[0] !== lib))[0], 'entretien', h.parmi([ht, tva, ttc, acompte || ht]));
      const corps = h.parmi([
        () => `Total HT   ${M(ht)}\nTVA   ${M(tva)}\nTotal TTC   ${M(ttc)}`, () => `Total HT   TVA   Total TTC\n${M(ht)}   ${M(tva)}   ${M(ttc)}`,
        () => `TOTAL   ${M(ht)}   ${M(tva)}   ${M(ttc)}`, () => `Montant hors taxes : ${M(ht)} TVA 20,00 % : ${M(tva)} Montant T.T.C. : ${M(ttc)}`, () => `Prestation   1   ${M(ht)}   ${M(ht)}\nSous-total ${M(ht)}\nTaxes ${M(tva)}\nTOTAL GÉNÉRAL ${M(ttc)}`,
        () => `Prestation   ${M(ttc)}`, () => `Désignation   Qté   Prix\n${lib}   2   ${M(ttc)}\n${M(ht)}\n${M(tva)}\n${M(ttc)}`,
      ])();
      const solde = acompte ? `\nAcompte versé   ${M(acompte)}\nReste à payer   ${M(du)}` : h.parmi(['', `\nNet à payer : ${M(du)}`, `\nMONTANT À PAYER ${M(du)}`, `\nMontant prélevé le ${D(paiement)} : ${M(du)}`]);
      const quand = h.parmi([`Facture n° ${h.entier(1000, 99999)} du ${D(emission)}`, `Date de facture : ${D(emission)}`, `Fait à Ville, le ${D(emission)}`, `Date   N° facture   Client\n${D(emission)}   F-${h.entier(100, 999)}   C${h.entier(10, 99)}`]);
      const bas = h.parmi(['', `\nPrélèvement le ${D(paiement)}`, `\nÀ régler avant le ${D(plusJours(emission, 30))}`, `\nProchaine échéance le ${D(plusJours(paiement, 30))}`, '\nIndemnité forfaitaire pour frais de recouvrement : 40,00 €', `\nPériode du ${D(plusJours(emission, -30))} au ${D(emission)}`]);
      let texte = `${entete}\n${quand}\n${corps}${solde}${bas}`;
      if (h.oui(0.15)) texte = texte.replace(/\s+/g, ' ');   // texte sans lignes (certains PDF)
      const date = h.parmi([emission, paiement]), t = h.parmi([['facture', null], [`facture_${h.entier(1, 999)}`, null], [`${lib} ${ecrireMontant(h, du, true)}`, 1], [`${ecrireDate(h, date, true)} ${lib} ${ecrireMontant(h, du, true)}`, 1], [`${lib} ${MOIS[date.slice(5, 7) - 1]} ${date.slice(0, 4)}`, 1], [`scan${h.entier(1, 9999)}`, null]]);
      docs.push({ nom: `${t[0]}.pdf`, texte: t[1] && h.oui(0.4) ? null : texte, vrai });
    }
  }
  return { dossier: { annee: 2026, recurrences: [], journal }, docs };
}
