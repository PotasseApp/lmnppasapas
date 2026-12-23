// Une étape est finie quand rien d'indispensable ne manque ET que la personne l'a dit elle-même (« Oui, tout est rempli »).
// L'appli ne coche jamais une étape toute seule. Règle unique : tableau de bord, menu et bandeau.
import { aUnEmprunt, empruntFait, repriseSaisie, etatDossier } from './engine.js';
import { pl } from './mots.js';
import { caseDe, cases, cibleControle } from './cibles.js';

export const cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
/** Case recopiée : cochée, et le montant n'a pas changé depuis (on garde le montant recopié, pas seulement la coche). */
export const caseFaite = (d, l) => d.liasseFaites[cleLiasse(l)] === String(l.valeur);
export const caseChangee = (d, l) => typeof d.liasseFaites[cleLiasse(l)] === 'string' && !caseFaite(d, l);

const vide = (x) => x === null || x === undefined || String(x).trim() === '';
const alertes = (d, r, n) => r.controles.filter((c) => c.etape === n && c.niveau === 'alerte').map((c) => ({ texte: `${c.titre}. ${c.detail}`, cible: cibleControle(c, d, r) }));
const aVerifier = (r) => r.controles.filter((c) => c.niveau === 'verifier');

/** Ce qui empêche de finir l'étape : champs indispensables vides, puis alertes. Liste vide : l'étape peut être validée. */
export const manques = (n, d, r) => pointsManquants(n, d, r).map((x) => x.texte);
/** Les mêmes, avec l'endroit où les corriger : { texte, cible } (js/cibles.js). */
export function pointsManquants(n, d, r) {
  const m = [], dire = (texte, cible) => m.push({ texte, cible });
  const B = d.bien;
  switch (n) {
    case 1: {
      if (vide(B.nom)) dire('Votre nom.', cases(1, 'bien.nom'));
      // Ancien dossier : « DURAND Camille » dans la case du nom suffit.
      if (vide(B.prenom) && !/\S\s+\S/.test(String(B.nom || ''))) dire('Votre prénom.', cases(1, 'bien.prenom'));
      if (!/^\d{14}$/.test(String(B.siret).replace(/\s/g, ''))) dire('Le numéro SIRET (14 chiffres).', cases(1, 'bien.siret'));
      const L = d.logements, sans = L.map((l, i) => (vide(l.adresse) ? i + 1 : 0)).filter(Boolean);
      if (sans.length) dire(L.length > 1 ? `L'adresse ${sans.length > 1 ? 'des logements' : 'du logement'} ${sans.join(', ')}.` : "L'adresse du logement loué.", { etape: 1, logement: L[sans[0] - 1].id, sel: [caseDe(`logements#${L[sans[0] - 1].id}.adresse`)] });
      if (B.courteDuree !== 'oui' && B.courteDuree !== 'non') dire('La réponse à « Louez-vous à la nuitée ou à la semaine ? ».', cases(1, 'bien.courteDuree'));
      break;
    }
    case 2:
      if (!repriseSaisie(d)) { if (d.reprise.premierReel === false) dire("La valeur des biens de votre liasse de l'an dernier (case 028).", cases(2, 'reprise.brut')); else dire("La réponse à « L'an dernier, aviez-vous déjà une liasse au régime réel ? ».", { etape: 2, ouvrir: 'reprise' }); }
      else if (!r.valeurs.ouv_ok) dire('Le bilan au 1er janvier ne tombe pas juste : un montant est faux ou oublié.', { etape: 2, sel: ['#etat-ouverture'] });
      break;
    case 3: if (!d.immos.length) dire('Au moins un bien : le terrain, le logement, les meubles.', { etape: 3, sel: ['#ajout-immo'] }); break;
    case 4:
      if (!empruntFait(d)) {
        if (!aUnEmprunt(d)) dire(...(d.emprunt.aucun === false ? ['Le montant du prêt et ses échéances.', cases(4, 'emprunt.nouveau')] : ['La réponse à « Avez-vous un prêt pour ce logement ? ».', cases(4, 'emprunt.aucun')]));
        else if (Number(d.reprise.emprunt) > 0 || Number(d.emprunt.nouveau) > 0) dire('Les échéances du prêt, mois par mois.', cases(4, ...d.emprunt.mois.map((x, i) => (vide(x.capital) ? `emprunt.mois.${i}.capital` : '')).filter(Boolean)));
        else dire('Le montant du prêt : au 1er janvier (étape 2), ou débloqué cette année.', cases(4, 'emprunt.nouveau'));
      }
      break;
    case 5: if (!d.journal.length) dire('Les loyers et les dépenses de l\'année.', { etape: 5, sel: ['#ajout-journal'] }); break;
    case 6: {
      const reste = [1, 2, 3, 4, 5].filter((e) => !etapeFaite(e, d, r));
      if (reste.length) dire(`${reste.length > 1 ? 'Les étapes' : "L'étape"} ${reste.join(', ')} : pas encore ${reste.length > 1 ? 'terminées' : 'terminée'}.`, { etape: reste[0] });
      const al = r.controles.filter((c) => c.niveau === 'alerte');
      if (al.length) dire(`${pl(al.length, 'alerte', 'alertes')} à corriger : ${[...new Set(al.map((c) => c.titre))].join(', ')}.`, cibleControle(al[0], d, r));
      break;
    }
    default:
  }
  // Étapes 2 et 3 encore vides : leurs alertes ne sont que la conséquence, inutile de les ajouter.
  return n < 6 ? [...m, ...(m.length && (n === 2 || n === 3) ? [] : alertes(d, r, n))] : m;
}

/** Ce qui est vide ou inhabituel sans être bloquant : montré avant de valider, pour ne rien oublier. */
export function rappels(n, d, r) {
  const point = (c) => ({ titre: c.titre, detail: c.detail, cible: cibleControle({ etape: n, ...c }, d, r) });
  if (n === 6) return aVerifier(r).map(point);
  const out = [];
  if (n === 1 && vide(d.bien.domicile)) out.push(point({ titre: 'Adresse de votre domicile', detail: 'Vide.' }));
  if (n === 1 && vide(d.bien.sie)) out.push(point({ titre: 'Service des impôts des entreprises', detail: 'Vide.' }));
  if (n === 2 && vide(d.cloture.dispo)) out.push(point({ titre: 'Banque au 31 décembre', detail: `Le solde du compte de la location n'est pas indiqué. Vous pourrez le remplir une fois ${d.annee} terminée (0 si vous n'avez pas de compte à part).` }));
  return [...out, ...aVerifier(r).filter((c) => c.etape === n && c.titre !== TITRE_SAISIE).map(point)];
}
export const TITRE_SAISIE = "Saisie de l'année";   // ce que dit la validation elle-même : inutile de le rappeler avant

/** Un point relu est reconnu à son titre ET à son contenu : s'il change (autre montant, autre ligne), il est à relire. */
const empreinte = (c) => { let h = 5381; for (const x of c.detail) h = (h * 33 + x.codePointAt(0)) % 4294967296; return `${c.titre.slice(0, 80)}|${h.toString(36)}`; };

/** La personne a-t-elle dit « tout est rempli » ? Étape 6 : elle a relu CES points ; un point nouveau ou changé la rouvre. */
export function estValidee(n, d, r) {
  if (n === 5) return d.saisieFinie === true;
  if (n === 6) return d.validees.includes(6) && aVerifier(r).every((c) => d.relus.includes(empreinte(c)));
  return d.validees.includes(n);
}

/** Valide (ou rouvre) une étape. Rien n'est validé s'il manque quelque chose. */
export function valider(n, d, r, oui = true) {
  if (oui && manques(n, d, r).length) return false;
  if (n === 5) d.saisieFinie = oui;
  else d.validees = [...new Set([...d.validees.filter((x) => x !== n), ...(oui ? [n] : [])])].sort();
  if (n === 6) d.relus = oui ? aVerifier(r).map(empreinte) : [];
  return true;
}

export function etapeFaite(n, d, r) {
  if (n === 7) return r.liasse.length > 0 && r.liasse.every((l) => caseFaite(d, l));
  if (!(n >= 1 && n <= 6) || !estValidee(n, d, r)) return false;
  return manques(n, d, r).length === 0 && (n < 6 || etatDossier(r.controles) !== 'bloquant');
}
