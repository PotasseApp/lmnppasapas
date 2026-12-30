// Fichier choisi par l'utilisateur (tableau de prêt, relevé de compte) : un PDF, les feuilles d'un fichier Excel, ou du texte.
// Un fichier qu'on ne sait pas lire est refusé avec la raison. Le contenu fait foi, pas l'extension.
import { PDF_MAX_OCTETS } from './pdf-tableau.js';
import { decoderFichier } from './releve.js';
import { lireTableur } from './tableur.js';

/** { octets, pdf, feuilles } : feuilles = [{ nom, texte }] pour un fichier Excel, sinon null. */
export async function ouvrirFichierBanque(f) {
  if (f.size > PDF_MAX_OCTETS) throw new Error('Ce fichier est trop lourd (plus de 15 Mo).');
  const octets = new Uint8Array(await f.arrayBuffer());
  if (/^(image|video|audio)\//.test(f.type)) throw new Error('Une photo ne peut pas être lue. Il faut le fichier de la banque.');
  const pdf = String.fromCharCode(...octets.subarray(0, 1024)).includes('%PDF-');
  return { octets, pdf, feuilles: pdf ? null : await lireTableur(octets, decoderFichier) };
}

/** Fichier Excel dont plusieurs feuilles conviennent : un bouton par feuille. Sans feuilles, la question disparaît. */
export function demanderFeuille(zone, feuilles, lire) {
  zone.replaceChildren();
  zone.hidden = !feuilles.length;
  if (!feuilles.length) return;
  const p = document.createElement('p');
  p.textContent = `Ce fichier a ${feuilles.length} feuilles à lire. Laquelle voulez-vous ? Pour en lire une autre ensuite, choisissez de nouveau ce fichier.`;
  const boutons = feuilles.map((f) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bouton petit'; b.textContent = f.detail ? `${f.nom} (${f.detail})` : f.nom;
    b.addEventListener('click', () => { demanderFeuille(zone, []); lire(f); });
    return b;
  });
  const div = document.createElement('div');
  div.className = 'emp-feuilles-choix'; div.append(...boutons);
  zone.append(p, div);
  boutons[0].focus();
}
