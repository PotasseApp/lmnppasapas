// Module « Accueil » : tableau de bord, reproduction de l'onglet Accueil du classeur de référence.
import { esc, euros } from '../ui.js';
import { etatDossier } from '../engine.js';

const ETAPES = [
  [1, 'Votre bien'], [2, "Reprise de l'an dernier"], [3, 'Recettes et dépenses'], [4, "L'emprunt"],
  [5, 'Biens amortis'], [6, 'Vérifications'], [7, 'Liasse à recopier'],
];

// Même règle que js/app.js (etapeFaite), qui ne l'exporte pas.
const cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
function etapeFaite(n, d, r) {
  const nbAlertes = (e) => r.controles.filter((c) => c.etape === e && c.niveau === 'alerte').length;
  switch (n) {
    case 1: return !!(d.bien.nom && d.annee);
    case 2: return r.valeurs.ecart_ouv === 0 && Number(d.reprise.brut) > 0 && nbAlertes(2) === 0;
    case 3: return d.journal.length > 0 && nbAlertes(3) === 0;
    case 4: return d.journal.length > 0 && (!(Number(d.reprise.emprunt) > 0) || d.emprunt.mois.every((m) => m.capital !== null && m.capital !== ''));
    case 5: return d.immos.length > 0 && nbAlertes(5) === 0;
    case 6: return d.journal.length > 0 && etatDossier(r.controles) !== 'bloquant';
    case 7: return r.liasse.length > 0 && r.liasse.every((l) => d.liasseFaites[cleLiasse(l)]);
    default: return false;
  }
}

const vide = (x) => x === null || x === undefined || x === '';
const entier = (n) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0));

/** Compteurs de « Où en est la saisie ? » (mêmes formules que le classeur). */
export function compteurs(d, r) {
  const v = r.valeurs;
  return {
    loyers: v.moisLoyer,
    echeances: d.emprunt.mois.filter((m) => !vide(m.capital) && Number.isFinite(Number(m.capital))).length,
    taxeFonciere: v.totCat.taxe_fonciere,
    cfe: v.c243,
    pno: v.totCat.pno,
    // Journal : montant renseigné, justificatif vide (toutes les lignes, comme le classeur)
    sansJustif: d.journal.filter((l) => !vide(l.montant) && !l.justificatif).length,
    // Journal : catégorie renseignée, montant vide, ligne de l'exercice (ou sans date)
    aCompleter: r.lignes.filter((l) => l.categorie && vide(l.montant) && (!l.d || l.dansExercice)).length,
  };
}

const LIB_ETAT = { pret: 'PRÊT', a_revoir: 'À REVOIR', bloquant: 'BLOQUANT' };
const PHRASE_ETAT = {
  pret: 'Tous les contrôles sont bons : vous pouvez déclarer.',
  a_revoir: 'Quelques points sont à relire. Ils peuvent être normaux.',
  bloquant: 'Une alerte doit être corrigée avant de déclarer.',
};

function ligneSaisie(label, valeur, fait, cible) {
  return `<li class="${fait ? 'fait' : 'a-faire'}"><span class="marque" aria-hidden="true">${fait ? '✓' : ''}</span>
    <span class="lib">${esc(label)}</span><span class="val">${esc(valeur)}<span class="sr-only">${fait ? ' (fait)' : ' (à faire)'}</span></span>
    ${cible ? `<button type="button" class="bouton petit" data-${cible[0]}="${cible[1]}" aria-label="${esc(label)} : y aller">Voir</button>` : '<span></span>'}</li>`;
}

export default {
  id: 'accueil',
  titre: "Accueil",
  sous: "tableau de bord",
  icone: '⌂',
  rendre(ctx) {
    const d = ctx.dossier, r = ctx.resultat, v = r.valeurs;
    const etat = etatDossier(r.controles);
    const nb = (n) => r.controles.filter((c) => c.niveau === n).length;
    const k = compteurs(d, r);
    const seuil = Number(d.foyer.seuilLMP) || 23000;
    const pct = Math.round((v.recettes / seuil) * 100);
    const charges = v.c242 + v.c244 + v.c294;
    const faites = ETAPES.map(([n]) => etapeFaite(n, d, r));
    const prochaine = ETAPES.find(([n]) => !faites[n - 1]);
    const aEmprunt = Number(d.reprise.emprunt) > 0 || k.echeances > 0;

    const sous = [`Exercice ${d.annee}`, d.bien.nom, 'Réel simplifié — LMNP'].filter(Boolean).map(esc).join('<span aria-hidden="true"> · </span>');

    return `<div class="m-accueil">
    <div class="bandeau-titre"><p class="sur-titre">Tableau de bord</p><h1>Comptabilité LMNP${d.bien.adresse ? ` <span class="adresse">${esc(d.bien.adresse)}</span>` : ''}</h1><p class="sous-titre">${sous}</p></div>

    ${prochaine ? `<section class="prochaine" aria-labelledby="t-prochaine">
      <div><p class="sur">Prochaine étape conseillée</p><h2 id="t-prochaine">Étape ${prochaine[0]} : ${esc(prochaine[1])}</h2>
      <p>${faites.filter(Boolean).length} étape(s) sur 7 terminée(s).</p></div>
      <button type="button" class="bouton citron" data-etape="${prochaine[0]}">Reprendre à l'étape ${prochaine[0]}</button></section>`
      : `<section class="prochaine finie" aria-labelledby="t-prochaine"><div><p class="sur">Les 7 étapes sont terminées</p><h2 id="t-prochaine">Votre liasse ${d.annee} est recopiée</h2><p>Gardez le certificat de dépôt. L'année close, créez le dossier ${d.annee + 1}.</p></div>
      <button type="button" class="bouton citron" data-vue="annee">Préparer ${d.annee + 1}</button></section>`}

    <div class="tuiles" role="list">
      <div class="tuile" role="listitem"><p>Recettes de l'année</p><strong>${euros(v.recettes)}</strong><span class="det">${pct} % du seuil LMP (${entier(seuil)} €)</span></div>
      <div class="tuile" role="listitem"><p>Charges hors amortissements</p><strong>${euros(charges)}</strong><span class="det">dont intérêts d'emprunt : ${euros(v.c294)}</span></div>
      <div class="tuile" role="listitem"><p>Amortissements</p><strong>${euros(v.c254)}</strong><span class="det">déduits cette année : ${euros(v.dot_ded)}</span></div>
      <div class="tuile resultat ${v.rf < 0 ? 'deficit' : ''}" role="listitem"><p>Résultat fiscal</p><strong>${euros(v.rf)}</strong><span class="det">${v.rf < 0 ? 'déficit reportable' : 'bénéfice imposable'}</span></div>
    </div>

    <section class="carte" aria-labelledby="t-etat"><div class="carte-tete"><h2 id="t-etat">État du dossier</h2></div>
      <div class="carte-corps">
        <div class="etat ${etat}"><span class="gros">${LIB_ETAT[etat]}</span><span>${nb('alerte')} alerte(s) · ${nb('verifier')} point(s) à vérifier · ${nb('ok')} contrôle(s) OK</span></div>
        <p class="note">${PHRASE_ETAT[etat]} Le détail de chaque point est à l'étape 6.</p>
        <button type="button" class="bouton" data-etape="6">Voir les vérifications</button>
      </div></section>

    <section class="carte" aria-labelledby="t-actions"><div class="carte-tete"><h2 id="t-actions">Actions</h2></div>
      <div class="carte-corps actions">
        <button type="button" class="bouton plein" data-etape="${prochaine ? prochaine[0] : 7}">Continuer la saisie</button>
        <button type="button" class="bouton" data-vue="recurrences">Générer les écritures</button>
        <button type="button" class="bouton" data-vue="justificatifs">Joindre les justificatifs</button>
        <button type="button" class="bouton" data-vue="reglages">Réglages de la location</button>
        <button type="button" class="bouton" data-vue="formulaires">Exporter le PDF</button>
        <button type="button" class="bouton" data-vue="annee">Créer le dossier de l'année suivante</button>
      </div></section>

    <div class="deux">
    <section class="carte" aria-labelledby="t-saisie"><div class="carte-tete"><h2 id="t-saisie">Où en est la saisie ?</h2></div>
      <ul class="saisie">
        ${ligneSaisie('Loyers saisis', `${k.loyers} mois / 12`, k.loyers >= 12, ['etape', 3])}
        ${ligneSaisie("Échéances d'emprunt saisies", aEmprunt ? `${k.echeances} / 12` : 'pas d’emprunt', !aEmprunt || k.echeances >= 12, ['etape', 4])}
        ${ligneSaisie('Taxe foncière', k.taxeFonciere > 0 ? euros(k.taxeFonciere) : 'à saisir (septembre-octobre)', k.taxeFonciere > 0, ['etape', 3])}
        ${ligneSaisie('CFE', k.cfe > 0 ? euros(k.cfe) : 'à saisir (novembre-décembre)', k.cfe > 0, ['etape', 3])}
        ${ligneSaisie('Assurance propriétaire non occupant', k.pno > 0 ? euros(k.pno) : 'à saisir', k.pno > 0, ['etape', 3])}
        ${ligneSaisie('Lignes sans justificatif', `${k.sansJustif} ligne(s)`, k.sansJustif === 0, ['vue', 'justificatifs'])}
        ${ligneSaisie('Montants à compléter', `${k.aCompleter} ligne(s)`, k.aCompleter === 0, ['etape', 3])}
      </ul></section>

    <section class="carte" aria-labelledby="t-cal"><div class="carte-tete"><h2 id="t-cal">Calendrier</h2></div>
      <dl class="calendrier">
        <div><dt>Chaque mois</dt><dd>Générer les écritures (écran Récurrences), compléter les montants variables, joindre les factures. Recopier la ligne du mois de l'emprunt.</dd></div>
        <div><dt>Sept. – oct.</dt><dd>Taxe foncière : saisir le montant total de l'avis.</dd></div>
        <div><dt>Nov. – 15 déc.</dt><dd>CFE : avis dans l'espace professionnel impots.gouv.fr. Payer, puis saisir.</dd></div>
        <div><dt>Janvier</dt><dd>Clôture : relire les vérifications (étape 6), mettre à jour les réglages, exporter le PDF.</dd></div>
        <div><dt>Avril – mai</dt><dd>Déclarer la liasse en ligne (étape 7), puis la reporter sur la déclaration de revenus.</dd></div>
        <div><dt>Ensuite</dt><dd>Créer le dossier de l'année suivante (écran Année suivante).</dd></div>
      </dl></section>
    </div>
    </div>`;
  },
  aside(ctx) {
    return `<div class="pourquoi"><h3>Comment ça marche ?</h3><p>Suivez les 7 étapes dans l'ordre. L'appli calcule tout au fur et à mesure.</p><p>Au printemps, l'étape 7 vous donne chaque case de la liasse à recopier sur impots.gouv.fr.</p></div>`;
  },
};
