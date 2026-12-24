// Module « Justificatifs » : joindre une facture, une quittance ou un avis à une ou plusieurs lignes du journal.
// Chrome et Edge : le fichier est COPIÉ dans un dossier « Justificatifs » choisi une fois sur l'ordinateur,
// rangé par année et par catégorie, et son chemin s'inscrit dans les lignes cochées.
// Autres navigateurs : on note seulement le nom du fichier. Rien n'est envoyé sur Internet.
import { caseJeLai } from './journal.js';
import { pl } from '../mots.js';
import { entete, esc, euros, dateFr } from '../ui.js';
import { CAT } from '../categories.js';
import {
  SANS_JUSTIF, verifierFichier, cheminJustificatif, appliquerJustificatif, recurrencesPeriode,
  lignesSansJustificatif, aUnFichier, apiDossierDisponible, memoriserDossier, lireDossierMemorise,
  permission, copierDansDossier, lireDansDossier, typeOuvrableSur } from '../justificatifs.js';
import { copieNavigateur } from '../store.js';
import { lienExterne } from '../securite.js';

// État de l'écran (gardé ici : le HTML est recalculé à chaque modification du dossier)
const etat = {
  fichier: null,        // File choisi
  coches: new Set(),    // ids des lignes cochées, dans l'ordre où elles ont été cochées
  recherche: '',
  sansSeulement: false,
  periode: true,
  racine: null,         // FileSystemDirectoryHandle du dossier « Justificatifs »
  perm: 'denied',       // 'granted' | 'prompt' | 'denied'
  enCours: false,
  dernier: null,        // { chemin, lignes, propagees, recurrences, repli }
};
let ctxCourant = null;

const nomCat = (id) => (CAT[id] ? CAT[id].label : 'Sans catégorie');
const taille = (o) => (o < 1048576 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / 1048576).toFixed(1).replace('.', ',')} Mo`);
const montant = (m) => (typeof m === 'number' ? euros(m, 2) : '—');
const estLien = (s) => !!lienExterne(s); // https seulement, sans identifiant dans l'adresse : ni http, ni javascript:, ni data:

/** Ouvre une adresse dans un nouvel onglet, sans lien avec celui-ci : ni window.opener, ni en-tête Referer. */
function ouvrirOnglet(url) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  document.body.append(a); a.click(); a.remove();
}

function lignesTriees(d) {
  return [...d.journal].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
}

function idsCoches(d) {
  const existants = new Set(d.journal.map((l) => l.id));
  for (const id of etat.coches) if (!existants.has(id)) etat.coches.delete(id);
  return [...etat.coches];
}

// ---------------------------------------------------------------- morceaux de l'écran

function etatJustif(l) {
  if (!l.justificatif) return l.enMain === true ? '<span class="j-etiquette neutre">Gardé chez vous</span>' : '<span class="j-etiquette manque">Sans justificatif</span>';
  if (l.justificatif === SANS_JUSTIF) return `<span class="j-etiquette neutre">${esc(SANS_JUSTIF)}</span>`;
  const nom = String(l.justificatif).split('/').pop();
  return `<span class="j-etiquette ok">Joint</span> <span class="j-chemin">${esc(nom)}</span>`;
}

function listeLignes(ctx) {
  const d = ctx.dossier;
  const q = etat.recherche.trim().toLowerCase();
  const lignes = lignesTriees(d).filter((l) => {
    if (etat.coches.has(l.id)) return true; // une ligne cochée reste toujours visible
    if (etat.sansSeulement && aUnFichier(l)) return false;
    if (!q) return true;
    const texte = [l.libelle, nomCat(l.categorie), dateFr(l.date), l.date, montant(l.montant), l.remarque].join(' ').toLowerCase();
    return texte.includes(q);
  });
  if (!d.journal.length) return '<p class="vide">Le journal est vide. Saisissez d’abord vos lignes à l’étape 5.</p>';
  if (!lignes.length) return '<p class="vide">Aucune ligne ne correspond à votre recherche.</p>';
  return `<ul class="j-lignes" aria-label="Lignes du journal">${lignes.map((l) => {
    const id = 'jc-' + esc(l.id);
    const coche = etat.coches.has(l.id);
    return `<li class="${coche ? 'cochee' : ''}"><input type="checkbox" id="${id}" data-jcoche="${esc(l.id)}" ${coche ? 'checked' : ''}>
      <label for="${id}"><span class="j-date">${esc(dateFr(l.date) || 'sans date')}</span>
      <span class="j-lib"><strong>${esc(l.libelle || '(sans libellé)')}</strong><small>${esc(nomCat(l.categorie))}</small></span>
      <span class="j-mt">${montant(l.montant)}</span>
      <span class="j-etat">${etatJustif(l)}</span></label></li>`;
  }).join('')}</ul>`;
}

function resume(ctx) {
  const d = ctx.dossier;
  const ids = idsCoches(d);
  const lignes = ids.map((id) => d.journal.find((l) => l.id === id));
  const parts = [];
  if (!etat.fichier) parts.push('<p>1. Choisissez le fichier.</p>');
  if (!ids.length) parts.push('<p>2. Cochez au moins une ligne du journal.</p>');
  if (etat.fichier && ids.length) {
    const { chemin } = cheminJustificatif(d.annee, lignes[0], etat.fichier.name, etat.fichier.type, lignes.length - 1);
    parts.push(apiDossierDisponible()
      ? `<p>Il sera copié dans votre dossier ${etat.racine ? `« ${esc(etat.racine.name)} »` : 'des justificatifs'}, sous le nom :</p><p class="j-chemin-long">${esc(chemin)}</p>`
      : `<p>Le nom « ${esc(etat.fichier.name)} » sera noté dans ${ids.length > 1 ? 'les lignes cochées' : 'la ligne cochée'}.</p>`);
  }
  const deja = lignes.filter(aUnFichier).length;
  if (deja) parts.push(`<p class="note">${deja > 1 ? `${deja} lignes cochées ont` : '1 ligne cochée a'} déjà un justificatif : il sera remplacé dans la ligne. L’ancien fichier reste dans votre dossier.</p>`);
  const recs = recurrencesPeriode(d, ids);
  const option = recs.length ? `<div class="j-option"><input type="checkbox" id="j-periode" ${etat.periode ? 'checked' : ''}>
      <label for="j-periode"><strong>Justificatif pour la période.</strong> Le rattacher aussi à toutes les échéances sans justificatif de ${recs.map((r) => `« ${esc(r.libelle || r.id)} »`).join(', ')}, y compris celles générées plus tard dans l’année.</label></div>` : '';
  return `<p class="j-compte"><strong>${ids.length}</strong> ${ids.length > 1 ? 'lignes cochées' : 'ligne cochée'}</p>${parts.join('')}${option}
    <button type="button" class="bouton plein" data-action="j-joindre" ${etat.enCours ? 'aria-disabled="true"' : ''}>${etat.enCours ? 'Copie en cours…' : 'Joindre le justificatif'}</button>`;
}

/** Étape 5 : choisir le dossier, ou redonner l'accord. Rien si c'est déjà fait, ou si le navigateur ne le permet pas (Firefox, téléphone). */
export function boutonDossier() {
  if (!apiDossierDisponible() || (etat.racine && etat.perm === 'granted')) return '';
  return etat.racine
    ? `<button type="button" class="bouton" data-action="j-autoriser">Autoriser le dossier des justificatifs</button>`
    : '<button type="button" class="bouton" data-action="j-choisir-dossier">Choisir le dossier des justificatifs</button>';
}

function carteDossier() {
  if (!apiDossierDisponible()) {
    return `<section class="carte"><div class="carte-tete"><h2>Où sont rangés vos justificatifs</h2></div><div class="carte-corps">
      <p>Votre navigateur ne permet pas à l’appli de ranger les fichiers sur votre ordinateur (c’est le cas de Firefox, de Safari et des téléphones).</p>
      <p><strong>Dans ce cas, l’appli note seulement le nom du fichier choisi dans la ligne.</strong> Rangez vous-même le fichier dans un dossier « Justificatifs », par année puis par catégorie, sans le renommer.</p>
      <p class="note">Pour que l’appli range et rouvre les fichiers elle-même, utilisez Chrome ou Edge sur ordinateur.</p></div></section>`;
  }
  let corps;
  if (!etat.racine) {
    corps = `<p>Choisissez une fois pour toutes un dossier sur votre ordinateur, par exemple « Justificatifs LMNP » dans vos Documents. L’appli y copiera chaque fichier joint, rangé par année puis par catégorie.</p>
      <button type="button" class="bouton plein" data-action="j-choisir-dossier">Choisir le dossier des justificatifs</button>`;
  } else if (etat.perm !== 'granted') {
    corps = `<p>Dossier choisi : <strong>« ${esc(etat.racine.name)} »</strong>. Le navigateur demande votre accord à chaque nouvelle session.</p>
      <div class="j-boutons"><button type="button" class="bouton plein" data-action="j-autoriser">Autoriser l’accès à ce dossier</button>
      <button type="button" class="bouton" data-action="j-choisir-dossier">Choisir un autre dossier</button></div>`;
  } else {
    corps = `<p class="j-ok">Dossier des justificatifs : <strong>« ${esc(etat.racine.name)} »</strong>, accessible.</p>
      <p class="note">Les fichiers y sont copiés : l’original reste où il était. Pensez à sauvegarder ce dossier avec votre fichier .lmnp.</p>
      <button type="button" class="bouton" data-action="j-choisir-dossier">Choisir un autre dossier</button>`;
  }
  return `<section class="carte"><div class="carte-tete"><h2>Où sont rangés vos justificatifs</h2></div><div class="carte-corps">${corps}</div></section>`;
}

function carteDernier() {
  const r = etat.dernier;
  if (!r) return '';
  const extra = r.propagees ? ` et à ${pl(r.propagees, 'autre échéance', 'autres échéances')} de ${r.recurrences.map((x) => `« ${esc(x)} »`).join(', ')}` : '';
  return `<div class="etat pret j-dernier" role="status"><span>Justificatif joint à ${pl(r.lignes, 'ligne', 'lignes')}${extra} : ${esc(r.chemin)}. Pensez à enregistrer votre dossier.</span>
    ${!r.repli ? `<button type="button" class="bouton petit" data-action="j-ouvrir" data-chemin="${esc(r.chemin)}">Ouvrir</button>` : ''}</div>`;
}

function boutonOuvrir(l) {
  if (!aUnFichier(l)) return '';
  const lien = lienExterne(l.justificatif);
  if (lien) {
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" title="Lien vers le site ${esc(lien.hote)}" aria-label="Ouvrir le lien vers le site ${esc(lien.hote)}, justificatif de ${esc(l.libelle || 'cette ligne')}">Lien</button>`;
  }
  if (apiDossierDisponible()) {
    return `<button type="button" class="bouton petit" data-action="j-ouvrir" data-ligne="${esc(l.id)}" aria-label="Ouvrir le justificatif de ${esc(l.libelle || 'cette ligne')}">Ouvrir</button>`;
  }
  return '';
}

function carteSans(ctx) {
  const d = ctx.dossier;
  const sans = lignesSansJustificatif(d);
  const parRec = d.journal.filter((l) => l.justificatif === SANS_JUSTIF).length;
  const corps = sans.length
    ? `<div class="defile"><table class="grille fige-libelle"><thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Catégorie</th><th scope="col" class="num">Montant</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
      ${sans.map((l) => `<tr><td>${esc(dateFr(l.date) || '—')}</td><td>${esc(l.libelle || '(sans libellé)')}</td><td>${esc(nomCat(l.categorie))}</td><td class="num">${montant(l.montant)}</td>
        <td><button type="button" class="bouton petit" data-action="j-cocher" data-ligne="${esc(l.id)}" aria-label="Cocher ${esc(l.libelle || 'cette ligne')} pour y joindre un justificatif" ${etat.coches.has(l.id) ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${etat.coches.has(l.id) ? 'Cochée' : 'Cocher'}</button> ${caseJeLai(l)}</td></tr>`).join('')}
      </tbody></table></div>`
    : '<p class="vide">Toutes les lignes de l’exercice ont un justificatif.</p>';
  return `<section class="carte" id="j-sans"><div class="carte-tete"><h2>Lignes sans justificatif (${sans.length})</h2></div>${corps}
    ${parRec ? `<p class="note j-pied">${parRec > 1 ? `${parRec} lignes portent` : '1 ligne porte'} la mention « ${esc(SANS_JUSTIF)} » : la pièce existe ailleurs (le bail, les quittances).</p>` : ''}</section>`;
}

function carteJoints(ctx) {
  const d = ctx.dossier;
  const joints = lignesTriees(d).filter(aUnFichier);
  if (!joints.length) return '';
  return `<section class="carte"><div class="carte-tete"><h2>Justificatifs déjà joints (${joints.length})</h2></div>
    <div class="defile"><table class="grille fige-libelle"><thead><tr><th scope="col">Date</th><th scope="col">Libellé</th><th scope="col">Fichier</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
    ${joints.map((l) => `<tr><td>${esc(dateFr(l.date) || '—')}</td><td>${esc(l.libelle || '(sans libellé)')}</td><td class="j-chemin">${esc(l.justificatif)}</td><td>${boutonOuvrir(l)}</td></tr>`).join('')}
    </tbody></table></div></section>`;
}

// ---------------------------------------------------------------- mises à jour partielles (sans perdre le défilement ni le curseur)

function majListe(ctx) {
  const el = document.getElementById('j-zone-lignes');
  if (el) el.innerHTML = listeLignes(ctx);
}
function majResume(ctx) {
  const el = document.getElementById('j-resume');
  if (el) el.innerHTML = resume(ctx);
}

// ---------------------------------------------------------------- actions

async function choisirDossier(ctx) {
  try {
    const h = await window.showDirectoryPicker({ id: 'lmnp-justificatifs', mode: 'readwrite', startIn: 'documents' });
    etat.racine = h;
    etat.perm = await permission(h, true);
    // En mode « ne rien garder dans ce navigateur », le dossier choisi n'est pas mémorisé d'une visite à l'autre.
    if (copieNavigateur()) { try { await memoriserDossier(h); } catch { /* le dossier sera redemandé à la prochaine visite */ } }
    ctx.toast(copieNavigateur() ? `Dossier « ${h.name} » choisi.` : `Dossier « ${h.name} » choisi pour cette visite : ce navigateur ne le retiendra pas.`);
    ctx.rendre();
    return h;
  } catch (e) {
    if (e && e.name !== 'AbortError') ctx.toast('Impossible d’utiliser ce dossier : ' + (e.message || e.name));
    return null;
  }
}

async function ouvrirChemin(chemin, ctx) {
  // Lien Internet : jamais ouvert sans montrer le site réellement visé et demander l'accord.
  // Un dossier reçu d'un tiers peut présenter une page d'hameçonnage comme un « justificatif ».
  const lien = lienExterne(chemin);
  if (lien) {
    if (!confirm(`Ce justificatif n'est pas un fichier de votre ordinateur : c'est un lien vers un site Internet.\n\nSite : ${lien.hote}\n\nL'ouvrir dans un nouvel onglet ?\nNe saisissez jamais vos identifiants (impôts, banque) sur une page ouverte depuis un dossier.`)) return;
    ouvrirOnglet(lien.href);
    return;
  }
  if (!apiDossierDisponible()) return ctx.toast(`Ouvrez le fichier depuis votre dossier de justificatifs : ${chemin}`);
  if (!etat.racine) return ctx.toast('Choisissez d’abord le dossier des justificatifs.');
  etat.perm = await permission(etat.racine, true);
  if (etat.perm !== 'granted') { ctx.rendre(); return ctx.toast('L’accès au dossier a été refusé.'); }
  try {
    const f = await lireDansDossier(etat.racine, chemin);
    // Sécurité : on n'affiche que des PDF et des images reconnus à leur contenu, sous un type imposé.
    // Tout autre fichier est téléchargé, jamais affiché dans l'origine de l'appli.
    const type = await typeOuvrableSur(f);
    const url = URL.createObjectURL(type ? new Blob([f], { type }) : new Blob([f], { type: 'application/octet-stream' }));
    if (type) {
      // Par un lien, sans tester de valeur de retour : avec « noopener », window.open renvoie toujours null,
      // et l'ancien message « le navigateur a bloqué l'ouverture » s'affichait à chaque ouverture réussie.
      ouvrirOnglet(url);
    } else {
      const a = document.createElement('a');
      a.href = url; a.download = f.name; a.rel = 'noopener';
      document.body.append(a); a.click(); a.remove();
      ctx.toast('Ce fichier n’est ni un PDF ni une image reconnue : il est téléchargé au lieu d’être affiché.');
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { ctx.toast(e.message); }
}

async function joindre(ctx) {
  if (etat.enCours) return;
  const d = ctx.dossier;
  const err = verifierFichier(etat.fichier);
  if (err) return ctx.toast(err);
  const ids = idsCoches(d);
  if (!ids.length) return ctx.toast('Cochez au moins une ligne du journal.');
  const premiere = d.journal.find((l) => l.id === ids[0]);
  const { dossiers, nom } = cheminJustificatif(d.annee, premiere, etat.fichier.name, etat.fichier.type, ids.length - 1);
  let chemin, repli = false;
  if (apiDossierDisponible()) {
    if (!etat.racine && !(await choisirDossier(ctx))) return;
    etat.perm = await permission(etat.racine, true);
    if (etat.perm !== 'granted') { ctx.rendre(); return ctx.toast('L’appli a besoin de votre accord pour écrire dans le dossier des justificatifs.'); }
    etat.enCours = true; majResume(ctx);
    try {
      chemin = await copierDansDossier(etat.racine, dossiers, nom, etat.fichier);
    } catch (e) {
      etat.enCours = false; majResume(ctx);
      return ctx.toast('La copie du fichier a échoué : ' + (e.message || e.name));
    }
    etat.enCours = false;
  } else {
    chemin = etat.fichier.name;
    repli = true;
  }
  const res = appliquerJustificatif(d, ids, chemin, { periode: etat.periode });
  etat.dernier = { chemin, repli, ...res };
  etat.fichier = null;
  etat.coches.clear();
  etat.recherche = '';
  etat.periode = true;
  ctx.changer();
  ctx.toast(repli ? 'Nom du fichier noté dans le journal.' : 'Justificatif rangé et joint.');
}

// ---------------------------------------------------------------- module

export default {
  id: 'justificatifs',
  titre: 'Justificatifs',
  sous: 'factures et quittances',
  icone: 'J',
  /** Changement de dossier : fichier choisi, lignes cochées et dernier chemin ne suivent pas. Le dossier des justificatifs reste. */
  reinitialiser() {
    etat.fichier = null; etat.coches.clear(); etat.recherche = ''; etat.sansSeulement = false;
    etat.periode = true; etat.enCours = false; etat.dernier = null;
  },
  rendre(ctx) {
    ctxCourant = ctx;
    const d = ctx.dossier;
    idsCoches(d);
    const f = etat.fichier;
    return `<div class="m-justificatifs">
    ${entete('Outils', 'Justificatifs', 'Joignez chaque facture, quittance ou avis à sa ligne du journal. Un justificatif peut servir à plusieurs lignes. Les pièces se gardent 6 ans.')}
    ${carteDernier()}
    ${carteDossier()}
    <section class="carte" aria-labelledby="j-titre-joindre"><div class="carte-tete"><h2 id="j-titre-joindre">Joindre un justificatif</h2></div><div class="carte-corps j-grille">
      <div class="j-etape">
        <h3>1. Le fichier</h3>
        ${f ? `<p class="j-fichier-choisi"><strong>${esc(f.name)}</strong> <span class="note">(${taille(f.size)})</span></p>` : '<p class="note">PDF ou photo, 10 Mo au maximum.</p>'}
        <label class="j-label" for="j-fichier">${f ? 'Choisir un autre fichier' : 'Choisir le fichier'}</label>
        <input type="file" id="j-fichier" class="j-fichier" accept="application/pdf,image/*,.pdf,.jpg,.jpeg,.png,.heic">
      </div>
      <div class="j-etape j-etape-lignes">
        <h3>2. La ou les lignes concernées</h3>
        <div class="j-filtres">
          <div class="champ"><label for="j-recherche">Rechercher une ligne</label><input id="j-recherche" type="search" value="${esc(etat.recherche)}" placeholder="libellé, catégorie, date, montant" autocomplete="off"></div>
          <div class="j-option"><input type="checkbox" id="j-filtre" ${etat.sansSeulement ? 'checked' : ''}><label for="j-filtre">Sans justificatif seulement</label></div>
        </div>
        <div id="j-zone-lignes" class="j-zone-lignes">${listeLignes(ctx)}</div>
      </div>
      <div class="j-etape" id="j-resume" aria-live="polite">${resume(ctx)}</div>
    </div></section>
    ${carteSans(ctx)}
    ${carteJoints(ctx)}
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>Pourquoi garder les pièces ?</h3><p>En cas de contrôle, chaque recette et chaque dépense doit pouvoir être prouvée. Les justificatifs se gardent 6 ans.</p></div>
    <div class="encart"><h3>Comment c’est rangé</h3><p>Chrome et Edge copient le fichier dans votre dossier des justificatifs : année, puis catégorie de la première ligne cochée, puis « date libellé ». Le chemin s’inscrit dans la colonne Justificatif du journal.</p></div>
    <div class="encart"><h3>Un document pour l’année</h3><p>Échéancier, avis de taxe, attestation d’assurance : si la récurrence est réglée sur « justificatif pour la période », joignez-le une fois. Il est rattaché à toutes ses échéances, même celles générées plus tard.</p></div>
    <div class="encart"><h3>À sauvegarder aussi</h3><p class="note">Votre fichier .lmnp ne contient pas les justificatifs eux-mêmes. Sauvegardez aussi leur dossier.</p></div>`;
  },
  actions: {
    'j-choisir-dossier': (b, ctx) => { choisirDossier(ctx); },
    'j-autoriser': async (b, ctx) => {
      etat.perm = await permission(etat.racine, true);
      ctx.rendre();
      if (etat.perm !== 'granted') ctx.toast('Accès refusé. Vous pouvez choisir un autre dossier.');
    },
    'j-joindre': (b, ctx) => { joindre(ctx); },
    'j-cocher': (b, ctx) => {
      const id = b.dataset.ligne;
      if (etat.coches.has(id)) etat.coches.delete(id); else etat.coches.add(id);
      ctx.rendre();
      document.getElementById('j-titre-joindre')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    },
    // Depuis le journal (étape 5) : bouton data-action="j-preparer" data-ligne="<id>"
    'j-preparer': (b, ctx) => {
      const id = b.dataset.ligne;
      if (id) { etat.coches.add(id); etat.sansSeulement = false; }
      ctx.aller('justificatifs');
    },
    // Ici et depuis le journal : data-action="j-ouvrir" data-ligne="<id>" (ou data-chemin)
    'j-ouvrir': (b, ctx) => {
      const l = b.dataset.ligne ? ctx.dossier.journal.find((x) => x.id === b.dataset.ligne) : null;
      const chemin = l ? l.justificatif : b.dataset.chemin;
      if (!chemin || chemin === SANS_JUSTIF) return ctx.toast('Cette ligne n’a pas de justificatif.');
      ouvrirChemin(chemin, ctx);
    },
  },
  onChange(el, ctx) {
    if (el.id === 'j-fichier') {
      const f = el.files && el.files[0];
      if (!f) return true;
      const err = verifierFichier(f);
      if (err) { ctx.toast(err); el.value = ''; return true; }
      etat.fichier = f;
      etat.dernier = null;
      ctx.rendre();
      document.getElementById('j-fichier')?.focus({ preventScroll: true });
      return true;
    }
    if (el.dataset && el.dataset.jcoche !== undefined) {
      const id = el.dataset.jcoche;
      if (el.checked) etat.coches.add(id); else etat.coches.delete(id);
      el.closest('li')?.classList.toggle('cochee', el.checked);
      majResume(ctx);
      return true;
    }
    if (el.id === 'j-filtre') { etat.sansSeulement = el.checked; majListe(ctx); return true; }
    if (el.id === 'j-periode') { etat.periode = el.checked; return true; }
    if (el.id === 'j-recherche') { etat.recherche = el.value; return true; }
    return false;
  },
  init(ctx) {
    ctxCourant = ctx;
    document.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'j-recherche' && ctxCourant) { etat.recherche = e.target.value; majListe(ctxCourant); }
    });
    if (apiDossierDisponible()) {
      lireDossierMemorise().then(async (h) => {
        if (!h) return;
        etat.racine = h;
        etat.perm = await permission(h, false);
        if (/vue-justificatifs/.test(location.hash)) ctx.rendre();
      }).catch(() => {});
    }
  },
};
