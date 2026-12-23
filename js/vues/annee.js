// Écran « Année suivante » : créer le dossier N+1 et mettre à jour ses soldes d'ouverture.
// Reprend les fonctions « Créer le fichier de l'année suivante » et « Mettre à jour les soldes d'ouverture » du classeur.
import { pl } from '../mots.js';
import { entete, esc, euros, dateFr } from '../ui.js';
import { coffreActuel, lireFichierDossier, texteFichier } from '../store.js';
import { calculer, etatDossier } from '../engine.js';
import {
  REPRISE, soldesCloture, avertissementsCreation, construireAnneeSuivante, controleOuverture,
  changementsOuverture, appliquerSoldes, biensNonRattaches, nomFichier, aujourdhui,
} from '../annee.js';

// État de l'écran (non enregistré dans le dossier)
let cree = null;        // { dossier, nom, fichier, ecart } : dossier N+1 qui vient d'être enregistré
let maj = null;         // { soldes, changements, nonRattaches, nom } : mise à jour en attente de confirmation
let message = null;     // { type: 'pret'|'a_revoir'|'bloquant', texte }

const TYPES = [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp'] } }];

/** Nom du fichier N+1 : celui du dossier courant avec l'année changée, sinon le nom par défaut. */
function nomSuivant(ctx, d1) {
  const n = ctx.store.nomFichier, a = String(ctx.dossier.annee);
  if (n && n.includes(a)) return n.split(a).join(String(d1.annee)).replace(/\.json$/i, '.lmnp');
  return nomFichier(d1);
}

async function enregistrerNouveau(dossier, nom) {
  // Même protection que le dossier ouvert : avec un mot de passe, le nouveau fichier garde le même.
  if ('showSaveFilePicker' in window) {
    try {
      const fichier = await window.showSaveFilePicker({ suggestedName: nom, types: TYPES });
      const texte = await texteFichier(dossier);
      const w = await fichier.createWritable();
      await w.write(texte);
      await w.close();
      return { fichier, nom: fichier.name };
    } catch (e) {
      if (e && e.name === 'AbortError') return null;
      // sinon : repli sur le téléchargement
    }
  }
  const url = URL.createObjectURL(new Blob([await texteFichier(dossier)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { fichier: null, nom };
}

async function lireDossierPrecedent(file, ctx) {
  // Même lecteur que « Ouvrir un dossier » : limite de 5 Mo et lecture stricte.
  const { dossier: prec } = await lireFichierDossier(file);
  const attendu = Number(ctx.dossier.annee) - 1;
  if (Number(prec.annee) !== attendu) throw new Error(`Ce dossier est celui de ${prec.annee}. Choisissez le dossier ${attendu}, l'année juste avant celle-ci.`);
  const r = calculer(prec);
  const soldes = soldesCloture(prec, r);
  maj = { soldes, changements: changementsOuverture(ctx.dossier, soldes), nonRattaches: biensNonRattaches(ctx.dossier, soldes), nom: file.name, etat: etatDossier(r.controles) };
  message = null;
  ctx.rendre();
}

const montant = (x) => euros(x, Number.isInteger(Math.round(x * 100) / 100) ? 0 : 2);
const LIB_ETAT = { pret: 'PRÊT', a_revoir: 'À REVOIR', bloquant: 'BLOQUANT' };

function carteCreation(ctx) {
  const d = ctx.dossier, r = ctx.resultat;
  const s = soldesCloture(d, r);
  const av = avertissementsCreation(d, r);
  const etat = etatDossier(r.controles);
  return `<section class="carte" aria-labelledby="t-creer"><div class="carte-tete"><h2 id="t-creer">Créer le dossier ${d.annee + 1}</h2>
      <span class="etat-mini ${etat}">Dossier ${d.annee} : ${LIB_ETAT[etat]}</span></div>
    <div class="carte-corps">
      <p>L'appli prépare un nouveau fichier pour ${d.annee + 1}. Votre dossier ${d.annee} reste tel quel.</p>
      <div class="deux">
        <div><h3>Ce qui est repris</h3>
          <table class="grille soldes"><caption class="sr-only">Soldes de clôture ${d.annee} repris au 1er janvier ${d.annee + 1}</caption>
          <tbody>${REPRISE.map((x) => `<tr><th scope="row">${esc(x.label)}</th><td class="num">${euros(s.reprise[x.cle])}</td></tr>`).join('')}</tbody></table>
          <ul class="liste">
            <li>Vos biens amortis : le cumul au 31 décembre devient le cumul au 1er janvier.</li>
            <li>Votre bien, votre locataire et votre bail et vos revenus du foyer.</li>
            <li>Vos récurrences (charges qui reviennent).</li>
          </ul></div>
        <div><h3>Ce qui repart à zéro</h3>
          <ul class="liste">
            <li>Le journal des recettes et dépenses.</li>
            <li>Les 12 lignes de l'emprunt et le capital restant dû selon la banque.</li>
            <li>Le capital à rembourser l'an prochain.</li>
            <li>Les cases de la liasse cochées.</li>
            <li>Dans les récurrences : la date « générée jusqu'au » et le lien du justificatif.</li>
          </ul></div>
      </div>
      ${av.length ? `<div class="etat a_revoir avert"><span>${av.map(esc).join('<br>')}</span></div>` : ''}
      ${s.ecart !== 0 ? `<div class="etat bloquant avert"><span>Le bilan ${d.annee} n'est pas équilibré (écart de ${euros(s.ecart)}). Le bilan d'ouverture ${d.annee + 1} ne le sera pas non plus.</span></div>` : ''}
      ${ctx.store.modifie ? `<p class="note">Votre dossier ${d.annee} a des modifications non enregistrées. Enregistrez-le d'abord.</p>` : ''}
      <div class="boutons">
        ${ctx.store.modifie ? `<button type="button" class="bouton" data-action="annee-enregistrer">Enregistrer le dossier ${d.annee}</button>` : ''}
        <button type="button" class="bouton plein" data-action="annee-creer">Créer le dossier ${d.annee + 1}</button>
      </div>
    </div></section>`;
}

function carteCree() {
  if (!cree) return '';
  const ok = cree.ecart === 0;
  return `<section class="carte cree" aria-labelledby="t-cree" role="status"><div class="carte-tete"><h2 id="t-cree">Dossier ${cree.dossier.annee} enregistré</h2></div>
    <div class="carte-corps">
      <p>Fichier : <strong>${esc(cree.nom)}</strong>${cree.fichier ? '' : ' (dans vos téléchargements)'}.</p>
      <div class="etat ${ok ? 'pret' : 'bloquant'} avert"><span>${ok ? `Bilan d'ouverture ${cree.dossier.annee} équilibré.` : `Écart de ${euros(cree.ecart)} dans le bilan d'ouverture ${cree.dossier.annee}. Corrigez le dossier ${cree.dossier.annee - 1}, puis utilisez « Mettre à jour les soldes d'ouverture ». Si l'écart persiste, faites-vous accompagner.`}</span></div>
      <div class="boutons"><button type="button" class="bouton citron" data-action="annee-ouvrir">Ouvrir le dossier ${cree.dossier.annee}</button>
      <button type="button" class="bouton" data-action="annee-fermer">Rester sur ce dossier</button></div>
    </div></section>`;
}

function carteMaj(ctx) {
  const d = ctx.dossier, src = d.source || {};
  const lien = src.annee
    ? `<p>Soldes repris du dossier <strong>${esc(src.annee)}</strong>${src.date ? ` le <strong>${esc(dateFr(src.date))}</strong>` : ''}.</p>`
    : `<p>Ce dossier n'a pas été créé à partir d'un dossier ${d.annee - 1}.</p>`;
  let detail = '';
  if (maj) {
    const ch = maj.changements;
    detail = `<div class="maj" aria-live="polite"><h3>Dossier ${maj.soldes.annee} lu : ${esc(maj.nom)}</h3>
      ${maj.etat === 'bloquant' ? `<div class="etat bloquant avert"><span>Ce dossier ${maj.soldes.annee} est encore BLOQUANT : ses soldes risquent d'être faux.</span></div>` : ''}
      ${maj.nonRattaches.length ? `<div class="etat a_revoir avert"><span>${pl(maj.nonRattaches.length, 'bien de ce dossier introuvable', 'biens de ce dossier introuvables')} dans le dossier ${maj.soldes.annee} : leur cumul n'est pas modifié (${maj.nonRattaches.map((i) => esc(i.designation || 'sans nom')).join(', ')}).</span></div>` : ''}
      ${ch.length ? `<div class="defile"><table class="grille"><caption class="sr-only">Changements proposés</caption><thead><tr><th scope="col">Solde</th><th scope="col" class="num">Actuel</th><th scope="col" class="num">Nouveau</th></tr></thead>
        <tbody>${ch.map((c) => `<tr><th scope="row">${esc(c.label)}</th><td class="num">${montant(c.avant)}</td><td class="num">${montant(c.apres)}</td></tr>`).join('')}</tbody></table></div>
        <div class="boutons"><button type="button" class="bouton plein" data-action="annee-appliquer">Appliquer ${pl(ch.length, 'changement', 'changements')}</button><button type="button" class="bouton" data-action="annee-annuler">Annuler</button></div>`
      : `<p>Les soldes d'ouverture sont déjà à jour : rien à changer.</p><div class="boutons"><button type="button" class="bouton" data-action="annee-annuler">Fermer</button></div>`}
    </div>`;
  }
  return `<section class="carte" aria-labelledby="t-maj"><div class="carte-tete"><h2 id="t-maj">Mettre à jour les soldes d'ouverture</h2></div>
    <div class="carte-corps">
      ${lien}
      <p>Vous avez corrigé le dossier ${d.annee - 1} après avoir créé celui-ci ? Choisissez le fichier ${d.annee - 1} : l'appli recalcule ses soldes de clôture et vous montre ce qui change avant de remplacer quoi que ce soit.</p>
      <div class="boutons"><button type="button" class="bouton" data-action="annee-choisir">Choisir le dossier ${d.annee - 1}</button></div>
      <label class="sr-only" for="annee-fichier-prec">Dossier ${d.annee - 1}</label>
      <input type="file" id="annee-fichier-prec" accept=".lmnp,.json,application/json" hidden>
      ${detail}
    </div></section>`;
}

export default {
  id: 'annee',
  titre: "Année suivante",
  sous: "reprise des soldes",
  icone: '→',
  /** Changement de dossier : rien de l'ancien ne reste à l'écran. */
  reinitialiser() { cree = null; maj = null; message = null; },
  rendre(ctx) {
    return `<div class="m-annee">` + entete('Outils', 'Année suivante', "Une comptabilité se continue d'une année sur l'autre. Une fois l'année close, l'appli crée le dossier suivant avec les bons chiffres de départ.")
      + (message ? `<div class="etat ${message.type}" role="status"><span>${esc(message.texte)}</span></div>` : '')
      + carteCree() + carteCreation(ctx) + carteMaj(ctx) + `</div>`;
  },
  aside(ctx) {
    return `<div class="pourquoi"><h3>Quand le faire ?</h3><p>Après la clôture de l'année, en janvier, ou après avoir déposé la liasse au printemps.</p><p>Si vous corrigez ensuite l'ancien dossier, mettez à jour les soldes d'ouverture du nouveau.</p></div>
      <div class="encart"><h3>Deux fichiers, deux années</h3><p>Chaque année a son propre fichier .lmnp. Gardez-les tous : ils servent de justificatif pendant 6 ans.</p></div>`;
  },
  actions: {
    'annee-enregistrer': async (b, ctx) => { if (await ctx.enregistrer()) ctx.toast('Dossier enregistré sur votre ordinateur.'); },
    'annee-creer': async (b, ctx) => {
      const d = ctx.dossier, r = ctx.resultat;
      const av = avertissementsCreation(d, r);
      if (av.length && !confirm(av.join('\n\n') + `\n\nCréer quand même le dossier ${d.annee + 1} ?`)) return;
      const d1 = construireAnneeSuivante(d, { date: aujourdhui(), resultat: r });
      const res = await enregistrerNouveau(d1, nomSuivant(ctx, d1));
      if (!res) return;
      cree = { dossier: d1, nom: res.nom, fichier: res.fichier, protege: coffreActuel(), ecart: controleOuverture(d1) };
      message = null;
      ctx.toast(`Dossier ${d1.annee} enregistré.`);
      ctx.rendre();
    },
    'annee-ouvrir': (b, ctx) => {
      if (!cree) return;
      if (ctx.store.modifie && !confirm(`Votre dossier ${ctx.dossier.annee} a des modifications non enregistrées. Ouvrir le dossier ${cree.dossier.annee} quand même ?`)) return;
      const c = cree;
      cree = null;
      ctx.remplacer(c.dossier, { fichier: c.fichier, nomFichier: c.nom, protege: c.protege });
      ctx.toast(`Dossier ${c.dossier.annee} ouvert.`);
      ctx.aller('accueil');
    },
    'annee-fermer': (b, ctx) => { cree = null; ctx.rendre(); },
    'annee-choisir': async (b, ctx) => {
      let file = null;
      if ('showOpenFilePicker' in window) {
        try {
          const [h] = await window.showOpenFilePicker({ types: [{ description: 'Dossier LMNP pas à pas', accept: { 'application/json': ['.lmnp', '.json'] } }] });
          file = await h.getFile();
        } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      if (!file) return document.getElementById('annee-fichier-prec')?.click();
      try { await lireDossierPrecedent(file, ctx); } catch (e) { maj = null; message = { type: 'bloquant', texte: e.message }; ctx.rendre(); }
    },
    'annee-appliquer': (b, ctx) => {
      if (!maj) return;
      // Sûreté : des soldes lus pour une autre année ne s'appliquent jamais à ce dossier.
      if (Number(maj.soldes.annee) !== Number(ctx.dossier.annee) - 1) { maj = null; message = { type: 'bloquant', texte: `Ces soldes ne sont pas ceux de ${ctx.dossier.annee - 1} : choisissez de nouveau le dossier ${ctx.dossier.annee - 1}.` }; return ctx.rendre(); }
      const n = maj.changements.length;
      const nouveau = appliquerSoldes(ctx.dossier, maj.soldes, aujourdhui());
      Object.assign(ctx.dossier, nouveau);
      maj = null;
      const { ecart_ouv: ecart, ouv_ok: ok } = calculer(ctx.dossier).valeurs;
      message = ok
        ? { type: 'pret', texte: `${pl(n, 'solde', 'soldes')} mis à jour. Bilan d'ouverture équilibré. Pensez à enregistrer.` }
        : { type: 'bloquant', texte: `${pl(n, 'solde', 'soldes')} mis à jour, mais le bilan d'ouverture a un écart de ${euros(ecart)}. Vérifiez le dossier ${ctx.dossier.annee - 1} ; si l'écart persiste, faites-vous accompagner.` };
      ctx.changer();
    },
    'annee-annuler': (b, ctx) => { maj = null; ctx.rendre(); },
  },
  onChange(el, ctx) {
    if (el.id !== 'annee-fichier-prec') return false;
    const f = el.files && el.files[0];
    el.value = '';
    if (f) lireDossierPrecedent(f, ctx).catch((e) => { maj = null; message = { type: 'bloquant', texte: e.message }; ctx.rendre(); });
    return true;
  },
};
