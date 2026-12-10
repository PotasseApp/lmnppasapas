// Module « Année suivante » — à compléter.
import { entete } from '../ui.js';

export default {
  id: 'annee',
  titre: "Année suivante",
  sous: "reprise des soldes",
  icone: '→',
  rendre(ctx) {
    return entete('Outils', "Année suivante", 'Écran en cours de construction.');
  },
};
