// Sortie complète de l'appli pour les dossiers fictifs du test golden : calcul (valeurs, contrôles, liasse, biens,
// lignes), formulaires PDF, aide-mémoire des catégories, avis de lecture d'un fichier aux seuils modifiés.
// Chaque sortie est réduite à son empreinte SHA-256 (comparaison octet pour octet) ; la liasse est aussi gardée
// en clair (formulaire, case, valeur) pour qu'un écart soit lisible.
//
//   node tests/golden/sortie.mjs --ecrire     réécrit tests/golden/millesime-2026.json (seulement si l'écart est voulu)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculer } from '../../js/engine.js';
import { normaliser } from '../../js/store.js';
import F from '../../js/vues/formulaires.js';
import C from '../../js/vues/categories.js';
import { dossiersGolden, dossiersSansTable } from './dossiers.mjs';

export const FICHIER = fileURLToPath(new URL('./millesime-2026.json', import.meta.url));
const sha = (x) => crypto.createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex');

/** Titre du seul contrôle que le millésime peut ajouter (années sans table). */
export const TITRE_REGLES = 'Règles fiscales de l\'année';

function sortie(d, { sansControleRegles = false } = {}) {
  const r = calculer(d);
  if (sansControleRegles) r.controles = r.controles.filter((c) => !c.titre.startsWith(TITRE_REGLES));
  const brut = JSON.parse(JSON.stringify(d));
  brut.foyer = { ...brut.foyer, seuilLMP: 1, seuilAlerte: 2, seuilImmo: 3 };
  const avis = [];
  normaliser(brut, avis);
  return {
    liasse: r.liasse.map((l) => [l.form, l.case, l.valeur]),
    empreintes: {
      calcul: sha(r),
      liasse: sha(r.liasse),
      controles: sha(r.controles),
      valeurs: sha(r.valeurs),
      formulaires: sha(F.rendre({ dossier: d, resultat: r })),
      categories: sha(C.rendre({ dossier: d, resultat: r }) + C.aside({ dossier: d, resultat: r })),
      avis: sha(avis),
    },
  };
}

/** Sortie de tous les dossiers (années sans table : sans le contrôle « règles à vérifier »). */
export function sorties() {
  const out = {};
  for (const [n, d] of dossiersGolden()) out[n] = sortie(d);
  for (const [n, d] of dossiersSansTable()) out[n] = sortie(d, { sansControleRegles: true });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--ecrire')) {
  // Une ligne par case de la liasse : un écart se lit directement dans le diff.
  const S = sorties();
  const blocs = Object.entries(S).map(([n, s]) => `  ${JSON.stringify(n)}: {\n    "liasse": [\n${s.liasse.map((l) => `      ${JSON.stringify(l)}`).join(',\n')}\n    ],\n    "empreintes": ${JSON.stringify(s.empreintes)}\n  }`);
  fs.writeFileSync(FICHIER, `{\n${blocs.join(',\n')}\n}\n`);
  console.log(`Écrit : ${FICHIER}`);
}
