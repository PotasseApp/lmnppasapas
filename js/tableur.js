// Fichier de tableur choisi par l'utilisateur (relevé de compte, tableau de prêt) : ses feuilles, rendues en texte,
// colonnes séparées par des tabulations, comme un copier-coller. Tout se passe dans ce navigateur, sans bibliothèque.
// Formats lus : .xlsx (Excel depuis 2007), .xls (Excel 97 à 2003), et les faux « .xls » de certaines banques, qui sont en
// réalité une page web ou du XML. Rien n'est compris ni calculé ici : js/releve.js et js/emprunt-collage.js s'en chargent.
// Module sans accès à l'écran : il est testé seul (tests/tableur.test.mjs).

export const TABLEUR_LIMITES = { decompresse: 60 * 1024 * 1024, lignes: 20000, colonnes: 200 };
const CONSEIL = 'Dans votre tableur, choisissez « Enregistrer sous », puis CSV. Ou copiez-collez le tableau ci-dessous.';
const ABIME = `Ce fichier Excel est abîmé ou incomplet. Téléchargez-le de nouveau. Sinon : ${CONSEIL.charAt(0).toLowerCase()}${CONSEIL.slice(1)}`;
const PROTEGE = `Ce fichier Excel est protégé par un mot de passe. Ouvrez-le avec Excel, enregistrez-le sans mot de passe, puis choisissez-le de nouveau.`;
const refus = (m) => Object.assign(new Error(m), { tableur: true });
const debute = (o, ...codes) => codes.every((c, i) => o[i] === c);

// ------------------------------------------------------------------ valeurs
const deux = (n) => String(n).padStart(2, '0');
// Formats de nombre d'Excel qui affichent une date (numéros réservés), ou une heure seule.
const DATES_RESERVEES = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58]);
const HEURES_RESERVEES = new Set([18, 19, 20, 21, 32, 33, 34, 35, 45, 46, 47]);
const POURCENTS_RESERVES = new Set([9, 10]);
const DECIMALES_RESERVEES = new Set([2, 4, 7, 8, 39, 40, 43, 44]);
/** Ce qu'un format affiche : 'date', 'heure', 'pourcent', 'decimales' ou ''. Le texte entre guillemets ou crochets ne compte pas. */
export function genreFormat(id, code) {
  if (code === undefined || code === null || code === '') {
    return DATES_RESERVEES.has(id) ? 'date' : HEURES_RESERVEES.has(id) ? 'heure' : POURCENTS_RESERVES.has(id) ? 'pourcent' : DECIMALES_RESERVEES.has(id) ? 'decimales' : '';
  }
  const c = String(code).slice(0, 300).replace(/"[^"]*"/g, '').replace(/\[[^\]]*\]/g, '').replace(/[\\_*]./g, '').split(';')[0].toLowerCase();
  if (/general|standard/.test(c)) return '';
  if (/[yd]/.test(c) && !/[0#]/.test(c.replace(/\.0+/g, ''))) return 'date';
  if (/[hs]/.test(c) && !/#/.test(c)) return 'heure';
  if (/m/.test(c) && !/[0#]/.test(c)) return 'date';   // « mmmm » : le mois seul
  if (c.includes('%')) return 'pourcent';
  return /[.,]0/.test(c) && /\.0/.test(c) ? 'decimales' : '';
}
/** Nombre de jours d'Excel → AAAA-MM-JJ. Excel croit que 1900 est bissextile ; les fichiers de Mac comptent depuis 1904. */
export function dateExcel(n, depuis1904 = false) {
  const jour = Math.floor(n + 1e-9);
  if (!(jour >= 1 && jour < 2958466)) return null;
  const d = new Date((depuis1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, jour < 60 ? 31 : 30)) + jour * 86400000);
  return `${d.getUTCFullYear()}-${deux(d.getUTCMonth() + 1)}-${deux(d.getUTCDate())}`;
}
/** Nombre écrit à la française, au centime (Excel garde des décimales invisibles : 12,300000000000001). */
function ecrireNombre(n, decimales) {
  if (!Number.isFinite(n)) return '';
  const a = Math.abs(n);
  if (a >= 1e15) return String(n);
  const c = a < 1e-6 ? 0 : Math.round(Number(`${Number(a.toPrecision(15))}e2`));
  const t = c % 100 || decimales ? `${Math.floor(c / 100)},${deux(c % 100)}` : String(c / 100);
  return n < 0 && c ? `-${t}` : t;
}
function ecrireValeur(n, genre, depuis1904) {
  if (genre === 'date') { const d = dateExcel(n, depuis1904); if (d) return d; }
  if (genre === 'heure' && n >= 0) { if (n >= 367) { const d = dateExcel(n, depuis1904); if (d) return d; } const m = Math.round((n % 1) * 1440) % 1440; return `${deux(Math.floor(m / 60))}:${deux(m % 60)}`; }
  if (genre === 'pourcent') return `${String(Math.round(n * 1e6) / 1e4).replace('.', ',')}%`;
  return ecrireNombre(n, genre === 'decimales');
}
// Une case tient sur une ligne ; un guillemet couperait la colonne à la relecture.
const propre = (s) => String(s ?? '').replace(/_x000[dDaA9]_/g, ' ').replace(/"/g, "'").replace(/[\s\u0000-\u001f]+/g, ' ').trim().slice(0, 1000);

/** Une feuille en construction : cases posées par ligne et colonne, puis texte. La ligne n du texte est la ligne n d'Excel. */
class Feuille {
  constructor(nom, masquee = false) { this.nom = propre(nom).slice(0, 60) || 'Feuille'; this.masquee = masquee; this.lignes = new Map(); }
  poser(l, c, valeur) {
    const v = propre(valeur);
    if (!v || !(c >= 0) || c >= TABLEUR_LIMITES.colonnes || !(l >= 0)) return;
    if (l >= TABLEUR_LIMITES.lignes) throw refus(`Plus de ${TABLEUR_LIMITES.lignes} lignes dans ce fichier : exportez une seule année.`);
    let r = this.lignes.get(l);
    if (!r) this.lignes.set(l, r = new Map());
    r.set(c, v);
  }
  /** Colonnes entièrement vides retirées ; les autres restent alignées. */
  texte() {
    const colonnes = [...new Set([...this.lignes.values()].flatMap((r) => [...r.keys()]))].sort((a, b) => a - b);
    const derniere = Math.max(-1, ...this.lignes.keys());
    return Array.from({ length: derniere + 1 }, (_, l) => { const r = this.lignes.get(l); return r ? colonnes.map((c) => r.get(c) || '').join('\t') : ''; }).join('\n');
  }
}

// ------------------------------------------------------------------ balises (XML et page web)
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', euro: '€', eacute: 'é', egrave: 'è', ecirc: 'ê', agrave: 'à', acirc: 'â', ccedil: 'ç', ocirc: 'ô', ucirc: 'û', ugrave: 'ù', icirc: 'î', iuml: 'ï', euml: 'ë', deg: '°', Eacute: 'É', Egrave: 'È', Agrave: 'À' };
const entites = (s) => (s.includes('&') ? s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (t, e) => {
  if (e[0] !== '#') return ENTITES[e] ?? ENTITES[e.toLowerCase()] ?? t;
  const c = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return c > 31 && c < 0x110000 && !(c >= 0xd800 && c <= 0xdfff) ? String.fromCodePoint(c) : ' ';
}) : s);
/** Parcourt un texte balisé, une seule fois : ouvre(nom, attributs, vide), ferme(nom), texte(t). Noms en minuscules, sans préfixe. */
function parcourir(x, { ouvre, ferme, texte }) {
  let i = 0;
  while (i < x.length) {
    const d = x.indexOf('<', i);
    if (d < 0) { texte(entites(x.slice(i))); return; }
    if (d > i) texte(entites(x.slice(i, d)));
    if (x.startsWith('<!--', d)) { const f = x.indexOf('-->', d + 4); if (f < 0) return; i = f + 3; continue; }
    if (x.startsWith('<![CDATA[', d)) { const f = x.indexOf(']]>', d + 9); if (f < 0) return; texte(x.slice(d + 9, f)); i = f + 3; continue; }
    // Fin de la balise : le premier « > » hors des guillemets.
    let f = d + 1, g = '';
    for (; f < x.length; f++) { const ch = x[f]; if (g) { if (ch === g) g = ''; } else if (ch === '>') break; else if (ch === '"' || ch === "'") g = ch; }
    if (f >= x.length) return;
    const b = x.slice(d + 1, f);
    i = f + 1;
    if (b[0] === '!' || b[0] === '?') continue;
    const nom = /^\/?([\w:.-]{1,80})/.exec(b);
    if (!nom) continue;
    const court = nom[1].slice(nom[1].indexOf(':') + 1).toLowerCase();
    if (b[0] === '/') { ferme(court); continue; }
    const vide = b.endsWith('/');
    ouvre(court, b.slice(nom[0].length, vide ? -1 : undefined), vide);
    if (vide) ferme(court);
  }
}
/** Un attribut, avec ou sans préfixe (« r:id », « ss:Index »). */
function attribut(attrs, nom) {
  for (const m of attrs.matchAll(/([\w:.-]{1,60})\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]{1,200}))/g)) {
    if (m[1].slice(m[1].indexOf(':') + 1).toLowerCase() === nom) return entites(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return null;
}
const vrai = (s) => /^(1|true|on)$/i.test(s || '');

// ------------------------------------------------------------------ .xlsx : une archive zip de fichiers XML
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
/** Somme de contrôle du zip : un octet abîmé pourrait changer un montant sans autre signe. */
const crc32 = (o) => { let c = 0xffffffff; for (let i = 0; i < o.length; i++) c = CRC[(c ^ o[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
async function ouvrirZip(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  let fin = -1;
  for (let i = o.length - 22; i >= Math.max(0, o.length - 65558); i--) if (v.getUint32(i, true) === 0x06054b50) { fin = i; break; }
  if (fin < 0) throw refus(ABIME);
  const nb = v.getUint16(fin + 10, true), entrees = new Map();
  let p = v.getUint32(fin + 16, true);
  for (let k = 0; k < nb; k++) {
    if (p + 46 > o.length || v.getUint32(p, true) !== 0x02014b50) throw refus(ABIME);
    const ln = v.getUint16(p + 28, true);
    const nom = new TextDecoder().decode(o.subarray(p + 46, p + 46 + ln)).replace(/\\/g, '/').replace(/^\//, '').toLowerCase();
    entrees.set(nom, { chiffre: v.getUint16(p + 8, true) & 1, methode: v.getUint16(p + 10, true), crc: v.getUint32(p + 16, true), taille: v.getUint32(p + 20, true), place: v.getUint32(p + 42, true) });
    p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  let reste = TABLEUR_LIMITES.decompresse;
  return {
    a: (nom) => entrees.has(nom.toLowerCase()),
    noms: () => [...entrees.keys()],
    async texte(nom) { const o = await this.octets(nom); return o === null ? null : o[0] === 0xff && o[1] === 0xfe ? new TextDecoder('utf-16le').decode(o) : new TextDecoder().decode(o); },
    async octets(nom) {
      const e = entrees.get(nom.toLowerCase());
      if (!e) return null;
      if (e.chiffre) throw refus(PROTEGE);
      if (e.place + 30 > o.length || v.getUint32(e.place, true) !== 0x04034b50) throw refus(ABIME);
      const d = e.place + 30 + v.getUint16(e.place + 26, true) + v.getUint16(e.place + 28, true), brut = o.subarray(d, d + e.taille);
      if (brut.length < e.taille || (e.methode !== 0 && e.methode !== 8)) throw refus(ABIME);
      const morceaux = [];
      if (e.methode === 0) { morceaux.push(brut); reste -= brut.length; }
      else {
        if (typeof DecompressionStream === 'undefined') throw refus(`Votre navigateur est trop ancien pour lire les fichiers Excel. ${CONSEIL}`);
        const lecteur = new Blob([brut]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
        try {
          // Taille bornée pendant la lecture : une petite archive peut cacher un contenu énorme.
          for (;;) { const { done, value } = await lecteur.read(); if (done) break; morceaux.push(value); reste -= value.length; if (reste < 0) break; }
        } catch { throw refus(ABIME); }
        if (reste < 0) lecteur.cancel().catch(() => {});
      }
      if (reste < 0) throw refus('Ce fichier Excel est trop gros une fois ouvert : exportez une seule année.');
      const tout = new Uint8Array(morceaux.reduce((s, m) => s + m.length, 0));
      let q = 0;
      for (const m of morceaux) { tout.set(m, q); q += m.length; }
      if (crc32(tout) !== e.crc) throw refus(ABIME);
      return tout;
    },
  };
}
/** Liens d'un fichier de l'archive : identifiant → chemin complet. */
async function liens(zip, chemin) {
  const i = chemin.lastIndexOf('/') + 1, dossier = chemin.slice(0, i), L = new Map();
  const x = await zip.texte(`${dossier}_rels/${chemin.slice(i)}.rels`);
  if (x) parcourir(x, { ferme() {}, texte() {}, ouvre(nom, a) {
    if (nom !== 'relationship') return;
    const cible = attribut(a, 'target') || '', morceaux = [];
    for (const m of (cible.startsWith('/') ? cible.slice(1) : dossier + cible).split('/')) { if (m === '..') morceaux.pop(); else if (m && m !== '.') morceaux.push(m); }
    L.set(attribut(a, 'id'), { chemin: morceaux.join('/'), type: (attribut(a, 'type') || '').split('/').pop().toLowerCase() });
  } });
  return L;
}
const colonneDe = (ref) => { let n = 0; for (const ch of ref.toUpperCase()) { const k = ch.charCodeAt(0) - 64; if (k < 1 || k > 26) break; n = n * 26 + k; } return n - 1; };

/** Archive .zip qui contient des CSV (Fortuneo les livre ainsi) : une feuille par fichier. */
async function lireArchive(zip, decoder) {
  const noms = zip.noms().filter((n) => /\.(csv|txt|tsv|ofx|qif)$/.test(n) && !/(^|\/)[._]/.test(n)), F = [];
  if (noms.length > 24) throw refus(`Cette archive contient ${noms.length} fichiers : ouvrez-la, puis choisissez les relevés qu'il vous faut.`);
  for (const n of noms) F.push({ nom: propre(n.split('/').pop()).slice(0, 60), texte: decoder(await zip.octets(n)) });
  return F;
}
async function lireXlsx(octets, decoder) {
  const zip = await ouvrirZip(octets);
  if (!zip.a('[content_types].xml')) {
    if (zip.noms().some((n) => /\.(csv|txt|tsv|ofx|qif)$/.test(n))) return { archive: await lireArchive(zip, decoder) };
    if (!zip.a('mimetype')) throw refus('Ce fichier .zip ne contient pas de relevé que l\'appli sait lire. Ouvrez-le, puis choisissez les fichiers qu\'il contient.');
  }
  const racine = [...(await liens(zip, '')).values()].find((l) => l.type === 'officedocument');
  const classeur = racine ? racine.chemin : 'xl/workbook.xml';
  if (/\.bin$/i.test(classeur) || zip.a('xl/workbook.bin')) throw refus(`Les fichiers Excel « .xlsb » ne sont pas lus. ${CONSEIL}`);
  if (zip.a('content.xml') && zip.a('mimetype')) throw refus(`Les fichiers LibreOffice « .ods » ne sont pas lus. ${CONSEIL}`);
  const xc = /word|ppt/i.test(classeur) ? null : await zip.texte(classeur);
  if (!xc) throw refus('Ce fichier n\'est pas un tableau Excel. Choisissez le fichier téléchargé sur le site de votre banque.');
  const L = await liens(zip, classeur), feuilles = [];
  let depuis1904 = false;
  parcourir(xc, { ferme() {}, texte() {}, ouvre(nom, a) {
    if (nom === 'workbookpr') depuis1904 = vrai(attribut(a, 'date1904'));
    if (nom === 'sheet') feuilles.push({ nom: attribut(a, 'name'), id: attribut(a, 'id'), masquee: /hidden/i.test(attribut(a, 'state') || '') });
  } });
  const parType = (t) => [...L.values()].find((l) => l.type === t)?.chemin;
  // Textes partagés (sans la lecture phonétique des langues d'Asie).
  const partages = [], xs = parType('sharedstrings') && await zip.texte(parType('sharedstrings'));
  if (xs) { let s = '', t = false, ph = 0; parcourir(xs, {
    ouvre(nom) { if (nom === 'si') s = ''; else if (nom === 't') t = true; else if (nom === 'rph') ph++; },
    ferme(nom) { if (nom === 'si') partages.push(s); else if (nom === 't') t = false; else if (nom === 'rph') ph--; },
    texte(x) { if (t && !ph) s += x; },
  }); }
  // Styles : ce qu'affiche chaque format (date, pourcentage, centimes).
  const genres = [], xt = parType('styles') && await zip.texte(parType('styles'));
  if (xt) { const codes = new Map(); let dedans = false; parcourir(xt, { texte() {},
    ouvre(nom, a) {
      if (nom === 'numfmt') codes.set(Number(attribut(a, 'numfmtid')), attribut(a, 'formatcode'));
      else if (nom === 'cellxfs') dedans = true;
      else if (nom === 'xf' && dedans) { const id = Number(attribut(a, 'numfmtid')) || 0; genres.push(genreFormat(id, codes.get(id))); }
    },
    ferme(nom) { if (nom === 'cellxfs') dedans = false; },
  }); }
  const lues = [];
  for (const f of feuilles) {
    const lien = L.get(f.id);
    if (!lien || lien.type !== 'worksheet') continue;   // feuille de graphique
    const x = await zip.texte(lien.chemin);
    if (x === null) throw refus(ABIME);
    const F = new Feuille(f.nom, f.masquee);
    let l = -1, c = -1, cas = null, ou = '', ph = 0;
    parcourir(x, {
      ouvre(nom, a) {
        if (nom === 'row') { const r = Number(attribut(a, 'r')); l = r > 0 ? r - 1 : l + 1; c = -1; }
        else if (nom === 'c') { const r = attribut(a, 'r'); c = r ? colonneDe(r) : c + 1; cas = { type: attribut(a, 't') || 'n', genre: genres[Number(attribut(a, 's')) || 0] || '', v: '', t: '' }; }
        else if (cas && nom === 'v') ou = 'v';
        else if (cas && nom === 't') ou = 't';
        else if (nom === 'rph') ph++;
      },
      ferme(nom) {
        if (nom === 'v' || nom === 't') ou = '';
        else if (nom === 'rph') ph--;
        else if (nom === 'c' && cas) {
          const { type, v, t, genre } = cas;
          if (type === 's') F.poser(l, c, partages[Number(v)] ?? '');
          else if (type === 'inlineStr') F.poser(l, c, t);
          else if (type === 'str' || type === 'e') F.poser(l, c, v);
          else if (type === 'd') F.poser(l, c, v.slice(0, 10));
          else if (type === 'n' && v.trim() !== '') { const n = Number(v); F.poser(l, c, Number.isFinite(n) ? ecrireValeur(n, genre, depuis1904) : v); }
          cas = null;
        }
      },
      texte(s) { if (cas && ou && !ph) cas[ou] += s; },
    });
    lues.push(F);
  }
  return lues;
}

// ------------------------------------------------------------------ .xls : Excel 97 à 2003
/** Le conteneur OLE2 : nom du flux → octets. */
function ouvrirOle(o) {
  const v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  if (o.length < 512) throw refus(ABIME);
  const T = 1 << v.getUint16(30, true), t = 1 << v.getUint16(32, true);
  if (T < 512 || T > 4096 || t !== 64) throw refus(ABIME);
  const place = (s) => (s + 1) * T, maxi = Math.ceil(o.length / T) + 1;
  const table = [], fat = [];
  for (let i = 0; i < 109; i++) table.push(v.getUint32(76 + i * 4, true));
  for (let s = v.getUint32(68, true), k = 0; s < 0xfffffffa && k < maxi; k++) {
    if (place(s) + T > o.length) throw refus(ABIME);
    for (let i = 0; i < T / 4 - 1; i++) table.push(v.getUint32(place(s) + i * 4, true));
    s = v.getUint32(place(s) + T - 4, true);
  }
  for (const s of table) {
    if (s >= 0xfffffffa) continue;
    if (place(s) + T > o.length) throw refus(ABIME);
    for (let i = 0; i < T / 4; i++) fat.push(v.getUint32(place(s) + i * 4, true));
  }
  const suite = (s, T0, chaine, source, debut) => {
    const m = [];
    for (let k = 0; s < 0xfffffffa; k++) {
      if (k > chaine.length || s >= chaine.length) throw refus(ABIME);   // chaîne qui boucle ou qui sort du fichier
      m.push(source.subarray(debut(s), debut(s) + T0)); s = chaine[s];
    }
    const r = new Uint8Array(m.reduce((n, x) => n + x.length, 0));
    let q = 0;
    for (const x of m) { r.set(x, q); q += x.length; }
    return r;
  };
  const grand = (s) => suite(s, T, fat, o, place);
  const rep = grand(v.getUint32(48, true)), vr = new DataView(rep.buffer), flux = new Map();
  let mini = null, miniFat = null;
  for (let p = 0; p + 128 <= rep.length; p += 128) {
    const type = rep[p + 66], ln = Math.min(64, vr.getUint16(p + 64, true));
    if (type !== 2 && type !== 5) continue;
    const e = { debut: vr.getUint32(p + 116, true), taille: vr.getUint32(p + 120, true) };
    if (type === 5) { if (e.taille) mini = e; } else flux.set(new TextDecoder('utf-16le').decode(rep.subarray(p, p + Math.max(0, ln - 2))).toLowerCase(), e);
  }
  // Un flux plus court qu'annoncé est coupé : des opérations manqueraient sans que rien ne le dise.
  const entier = (x, n) => { if (x.length < n) throw refus(ABIME); return x.subarray(0, n); };
  return {
    a: (nom) => flux.has(nom.toLowerCase()),
    lire(nom) {
      const e = flux.get(nom.toLowerCase());
      if (e.taille >= v.getUint32(56, true)) return entier(grand(e.debut), e.taille);
      if (!mini) throw refus(ABIME);
      if (!miniFat) { const f = grand(v.getUint32(60, true)); const vf = new DataView(f.buffer); miniFat = Array.from({ length: f.length >> 2 }, (_, i) => vf.getUint32(i * 4, true)); mini.octets = grand(mini.debut); }
      return entier(suite(e.debut, t, miniFat, mini.octets, (s) => s * t), e.taille);
    },
  };
}
/** Lecteur de textes « Unicode » de BIFF8, dont les morceaux peuvent se poursuivre dans des enregistrements CONTINUE. */
class Suite {
  constructor(blocs) { this.b = blocs; this.i = 0; this.p = 0; }
  passer() { while (this.i < this.b.length && this.p >= this.b[this.i].length) { this.p -= this.b[this.i].length; this.i++; } }
  octet() { this.passer(); if (this.i >= this.b.length) throw refus(ABIME); return this.b[this.i][this.p++]; }
  u16() { return this.octet() | (this.octet() << 8); }
  u32() { return (this.u16() | (this.u16() << 16)) >>> 0; }
  texte(n) {
    const f = this.octet(), riche = f & 8 ? this.u16() : 0, asie = f & 4 ? this.u32() : 0;
    let large = f & 1, s = '';
    while (n > 0) {
      if (this.i >= this.b.length) throw refus(ABIME);
      if (this.p >= this.b[this.i].length) { this.i++; this.p = 0; if (this.i >= this.b.length) throw refus(ABIME); large = this.b[this.i][this.p++] & 1; continue; }
      const bloc = this.b[this.i], k = Math.min(n, large ? (bloc.length - this.p) >> 1 : bloc.length - this.p);
      if (!k) throw refus(ABIME);
      const m = bloc.subarray(this.p, this.p + k * (large ? 2 : 1));
      // Sans « large », chaque octet est le numéro du caractère (0 à 255), pas du Windows-1252.
      for (let q = 0; q < m.length; q += large ? 2 : 1) s += String.fromCharCode(large ? m[q] | (m[q + 1] << 8) : m[q]);
      this.p += m.length; n -= k;
    }
    this.p += riche * 4 + asie; this.passer();
    return s;
  }
}
function lireXls(octets) {
  const ole = ouvrirOle(octets);
  if (ole.a('EncryptedPackage')) throw refus(PROTEGE);
  if (!ole.a('Workbook')) throw refus(ole.a('Book') ? `Ce fichier vient d'une version d'Excel trop ancienne (avant 1997). ${CONSEIL}` : 'Ce fichier n\'est pas un tableau Excel. Choisissez le fichier téléchargé sur le site de votre banque.');
  const o = ole.lire('Workbook'), v = new DataView(o.buffer, o.byteOffset, o.byteLength);
  // Chaque partie finit par un enregistrement « fin » : arriver au bout sans lui, c'est un fichier coupé.
  const suivant = (p) => { const n = p + 4 > o.length ? -1 : v.getUint16(p + 2, true); if (n < 0 || p + 4 + n > o.length) throw refus(ABIME); return { type: v.getUint16(p, true), p: p + 4, n, fin: p + 4 + n }; };
  const bloc = (r) => o.subarray(r.p, r.fin);
  const avecSuite = (r) => { const b = [bloc(r)]; for (let s = suivant(r.fin); s && s.type === 0x3c; s = suivant(s.fin)) b.push(bloc(s)); return new Suite(b); };
  const codes = new Map(), xfs = [], feuilles = [], partages = [];
  let depuis1904 = false;
  for (let r = suivant(0); r && r.type !== 0x0a; r = suivant(r.fin)) {
    if (r.type === 0x2f) throw refus(PROTEGE);
    else if (r.type === 0x22) depuis1904 = v.getUint16(r.p, true) === 1;
    else if (r.type === 0x41e) codes.set(v.getUint16(r.p, true), new Suite([o.subarray(r.p + 4, r.fin)]).texte(v.getUint16(r.p + 2, true)));
    else if (r.type === 0xe0) xfs.push(v.getUint16(r.p + 2, true));
    else if (r.type === 0x85 && o[r.p + 5] === 0) feuilles.push({ place: v.getUint32(r.p, true), masquee: (o[r.p + 4] & 3) !== 0, nom: new Suite([o.subarray(r.p + 7, r.fin)]).texte(o[r.p + 6]) });
    else if (r.type === 0xfc) { const s = avecSuite(r); s.u32(); const nb = s.u32(); for (let i = 0; i < nb; i++) partages.push(s.texte(s.u16())); }
  }
  const genres = xfs.map((id) => genreFormat(id, codes.get(id)));
  const rk = (n) => { let x; if (n & 2) x = n >> 2; else { const d = new DataView(new ArrayBuffer(8)); d.setUint32(4, (n & 0xfffffffc) >>> 0, true); x = d.getFloat64(0, true); } return n & 1 ? x / 100 : x; };
  return feuilles.map((f) => {
    const F = new Feuille(f.nom, f.masquee);
    const nombre = (l, c, xf, n) => F.poser(l, c, ecrireValeur(n, genres[xf] || '', depuis1904));
    let profondeur = 0, attend = null;
    for (let r = suivant(f.place); r; r = suivant(r.fin)) {
      if (r.type === 0x809) { profondeur++; continue; }
      if (r.type === 0x0a) { if (--profondeur <= 0) break; continue; }
      if (profondeur !== 1) continue;   // graphique posé dans la feuille
      const u = (i) => v.getUint16(r.p + i, true);
      if (r.type === 0x203) nombre(u(0), u(2), u(4), v.getFloat64(r.p + 6, true));
      else if (r.type === 0x27e) nombre(u(0), u(2), u(4), rk(v.getInt32(r.p + 6, true)));
      else if (r.type === 0xbd) for (let i = 0; 4 + i * 6 + 6 <= r.n - 2; i++) nombre(u(0), u(2) + i, u(4 + i * 6), rk(v.getInt32(r.p + 6 + i * 6, true)));
      else if (r.type === 0xfd) F.poser(u(0), u(2), partages[v.getUint32(r.p + 6, true)] ?? '');
      else if (r.type === 0x204 || r.type === 0xd6) F.poser(u(0), u(2), avecSuite({ ...r, p: r.p + 8 }).texte(u(6)));
      else if (r.type === 0x06) {   // formule : la dernière valeur calculée par Excel
        if (u(12) !== 0xffff) nombre(u(0), u(2), u(4), v.getFloat64(r.p + 6, true));
        else if (o[r.p + 6] === 0) attend = [u(0), u(2)];
      } else if (r.type === 0x207 && attend) { F.poser(...attend, avecSuite({ ...r, p: r.p + 2 }).texte(u(0))); attend = null; }
    }
    return F;
  });
}

// ------------------------------------------------------------------ faux « .xls » : page web, ou XML d'Excel 2003
function lireHtml(x) {
  const F = [];
  const pile = [];   // tableaux ouverts : seul le plus profond reçoit les cases
  let muet = 0;
  const fermerCase = (T) => { if (T.cas) { T.f.poser(T.l, T.c, T.cas.t); T.c += T.cas.large; T.cas = null; } };
  parcourir(x, {
    ouvre(nom, a, vide) {
      const T = pile.at(-1);
      if ((nom === 'script' || nom === 'style') && !vide) muet++;
      else if (nom === 'table') { const f = new Feuille(`Tableau ${F.length + 1}`); F.push(f); pile.push({ f, l: -1, c: 0, cas: null }); }
      else if (!T) return;
      else if (nom === 'tr') { fermerCase(T); T.l++; T.c = 0; }
      else if (nom === 'td' || nom === 'th') { fermerCase(T); if (T.l < 0) T.l = 0; T.cas = { t: '', large: Math.min(TABLEUR_LIMITES.colonnes, Math.max(1, Number(attribut(a, 'colspan')) || 1)) }; }
      else if (T.cas && /^(br|p|div)$/.test(nom)) T.cas.t += ' ';
    },
    ferme(nom) {
      const T = pile.at(-1);
      if (nom === 'script' || nom === 'style') muet = Math.max(0, muet - 1);
      else if (T && (nom === 'td' || nom === 'th' || nom === 'tr')) fermerCase(T);
      else if (T && nom === 'table') { fermerCase(T); pile.pop(); }
    },
    texte(t) { const T = pile.at(-1); if (T?.cas && !muet) T.cas.t += t; },
  });
  return F;
}
function lireXml2003(x) {
  const F = [], styles = new Map();
  let f = null, l = -1, c = -1, style = '', cas = null, id = '';
  parcourir(x, {
    ouvre(nom, a) {
      if (nom === 'style') id = attribut(a, 'id');
      else if (nom === 'numberformat') { const k = attribut(a, 'format') || ''; styles.set(id, /percent/i.test(k) ? 'pourcent' : /^(fixed|standard|currency|euro currency)$/i.test(k) ? 'decimales' : genreFormat(0, k)); }
      else if (nom === 'worksheet') { f = new Feuille(attribut(a, 'name')); F.push(f); l = -1; }
      else if (nom === 'row') { const i = Number(attribut(a, 'index')); l = i > 0 ? i - 1 : l + 1; c = -1; }
      else if (nom === 'cell') { const i = Number(attribut(a, 'index')); c = i > 0 ? i - 1 : c + 1; style = attribut(a, 'styleid') || ''; }
      else if (nom === 'data' && f) cas = { type: (attribut(a, 'type') || '').toLowerCase(), t: '' };
    },
    ferme(nom) {
      if (nom !== 'data' || !cas) return;
      const n = Number(cas.t);
      f.poser(l, c, cas.type === 'datetime' ? cas.t.slice(0, 10) : cas.type === 'number' && cas.t.trim() && Number.isFinite(n) ? ecrireValeur(n, styles.get(style) || '', false) : cas.t);
      cas = null;
    },
    texte(t) { if (cas) cas.t += t; },
  });
  return F;
}

// ------------------------------------------------------------------ entrée
/**
 * Feuilles d'un fichier de tableur : [{ nom, texte }], ou null si ce n'en est pas un (CSV, OFX, texte).
 * Les feuilles vides sont retirées ; les feuilles masquées ne servent que s'il n'y a rien d'autre.
 */
export async function lireTableur(octets, decoder) {
  let F;
  try {
    if (debute(octets, 0x50, 0x4b, 3, 4)) { F = await lireXlsx(octets, decoder); if (F.archive) return F.archive; }
    else if (debute(octets, 0xd0, 0xcf, 0x11, 0xe0)) F = lireXls(octets);
    else if (octets[0] === 9 && [0, 2, 4].includes(octets[1]) && [4, 6].includes(octets[2]) && octets[3] === 0) throw refus(`Ce fichier vient d'une version d'Excel trop ancienne (avant 1997). ${CONSEIL}`);
    else {
      const tete = decoder(octets.subarray(0, 4096 - (4096 % 2)));
      if (!/^\s*</.test(tete) || /<ofx\b|ofxheader/i.test(tete)) return null;
      const x = decoder(octets);
      if (/schemas-microsoft-com:office:spreadsheet/i.test(tete) && /<(?:\w+:)?worksheet[\s>]/i.test(x)) F = lireXml2003(x);
      else if (/<table[\s>]/i.test(x)) F = lireHtml(x);
      else return null;
    }
  } catch (e) {
    if (e.tableur) throw e;
    throw Object.assign(refus(ABIME), { cause: e });   // fichier tronqué ou mal formé
  }
  const pleines = F.filter((f) => f.lignes.size), visibles = pleines.filter((f) => !f.masquee);
  const gardees = visibles.length ? visibles : pleines;
  if (!gardees.length) throw refus('Ce fichier Excel est vide.');
  return gardees.map((f) => ({ nom: f.nom, texte: f.texte() }));
}
