// Mot de passe facultatif du fichier .lmnp : chiffrement fait par le navigateur (Web Crypto), rien d'inventé ici.
// AES-256-GCM (illisible, et toute modification du fichier est refusée) ; clé tirée du mot de passe par PBKDF2-SHA-256.
// Le mot de passe n'est ni gardé ni envoyé : seule la clé, non exportable, reste en mémoire tant que le dossier est ouvert.
// Mot de passe oublié = fichier perdu : il n'y a ni double des clés, ni porte de secours.

export const FORMAT_PROTEGE = 'lmnp-pas-a-pas-protege';
export const LONGUEUR_MIN = 10, LONGUEUR_MAX = 200;
const VERSION = 1;
const TOURS = 600000;                               // PBKDF2-SHA-256, valeur conseillée par l'OWASP
const TOURS_MIN = 100000, TOURS_MAX = 2000000;      // bornes à la lecture : un fichier piégé ne bloque pas le navigateur
const SEL = 16, VECTEUR = 12;

export class MotDePasseRefuse extends Error {}

const aleatoire = (n) => crypto.getRandomValues(new Uint8Array(n));
function enBase64(octets) {
  let s = '';
  for (let i = 0; i < octets.length; i += 0x8000) s += String.fromCharCode(...octets.subarray(i, i + 0x8000));
  return btoa(s);
}
function deBase64(texte, taille = null) {
  if (typeof texte !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(texte)) throw new Error('fichier protégé abîmé');
  const octets = Uint8Array.from(atob(texte), (c) => c.charCodeAt(0));
  if (taille !== null && octets.length !== taille) throw new Error('fichier protégé abîmé');
  return octets;
}
/** L'en-tête est lu en clair mais signé avec le contenu : le changer rend le fichier illisible. */
const enTete = (o) => new TextEncoder().encode([o.format, o.version, o.tours, o.sel, o.vecteur].join('|'));

export const chiffrementPossible = () => !!globalThis.crypto?.subtle;
export const estProtegeFichier = (o) => !!o && typeof o === 'object' && o.format === FORMAT_PROTEGE;

async function tirerCle(motDePasse, sel, tours) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(motDePasse).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Problème du mot de passe choisi, ou chaîne vide. */
export function critiquer(motDePasse, confirmation) {
  const n = [...String(motDePasse || '')].length;
  if (n < LONGUEUR_MIN) return `Au moins ${LONGUEUR_MIN} caractères : une phrase courte convient très bien.`;
  if (n > LONGUEUR_MAX) return `${LONGUEUR_MAX} caractères au plus.`;
  if (new Set([...motDePasse]).size < 4) return 'Trop facile à deviner : variez les caractères.';
  if (motDePasse !== confirmation) return 'Les deux mots de passe ne sont pas les mêmes.';
  return '';
}

/** Prépare la clé d'un dossier : elle sert à tous ses enregistrements, chacun avec son propre vecteur. */
export async function creerCoffre(motDePasse) {
  const sel = aleatoire(SEL);
  return Object.freeze({ cle: await tirerCle(motDePasse, sel, TOURS), sel: enBase64(sel), tours: TOURS });
}

export async function chiffrer(texte, coffre) {
  const o = { format: FORMAT_PROTEGE, version: VERSION, tours: coffre.tours, sel: coffre.sel, vecteur: enBase64(aleatoire(VECTEUR)) };
  const b = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: deBase64(o.vecteur), additionalData: enTete(o) }, coffre.cle, new TextEncoder().encode(texte));
  return JSON.stringify({ ...o, donnees: enBase64(new Uint8Array(b)) }, null, 1);
}

/** Ouvre un fichier protégé : { texte, coffre }. MotDePasseRefuse si le mot de passe est faux (ou le contenu modifié). */
export async function dechiffrer(o, motDePasse) {
  if (!estProtegeFichier(o)) throw new Error("Ce fichier n'est pas protégé par un mot de passe.");
  if (!(Number.isInteger(o.version) && o.version >= 1)) throw new Error('Ce fichier protégé est abîmé.');
  if (o.version > VERSION) throw new Error("Ce fichier a été protégé par une version plus récente de LMNP pas à pas : mettez l'appli à jour pour l'ouvrir.");
  if (!(Number.isInteger(o.tours) && o.tours >= TOURS_MIN && o.tours <= TOURS_MAX)) throw new Error('Ce fichier protégé est abîmé.');
  let sel, vecteur, donnees;
  try { sel = deBase64(o.sel, SEL); vecteur = deBase64(o.vecteur, VECTEUR); donnees = deBase64(o.donnees); } catch { throw new Error('Ce fichier protégé est abîmé.'); }
  const cle = await tirerCle(motDePasse, sel, o.tours);
  let clair;
  try { clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: vecteur, additionalData: enTete(o) }, cle, donnees); } catch { throw new MotDePasseRefuse('Mot de passe refusé.'); }
  return { texte: new TextDecoder().decode(clair), coffre: Object.freeze({ cle, sel: o.sel, tours: o.tours }) };
}
