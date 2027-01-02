// Lecture du dossier de justificatifs et de tous ses sous-dossiers (Chrome, Edge, Opera sur ordinateur).
// Ce que la personne a rangé elle-même dans un sous-dossier n'est jamais déplacé ni renommé : sa ligne reçoit son chemin.
// Seuls les fichiers posés en haut du dossier sont rangés par l'appli (année, puis catégorie).
import { fichierSysteme } from './a-traiter.js';
import { nomSimple, verifierFichier } from './justificatifs.js';

const PROFONDEUR_MAX = 12, ENTREES_MAX = 20000;
/** Longueur d'un chemin gardée dans une ligne du journal (js/store.js). */
export const CHEMIN_MAX = 500;

/** Chemin comparable (nomSimple, js/justificatifs.js, morceau par morceau). */
export const cleChemin = (c) => String(c ?? '').split('/').map(nomSimple).filter(Boolean).join('/');

/**
 * Lit tout le dossier. deja : chemins déjà inscrits dans une ligne. annee : celle du dossier .lmnp.
 * Renvoie { fichiers: [{ f, dir, nom, chemin, homonyme }], rattaches, autresAnnees: [noms], ecartes: [{ chemin, pourquoi }], autres, coupe } :
 *  - rattaches : fichiers déjà dans une ligne, pas reproposés ;
 *  - autresAnnees : dossiers « 2024 », « 2025 »… en haut du dossier, d'une autre année que celle-ci : pas lus ;
 *  - ecartes : justificatifs possibles mais inutilisables (trop gros, vide, illisible), avec la raison ;
 *  - autres : nombre de fichiers qui ne sont ni des PDF ni des photos ; coupe : dossier trop grand, lecture arrêtée.
 */
export async function lireToutLeDossier(racine, { deja = [], annee = 0, avancer = () => {} } = {}) {
  // Un nom sans dossier (copie téléchargée, ou nom tapé à la main) ne prouve rien : le fichier est montré, avec une remarque.
  const connus = new Set([...deja].map(cleChemin)), r = { fichiers: [], rattaches: 0, autresAnnees: [], ecartes: [], autres: 0, coupe: false };
  let entrees = 0;
  const visiter = async (dir, base, niveau) => {
    const ici = [];
    try {
      for await (const [nom, x] of dir.entries()) {
        if (++entrees > ENTREES_MAX) { r.coupe = true; break; }
        ici.push([nom, x]);
      }
    } catch (e) {
      if (!base) throw e;   // le dossier lui-même : c'est à la fenêtre de le dire
      r.ecartes.push({ chemin: base, pourquoi: 'ce sous-dossier n’a pas pu être ouvert' });
      return;
    }
    ici.sort(([a], [b]) => a.localeCompare(b, 'fr', { numeric: true }));
    const dossiers = [];
    for (const [nom, x] of ici) {
      const chemin = base ? `${base}/${nom}` : nom;
      if (x.kind === 'directory') {
        if (/^[.$~]|^__MACOSX$/.test(nom)) continue;
        if (!base && /^(19|20)\d{2}$/.test(nom) && Number(nom) !== annee) { r.autresAnnees.push(nom); continue; }
        if (niveau >= PROFONDEUR_MAX) r.ecartes.push({ chemin, pourquoi: 'sous-dossier trop profond, pas lu' });
        else dossiers.push([x, chemin]);
        continue;
      }
      if (fichierSysteme(nom) || /\.lmnp$/i.test(nom)) continue;
      const homonyme = connus.has(cleChemin(nom));
      if (base && connus.has(cleChemin(chemin))) { r.rattaches++; continue; }
      if (chemin.length > CHEMIN_MAX) { r.ecartes.push({ chemin: `${chemin.slice(0, 80)}…`, pourquoi: 'son chemin est trop long : raccourcissez le nom des sous-dossiers' }); continue; }
      let f;
      // Un fichier resté « en ligne » (OneDrive, iCloud) ou ouvert ailleurs peut refuser : les autres sont lus quand même.
      try { f = await x.getFile(); } catch { r.ecartes.push({ chemin, pourquoi: 'il n’a pas pu être ouvert (resté en ligne, ou utilisé par un autre logiciel ?)' }); continue; }
      const err = verifierFichier(f);
      if (!err) r.fichiers.push({ f, dir, nom, chemin, homonyme });
      else if (/ni un PDF ni une image/.test(err)) r.autres++;
      else r.ecartes.push({ chemin, pourquoi: err.replace(/^Ce fichier /, 'il ').replace(/\.$/, '') });
      avancer(r.fichiers.length);
    }
    for (const [x, chemin] of dossiers) { if (r.coupe) return; await visiter(x, chemin, niveau + 1); }
  };
  await visiter(racine, '', 0);
  return r;
}
