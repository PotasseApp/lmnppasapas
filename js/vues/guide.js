// Module « Mode d'emploi » — à compléter.
import { entete } from '../ui.js';

export default {
  id: 'guide',
  titre: "Mode d'emploi",
  sous: "tout pour bien démarrer",
  icone: '?',
  rendre(ctx) {
    return entete('Outils', "Mode d'emploi", 'Écran en cours de construction.');
  },
};
