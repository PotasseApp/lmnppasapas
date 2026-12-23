#!/usr/bin/env node
// Numéro de version : UNE seule source, le champ « version » de package.json.
// Ce script le recopie partout où il doit apparaître ; l'appli reste sans étape de construction,
// les fichiers recopiés sont enregistrés dans le dépôt comme les autres.
//
//   node scripts/version.mjs              vérifie que tout est aligné (code de sortie 1 sinon)
//   node scripts/version.mjs 0.9.9        passe à la version 0.9.9 partout
//
// Aucune dépendance. tests/securite-hebergement.test.mjs appelle la même vérification.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = ['index.html', 'app.html', 'mentions-legales.html', 'conditions.html', 'confidentialite.html', 'securite.html', 'en-savoir-plus.html', 'faq.html', 'contact.html'];
const lire = (f, racine) => fs.readFileSync(path.join(racine, f), 'utf8');

/** Endroits où la version est recopiée : [fichier, expression (groupe 1 = la version), description]. */
const CIBLES = [
  ['sw.js', /const VERSION_APPLI = '([^']+)';/g, 'cache du service worker'],
  ['README.md', /^## État : v(\S+)/gm, 'titre « État » du README'],
  ['app.html', /<span class="version-appli">v([^<]+)<\/span>/g, 'pied de page de l\'appli'],
  ...PAGES.map((f) => [f, /\?v=([0-9][0-9A-Za-z.-]*)/g, 'adresses « ?v= » des feuilles de style et des scripts']),
];

export function versionSource(racine = RACINE) { return JSON.parse(lire('package.json', racine)).version; }

/** Liste des écarts entre package.json et les fichiers (vide si tout est aligné). */
export function ecarts(racine = RACINE) {
  const v = versionSource(racine);
  const pb = [];
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(v)) pb.push(`package.json : version « ${v} » illisible (attendu : 1.2.3)`);
  for (const [f, re, quoi] of CIBLES) {
    const trouves = [...lire(f, racine).matchAll(re)].map((m) => m[1]);
    if (!trouves.length) pb.push(`${f} : version introuvable (${quoi})`);
    for (const t of new Set(trouves)) if (t !== v) pb.push(`${f} : ${quoi} en ${t}, package.json en ${v}`);
  }
  return pb;
}

export function appliquer(nouvelle, racine = RACINE) {
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(nouvelle)) throw new Error(`Version « ${nouvelle} » illisible (attendu : 1.2.3).`);
  const pkg = lire('package.json', racine);
  fs.writeFileSync(path.join(racine, 'package.json'), pkg.replace(/("version"\s*:\s*")[^"]+(")/, `$1${nouvelle}$2`));
  for (const f of new Set(CIBLES.map(([x]) => x))) {
    let s = lire(f, racine);
    for (const [g, re] of CIBLES) if (g === f) s = s.replace(re, (tout, ancienne) => tout.replace(ancienne, nouvelle));
    fs.writeFileSync(path.join(racine, f), s);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [nouvelle] = process.argv.slice(2);
  if (nouvelle) { appliquer(nouvelle); console.log(`Version ${nouvelle} écrite dans package.json, sw.js, README.md et les trois pages.`); }
  const pb = ecarts();
  if (pb.length) { console.error('Versions non alignées :\n  ' + pb.join('\n  ')); process.exit(1); }
  console.log(`Version ${versionSource()} : tous les fichiers sont alignés.`);
}
