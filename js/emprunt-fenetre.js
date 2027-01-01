// Étape 4 : fenêtre « Ajouter le tableau de votre prêt ».
// 1. On choisit le fichier de la banque (PDF, Excel, CSV), ou on colle le tableau. 2. Un récapitulatif montre ce qui a été lu, les contrôles et ce qui sera écrit.
// 3. Validation : tout est écrit d'un coup (ou rien), avec un bouton Annuler juste après.
// Tout le texte lu est affiché par esc() : il peut contenir n'importe quoi.

import { store, modifierMontants } from './store.js';
import { separerCaution } from './engine.js';
import { $, esc, euros, toast } from './ui.js';
import { analyserCollage, propositions, dejaSaisi, LIBELLE_ROLE, MOIS_NOMS, titreLisible } from './emprunt-collage.js';
import { decoderFichier } from './releve.js';
import { lirePdf } from './pdf-tableau.js';
import { demanderFeuille, ouvrirFichierBanque } from './fichier-banque.js';

const etat = { roles: null, debut: null, analyse: null, texteLu: '' };
const dlg = () => $('#dlg-emprunt');
const mode = () => (dlg().querySelector('input[name="emp-mode"]:checked') || {}).value || 'remplacer';
const crdAttendu = () => {
  const d = separerCaution(store.dossier).dossier;   // caution déjà retirée de la case 156, s'il y a lieu
  return (Number(d.reprise.emprunt) || 0) + (Number(d.emprunt.nouveau) || 0);
};

export function ouvrirCollageEmprunt() {
  if (etat.generation !== store.generation) { etat.generation = store.generation; etat.roles = etat.debut = etat.analyse = null; etat.texteLu = ''; $('#emp-texte').value = ''; $('#emp-contenu').replaceChildren(); }
  const d = store.dossier;
  dlg().querySelectorAll('[data-emp-annee]').forEach((x) => { x.textContent = String(d.annee); });
  dlg().querySelectorAll('[data-emp-annee-suivante]').forEach((x) => { x.textContent = String(d.annee + 1); });
  $('#emp-mode').hidden = !dejaSaisi(d);
  $('#emp-erreur').textContent = '';
  $('#emp-fichier').value = '';
  demanderFeuille($('#emp-feuilles'), []);
  attente('');
  montrer('collage');
  dlg().showModal();
  $('#emp-fichier').focus();
}

function montrer(vue) {
  $('#emp-collage').hidden = vue !== 'collage';
  $('#emp-recap').hidden = vue !== 'recap';
}

// ---- fichier de la banque
let lectureEnCours = 0;   // une lecture finie après la fermeture, ou après le choix d'un autre fichier, ne compte plus
function attente(texte) {
  $('#emp-depot').classList.toggle('occupe', !!texte);
  $('#emp-depot-texte').textContent = texte || 'PDF, Excel ou CSV. Vous pouvez aussi le glisser ici.';
}
async function lireFichier(f) {
  const moi = ++lectureEnCours, dossier = store.dossier;
  $('#emp-erreur').textContent = '';
  demanderFeuille($('#emp-feuilles'), []);
  attente(`Lecture de ${f.name.slice(0, 80)}…`);
  try {
    const { octets, pdf, feuilles } = await ouvrirFichierBanque(f);
    const lectures = pdf ? await lirePdf(octets) : feuilles ? feuilles.map((f) => f.texte) : [decoderFichier(octets)];
    if (moi !== lectureEnCours || !dlg().open || store.dossier !== dossier) return;
    // Fichier Excel avec un tableau de prêt par feuille : c'est à la personne de dire lequel.
    const prets = (feuilles || []).filter((f) => { const a = analyser(f.texte, null, null); return a.colonnes.length && a.mois; });
    if (prets.length > 1) return demanderFeuille($('#emp-feuilles'), prets, (f) => { $('#emp-texte').value = f.texte; lire(); });
    // Plusieurs lectures du même fichier : celle que les calculs confirment le mieux.
    const notes = lectures.map((t) => { const a = analyser(t, null, null), nb = (n) => a.constats.filter((c) => c.niveau === n).length; return (a.ok && a.mois ? 0 : 1000) + (a.colonnes.length ? 0 : 1000) + nb('erreur') * 20 + nb('avertissement'); });
    const meilleure = lectures[notes.indexOf(Math.min(...notes))];
    if (!analyser(meilleure, null, null).colonnes.length) throw new Error('Aucun tableau de prêt trouvé dans ce fichier. Il doit montrer, mois par mois, le capital et les intérêts. Vous pouvez aussi copier-coller le tableau ci-dessous.');
    $('#emp-texte').value = meilleure;
    lire();
  } catch (e) {
    if (moi !== lectureEnCours) return;
    $('#emp-erreur').textContent = e instanceof Error && e.message ? e.message : 'Ce fichier est illisible.';
  } finally {
    if (moi === lectureEnCours) { attente(''); $('#emp-fichier').value = ''; }
  }
}

const analyser = (texte, roles, debut) => analyserCollage(texte, { annee: store.dossier.annee, crdAttendu: crdAttendu(), crdRepris: Number(separerCaution(store.dossier).dossier.reprise.emprunt) || 0, liasse: store.dossier.reprise.premierReel !== true, roles, debut, mode: mode() });
function lire() {
  const texte = $('#emp-texte').value;
  if (texte !== etat.texteLu) { etat.roles = null; etat.debut = null; }
  etat.texteLu = texte;
  etat.analyse = analyser(texte, etat.roles, etat.debut);
  const a = etat.analyse;
  // Rien de lisible : on reste sur le collage, avec le message.
  if (!a.colonnes.length) { $('#emp-erreur').textContent = (a.constats.find((c) => c.niveau === 'erreur') || {}).texte || ''; return; }
  $('#emp-erreur').textContent = '';
  dessinerRecap();
  montrer('recap');
}

const NIVEAUX = [
  ['erreur', 'alerte', 'À corriger'],
  ['avertissement', 'verifier', 'À vérifier'],
  ['ok', 'ok', 'Vérifié'],
  ['info', 'info', 'Info'],
];
const montant = (v) => (typeof v === 'number' ? esc(euros(v, 2)) : v && v.illisible !== undefined ? `<span class="emp-illisible">${esc(v.illisible)}</span>` : '—');

// Valeur lue, ou ce qui arrive à l'ancienne valeur quand le tableau ne permet pas de la lire.
function nonLu(lu, avant) {
  if (lu !== null) return esc(euros(lu, 2));
  if (avant === null || avant === undefined || avant === '') return 'non rempli (voir les points ci-dessus)';
  if (mode() === 'ajouter') return `inchangé (${esc(euros(Number(avant) || 0, 2))}) : à compléter à la main`;
  return `vidé (l'ancienne valeur ${esc(euros(Number(avant) || 0, 2))} sera effacée : à saisir à la main)`;
}

function dessinerRecap() {
  const a = etat.analyse, d = store.dossier, an = d.annee;
  const nb = (n) => a.constats.filter((c) => c.niveau === n).length;
  const constats = NIVEAUX.flatMap(([n, cls, lib]) => a.constats.filter((c) => c.niveau === n)
    .map((c) => `<li class="emp-c"><span class="niveau ${cls}">${lib}</span><span>${esc(c.texte)}</span></li>`)).join('');

  // Colonnes : une liste au-dessus de chaque colonne de montants, et quelques lignes de l'année pour vérifier.
  const options = (r) => ['capital', 'interets', 'assurance', 'echeance', 'crd', 'autre', 'mixte', 'horsass', 'ignorer']
    .map((x) => `<option value="${x}" ${x === (r || 'ignorer') ? 'selected' : ''}>${esc(LIBELLE_ROLE[x])}</option>`).join('');
  const exemples = a.lignes.filter((l) => !l.total && l.date && l.date.a === an).slice(0, 3);
  const apercu = (exemples.length ? exemples : a.lignes.slice(0, 3)).map((l) => `<tr><th scope="row">${l.date ? esc(`${l.date.j ? String(l.date.j).padStart(2, '0') + '/' : ''}${String(l.date.m).padStart(2, '0')}/${l.date.a}`) : `ligne ${l.n}`}</th>${
    l.decalee !== undefined ? `<td colspan="${a.colonnes.length}" class="emp-illisible">Ligne ${l.n} : montants impossibles à aligner sur les colonnes</td>` : l.montants.map((v) => `<td class="num">${montant(v)}</td>`).join('')}</tr>`).join('');
  const titres = a.colonnes.map((c, k) => { const lib = titreLisible(c.libelle); return `<th scope="col"><label class="sr-only" for="emp-role-${k}">Colonne ${k + 1}${lib ? ` (${esc(lib)})` : ''}</label>${lib ? `<span class="emp-titre-col">${esc(lib)}</span>` : ''}<select id="emp-role-${k}" data-emp-role="${k}">${options(a.roles[k])}</select></th>`; }).join('');

  const debut = a.besoinDebut ? `<div class="emp-debut"><label for="emp-debut-m">Mois de la première ligne collée</label>
    <select id="emp-debut-m"><option value="">—</option>${MOIS_NOMS.map((m, i) => `<option value="${i + 1}" ${etat.debut && etat.debut.m === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>
    <select id="emp-debut-a" aria-label="Année de la première ligne">${Array.from({ length: 41 }, (_, i) => an - 30 + i).map((y) => `<option value="${y}" ${(etat.debut ? etat.debut.a : an) === y ? 'selected' : ''}>${y}</option>`).join('')}</select></div>` : '';

  let ecrit = '';
  if (a.ok && a.mois) {
    const props = propositions(a, d, mode());
    const tot = (k) => a.mois.reduce((s, m) => s + m[k], 0);
    const remplaces = mode() === 'remplacer' ? props.filter((p) => p.chemin.startsWith('emprunt.mois') && Number(p.avant)).length : 0;
    ecrit = `<h3>Ce qui sera écrit à l'étape 4${mode() === 'ajouter' ? ' (ajouté aux montants déjà saisis)' : ''}</h3>
    <div class="defile"><table class="grille emp-mois"><thead><tr><th scope="col">Mois ${an}</th><th scope="col" class="num">Capital remboursé</th><th scope="col" class="num">Intérêts</th><th scope="col" class="num">Assurance</th></tr></thead>
    <tbody>${a.mois.map((m, i) => `<tr${m.nb ? '' : ' class="emp-vide"'}><th scope="row">${MOIS_NOMS[i]}${m.nb > 1 ? ` <small>(${m.nb} échéances)</small>` : ''}</th><td class="num">${esc(euros(m.capital, 2))}</td><td class="num">${esc(euros(m.interets, 2))}</td><td class="num">${esc(euros(m.assurance, 2))}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td>Total</td><td class="num">${esc(euros(tot('capital'), 2))}</td><td class="num">${esc(euros(tot('interets'), 2))}</td><td class="num">${esc(euros(tot('assurance'), 2))}</td></tr></tfoot></table></div>
    <ul class="emp-autres">
      <li>Capital restant dû au 31/12/${an} selon la banque : <strong>${nonLu(a.crdFin, d.emprunt.crdBanque)}</strong></li>
      <li>Capital à rembourser en ${an + 1} (case 195) : <strong>${nonLu(a.rembN1, d.foyer.rembN1)}</strong></li>
    </ul>
    ${remplaces ? `<p class="encart jaune">${remplaces} montant${remplaces > 1 ? 's' : ''} déjà saisi${remplaces > 1 ? 's' : ''} à l'étape 4 ser${remplaces > 1 ? 'ont' : 'a'} remplacé${remplaces > 1 ? 's' : ''}. Vous pourrez annuler juste après.</p>` : ''}
    ${props.length ? '' : '<p class="encart">L\'étape 4 contient déjà exactement ces montants : rien ne changera.</p>'}`;
  }
  const lu = a.ok && nb('avertissement') ? `<label class="emp-lu"><input type="checkbox" id="emp-lu"> J'ai lu les points « À vérifier » et contrôlé sur le tableau de la banque.</label>` : '';
  const pourquoi = !a.ok ? `<p class="nl-erreur">Corrigez les points « À corriger » (texte ou colonnes) : rien ne sera écrit tant qu'il en reste.</p>` : '';

  $('#emp-contenu').innerHTML = `
    <p class="emp-resume">${a.ok ? (nb('avertissement') ? `Tableau lu, avec ${nb('avertissement')} point${nb('avertissement') > 1 ? 's' : ''} à vérifier.` : 'Tableau lu, tous les contrôles sont bons.') : `Tableau lu, mais ${nb('erreur')} point${nb('erreur') > 1 ? 's' : ''} à corriger avant de pouvoir valider.`}</p>
    <ul class="emp-constats">${constats}</ul>
    <h3>Colonnes reconnues</h3>
    <p class="aide">Vérifiez sur ces lignes que chaque colonne porte le bon nom ; corrigez-le dans la liste si besoin, la lecture se refait aussitôt.</p>
    ${debut}
    <div class="defile"><table class="grille emp-colonnes"><thead><tr><th scope="col">Date</th>${titres}</tr></thead><tbody>${apercu}</tbody></table></div>
    ${ecrit}${lu}${pourquoi}`;
  majValider();
}

function majValider() {
  const a = etat.analyse;
  const lu = $('#emp-lu');
  $('#emp-valider').disabled = !(a && a.ok && a.mois && (!lu || lu.checked));
}

function valider() {
  const a = etat.analyse;
  if (!a || !a.ok) return;
  if ($('#emp-lu') && !$('#emp-lu').checked) return;
  const m = mode();
  const props = propositions(a, store.dossier, m);
  if (!props.length) { dlg().close(); toast("L'étape 4 contenait déjà ces montants : rien n'a changé."); return; }
  if (!modifierMontants(props.map((p) => ({ chemin: p.chemin, apres: p.apres })))) {
    const p = document.createElement('p');
    p.className = 'nl-erreur';
    p.setAttribute('role', 'alert');
    p.textContent = "L'écriture a été refusée : rien n'a été changé. Saisissez les montants à la main et signalez-nous le problème.";
    $('#emp-contenu').append(p);
    return;
  }
  dlg().close();
  $('#emp-texte').value = ''; etat.texteLu = '';
  const dossier = store.dossier;
  const retour = props.map((p) => ({ chemin: p.chemin, apres: p.avant }));
  toast(`Étape 4 remplie depuis le tableau de la banque (${a.mois.filter((x) => x.nb).length} mois${m === 'ajouter' ? ', ajoutés' : ''}).`, {
    duree: 12000,
    action: { libelle: 'Annuler', fn: () => { if (store.dossier !== dossier) return toast('Un autre dossier est ouvert : rien n\'a été changé.'); if (modifierMontants(retour)) toast('Étape 4 remise comme avant.'); else toast("Impossible d'annuler : vérifiez l'étape 4."); } },
  });
}

// ---- événements
dlg().addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'emp-lire') lire();
  if (b.id === 'emp-retour') { montrer('collage'); $('#emp-coller').open = true; $('#emp-texte').focus(); }   // le texte lu reste là, pour le corriger
  if (b.id === 'emp-valider') valider();
});
dlg().addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'emp-fichier') { if (t.files[0]) lireFichier(t.files[0]); return; }
  if (t.id === 'emp-lu') return majValider();
  if (t.name === 'emp-mode') { if (!$('#emp-recap').hidden) lire(); return; }
  if (t.dataset.empRole !== undefined) {
    etat.roles = [...dlg().querySelectorAll('[data-emp-role]')].map((s) => (s.value === 'ignorer' ? null : s.value));
    return lire();
  }
  if (t.id === 'emp-debut-m' || t.id === 'emp-debut-a') {
    const m = Number($('#emp-debut-m').value), a = Number($('#emp-debut-a').value);
    etat.debut = m ? { m, a } : null;
    return lire();
  }
});
// Coller dans la zone lance la lecture aussitôt.
$('#emp-texte').addEventListener('paste', () => setTimeout(lire, 0));
// Glisser le fichier : partout dans la fenêtre, pour qu'un dépôt à côté n'ouvre pas le PDF à la place de l'appli.
for (const ev of ['dragenter', 'dragover', 'dragleave', 'drop']) dlg().addEventListener(ev, (e) => {
  if (![...(e.dataTransfer?.types || [])].includes('Files')) return;
  e.preventDefault();
  $('#emp-depot').classList.toggle('survol', ev === 'dragenter' || ev === 'dragover');
  if (ev === 'drop' && e.dataTransfer.files[0] && !$('#emp-collage').hidden) lireFichier(e.dataTransfer.files[0]);
});
dlg().addEventListener('close', () => { lectureEnCours++; attente(''); });
