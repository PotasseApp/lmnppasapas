// Fichier choisi par l'utilisateur (tableau de prêt, relevé de compte) : son contenu, et s'il s'agit d'un PDF.
// Un fichier qu'on ne sait pas lire est refusé avec la raison. Le contenu fait foi, pas l'extension.
import { PDF_MAX_OCTETS } from './pdf-tableau.js';

const debute = (o, ...codes) => codes.every((c, i) => o[i] === c);
export async function ouvrirFichierBanque(f) {
  if (f.size > PDF_MAX_OCTETS) throw new Error('Ce fichier est trop lourd (plus de 15 Mo).');
  const octets = new Uint8Array(await f.arrayBuffer());
  if (debute(octets, 0x50, 0x4b, 3, 4) || debute(octets, 0xd0, 0xcf, 0x11, 0xe0)) throw new Error('C\'est un fichier Excel ou Word. Dans Excel, choisissez « Enregistrer sous », puis CSV. Ou copiez-collez le tableau ci-dessous.');
  if (/^(image|video|audio)\//.test(f.type)) throw new Error('Une photo ne peut pas être lue. Il faut le fichier de la banque.');
  return { octets, pdf: String.fromCharCode(...octets.subarray(0, 1024)).includes('%PDF-') };
}
