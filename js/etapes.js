// Une étape est finie quand rien d'indispensable ne manque ET que la personne l'a dit elle-même (« Oui, tout est rempli »).
// L'appli ne coche jamais une étape toute seule. Règle unique : tableau de bord, menu et bandeau.
import { aUnEmprunt, empruntFait, repriseSaisie, etatDossier } from './engine.js';
import { pl } from './mots.js';

export const cleLiasse = (l) => `${l.form}|${l.case}|${l.label}`;
/** Case recopiée : cochée, et le montant n'a pas changé depuis (on garde le montant recopié, pas seulement la coche). */
export const caseFaite = (d, l) => d.liasseFaites[cleLiasse(l)] === String(l.valeur);
export const caseChangee = (d, l) => typeof d.liasseFaites[cleLiasse(l)] === 'string' && !caseFaite(d, l);

const vide = (x) => x === null || x === undefined || String(x).trim() === '';
const alertes = (r, n) => r.controles.filter((c) => c.etape === n && c.niveau === 'alerte').map((c) => `${c.titre}. ${c.detail}`);
const aVerifier = (r) => r.controles.filter((c) => c.niveau === 'verifier');

/** Ce qui empêche de finir l'étape : champs indispensables vides, puis alertes. Liste vide : l'étape peut être validée. */
export function manques(n, d, r) {
  const m = [];
  const B = d.bien;
  switch (n) {
    case 1: {
      if (vide(B.nom)) m.push('Le nom et le prénom du loueur.');
      if (!/^\d{14}$/.test(String(B.siret).replace(/\s/g, ''))) m.push('Le numéro SIRET (14 chiffres).');
      const L = d.logements, sans = L.map((l, i) => (vide(l.adresse) ? i + 1 : 0)).filter(Boolean);
      if (sans.length) m.push(L.length > 1 ? `L'adresse ${sans.length > 1 ? 'des logements' : 'du logement'} ${sans.join(', ')}.` : "L'adresse du logement loué.");
      if (B.courteDuree !== 'oui' && B.courteDuree !== 'non') m.push('La réponse à « Louez-vous à la nuitée ou à la semaine ? ».');
      break;
    }
    case 2:
      if (!repriseSaisie(d)) m.push(d.reprise.premierReel === false ? "La valeur des biens de votre liasse de l'an dernier (case 028)." : "La réponse à « L'an dernier, aviez-vous déjà une liasse au régime réel ? ».");
      else if (!r.valeurs.ouv_ok) m.push("Le bilan au 1er janvier ne tombe pas juste : un montant est faux ou oublié.");
      break;
    case 3: if (!d.immos.length) m.push('Au moins un bien : le terrain, le logement, les meubles.'); break;
    case 4:
      if (!empruntFait(d)) m.push(aUnEmprunt(d) ? (Number(d.reprise.emprunt) > 0 || Number(d.emprunt.nouveau) > 0 ? 'Les échéances du prêt, mois par mois.' : 'Le montant du prêt : au 1er janvier (étape 2), ou débloqué cette année.')
        : d.emprunt.aucun === false ? 'Le montant du prêt et ses échéances.' : 'La réponse à « Avez-vous un prêt pour ce logement ? ».');
      break;
    case 5: if (!d.journal.length) m.push('Les loyers et les dépenses de l\'année.'); break;
    case 6: {
      const reste = [1, 2, 3, 4, 5].filter((e) => !etapeFaite(e, d, r));
      if (reste.length) m.push(`${reste.length > 1 ? 'Les étapes' : "L'étape"} ${reste.join(', ')} : pas encore ${reste.length > 1 ? 'terminées' : 'terminée'}.`);
      const al = r.controles.filter((c) => c.niveau === 'alerte');
      if (al.length) m.push(`${pl(al.length, 'alerte', 'alertes')} à corriger : ${[...new Set(al.map((c) => c.titre))].join(', ')}.`);
      break;
    }
    default:
  }
  // Étapes 2 et 3 encore vides : leurs alertes ne sont que la conséquence, inutile de les ajouter.
  return n < 6 ? [...m, ...(m.length && (n === 2 || n === 3) ? [] : alertes(r, n))] : m;
}

/** Ce qui est vide ou inhabituel sans être bloquant : montré avant de valider, pour ne rien oublier. */
export function rappels(n, d, r) {
  if (n === 6) return aVerifier(r).map((c) => ({ titre: c.titre, detail: c.detail }));
  const out = [];
  if (n === 1 && vide(d.bien.domicile)) out.push({ titre: 'Adresse de votre domicile', detail: 'Vide.' });
  if (n === 1 && vide(d.bien.sie)) out.push({ titre: 'Service des impôts des entreprises', detail: 'Vide.' });
  if (n === 2 && vide(d.cloture.dispo)) out.push({ titre: 'Banque au 31 décembre', detail: `Le solde du compte de la location n'est pas indiqué. Vous pourrez le remplir une fois ${d.annee} terminée (0 si vous n'avez pas de compte à part).` });
  return [...out, ...aVerifier(r).filter((c) => c.etape === n && c.titre !== TITRE_SAISIE).map((c) => ({ titre: c.titre, detail: c.detail }))];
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
