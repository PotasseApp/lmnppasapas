// Registre des écrans « Outils ». Chaque module exporte par défaut :
// { id, titre, sous, icone, menu?, rendre(ctx) → HTML, aside?(ctx) → HTML,
//   actions?: { nom: (bouton, ctx, event) => void }   // boutons data-action="nom"
//   onChange?(el, ctx, e) → true si traité,  onSubmit?(form, ctx, e) → true si traité,  init?(ctx) }
import accueil from './accueil.js';
import recurrences from './recurrences.js';
import reglages from './reglages.js';
import justificatifs from './justificatifs.js';
import formulaires from './formulaires.js';
import annee from './annee.js';
import categories from './categories.js';
import quittances from './quittances.js';
import penseBete from './pense-bete.js';

export const MODULES = [accueil, quittances, recurrences, reglages, justificatifs, formulaires, annee, categories, penseBete];
