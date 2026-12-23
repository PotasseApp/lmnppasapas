// Prix du jour d'un produit : celui de lancement jusqu'au soir de sa date (heure de Paris), le prix normal ensuite.
// Le serveur de licence applique la même règle (prix_de, lib.php) et c'est lui qui fait payer : ici, on ne fait qu'afficher.
export const jourParis = (quand = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(quand).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

/** Une offre de lancement est lisible si elle est moins chère que le prix normal et porte une date de fin. */
export const lancementValide = (produit) => { const l = produit?.lancement; return !!l && Number(l.prix) > 0 && Number(l.prix) < Number(produit.prix) && /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(l.jusquau); };
export const enLancement = (produit, quand = new Date()) => lancementValide(produit) && jourParis(quand) <= produit.lancement.jusquau;
export const prixDuJour = (produit, quand = new Date()) => (enLancement(produit, quand) ? produit.lancement.prix : produit.prix);

/** « 2027-03-31 » → « 31 mars 2027 » */
export const dateLongue = (jour) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${jour}T12:00:00Z`));
export const phraseLancement = (produit, quand = new Date()) => (enLancement(produit, quand) ? `Offre de lancement jusqu'au ${dateLongue(produit.lancement.jusquau)}, puis ${produit.prix} €.` : '');
