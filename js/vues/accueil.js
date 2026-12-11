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

const OUTILS = [
  ['quittances', 'Quittances', 'Préparer et envoyer'],
  ['recurrences', 'Récurrences', 'Ce qui revient chaque mois'],
  ['reglages', 'Réglages', 'Bailleur, locataire, bail'],
  ['justificatifs', 'Justificatifs', 'Factures et quittances'],
  ['annee', 'Année suivante', 'Reprise des soldes'],
  ['categories', 'Catégories', 'Aide-mémoire du journal'],
];

/** Détail court affiché sur la carte d'une étape. */
function detail(n, d, r, k) {
  const v = r.valeurs;
  switch (n) {
    case 1: return d.bien.nom ? esc(d.bien.nom) : 'Nom, SIRET, adresse';
    case 2: return Number(d.reprise.brut) > 0 ? (v.ecart_ouv === 0 ? 'Bilan équilibré' : `Écart de ${entier(v.ecart_ouv)} €`) : 'Soldes de la liasse N−1';
    case 3: return d.journal.length ? `${d.journal.length} ligne${d.journal.length > 1 ? 's' : ''} · ${k.loyers}/12 loyers` : 'Loyers, charges, taxes';
    case 4: return Number(d.reprise.emprunt) > 0 ? `${k.echeances}/12 mois saisis` : 'Pas d\'emprunt ?';
    case 5: return d.immos.length ? `${d.immos.length} bien${d.immos.length > 1 ? 's' : ''}` : 'Logement, meubles, travaux';
    case 6: return '';
    case 7: { const f = r.liasse.filter((l) => d.liasseFaites[cleLiasse(l)]).length; return `${f}/${r.liasse.length} cases recopiées`; }
    default: return '';
  }
}

export default {
  id: 'accueil',
  titre: "Tableau de bord",
  sous: "toutes les étapes",
  icone: '⌂',
  menu: false,
  rendre(ctx) {
    const d = ctx.dossier, r = ctx.resultat, v = r.valeurs;
    const etat = etatDossier(r.controles);
    const k = compteurs(d, r);
    const faites = ETAPES.map(([n]) => etapeFaite(n, d, r));
    const nbFaites = faites.filter(Boolean).length;
    const prochaine = ETAPES.find(([n]) => !faites[n - 1]);
    const titre = nbFaites === 0 ? 'Bienvenue : commencez par l\'étape 1.'
      : nbFaites === 7 ? 'Tout est prêt : il reste à déclarer.'
      : `Vous avez fait ${nbFaites} étape${nbFaites > 1 ? 's' : ''} sur 7.`;
    const marches = ETAPES.map(([n, t]) => `<button type="button" class="marche ${faites[n - 1] ? 'faite' : (prochaine && prochaine[0] === n ? 'ici' : '')}" data-etape="${n}" aria-label="Étape ${n} : ${esc(t)}${faites[n - 1] ? ' (faite)' : ''}"></button>`).join('');

    const carte = ([n, t]) => {
      const al = r.controles.filter((c) => c.etape === n && c.niveau === 'alerte').length;
      const vf = r.controles.filter((c) => c.etape === n && c.niveau === 'verifier').length;
      const enCours = prochaine && prochaine[0] === n;
      let puce, cls;
      if (al) { puce = `${al} alerte${al > 1 ? 's' : ''}`; cls = 'alerte'; }
      else if (faites[n - 1]) { puce = 'Fait'; cls = 'fait'; }
      else if (enCours) { puce = 'À faire maintenant'; cls = 'encours'; }
      else if (vf && n === 6) { puce = `${vf} point${vf > 1 ? 's' : ''} à voir`; cls = 'verif'; }
      else { puce = 'À faire'; cls = 'afaire'; }
      const vt = r.controles.filter((c) => c.niveau === 'verifier').length, at = r.controles.filter((c) => c.niveau === 'alerte').length;
      const det = n === 6 ? { pret: 'Prêt à déclarer', a_revoir: `${vt} point${vt > 1 ? 's' : ''} à relire`, bloquant: `${at} alerte${at > 1 ? 's' : ''} à corriger` }[etat] : detail(n, d, r, k);
      return `<button type="button" class="carte-etape ${enCours ? 'active' : ''}" data-etape="${n}">
        <span class="carte-haut"><span class="num" aria-hidden="true">${n}</span><span class="puce ${cls}">${puce}</span></span>
        <span class="carte-titre">${esc(t)}</span>
        <span class="carte-detail">${det}</span>
        <span class="carte-bas" aria-hidden="true">${enCours ? 'Continuer' : 'Ouvrir'} <span class="fleche">→</span></span></button>`;
    };

    return `<div class="m-accueil">
    <section class="heros" aria-labelledby="t-heros">
      <div class="heros-texte">
        <p class="heros-sur">Déclaration ${d.annee}${d.bien.nom ? ' · ' + esc(d.bien.nom) : ''}</p>
        <h1 id="t-heros">${titre}</h1>
        <div class="marches-grandes" role="group" aria-label="Avancement des 7 étapes">${marches}</div>
      </div>
      <div class="heros-chiffres">
        <div class="heros-tuile"><p>Loyers de l'année</p><strong>${entier(v.recettes)} €</strong></div>
        <div class="heros-tuile"><p>${v.rf < 0 ? 'Déficit fiscal' : 'Résultat fiscal'}</p><strong>${entier(Math.abs(v.rf))} €</strong></div>
      </div>
    </section>

    <div class="grille-cartes">
      ${ETAPES.map(carte).join('')}
      <button type="button" class="carte-etape carte-pdf" data-vue="formulaires">
        <span class="carte-haut"><span class="num" aria-hidden="true">★</span><span class="puce ${etat === 'bloquant' ? 'alerte' : 'pdf'}">${etat === 'bloquant' ? 'Brouillon' : 'À imprimer'}</span></span>
        <span class="carte-titre">Formulaires PDF</span>
        <span class="carte-detail">La liasse au format officiel, à garder</span>
        <span class="carte-bas" aria-hidden="true">Ouvrir <span class="fleche">→</span></span></button>
    </div>

    <h2 class="titre-outils">Outils</h2>
    <div class="grille-outils">
      ${OUTILS.map(([id, t, s2]) => `<button type="button" class="carte-outil" data-vue="${id}"><strong>${esc(t)}</strong><span>${esc(s2)}</span></button>`).join('')}
    </div>

    <details class="calendrier">
      <summary>Le calendrier de l'année</summary>
      <dl>
        <div><dt>Chaque mois</dt><dd>Ajoutez loyers et factures (ou générez les récurrences), joignez les justificatifs, saisissez l'échéance d'emprunt.</dd></div>
        <div><dt>Sept. – oct.</dt><dd>Taxe foncière : le montant total de l'avis.</dd></div>
        <div><dt>Nov. – 15 déc.</dt><dd>CFE : l'avis est dans votre espace professionnel impots.gouv.fr.</dd></div>
        <div><dt>Janvier</dt><dd>Clôture : relisez les vérifications, complétez l'emprunt et les revenus du foyer.</dd></div>
        <div><dt>Avril – mai</dt><dd>Déclarez la liasse en ligne (étape 7), puis reportez le résultat sur la déclaration de revenus.</dd></div>
        <div><dt>Ensuite</dt><dd>Créez le dossier de l'année suivante.</dd></div>
      </dl>
    </details>
    </div>`;
  },
};
