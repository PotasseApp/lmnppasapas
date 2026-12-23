// « Bonjour » ou « Bonsoir » et, quelques jours par an, un mot de saison. Rien n'est demandé ni enregistré : c'est la date de l'ordinateur.

/** Dimanche de Pâques (calcul grégorien de Meeus) : [mois, jour]. */
export function paques(a) {
  const b = Math.floor(a / 100), c = a % 100, d = Math.floor(b / 4), e = b % 4;
  const g = Math.floor((8 * b + 13) / 25), h = (19 * (a % 19) + b - d - g + 15) % 30;
  const l = (32 + 2 * e + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor(((a % 19) + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return [Math.floor(n / 31), (n % 31) + 1];
}

// Du … au … (mois × 100 + jour, bornes comprises). Le premier qui convient l'emporte.
const SAISONS = [
  [1224, 1226, 'Joyeux Noël'], [1220, 1231, 'Bonnes fêtes'], [101, 115, 'Bonne année'], [501, 501, 'Bon 1er mai'],
  [621, 627, 'Bel été'], [714, 714, 'Bon 14 juillet'], [901, 907, 'Bonne rentrée'],
];

export function salutation(date = new Date()) {
  const jour = (d) => (d.getMonth() + 1) * 100 + d.getDate();
  const [m, j] = paques(date.getFullYear()), dimanche = new Date(date.getFullYear(), m - 1, j), lundi = new Date(date.getFullYear(), m - 1, j + 1);
  const n = jour(date);
  if (n === jour(dimanche) || n === jour(lundi)) return 'Joyeuses Pâques';
  const s = SAISONS.find(([du, au]) => n >= du && n <= au);
  if (s) return s[2];
  const h = date.getHours();
  return h >= 5 && h < 18 ? 'Bonjour' : 'Bonsoir';
}
