// Module « Accueil » — à compléter.
import { entete } from '../ui.js';

export default {
  id: 'accueil',
  titre: "Accueil",
  sous: "tableau de bord",
  icone: '⌂',
  rendre(ctx) {
    return entete('Outils', "Accueil", 'Écran en cours de construction.');
  },
};
