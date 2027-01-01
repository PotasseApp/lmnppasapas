// Fenêtre « Rattacher des justificatifs » : plusieurs factures d'un coup, chacune proposée à sa ligne du journal.
// Chrome, Edge et Opera sur ordinateur : l'appli lit le dossier « Justificatifs à traiter » du dossier de travail,
// range chaque fichier rattaché (année, puis catégorie) et le retire de « Justificatifs à traiter ».
// Firefox, Safari, téléphones (ou au choix) : même fenêtre, on choisit plusieurs fichiers d'un coup ; copies renommées
// dans les téléchargements. Rien n'est envoyé sur Internet. Aucun texte n'est mis en HTML : textContent seulement.
import {
  NOM_TRAVAIL, NOM_A_TRAITER, NOM_MODE_EMPLOI, TEXTE_MODE_EMPLOI, MAX_FICHIERS, CONSIGNE_CHOIX,
  proposer, verifierChoix, lignesExercice, sousDossierNecessaire, fichierSysteme, messageAccesRefuse,
} from './a-traiter.js';
import {
  cheminJustificatif, appliquerJustificatif, copierDansDossier, telechargerCopie, aUnFichier, permission,
  typeOuvrableSur, apiDossierDisponible, surTelephone, TAILLE_MAX } from './justificatifs.js';
import { CAT } from './categories.js';
import { euros, dateFr } from './ui.js';
import { chargerLecteur } from './pdf-tableau.js';
import { montrerApercu } from './apercu.js';

const TYPES = 'application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.heic,.heif,.webp';

// ---------------------------------------------------------------- dossier de travail (navigateur)

/**
 * Prépare le dossier choisi : s'il n'est pas déjà à l'appli et contient autre chose, « LMNP pas à pas » y est créé.
 * Crée ensuite « Justificatifs à traiter » et son mode d'emploi. Renvoie { racine, parent, cree }.
 */
export async function preparerDossierTravail(h) {
  const entrees = [];
  for await (const [nom, x] of h.entries()) { entrees.push({ nom, dossier: x.kind === 'directory' }); if (entrees.length >= 200) break; }
  let racine = h, parent = null, cree = false;
  if (sousDossierNecessaire(h.name, entrees)) {
    cree = !entrees.some((e) => e.dossier && e.nom === NOM_TRAVAIL);
    racine = await h.getDirectoryHandle(NOM_TRAVAIL, { create: true });
    parent = h.name;
  }
  const boite = await racine.getDirectoryHandle(NOM_A_TRAITER, { create: true });
  try {
    await boite.getFileHandle(NOM_MODE_EMPLOI);
  } catch {
    try { const w = await (await boite.getFileHandle(NOM_MODE_EMPLOI, { create: true })).createWritable(); await w.write(TEXTE_MODE_EMPLOI); await w.close(); } catch { /* sans gravité */ }
  }
  return { racine, parent, cree };
}

/** Fichiers de « Justificatifs à traiter » (pas ses sous-dossiers). Renvoie { boite, fichiers, sousDossiers, tropDe }. */
export async function lireBoite(racine) {
  const boite = await racine.getDirectoryHandle(NOM_A_TRAITER, { create: true });
  const fichiers = [];
  let sousDossiers = 0, tropDe = 0;
  for await (const [nom, x] of boite.entries()) {
    if (x.kind === 'directory') { sousDossiers++; continue; }
    if (fichierSysteme(nom)) continue;
    if (fichiers.length >= MAX_FICHIERS) { tropDe++; continue; }
    fichiers.push(await x.getFile());
  }
  fichiers.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  return { boite, fichiers, sousDossiers, tropDe };
}

/** Texte des 3 premières pages d'un PDF, ou null (scan, protégé, abîmé, trop long à lire). */
async function textePdf(f) {
  if (!/pdf$/i.test(f.type) && !/\.pdf$/i.test(f.name)) return null;
  if (f.size > TAILLE_MAX) return null;
  let tache = null, minuterie = 0;
  try {
    const L = await chargerLecteur();
    tache = L.getDocument({ data: new Uint8Array(await f.arrayBuffer()), disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, useWasm: false, enableXfa: false, verbosity: 0 });
    const lecture = (async () => {
      const doc = await tache.promise, morceaux = [];
      for (let n = 1; n <= Math.min(3, doc.numPages); n++) morceaux.push(...(await (await doc.getPage(n)).getTextContent()).items.map((i) => i.str || ''));
      return morceaux.join(' ');
    })();
    return await Promise.race([lecture, new Promise((ok) => { minuterie = setTimeout(() => ok(null), 8000); })]);
  } catch { return null; } finally {
    clearTimeout(minuterie);
    tache?.destroy().catch(() => {});
  }
}

// ---------------------------------------------------------------- petite fabrique d'éléments

function el(tag, attrs = {}, ...enfants) {
  const x = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'classe') x.className = v;
    else if (k === 'texte') x.textContent = v;
    else if (k.startsWith('on')) x.addEventListener(k.slice(2), v);
    else if (v === true) x.setAttribute(k, '');
    else x.setAttribute(k, String(v));
  }
  for (const e of enfants.flat()) if (e !== null && e !== undefined && e !== false) x.append(e);
  return x;
}
const bouton = (texte, fn, classe = 'bouton', attrs = {}) => el('button', { type: 'button', classe, texte, onclick: fn, ...attrs });
const taille = (o) => (o < 1048576 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / 1048576).toFixed(1).replace('.', ',')} Mo`);
const libelleLigne = (l) => `${l.date ? dateFr(l.date) : 'sans date'} · ${String(l.libelle || '(sans libellé)').slice(0, 60)} · ${typeof l.montant === 'number' ? euros(l.montant, 2) : '—'}`;
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---------------------------------------------------------------- la fenêtre

let dlg = null, corps = null, erreur = null, champ = null;
let ctxF = null, acces = null;
let s = null;   // état de la fenêtre : { vue, fichiers, source, boite, props, choix, resultats, occupe, info, forcerTelechargement }

function fenetre() {
  if (dlg) return dlg;
  dlg = el('dialog', { classe: 'dlg-enreg dlg-bien dlg-a-traiter', id: 'dlg-a-traiter', 'aria-labelledby': 't-a-traiter' });
  const x = bouton('✕', () => { if (!s?.occupe) dlg.close(); }, 'dlg-fermer', { 'aria-label': 'Fermer sans rien rattacher' });
  dlg.append(el('div', { classe: 'dlg-tete' }, el('h2', { id: 't-a-traiter', tabindex: '-1', texte: 'Rattacher des justificatifs' }), x));
  corps = el('div', { classe: 'at-corps' });
  erreur = el('p', { classe: 'nl-erreur', role: 'alert' });
  champ = el('input', { type: 'file', multiple: true, accept: TYPES, hidden: true, id: 'at-fichiers', 'aria-label': 'Choisir les fichiers des justificatifs' });
  champ.addEventListener('change', () => {
    const liste = [...(champ.files || [])];
    if (liste.length) analyser(liste.slice(0, MAX_FICHIERS), 'fichiers', null, liste.length > MAX_FICHIERS ? `${liste.length - MAX_FICHIERS} fichiers de plus n’ont pas été lus (${MAX_FICHIERS} au plus à la fois) : recommencez avec eux ensuite.` : '');
  });
  dlg.append(erreur, corps, champ);
  // Les cases de cette fenêtre ne sont pas des cases du dossier : l'écoute générale de js/app.js n'a rien à en faire.
  for (const t of ['change', 'input']) dlg.addEventListener(t, (e) => e.stopPropagation());
  dlg.addEventListener('cancel', (e) => { if (s?.occupe) e.preventDefault(); });   // pas d'Échap au milieu d'une copie
  dlg.addEventListener('close', () => { champ.value = ''; s = null; });
  document.body.append(dlg);
  return dlg;
}

function dire(texte) { erreur.textContent = texte || ''; }
function montrer(...enfants) { corps.replaceChildren(...enfants.flat().filter((e) => e !== null && e !== undefined && e !== false)); }

/** Mode de lecture : le dossier « Justificatifs à traiter » (Chrome, Edge, Opera sur ordinateur) ou des fichiers choisis. */
const modeDossier = () => apiDossierDisponible();

/**
 * Ouvre la fenêtre. a = accès au dossier de travail, fourni par js/vues/justificatifs.js :
 * { racine(), perm(), autoriser() → 'granted'|…, choisir() → { racine, parent, cree } | { erreur } }
 */
export function ouvrirATraiter(ctx, a) {
  ctxF = ctx; acces = a;
  fenetre();
  s = { vue: 'depart', info: '' };
  dire('');
  vueDepart();
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('h2').focus();
}

function choisirFichiers() { dire(''); champ.value = ''; champ.click(); }

function vueDepart() {
  const intro = el('p', { classe: 'dlg-intro', texte: 'Plusieurs factures d’un coup : l’appli lit chaque fichier et propose la ligne du journal qui lui correspond (date, montant, mots du nom). Vous vérifiez, puis vous confirmez : rien n’est rattaché sans vous.' });
  const info = s.info ? el('p', { classe: 'etat pret at-info', role: 'status', texte: s.info }) : null;
  if (!modeDossier()) {
    montrer(intro, info,
      el('ol', { classe: 'at-etapes' },
        el('li', { texte: 'Cliquez sur « Choisir les fichiers ».' }),
        el('li', { texte: surTelephone() ? 'Touchez chaque facture (PDF ou photo) pour la sélectionner, puis « Ouvrir » ou « OK ».' : 'Sélectionnez toutes vos factures d’un coup : maintenez la touche Ctrl (Cmd sur Mac) enfoncée en cliquant sur chacune, puis « Ouvrir ».' }),
        el('li', { texte: 'L’appli propose pour chaque fichier la ligne qui lui correspond. Vous vérifiez, puis « Rattacher ».' })),
      el('p', { classe: 'note', texte: `PDF ou photos, 10 Mo au plus chacun. Une copie renommée (date, catégorie, libellé) de chaque fichier rattaché ira dans vos téléchargements.${surTelephone() ? '' : ' Avec Chrome, Edge ou Opera sur un ordinateur, l’appli peut aussi lire et ranger un dossier « Justificatifs à traiter ».'}` }),
      el('div', { classe: 'dlg-actions' }, bouton('Annuler', () => dlg.close()), bouton('Choisir les fichiers', choisirFichiers, 'bouton plein', { id: 'at-choisir' })));
    return;
  }
  const racine = acces.racine();
  if (!racine) {
    montrer(intro, info,
      el('h3', { classe: 'at-titre', texte: 'D’abord, le dossier de travail (une seule fois)' }),
      el('p', { texte: `L’appli y crée un sous-dossier « ${NOM_A_TRAITER} » où vous déposerez vos factures. Elle y range ensuite chaque fichier rattaché, par année puis par catégorie.` }),
      el('p', { classe: 'at-consigne', texte: CONSIGNE_CHOIX }),
      el('div', { classe: 'dlg-actions' }, bouton('Choisir des fichiers à la place', choisirFichiers, 'bouton', { id: 'at-choisir' }), bouton('Choisir le dossier de travail', choisirTravail, 'bouton plein', { id: 'at-travail' })));
    return;
  }
  const accord = acces.perm() === 'granted';
  montrer(intro, info,
    el('ol', { classe: 'at-etapes' },
      el('li', {}, 'Mettez vos factures (PDF ou photos) dans le dossier ', el('strong', { texte: `« ${NOM_A_TRAITER} »` }), `, qui est dans « ${racine.name} » sur votre ordinateur.`),
      el('li', { texte: 'Cliquez sur « Lire le dossier ».' }),
      el('li', { texte: 'L’appli propose pour chaque fichier la ligne qui lui correspond. Vous vérifiez, puis « Rattacher ». Chaque fichier rattaché est rangé (année, puis catégorie) et retiré de « Justificatifs à traiter ».' })),
    accord ? null : el('p', { classe: 'note', texte: `Le navigateur va demander l’accès à « ${racine.name} » : acceptez (« Modifier les fichiers »).` }),
    el('div', { classe: 'dlg-actions' },
      bouton('Changer de dossier de travail', choisirTravail, 'lien-bouton at-changer', { id: 'at-travail' }),
      bouton('Choisir des fichiers à la place', choisirFichiers, 'bouton', { id: 'at-choisir' }),
      bouton('Lire le dossier', lireDossier, 'bouton plein', { id: 'at-lire' })));
}

async function choisirTravail() {
  dire('');
  const r = await acces.choisir();
  if (!dlg.open) return;
  if (r.erreur) { dire(r.erreur); vueDepart(); return; }
  s.info = `Dossier de travail prêt : « ${r.racine.name} »${r.parent ? `, ${r.cree ? 'créé' : 'trouvé'} dans « ${r.parent} »` : ''}. Le sous-dossier « ${NOM_A_TRAITER} » vous attend : mettez-y vos factures, puis cliquez sur « Lire le dossier ».`;
  vueDepart();
}

async function lireDossier() {
  dire('');
  const racine = acces.racine();
  if (!racine) return vueDepart();
  if ((await acces.autoriser()) !== 'granted') { dire(messageAccesRefuse(racine.name)); vueDepart(); return; }
  let lu;
  try { lu = await lireBoite(racine); } catch (e) {
    dire(`Le dossier « ${NOM_A_TRAITER} » n’a pas pu être lu (${e?.message || e?.name || 'erreur'}). A-t-il été déplacé ou renommé ? Choisissez de nouveau le dossier de travail, ou choisissez les fichiers à la place.`);
    return;
  }
  const notes = [];
  if (lu.sousDossiers) notes.push(`${lu.sousDossiers > 1 ? `Les ${lu.sousDossiers} sous-dossiers` : 'Le sous-dossier'} de « ${NOM_A_TRAITER} » ne ${lu.sousDossiers > 1 ? 'sont' : 'est'} pas lu${lu.sousDossiers > 1 ? 's' : ''} : mettez les fichiers directement dans « ${NOM_A_TRAITER} ».`);
  if (lu.tropDe) notes.push(`${lu.tropDe} fichiers de plus n’ont pas été lus (${MAX_FICHIERS} au plus à la fois) : ils le seront la prochaine fois.`);
  if (!lu.fichiers.length) {
    dire(`Le dossier « ${NOM_A_TRAITER} » est vide. Sur votre ordinateur, ouvrez « ${racine.name} », puis « ${NOM_A_TRAITER} », et mettez-y vos factures. Cliquez ensuite de nouveau sur « Lire le dossier ». ${notes.join(' ')}`.trim());
    return;
  }
  analyser(lu.fichiers, 'boite', lu.boite, notes.join(' '));
}

/** Lit les fichiers (texte des PDF), fait les propositions et montre la liste. */
async function analyser(fichiers, source, boite, note = '') {
  dire('');
  const d = ctxF.dossier;
  s = { vue: 'lecture', fichiers, source, boite, note, occupe: false, dossier: d };
  const etat = el('p', { classe: 'at-progres', role: 'status', texte: 'Lecture des fichiers…' });
  montrer(etat);
  const textes = [];
  for (let i = 0; i < fichiers.length; i++) {
    etat.textContent = `Lecture des fichiers : ${i + 1} sur ${fichiers.length}…`;
    textes.push(await textePdf(fichiers[i]));
    if (!dlg.open) return;
  }
  if (ctxF.dossier !== d) { dire('Un autre dossier a été ouvert entre-temps : recommencez.'); s = { vue: 'depart', info: '' }; return vueDepart(); }
  s.props = proposer(fichiers, d, textes);
  s.choix = s.props.map((p) => ({ i: p.i, id: p.choix || '', coche: p.coche }));
  s.vue = 'propositions';
  vuePropositions();
}

const ETIQUETTES = { sur: ['Correspond', 'ok'], verifier: ['À vérifier', 'verif'], aucun: ['À choisir', 'neutre'], ignore: ['Ignoré', 'neutre'], doublon: ['Doublon', 'neutre'] };

function vuePropositions() {
  const d = ctxF.dossier, lignes = lignesExercice(d).slice().sort((a, b) => String(a.date || '9999').localeCompare(String(b.date || '9999')));
  const parId = new Map(lignes.map((l) => [l.id, l]));
  const recap = el('p', { classe: 'at-recap', role: 'status' });
  const bRattacher = bouton('Rattacher', rattacher, 'bouton plein', { id: 'at-rattacher' });
  const maj = () => {
    const { aFaire, conflits } = verifierChoix(s.choix);
    if (conflits.length) {
      const [a, b, id] = conflits[0];
      recap.textContent = `« ${s.props[a].nom} » et « ${s.props[b].nom} » sont sur la même ligne (${libelleLigne(parId.get(id))}) : changez la ligne de l’un des deux, ou décochez-en un.`;
      recap.classList.add('alerte');
      bRattacher.setAttribute('aria-disabled', 'true');
    } else {
      recap.classList.remove('alerte');
      const reste = s.props.length - aFaire.length;
      recap.textContent = aFaire.length
        ? `${aFaire.length > 1 ? `${aFaire.length} fichiers seront rattachés` : '1 fichier sera rattaché'}.${reste ? ` ${reste > 1 ? `Les ${reste} autres restent` : 'L’autre reste'} ${s.source === 'boite' ? `dans « ${NOM_A_TRAITER} »` : 'de côté'}, rien ne change pour ${reste > 1 ? 'eux' : 'lui'}.` : ''}`
        : 'Aucun fichier coché : choisissez une ligne pour un fichier, ou cochez « Rattacher ».';
      if (aFaire.length) bRattacher.removeAttribute('aria-disabled'); else bRattacher.setAttribute('aria-disabled', 'true');
    }
    bRattacher.textContent = aFaire.length > 1 ? `Rattacher les ${aFaire.length} fichiers` : aFaire.length ? 'Rattacher le fichier' : 'Rattacher';
  };
  const items = s.props.map((p) => {
    const f = s.fichiers[p.i], c = s.choix[p.i];
    const [etiq, genre] = ETIQUETTES[p.statut];
    const tete = el('div', { classe: 'at-tete' },
      el('span', { classe: `j-etiquette ${genre}`, texte: etiq }),
      el('strong', { classe: 'at-nom', texte: p.nom || '(sans nom)' }),
      el('span', { classe: 'note', texte: taille(f.size || 0) }),
      p.statut !== 'ignore' ? bouton('Voir', () => voir(f), 'bouton petit', { 'aria-label': `Voir le fichier ${p.nom}` }) : null);
    const li = el('li', { classe: `at-fichier at-${p.statut}`, 'data-fichier': p.i }, tete, el('p', { classe: 'at-note', texte: p.note }));
    if (p.statut === 'ignore' || p.statut === 'doublon') return li;
    const idSel = `at-ligne-${p.i}`, idCase = `at-case-${p.i}`;
    const sel = el('select', { id: idSel, 'data-at-ligne': p.i });
    sel.append(el('option', { value: '', texte: '— Choisir la ligne —' }));
    const proposes = p.candidats.filter((x) => parId.has(x.id));
    if (proposes.length) {
      const g = el('optgroup', { label: 'Lignes qui ressemblent à ce fichier' });
      for (const x of proposes) g.append(el('option', { value: x.id, texte: libelleLigne(parId.get(x.id)) + (x.deja ? ' (a déjà un justificatif : il serait remplacé)' : '') }));
      sel.append(g);
    }
    const autres = lignes.filter((l) => !proposes.some((x) => x.id === l.id));
    const sans = autres.filter((l) => !aUnFichier(l)), avec = autres.filter(aUnFichier);
    if (sans.length) { const g = el('optgroup', { label: 'Autres lignes sans justificatif' }); for (const l of sans) g.append(el('option', { value: l.id, texte: libelleLigne(l) })); sel.append(g); }
    if (avec.length) { const g = el('optgroup', { label: 'Lignes qui ont déjà un justificatif (il serait remplacé)' }); for (const l of avec) g.append(el('option', { value: l.id, texte: libelleLigne(l) })); sel.append(g); }
    sel.value = c.id;
    const cas = el('input', { type: 'checkbox', id: idCase, 'data-at-case': p.i });
    cas.checked = c.coche; cas.disabled = !c.id;
    const detail = el('p', { classe: 'at-detail note' });
    const majDetail = () => {
      const l = parId.get(c.id);
      detail.textContent = !l ? '' : `${CAT[l.categorie]?.label || 'Sans catégorie'}${aUnFichier(l) ? ` · justificatif actuel : ${String(l.justificatif).split('/').pop()} (il sera remplacé dans la ligne, le fichier reste)` : ''}`;
    };
    majDetail();
    sel.addEventListener('change', () => {
      c.id = sel.value;
      // Choisir une ligne soi-même, c'est confirmer : la case se coche. Revenir à « Choisir la ligne » la décoche.
      c.coche = !!c.id; cas.checked = c.coche; cas.disabled = !c.id;
      majDetail(); maj();
    });
    cas.addEventListener('change', () => { c.coche = cas.checked && !!c.id; maj(); });
    li.append(
      el('div', { classe: 'at-choix' },
        el('div', { classe: 'champ' }, el('label', { for: idSel, texte: 'Ligne du journal' }), sel),
        el('div', { classe: 'j-option at-rattacher' }, cas, el('label', { for: idCase, texte: 'Rattacher ce fichier à cette ligne' }))),
      detail);
    return li;
  });
  const nb = { sur: 0, verifier: 0, aucun: 0, ignore: 0, doublon: 0 };
  for (const p of s.props) nb[p.statut]++;
  const bilan = [nb.sur && `${nb.sur} ${nb.sur > 1 ? 'correspondent' : 'correspond'} (déjà ${nb.sur > 1 ? 'cochés' : 'coché'})`, nb.verifier && `${nb.verifier} à vérifier (pas ${nb.verifier > 1 ? 'cochés' : 'coché'})`, nb.aucun && `${nb.aucun} à choisir vous-même`, nb.ignore && `${nb.ignore} ignoré${nb.ignore > 1 ? 's' : ''}`, nb.doublon && `${nb.doublon} doublon${nb.doublon > 1 ? 's' : ''}`].filter(Boolean).join(', ');
  const ou = rangement();
  montrer(
    el('p', { classe: 'dlg-intro' }, el('strong', { texte: `${s.props.length} fichier${s.props.length > 1 ? 's' : ''} lu${s.props.length > 1 ? 's' : ''} : ` }), bilan + '.'),
    el('p', { classe: 'note', texte: 'Vérifiez chaque proposition (« Voir » montre le fichier). Seuls les fichiers cochés seront rattachés. Un document pour plusieurs lignes ? Laissez-le ici et utilisez l’outil Justificatifs.' }),
    s.note ? el('p', { classe: 'note', texte: s.note }) : null,
    el('ul', { classe: 'at-liste', 'aria-label': 'Fichiers lus' }, items),
    el('div', { classe: 'at-pied' },
      el('p', { classe: 'note at-ou', texte: ou === 'dossier'
        ? `Chaque fichier coché sera rangé dans « ${acces.racine().name} » (année, puis catégorie)${s.source === 'boite' ? `, puis retiré de « ${NOM_A_TRAITER} »` : ' ; l’original reste où il est'}.`
        : 'Une copie renommée de chaque fichier coché ira dans vos téléchargements. Si le navigateur demande s’il peut télécharger plusieurs fichiers, acceptez.' }),
      recap,
      el('div', { classe: 'dlg-actions' }, bouton('Retour', () => { s = { vue: 'depart', info: '' }; dire(''); vueDepart(); }), bRattacher)));
  maj();
}

/** Où iront les fichiers : 'dossier' (dossier de travail, accès donné ou à demander) ou 'telechargements'. */
function rangement() {
  if (s.forcerTelechargement || !modeDossier() || !acces.racine()) return 'telechargements';
  return 'dossier';
}

async function voir(f) {
  const type = await typeOuvrableSur(f);
  if (!type) { dire(`« ${f.name} » ne peut pas être montré ici (ni PDF, ni image courante). Ouvrez-le depuis votre ordinateur pour le vérifier.`); return; }
  const b = new Blob([f], { type });
  await montrerApercu(f.name, b, () => {
    const url = URL.createObjectURL(b), a = el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
}

async function rattacher() {
  if (s.occupe) return;
  const { aFaire, conflits } = verifierChoix(s.choix);
  if (conflits.length) { dire('Deux fichiers sont sur la même ligne : corrigez d’abord (voir le message en bas de la fenêtre).'); return; }
  if (!aFaire.length) { dire('Aucun fichier coché : choisissez une ligne pour au moins un fichier.'); return; }
  dire('');
  const d = ctxF.dossier;
  if (d !== s.dossier) { dire('Un autre dossier a été ouvert entre-temps : rien n’a été rattaché. Recommencez.'); return; }
  const ou = rangement(), racine = acces.racine();
  if (ou === 'dossier' && (await acces.autoriser()) !== 'granted') {
    dire(messageAccesRefuse(racine.name));
    const b = bouton('Mettre les copies dans mes téléchargements à la place', () => { s.forcerTelechargement = true; dire(''); vuePropositions(); }, 'bouton', { id: 'at-vers-telechargements' });
    erreur.append(' ', b);
    return;
  }
  s.occupe = true;
  const etat = el('p', { classe: 'at-progres', role: 'status', texte: 'Rattachement…' });
  montrer(etat);
  const faits = [], echecs = [];
  let n = 0, propagees = 0;
  for (const { i, id } of aFaire) {
    n++;
    etat.textContent = `Rattachement : ${n} sur ${aFaire.length}…`;
    const f = s.fichiers[i], l = d.journal.find((x) => x.id === id);
    if (!l) { echecs.push([f.name, 'la ligne n’est plus dans le journal']); continue; }
    const { dossiers, nom } = cheminJustificatif(d.annee, l, f.name, f.type, 0);
    let chemin = nom, retire = null;
    try {
      if (ou === 'dossier') chemin = await copierDansDossier(racine, dossiers, nom, f);
      else { telechargerCopie(f, nom); await pause(400); }
    } catch (e) { echecs.push([f.name, `la copie a échoué (${e?.message || e?.name || 'erreur'})`]); continue; }
    if (ctxF.dossier !== d) { echecs.push([f.name, 'un autre dossier a été ouvert entre-temps']); break; }
    const r = appliquerJustificatif(d, [id], chemin, { periode: true });
    propagees += r.propagees;
    if (ou === 'dossier' && s.source === 'boite') {
      try { await s.boite.removeEntry(f.name); retire = true; } catch { retire = false; }
    }
    faits.push({ f, l, chemin, retire });
  }
  s.occupe = false;
  if (faits.length && ctxF.dossier === d) ctxF.changer();
  vueFin(faits, echecs, ou, propagees);
}

function vueFin(faits, echecs, ou, propagees) {
  s.vue = 'fin';
  const restent = s.props.length - faits.length;
  montrer(
    el('p', { classe: 'etat pret at-info', role: 'status', texte: faits.length
      ? `${faits.length > 1 ? `${faits.length} justificatifs rattachés` : '1 justificatif rattaché'}${ou === 'dossier' ? ` et rangé${faits.length > 1 ? 's' : ''} dans « ${acces.racine().name} »` : ', copies dans vos téléchargements'}.${propagees ? ` Ils valent aussi pour ${propagees} autre${propagees > 1 ? 's' : ''} échéance${propagees > 1 ? 's' : ''} de leur récurrence.` : ''}`
      : 'Aucun justificatif n’a été rattaché.' }),
    faits.length ? el('ul', { classe: 'at-liste at-faits' }, faits.map(({ f, l, chemin, retire }) => el('li', {},
      el('strong', { texte: f.name }), ` → ${libelleLigne(l)}`, el('br'), el('span', { classe: 'j-chemin', texte: chemin }),
      retire === false ? el('span', { classe: 'at-alerte', texte: ` Il n’a pas pu être retiré de « ${NOM_A_TRAITER} » : supprimez-le vous-même.` }) : null))) : null,
    echecs.length ? el('div', {}, el('p', { classe: 'at-alerte', texte: 'Pas rattachés :' }), el('ul', { classe: 'at-liste' }, echecs.map(([nom, pourquoi]) => el('li', {}, el('strong', { texte: nom }), ` : ${pourquoi}.`)))) : null,
    restent > 0 ? el('p', { classe: 'note', texte: s.source === 'boite' ? `${restent > 1 ? `${restent} fichiers restent` : '1 fichier reste'} dans « ${NOM_A_TRAITER} » : vous les retrouverez la prochaine fois que vous lirez le dossier.` : `${restent > 1 ? `${restent} fichiers n’ont pas été rattachés` : '1 fichier n’a pas été rattaché'} : choisissez-les de nouveau quand vous voudrez.` }) : null,
    faits.length ? el('p', { classe: 'note', texte: 'Le nom de chaque fichier est inscrit dans la colonne Justificatif de sa ligne. Pensez à enregistrer votre dossier (la disquette, en haut à droite).' }) : null,
    el('div', { classe: 'dlg-actions' }, bouton('Rattacher d’autres justificatifs', () => { s = { vue: 'depart', info: '' }; dire(''); vueDepart(); }), bouton('Fermer', () => dlg.close(), 'bouton plein', { id: 'at-fermer' })));
  dlg.querySelector('h2').focus();
}
