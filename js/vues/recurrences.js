// Module « Récurrences » : ce qui revient chaque mois, chaque trimestre ou chaque année.
// Une carte par récurrence, une fenêtre pour l'ajouter ou la modifier (ouverte aussi depuis l'étape 5), puis la création des lignes.
import { pl } from '../mots.js';
import { entete, esc, euros, dateFr, nombrePourSaisie, lireNombre } from '../ui.js';
import { CATEGORIES, CAT } from '../categories.js';
import { libelleLogement } from '../logements.js';
import {
  JUSTIFS, CATEGORIES_EXCLUES, generer, probleme, numeroter, controler, ajouterRecurrence, modifierRecurrence, borner, estActive,
  textesGeneration,
} from '../recurrences.js';

// État propre à l'écran (non enregistré dans le dossier)
let limite = '';            // date limite choisie pour la création des lignes
let fen = null;             // fenêtre ouverte : { id ('' = ajout), b: valeurs, erreur, depart: valeurs à l'ouverture }

const aujourdhui = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
};

const GROUPES = [['produit', 'Recettes'], ['charge', 'Dépenses'], ['fiscal', 'Fonds ALUR'], ['immobilisation', 'Achat amortissable'], ['hors_resultat', 'Hors résultat']];
const optionsCategorie = (sel) => '<option value="">Choisir…</option>' + GROUPES.map(([t, lab]) => `<optgroup label="${lab}">`
  + CATEGORIES.filter((c) => c.type === t && (!CATEGORIES_EXCLUES.includes(c.id) || c.id === sel)).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.label)}</option>`).join('') + '</optgroup>').join('');
const majuscule = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const options = (liste, sel) => liste.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');

const FREQ = [['mensuelle', 'Tous les mois'], ['trimestrielle', 'Tous les trimestres'], ['semestrielle', 'Tous les six mois'], ['annuelle', 'Tous les ans'], ['dates', 'À des dates précises']];
const PAR = { mensuelle: 'par mois', trimestrielle: 'par trimestre', semestrielle: 'tous les six mois', annuelle: 'par an', dates: 'à chaque date' };

function carte(r, d) {
  const pb = probleme(r), actif = estActive(r);
  const quand = r.frequence === 'dates' ? `Le ${r.dates}` : r.debut ? `${FREQ.find(([v]) => v === r.frequence)?.[1] || ''} depuis le ${dateFr(r.debut)}` : '';
  return `<button type="button" class="bien-carte${pb ? ' a-corriger' : ''}${actif ? '' : ' en-pause'}" id="rec-${esc(r.id)}" data-action="recOuvrir" data-id="${esc(r.id)}" aria-haspopup="dialog">
    <span class="bien-nature">${esc(CAT[r.categorie]?.label || 'Catégorie à choisir')}</span><strong>${esc(r.libelle || 'Sans nom')}</strong>
    <span class="bien-chiffres"><span><small>${esc(PAR[r.frequence] || '')}</small>${r.variable ? 'Montant variable' : typeof r.montant === 'number' ? euros(r.montant, 2) : 'À compléter'}</span></span>
    ${quand ? `<span class="bien-note">${esc(quand)}${r.fin ? `, jusqu'au ${esc(dateFr(r.fin))}` : ''}</span>` : ''}
    ${d.logements.length > 1 ? `<span class="bien-note">${esc(r.logement ? libelleLogement(d, r.logement) : 'Logement à choisir')}</span>` : ''}
    <span class="bien-note">${r.jusqua ? `Lignes créées jusqu'au ${esc(dateFr(r.jusqua))}` : 'Aucune ligne créée'}</span>
    ${actif ? '' : '<span class="bien-alerte">En pause</span>'}
    ${pb ? `<span class="bien-alerte">${esc(majuscule(pb))}</span>` : ''}
    <span class="bien-modifier" aria-hidden="true">Modifier</span></button>`;
}

// ---------------------------------------------------------------- fenêtre d'une récurrence
const dialogue = () => document.getElementById('dlg-rec');
const tete = (titre) => `<div class="dlg-tete"><h2 id="t-rec" tabindex="-1">${esc(titre)}</h2><button type="button" class="dlg-fermer" data-action="recFermer" aria-label="Fermer">✕</button></div>`;
const case_ = (nom, label, corps, { aide = '', si = '' } = {}) => `<div class="champ"${si ? ` data-si="${si}"` : ''}><label for="ra-${nom}">${label}</label>${corps}${aide ? `<span class="aide">${aide}</span>` : ''}</div>`;

function formulaire(d) {
  const { b, id, erreur } = fen;
  const v = (k) => esc(b[k] ?? '');
  const r = id ? d.recurrences.find((x) => x.id === id) : null;
  const plus = b.fin || b.remarque || b.justif !== 'echeance' || b.active === false;
  return `${tete(id ? b.libelle || 'Votre récurrence' : 'Ajouter une récurrence')}
  <form id="form-rec" novalidate>
    <div class="champs champs-2">
      ${case_('libelle', 'Nom', `<input id="ra-libelle" name="libelle" value="${v('libelle')}" maxlength="200" placeholder="Ex. charges de copropriété">`, { aide: 'Il sera écrit sur chaque ligne, suivi du mois.' })}
      ${case_('categorie', 'Catégorie', `<select id="ra-categorie" name="categorie">${optionsCategorie(b.categorie)}</select>`)}
      ${case_('variable', 'Le montant', `<select id="ra-variable" name="variable">${options([['fixe', 'Toujours le même'], ['variable', 'Change à chaque fois']], b.variable ? 'variable' : 'fixe')}</select>`, { aide: 'S\'il change, la ligne est créée sans montant. Vous le complétez à l\'étape 5 quand la facture arrive.' })}
      ${case_('montant', 'Montant (€)', `<input id="ra-montant" name="montant" inputmode="decimal" class="nombre" maxlength="14" autocomplete="off" value="${v('montant')}">`, { si: 'fixe', aide: 'Toujours positif, pour une recette comme pour une dépense.' })}
      ${case_('frequence', 'Fréquence', `<select id="ra-frequence" name="frequence">${options(FREQ, b.frequence)}</select>`)}
      ${case_('debut', 'Première date', `<input id="ra-debut" name="debut" type="date" max="2099-12-31" value="${v('debut')}">`, { aide: 'La date du premier paiement. Les suivants tombent le même jour. Un 31 devient le dernier jour des mois plus courts.' })}
      ${case_('dates', 'Les dates', `<input id="ra-dates" name="dates" value="${v('dates')}" maxlength="300" placeholder="15/01, 15/07">`, { si: 'dates', aide: 'Jour et mois, séparés par des virgules. Elles reviennent chaque année.' })}
      ${d.logements.length > 1 ? case_('logement', 'Logement', `<select id="ra-logement" name="logement"><option value="">Choisir…</option>${options(d.logements.map((l) => [l.id, libelleLogement(d, l.id)]), b.logement)}</select>`) : ''}
    </div>
    <details class="bien-sortie" ${plus ? 'open' : ''}><summary>Plus d'options</summary><div class="champs champs-2">
      ${case_('fin', 'Dernière date (facultatif)', `<input id="ra-fin" name="fin" type="date" max="2099-12-31" value="${v('fin')}">`, { aide: 'Vide : elle continue sans fin.' })}
      ${case_('justif', 'Justificatif', `<select id="ra-justif" name="justif">${options(JUSTIFS, b.justif)}</select>`, { aide: '« Un par échéance » : une pièce à joindre à chaque ligne. « Un pour la période » : un seul document (contrat, échéancier) pour toutes les lignes. « Aucun » : les lignes sont marquées sans justificatif.' })}
      ${case_('lien', 'Nom du document', `<input id="ra-lien" name="lien" value="${v('lien')}" maxlength="500" placeholder="facultatif">`, { si: 'periode', aide: 'Il est recopié sur chaque ligne. Vous pourrez aussi le joindre plus tard, dans Justificatifs.' })}
      ${case_('remarque', 'Remarque', `<input id="ra-remarque" name="remarque" value="${v('remarque')}" maxlength="500">`)}
      ${id ? case_('active', 'État', `<select id="ra-active" name="active">${options([['oui', 'Active'], ['non', 'En pause']], b.active === false ? 'non' : 'oui')}</select>`, { aide: 'En pause, elle ne crée plus de lignes. Les dates passées pendant la pause sont sautées.' }) : ''}
    </div></details>
    ${r && r.jusqua ? `<p class="bien-calcul">Lignes déjà créées jusqu'au ${esc(dateFr(r.jusqua))} : elles ne changeront pas. <button type="button" class="lien-bouton" data-action="recManquantes">Chercher les lignes manquantes</button></p>` : ''}
    ${erreur ? `<p class="erreur" role="alert">${esc(erreur)}</p>` : ''}
    <div class="dlg-actions">${id ? '<button type="button" class="bouton petit danger bien-suppr" data-action="recSupprimer">Supprimer</button>' : '<button type="button" class="bouton" data-action="recFermer">Annuler</button>'}<button type="submit" class="bouton citron">${id ? 'Enregistrer' : 'Ajouter'}</button></div>
  </form>`;
}

/** Après l'ajout : créer tout de suite les lignes déjà dues, ou plus tard. Rien n'est écrit sans un clic. */
function proposition(d) {
  const { g } = fen, L = g.nouvelles;
  return `${tete(pl(g.total, 'ligne à créer', 'lignes à créer'))}
    <p>${esc(fen.b.libelle)} : l'appli peut noter ${g.total > 1 ? 'ces lignes' : 'cette ligne'} dans Recettes et dépenses, jusqu'au ${esc(dateFr(g.jusqua))}.</p>
    <ul class="apercu">${L.map((l) => `<li><span>${esc(dateFr(l.date))}</span><span>${l.montant === null ? 'montant à compléter' : euros(l.montant, 2)}</span></li>`).join('')}</ul>
    ${g.jusqua < `${d.annee}-12-31` ? '<p class="note">Les suivantes se créent dans Ma boîte à outils, Récurrences.</p>' : ''}
    <div class="dlg-actions"><button type="button" class="bouton" data-action="recFermer">Plus tard</button><button type="button" class="bouton citron" data-action="recCreer">${g.total > 1 ? `Créer les ${g.total} lignes` : 'Créer la ligne'}</button></div>`;
}

/** Montre seulement les cases utiles au choix fait : montant fixe, dates précises, document unique. */
function accorder(form) {
  const f = new FormData(form);
  const oui = { fixe: f.get('variable') !== 'variable', dates: f.get('frequence') === 'dates', periode: f.get('justif') === 'periode' };
  form.querySelectorAll('[data-si]').forEach((x) => { x.hidden = !oui[x.dataset.si]; });
}
const lire = (form) => {
  const f = Object.fromEntries(new FormData(form).entries());
  return { ...f, variable: f.variable === 'variable', active: f.active !== 'non' };
};
const change = () => {
  const form = document.getElementById('form-rec');
  return !!form && !!fen && JSON.stringify(lire(form)) !== fen.depart;
};

function dessiner(ctx, focus = '#ra-libelle') {
  const dlg = dialogue();
  if (!dlg.dataset.pret) {
    dlg.dataset.pret = '1';
    dlg.addEventListener('cancel', (e) => { if (!quitter()) e.preventDefault(); });
    dlg.addEventListener('close', () => {
      const id = fen?.id;
      fen = null;
      (document.querySelector(`#principal [data-action="recOuvrir"][data-id="${CSS.escape(id || '')}"]`) || document.querySelector('#principal [data-action="recAjouter"]'))?.focus();
    });
  }
  ctx.fenetre(dlg, fen.g ? proposition(ctx.dossier) : formulaire(ctx.dossier));
  const form = document.getElementById('form-rec');
  if (form) { accorder(form); fen.depart ??= JSON.stringify(lire(form)); }
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
  dlg.querySelector(focus)?.focus();
}
const quitter = () => !change() || confirm('Fermer sans enregistrer vos changements ?');

function ouvrir(ctx, r, depart = {}) {
  const d = ctx.dossier;
  fen = {
    id: r ? r.id : '', erreur: '',
    b: r ? { ...r, montant: r.variable ? '' : nombrePourSaisie(r.montant), active: estActive(r), justif: r.justif || 'echeance', frequence: r.frequence || 'mensuelle' }
      : { frequence: 'mensuelle', debut: `${d.annee}-01-01`, justif: 'echeance', ...depart },
  };
  dessiner(ctx, r ? '#t-rec' : '#ra-libelle');
}

/** Lignes dues d'une récurrence : la fenêtre les propose s'il y en a. Retourne leur nombre. */
function proposer(ctx, r, depuisDebut = false) {
  const jour = borner(ctx.dossier, aujourdhui());
  const g = generer(ctx.dossier, depuisDebut && r.jusqua > jour ? r.jusqua : jour, { seule: r.id, depuisDebut });
  if (g.total) { fen = { id: r.id, b: { libelle: r.libelle }, g, depuisDebut }; dessiner(ctx, '[data-action="recCreer"]'); }
  return g.total;
}

/** Ce qui manque, en clair. */
function manque(f, d) {
  const m = [f.libelle.trim() ? '' : 'le nom', f.categorie ? '' : 'la catégorie', f.variable || f.montant.trim() ? '' : 'le montant', f.debut ? '' : 'la première date',
    f.frequence !== 'dates' || f.dates.trim() ? '' : 'les dates', d.logements.length < 2 || f.logement ? '' : 'le logement'].filter(Boolean);
  return m.length ? `Il manque ${m.length > 1 ? `${m.slice(0, -1).join(', ')} et ${m.at(-1)}` : m[0]}.` : '';
}

function blocGeneration(d) {
  const lim = borner(d, limite || aujourdhui());
  const g = generer(d, lim);
  const parRec = g.resume.map((x) => `<li><strong>${esc(x.id)}</strong> · ${esc(textesGeneration.ligne(x))}
      ${x.dates.length ? `<span class="dates">${x.dates.map((s) => esc(dateFr(s))).join(', ')}</span>` : ''}</li>`).join('');
  const ign = g.ignorees.map((x) => `<li>${esc(textesGeneration.ignoree(x))}</li>`).join('');
  return `<section class="carte"><div class="carte-tete"><h2>Créer les lignes</h2></div><div class="carte-corps">
    <div class="champs limite">
      <div class="champ"><label for="rec-limite">Jusqu'au</label>
        <input id="rec-limite" type="date" value="${esc(lim)}" min="${d.annee}-01-01" max="${d.annee}-12-31">
        <span class="aide">Aujourd'hui par défaut, dans l'année ${d.annee}.</span></div>
    </div>
    <h3>Aperçu</h3>
    <p class="total">${esc(textesGeneration.apercu(g))}</p>
    ${parRec ? `<ul class="apercu">${parRec}</ul>` : ''}
    ${ign ? `<ul class="apercu ignorees">${ign}</ul>` : ''}
    <div class="boutons">
      <button type="button" class="bouton plein" id="rec-creer" data-action="recGenerer" data-limite="${esc(lim)}" ${g.total ? '' : 'disabled'}>${g.total ? `Créer ${pl(g.total, 'ligne', 'lignes')} dans le journal` : 'Rien à créer'}</button>
      <button type="button" class="bouton" data-etape="5">Voir le journal</button>
    </div>
  </div></section>`;
}

export default {
  id: 'recurrences',
  titre: "Récurrences",
  sous: "ce qui revient chaque mois",
  icone: '↻',

  /** Changement de dossier : la fenêtre et la date limite ne suivent pas. */
  reinitialiser() { limite = ''; fen = null; const dlg = dialogue(); if (dlg?.open) dlg.close(); },

  rendre(ctx) {
    const d = ctx.dossier;
    d.recurrences = d.recurrences || [];
    numeroter(d);
    controler(d);
    const recs = d.recurrences;
    const nbKO = recs.filter((r) => probleme(r)).length;
    return entete('Outils', 'Récurrences', "Notez une fois ce qui revient à date fixe : loyer, charges, assurance, abonnements. L'appli crée ensuite les lignes du journal pour vous.")
      + `<div class="m-recurrences">
      ${nbKO ? `<div class="etat a_revoir"><span>${pl(nbKO, 'récurrence', 'récurrences')} à corriger : rien ne sera créé pour ${nbKO > 1 ? 'elles' : 'elle'}. Ouvrez ${nbKO > 1 ? 'les cartes signalées' : 'la carte signalée'}.</span></div>` : ''}
      <section class="carte"><div class="carte-tete"><h2>Vos récurrences</h2><button type="button" class="bouton plein" id="rec-ajouter" data-action="recAjouter">+ Ajouter une récurrence</button></div>
        <div class="carte-corps">${recs.length ? `<div class="biens">${recs.map((r) => carte(r, d)).join('')}</div>`
        : '<p class="vide">Aucune récurrence pour l\'instant. Pour le loyer et les charges, <button type="button" class="lien-bouton" data-vue="reglages">remplissez le bail</button> : elles se créent toutes seules.</p>'}</div>
      </section>
      ${recs.length ? blocGeneration(d) : ''}
    </div>`;
  },

  aside() {
    return `<div class="m-recurrences aside-rec"><div class="pourquoi"><h3>Créer les lignes</h3><p>L'appli crée les lignes du journal jusqu'à la date choisie. Si vous recommencez, elle ne fait pas de doublon.</p></div>
    <div class="encart"><h3>Un cas particulier ?</h3><p class="note">Loyer qui change en cours d'année, mois offert, bail qui s'arrête : ouvrez la carte et changez le montant ou la dernière date avant de créer les lignes, ou corrigez la ligne à l'étape 5.</p></div></div>`;
  },

  actions: {
    recAjouter(b, ctx) { ouvrir(ctx, null); },
    // Étape 4 : assurance du prêt payée à part. Un échéancier par an : un seul justificatif pour la période.
    recAssurancePret(b, ctx) { ouvrir(ctx, null, { libelle: 'Assurance du prêt', categorie: 'assurance_pret', justif: 'periode' }); },
    recOuvrir(b, ctx) {
      const r = ctx.dossier.recurrences.find((x) => x.id === b.dataset.id);
      if (r) ouvrir(ctx, r);
    },
    recFermer() { if (quitter()) dialogue().close(); },
    recManquantes(b, ctx) {
      const r = ctx.dossier.recurrences.find((x) => x.id === fen?.id);
      if (!r || !quitter()) return;
      if (!proposer(ctx, r, true)) ctx.toast('Aucune ligne ne manque.');
    },
    recCreer(b, ctx) {
      if (!fen?.g) return;
      const g = generer(ctx.dossier, fen.g.jusqua, { ecrire: true, uid: ctx.uid, seule: fen.id, depuisDebut: fen.depuisDebut });
      const vides = g.nouvelles.some((l) => l.montant === null);
      ctx.changer();
      dialogue().close();
      ctx.toast(`${pl(g.total, 'ligne créée', 'lignes créées')} dans Recettes et dépenses.${vides ? ' Montants à compléter.' : ''}`);
    },
    recSupprimer(b, ctx) {
      const d = ctx.dossier;
      const r = d.recurrences.find((x) => x.id === fen?.id);
      if (!r) return;
      if (!confirm(`Supprimer la récurrence${r.libelle ? ' « ' + r.libelle + ' »' : ''} ? Les lignes déjà créées restent dans le journal.`)) return;
      d.recurrences = d.recurrences.filter((x) => x !== r);
      ctx.changer();
      dialogue().close();
      ctx.toast('Récurrence supprimée.');
    },
    recGenerer(b, ctx) {
      // Date changée juste avant ce clic : le bouton annonçait encore l'ancien nombre. On montre le nouveau avant de créer.
      if (borner(ctx.dossier, limite || aujourdhui()) !== b.dataset.limite) { ctx.rendre(); ctx.toast('La date a changé : vérifiez le nouveau nombre de lignes, puis cliquez de nouveau.'); return; }
      const g = generer(ctx.dossier, b.dataset.limite, { ecrire: true, uid: ctx.uid });
      ctx.toast(textesGeneration.fait(g));
      ctx.changer();
    },
  },

  onChange(el, ctx) {
    if (el.id === 'rec-limite') { limite = el.value; ctx.dessinerBientot(); return true; }
    // Une récurrence ne se modifie que par sa fenêtre, après contrôle : aucune case ne l'écrit directement.
    if (String(el.dataset?.bind || '').startsWith('recurrences#')) return true;
    const form = el.closest?.('#form-rec');
    if (!form) return false;
    accorder(form);
    return true;
  },

  onSubmit(form, ctx) {
    if (form.id !== 'form-rec' || !fen) return false;
    const d = ctx.dossier, f = lire(form), id = fen.id;
    const avant = id ? { ...d.recurrences.find((x) => x.id === id) } : null;
    // Une case masquée ne compte pas : un reste de saisie ne doit ni bloquer, ni être enregistré.
    if (f.variable) f.montant = '';
    if (f.frequence !== 'dates') f.dates = '';
    if (f.justif !== 'periode') f.lien = '';
    const illisible = !f.variable && typeof lireNombre(f.montant) === 'string';
    const m = illisible ? `« ${f.montant.slice(0, 30)} » n'est pas un montant : tapez des chiffres, par exemple 1 550,50.` : manque(f, d);
    const res = m ? { ok: false, erreur: m } : id ? modifierRecurrence(d, id, f) : ajouterRecurrence(d, f);
    if (!res.ok) {
      fen.b = { ...f }; fen.erreur = res.erreur;
      dessiner(ctx, '#t-rec');
      document.querySelector('#form-rec [role="alert"]')?.scrollIntoView({ block: 'nearest' });
      return true;
    }
    ctx.changer();
    // Première date avancée : les lignes plus anciennes manquent, l'appli les propose au lieu de les oublier en silence.
    const plusTot = !!avant && !!avant.jusqua && res.rec.debut < avant.debut;
    ctx.toast(id ? `Récurrence modifiée.${avant.jusqua ? ' Les lignes déjà créées ne changent pas.' : ''}` : 'Récurrence ajoutée.');
    if (id && !plusTot) { dialogue().close(); return true; }
    if (!proposer(ctx, res.rec, plusTot)) {
      fen.id = res.rec.id;
      dialogue().close();
      if (!id) ctx.toast(`Récurrence ajoutée. Aucune ligne à créer pour l'instant : la première est prévue ${res.rec.frequence === 'dates' ? 'à la prochaine date' : `le ${dateFr(res.rec.debut)}`}.`);
    }
    return true;
  },
};
