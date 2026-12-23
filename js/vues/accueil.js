// Module « Accueil » : tableau de bord, reproduction de l'onglet Accueil du classeur de référence.
import { esc, euros } from '../ui.js';
import { aUnEmprunt, empruntFait, repriseSaisie, etatDossier } from '../engine.js';

const ETAPES = [
  [1, 'Votre bien'], [2, "Reprise de l'an dernier"], [3, 'Biens amortis'], [4, "L'emprunt"],
  [5, 'Recettes et dépenses'], [6, 'Vérifications'], [7, 'Liasse à recopier'],
];

export const cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
/** Case recopiée : cochée, et le montant n'a pas changé depuis (on garde le montant recopié, pas seulement la coche). */
export const caseFaite = (d, l) => d.liasseFaites[cleLiasse(l)] === String(l.valeur);
export const caseChangee = (d, l) => typeof d.liasseFaites[cleLiasse(l)] === 'string' && !caseFaite(d, l);

/** Étape faite ? Règle unique, aussi utilisée par le menu (js/app.js). */
export function etapeFaite(n, d, r) {
  const nbAlertes = (e) => r.controles.filter((c) => c.etape === e && c.niveau === 'alerte').length;
  switch (n) {
    case 1: return !!(d.bien.nom && d.annee);
    case 2: return r.valeurs.ouv_ok && repriseSaisie(d) && nbAlertes(2) === 0;
    case 3: return d.immos.length > 0 && nbAlertes(3) === 0;
    case 4: return empruntFait(d) && nbAlertes(4) === 0;
    case 5: return d.journal.length > 0 && d.saisieFinie === true && nbAlertes(5) === 0;
    case 6: return [1, 2, 3, 4, 5].every((e) => etapeFaite(e, d, r)) && etatDossier(r.controles) !== 'bloquant';
    case 7: return r.liasse.length > 0 && r.liasse.every((l) => caseFaite(d, l));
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


/** Détail court affiché sur la carte d'une étape. */
function detail(n, d, r, k) {
  const v = r.valeurs;
  switch (n) {
    case 1: {
      // Prénom puis nom (« Camille MARTIN ») ; le prénom n'est pas répété s'il figure déjà dans le nom.
      const nom = String(d.bien.nom || '').trim(), prenom = String(d.bien.prenom || '').trim();
      if (!nom && !prenom) return 'Nom, SIRET, adresse';
      const dedans = prenom && nom.toLowerCase().split(/\s+/).includes(prenom.toLowerCase());
      const qui = dedans ? nom : [prenom, nom].filter(Boolean).join(' ');
      return esc(qui.slice(0, 80));
    }
    case 2: if (d.reprise.premierReel) return 'Première année au réel';
      return Number(d.reprise.brut) > 0 ? (v.ouv_ok ? 'Bilan équilibré' : `Écart de ${entier(v.ecart_ouv)} €`) : 'Liasse de l\'an dernier';
    case 3: return d.immos.length ? `${d.immos.length} bien${d.immos.length > 1 ? 's' : ''}` : 'Logement, meubles, travaux';
    case 4: return aUnEmprunt(d) ? `${k.echeances}/12 mois saisis` : (d.emprunt.aucun === true ? 'Pas de prêt' : 'Aucun emprunt saisi');
    case 5: return d.journal.length ? `${d.journal.length} ligne${d.journal.length > 1 ? 's' : ''} · ${k.loyers}/12 loyers` : 'Loyers, charges, taxes';
    case 6: return '';
    case 7: { const f = r.liasse.filter((l) => caseFaite(d, l)).length; return `${f}/${r.liasse.length} cases recopiées`; }
    default: return '';
  }
}

export function salutation(heure = new Date().getHours()) {
  return heure >= 5 && heure < 18 ? 'Bonjour' : 'Bonsoir';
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
    // Prénom saisi à l'étape 1 ; tant qu'il manque, on accueille sur la déclaration de l'année.
    const prenom = String(d.bien.prenom || '').trim().slice(0, 40);
    // « Bonjour » en journée, « Bonsoir » à partir de 18 h ; sans prénom : « Bonjour, alors on commence ? ».
    const salut = salutation();
    // Accueil visible : « Bienvenue » puis la prochaine étape (cliquable).
    const suite = prochaine
      ? `<button type="button" class="heros-suite" data-etape="${prochaine[0]}"><span class="heros-suite-lib">Prochaine étape</span> <span class="heros-suite-n" aria-hidden="true">${prochaine[0]}</span> <span class="heros-suite-t">${esc(prochaine[1])}</span></button>`
      : '<p class="heros-suite fini">Tout est prêt : il ne reste plus qu\'à déclarer.</p>';
    const marches = ETAPES.map(([n, t]) => `<button type="button" class="marche ${faites[n - 1] ? 'faite' : (prochaine && prochaine[0] === n ? 'ici' : '')}" data-etape="${n}" aria-label="Étape ${n} : ${esc(t)}${faites[n - 1] ? ' (faite)' : ''}">${n}</button>`).join('');

    const carte = ([n, t]) => {
      // Carte 6 (Vérifications) : toutes les alertes du dossier, comme son détail ; les autres : celles de l'étape.
      const al = r.controles.filter((c) => (n === 6 || c.etape === n) && c.niveau === 'alerte').length;
      const enCours = prochaine && prochaine[0] === n;
      // Case cochée verte quand l'étape est faite, grise sinon ; rouge avec « ! » s'il reste des alertes.
      let lu, cls;
      if (al) { lu = `${al} alerte${al > 1 ? 's' : ''}`; cls = 'alerte'; }
      else if (faites[n - 1]) { lu = 'Fait'; cls = 'cochee'; }
      else if (enCours) { lu = 'À faire maintenant'; cls = ''; }
      else { lu = 'À faire'; cls = ''; }
      const coche = cls === 'alerte' ? '<span aria-hidden="true">!</span>' : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
      const vt = r.controles.filter((c) => c.niveau === 'verifier').length, at = r.controles.filter((c) => c.niveau === 'alerte').length;
      const det = n === 6 ? { pret: 'Prêt à déclarer', a_revoir: `${vt} point${vt > 1 ? 's' : ''} à relire`, bloquant: `${at} alerte${at > 1 ? 's' : ''} à corriger` }[etat] : detail(n, d, r, k);
      return `<button type="button" class="carte-etape ${enCours ? 'active' : ''}" data-etape="${n}">
        <span class="carte-haut"><span class="num" aria-hidden="true">${n}</span><span class="case-etape ${cls}">${coche}<span class="sr-only">${lu}</span></span></span>
        <span class="carte-titre">${esc(t)}</span>
        <span class="carte-detail">${det}</span>
        <span class="carte-bas" aria-hidden="true">${enCours ? 'Continuer' : 'Ouvrir'}</span></button>`;
    };

    return `<div class="m-accueil">
    <section class="heros" aria-labelledby="t-heros">
      <div class="heros-texte">
        <h1 id="t-heros">${prenom ? `${salut} ${esc(prenom)}` : `${salut}, alors on commence ?`}<span class="sr-only"> — ${nbFaites} étape${nbFaites > 1 ? "s" : ""} sur 7 faite${nbFaites > 1 ? "s" : ""}</span></h1>
        <div class="marches-grandes" role="group" aria-label="Avancement des 7 étapes">${marches}</div>
      </div>
      <div class="heros-droite">
        ${suite}
        <div class="heros-chiffres">
          <div class="heros-tuile"><p>Recettes de l'année <span class="sr-only">(loyers, charges refacturées et autres recettes de la location)</span></p><strong>${entier(v.recettes)} €</strong></div>
          <div class="heros-tuile"><p>${v.rf < 0 ? 'Déficit fiscal' : 'Résultat fiscal'}</p><strong>${entier(Math.abs(v.rf))} €</strong></div>
        </div>
      </div>
    </section>

    <div class="grille-cartes">
      ${ETAPES.map(carte).join('')}
      <button type="button" class="carte-etape carte-pdf" data-vue="formulaires">
        <span class="carte-haut"><span class="num" aria-hidden="true">★</span><span class="puce ${etat === 'bloquant' || !d.journal.length ? 'alerte' : 'pdf'}">${etat === 'bloquant' || !d.journal.length ? 'Brouillon' : 'À imprimer'}</span></span>
        <span class="carte-titre">Formulaires PDF</span>
        <span class="carte-detail">La liasse au format officiel, à garder</span>
        <span class="carte-bas" aria-hidden="true">Ouvrir</span></button>
    </div>

    </div>`;
  },
};
