// ESLint : contrôles de sécurité statiques (intégration continue, « npm run lint »).
// Outil de DÉVELOPPEMENT uniquement : l'appli n'a ni dépendance ni étape de construction, et ce fichier n'est pas publié.
// Ces règles repèrent des motifs ; elles ne prouvent pas l'absence de faille (voir SECURITY.md).
import nounsanitized from 'eslint-plugin-no-unsanitized';
import security from 'eslint-plugin-security';

const navigateur = {
  window: 'readonly', document: 'readonly', navigator: 'readonly', location: 'readonly', history: 'readonly', localStorage: 'readonly', sessionStorage: 'readonly',
  indexedDB: 'readonly', caches: 'readonly', self: 'readonly', fetch: 'readonly', URL: 'readonly', Blob: 'readonly', File: 'readonly', FormData: 'readonly',
  Request: 'readonly', Response: 'readonly', CSS: 'readonly', Intl: 'readonly', confirm: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly',
  console: 'readonly', globalThis: 'readonly', performance: 'readonly', crypto: 'readonly', queueMicrotask: 'readonly', process: 'readonly', Buffer: 'readonly',
};

export default [
  // lib/ : code de Mozilla, copié tel quel (empreinte vérifiée par tests/pdf-tableau.test.mjs)
  { ignores: ['dist/**', 'node_modules/**', 'essai/**', 'lib/**'] },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: navigateur },
    plugins: { 'no-unsanitized': nounsanitized, security },
    rules: {
      // Exécution de texte comme du code : interdite partout.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'security/detect-eval-with-expression': 'error',
      // Écriture de HTML : document.write, insertAdjacentHTML… interdits ; innerHTML interdit hors des fichiers ci-dessous.
      'no-unsanitized/method': 'error',
      'no-unsanitized/property': 'error',
      // Caractères de direction invisibles dans le code (« trojan source »).
      'security/detect-bidi-characters': 'error',
      'security/detect-unsafe-regex': 'warn',
    },
  },
  {
    // Les 13 écritures innerHTML relues une à une par l'audit de décembre 2026 (toute donnée y passe par esc()).
    // Ici la règle avertit sans bloquer ; tests/securite-durcissement.test.mjs échoue si leur nombre augmente.
    files: ['js/app.js', 'js/nouvelle-ligne.js', 'js/vues/justificatifs.js', 'js/emprunt-fenetre.js', 'js/releve-fenetre.js'],
    rules: { 'no-unsanitized/property': 'warn' },
  },
  // Les tests contiennent exprès des charges d'attaque (« javascript:… ») et chargent les modules par un chemin calculé.
  { files: ['tests/**'], rules: { 'no-script-url': 'off', 'no-unsanitized/method': 'off' } },
  // sw.js et js/anti-cadrage.js sont des scripts classiques, pas des modules.
  { files: ['sw.js', 'js/anti-cadrage.js'], languageOptions: { sourceType: 'script' } },
];
