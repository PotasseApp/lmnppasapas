// Code de déblocage d'une déclaration : référence du dossier et vérification hors ligne.
//
// Le serveur de licence signe un code pour UNE déclaration (un SIRET et une année). L'appli le vérifie avec la clé
// publique, sans rien envoyer. Le SIRET n'est jamais transmis : seule une référence calculée ici est donnée au serveur.
// Limite connue : quelqu'un qui modifie le code de l'appli peut contourner ce contrôle.
//
// Forme du code : LMNP1.<contenu>.<signature>, en base64url. Contenu (JSON) :
//   { v: 1, m: 'p' ou 'e', a: année, e: référence sans tirets, p: [produits achetés], d: date d'émission, i: identifiant }
// Signature : ECDSA P-256 / SHA-256 sur « LMNP1.<contenu> » (r et s sur 32 octets chacun).

import { lancementValide } from './prix.js';

// Sans I, L, O ni U : une référence se lit et se dicte sans confusion.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const DONNEES = 14;             // 14 caractères = 70 bits
const MODULE = 1021;            // premier inférieur à 32² : toute lettre fausse ou inversion de deux voisines est vue

export const LONGUEUR_MAX_CODE = 600;
export const MAX_CODES = 20;             // codes gardés dans un dossier : une déclaration, puis ses options

const octets = (s) => new TextEncoder().encode(s);

function versBase32(tab, n) {
  let tampon = 0, bits = 0, out = '';
  for (const o of tab) {
    tampon = (tampon << 8) | o; bits += 8;
    while (bits >= 5 && out.length < n) { out += ALPHABET[(tampon >>> (bits - 5)) & 31]; bits -= 5; tampon &= (1 << bits) - 1; }
  }
  return out;
}

function deBase64url(s) {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) return null;
  try {
    const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(b, (c) => c.charCodeAt(0));
  } catch { return null; }
}

/** Deux caractères de contrôle d'une référence (même calcul dans serveur/licence/lib.php). */
function controle(donnees) {
  let r = 0;
  for (const c of donnees) r = (r * 32 + ALPHABET.indexOf(c)) % MODULE;
  return ALPHABET[r >> 5] + ALPHABET[r & 31];
}

const siretPropre = (s) => String(s ?? '').replace(/\s/g, '');

/** Référence du dossier (16 caractères), ou '' si le SIRET ou l'année manquent. */
export async function reference(siret, annee) {
  const s = siretPropre(siret), a = Number(annee);
  if (!/^\d{14}$/.test(s) || !(Number.isInteger(a) && a >= 2000 && a <= 2100)) return '';
  const h = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', octets(`lmnp-pas-a-pas|declaration|${s}|${a}`)));
  const donnees = versBase32(h, DONNEES);
  return donnees + controle(donnees);
}

/** Remet une référence tapée ou collée sous sa forme sans tirets ; '' si elle est fausse. */
export function lireReference(texte) {
  const s = String(texte ?? '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (s.length !== DONNEES + 2 || [...s].some((c) => !ALPHABET.includes(c))) return '';
  return controle(s.slice(0, DONNEES)) === s.slice(DONNEES) ? s : '';
}

export const afficherReference = (r) => (r.match(/.{1,4}/g) || []).join('-');

/** Retrouve le code dans ce qui a été collé : « Votre code : LMNP1… », retours à la ligne et guillemets du mail compris. */
export const nettoyerCode = (texte) => lireCodes(texte)[0];

/** Tous les codes d'un texte collé (le mail « code perdu » en contient plusieurs). Sans code complet : le texte tel quel. */
export function lireCodes(texte) {
  const s = String(texte ?? '').slice(0, 30000).replace(/[^A-Za-z0-9._-]/g, '');
  const m = s.match(/LMNP1\.[A-Za-z0-9_-]{20,400}\.[A-Za-z0-9_-]{86}/g);
  return m ? [...new Set(m)].slice(0, MAX_CODES) : [s.slice(0, LONGUEUR_MAX_CODE)];
}

async function signatureValable(cle, message, signature) {
  const brut = deBase64url(cle);
  if (!brut || brut.length !== 65) return false;
  try {
    const k = await globalThis.crypto.subtle.importKey('raw', brut, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return await globalThis.crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, signature, message);
  } catch { return false; }
}

/**
 * Vérifie un code pour un dossier. Renvoie { ok: true, contenu } ou { ok: false, raison } ; la raison est une phrase
 * à montrer telle quelle, qui dit quoi faire. « authentique » : code signé par nous, mais pour un autre dossier ou une autre version. La signature est vérifiée avant de croire quoi que ce soit du contenu.
 */
export async function verifierCode(code, { siret, annee, vente }) {
  const non = (raison) => ({ ok: false, raison });
  const c = nettoyerCode(code);
  if (!c) return non('Collez le code reçu par mail.');
  const m = c.match(/^LMNP1\.([A-Za-z0-9_-]{20,400})\.([A-Za-z0-9_-]{86})$/);
  if (!m) return non('Ce code est incomplet. Copiez-le en entier depuis le mail : il commence par « LMNP1. ».');
  if (!globalThis.crypto?.subtle) return non("Ce navigateur ne permet pas de vérifier un code. Ouvrez l'appli à son adresse habituelle (https), dans une version récente de Chrome, Edge, Firefox ou Safari.");
  const signature = deBase64url(m[2]);
  if (!signature || signature.length !== 64) return non('Ce code est incomplet. Copiez-le en entier depuis le mail : il commence par « LMNP1. ».');
  const message = octets(`LMNP1.${m[1]}`);
  let reconnu = false;
  for (const cle of vente.cles) if (await signatureValable(cle, message, signature)) { reconnu = true; break; }
  if (!reconnu) return non("Ce code n'est pas reconnu. Copiez-le de nouveau depuis le mail, ou demandez-en un autre avec « J'ai perdu mon code ».");
  const ailleurs = (raison) => ({ ...non(raison), authentique: true });
  let contenu;
  try { contenu = JSON.parse(new TextDecoder().decode(deBase64url(m[1]))); } catch { contenu = null; }
  if (!contenu || typeof contenu !== 'object' || contenu.v !== 1) return ailleurs('Ce code vient d\'une version plus récente : mettez l\'appli à jour en rechargeant la page.');
  if (Array.isArray(vente.annules) && vente.annules.includes(contenu.i)) return ailleurs("Ce code a été annulé après un remboursement. S'il vous reste un achat, un nouveau code vous a été envoyé par mail : collez-le ici.");
  if (contenu.m !== vente.mode) return non(contenu.m === 'e' ? "C'est un code d'essai : il ne fonctionne pas ici." : "Ce code n'est pas prévu pour ce site d'essai.");
  if (contenu.a !== Number(annee)) return ailleurs(`Ce code est pour la déclaration ${Number(contenu.a) || 'd\'une autre année'}. Le dossier ouvert est celui de ${Number(annee)}.`);
  const attendue = await reference(siret, annee);
  if (!attendue) return ailleurs("Indiquez d'abord votre SIRET à l'étape 1 : le code est lié à ce numéro.");
  if (contenu.e !== attendue) return ailleurs("Ce code correspond à un autre SIRET. Vérifiez le SIRET à l'étape 1. Si vous l'avez corrigé après l'achat, écrivez-nous : le nouveau code est gratuit.");
  const produits = Array.isArray(contenu.p) ? contenu.p.filter((x) => typeof x === 'string' && Object.prototype.hasOwnProperty.call(vente.produits, x)) : [];
  if (!produits.length) return ailleurs("Ce code n'ouvre rien dans cette version : mettez l'appli à jour en rechargeant la page.");
  return { ok: true, contenu, produits };
}

/** Adresse de la page de paiement (la référence, l'année et le produit choisi, rien d'autre). */
export function adressePaiement(vente, ref, annee, produit = 'declaration') {
  return `${vente.adresse}/payer.php?r=${encodeURIComponent(ref)}&a=${encodeURIComponent(annee)}&p=${encodeURIComponent(produit)}`;
}
export const adresseCodePerdu = (vente) => `${vente.adresse}/perdu.php`;
export const adresseRenoncer = (vente) => `${vente.adresse}/renoncer.php`;

/** Ce produit se paie-t-il ? Absent de la liste ou vente fermée : non, il est ouvert à tous. */
export const estPayant = (vente, produit) => venteActive(vente) && Object.prototype.hasOwnProperty.call(vente.produits, produit);

/** Ce produit se vend-il pour cette année ? (« annees » absent : oui) */
export const enVente = (vente, produit, annee) => { const a = vente.produits?.[produit]?.annees; return !Array.isArray(a) || a.includes(Number(annee)); };

/** La vente est-elle utilisable ? Un réglage incomplet ne verrouille jamais la liasse de personne. */
export function venteActive(vente) {
  return vente.ouverte === true && ['p', 'e'].includes(vente.mode)
    && !!vente.produits && Object.keys(vente.produits).length > 0 && Object.values(vente.produits).every((x) => Number(x?.prix) > 0 && typeof x.nom === 'string' && (x.lancement === undefined || lancementValide(x)))
    && Array.isArray(vente.cles) && vente.cles.length > 0
    && vente.cles.every((c) => /^[A-Za-z0-9_-]{87}$/.test(c)) && /^https:\/\/[a-z0-9.-]+$|^http:\/\/127\.0\.0\.1:\d+$/.test(vente.adresse);
}
