// Garde-fous de sécurité : petites fonctions pures, sans accès au navigateur, testées sous Node
// (tests/securite-durcissement.test.mjs). Elles bornent ce qui vient de l'extérieur : adresse de la page, liens.

/** Nombre d'étapes du parcours. */
export const NB_ETAPES = 7;

/**
 * Étape demandée par l'adresse (« #etape-3 ») : un entier de 1 à NB_ETAPES, sinon 0.
 * « #etape-8 », « #etape-9 » ou « #etape-10 » ne désignent aucune étape (D-6, S-7, J-15) : ils vidaient l'écran.
 */
export function etapeDuHash(hash) {
  const m = /^#etape-([1-9])$/.exec(String(hash ?? ''));
  const n = m ? Number(m[1]) : 0;
  return n >= 1 && n <= NB_ETAPES ? n : 0;
}

/** Ramène n'importe quelle valeur à une étape existante (1 par défaut). */
export function borneEtape(n) {
  const e = Math.trunc(Number(n));
  return Number.isFinite(e) ? Math.min(NB_ETAPES, Math.max(1, e)) : 1;
}

/**
 * Lien externe acceptable comme « justificatif en ligne » (S-9, D-4) : https seulement, sans identifiant ni mot de
 * passe dans l'adresse (« https://impots.gouv.fr@site-pirate.example/ » ouvre site-pirate.example), sans espace ni
 * caractère de balise. Renvoie { href, hote } — hote est le nom du site réellement visé, à MONTRER avant d'ouvrir —
 * ou null si ce n'est pas un lien (c'est alors un chemin de fichier dans le dossier des justificatifs).
 */
export function lienExterne(s) {
  const t = String(s ?? '').trim();
  if (t.length > 500 || !/^https:\/\/[^\s<>"'\\/][^\s<>"'\\]*$/i.test(t)) return null;
  let u;
  try { u = new URL(t); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || !u.hostname) return null;
  return { href: u.href, hote: u.hostname };
}
