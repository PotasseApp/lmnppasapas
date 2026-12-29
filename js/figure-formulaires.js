// « Où lire le numéro ? » : trois pages dessinées, avec l'endroit exact du numéro de formulaire et du numéro de case.
// Places relevées sur les formulaires officiels 2026 (2033-A-SD, 2031-SD, 2042 C PRO). Dessin fixe : aucune donnée du dossier.
const F = 'font-family="Outfit, sans-serif"';
const page = (fond, corps, titre) => `<svg viewBox="0 0 220 250" role="img" aria-label="${titre}"><rect x="1" y="1" width="218" height="248" fill="${fond}" stroke="#9CC3C1"/>${corps}</svg>`;
const texte = (x, y, t, { taille = 11, gras = false, ancre = 'start', coul = '#0A282C' } = {}) => `<text x="${x}" y="${y}" ${F} font-size="${taille}" ${gras ? 'font-weight="700"' : ''} text-anchor="${ancre}" fill="${coul}">${t}</text>`;
const rond = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="#F5D45E" stroke-width="4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="none" stroke="#0F5C62" stroke-width="1.2"/>`;
const ligne = (y, nom, c, { fort = false } = {}) => `<path d="M12 ${y}H208" stroke="#C9D8D8"/>${texte(16, y - 7, nom, { taille: 10.5, gras: fort })}<path d="M142 ${y - 22}V${y}M166 ${y - 22}V${y}" stroke="#C9D8D8"/>${texte(154, y - 7, c, { taille: 11, gras: fort, ancre: 'middle' })}`;

const F2033 = page('#fff', `${texte(110, 54, 'BILAN SIMPLIFIÉ', { taille: 11, gras: true, ancre: 'middle' })}
  ${texte(172, 32, 'N° 2033-A-SD', { gras: true, ancre: 'middle' })}${rond(127, 18, 88, 22)}
  <path d="M12 62H208V218H12Z" fill="none" stroke="#C9D8D8"/>
  ${ligne(84, 'Immobilisations', '028')}${ligne(106, 'Disponibilités', '084')}${ligne(128, 'Total I', '142')}
  ${ligne(150, 'Emprunts et dettes', '156', { fort: true })}${texte(204, 143, '12 345', { taille: 11, ancre: 'end' })}${rond(139, 131, 30, 18)}
  ${ligne(172, 'Fournisseurs', '166')}${ligne(194, 'Autres dettes', '175')}`, 'Page 2033-A : numéro du formulaire en haut à droite, numéro de case juste à gauche du montant');
const F2031 = page('#fff', `${texte(100, 58, 'IMPÔT SUR LE REVENU', { taille: 11, gras: true, ancre: 'middle' })}
  ${texte(178, 32, 'N° 2031-SD', { gras: true, ancre: 'middle' })}${rond(140, 18, 75, 22)}
  <path d="M12 74H208V94H12ZM12 104H208V218H12Z" fill="none" stroke="#C9D8D8"/>
  ${texte(16, 88, 'Option comptabilité super-simplifiée', { taille: 9.5 })}<rect x="190" y="78" width="12" height="12" fill="none" stroke="#0A282C"/>
  ${[126, 148, 170, 192].map((y) => `<path d="M12 ${y}H208" stroke="#C9D8D8"/>`).join('')}
  ${texte(16, 207, '7. a – Bénéfice', { taille: 10.5 })}${texte(116, 207, 'b – Déficit', { taille: 10.5 })}`, 'Page 2031 : numéro du formulaire en haut à droite');
const F2042 = page('#E9EDF8', `${texte(44, 28, '2042 C PRO', { gras: true, ancre: 'middle', coul: '#1B4F9C' })}${rond(8, 14, 72, 22)}
  ${texte(90, 28, 'DÉCLARATION', { taille: 10.5, gras: true, coul: '#1B4F9C' })}${texte(90, 42, 'COMPLÉMENTAIRE', { taille: 10.5, gras: true, coul: '#1B4F9C' })}
  ${texte(12, 86, 'Locations meublées', { taille: 10.5, gras: true, coul: '#1B4F9C' })}${texte(12, 99, 'non professionnelles', { taille: 10.5, gras: true, coul: '#1B4F9C' })}
  ${[['Bénéfice', '5NA', 124], ['Déficit', '5NY', 150], ['Déficits d\'avant', '5GJ', 176]].map(([n, c, y]) => `${texte(12, y, n, { taille: 10.5, coul: '#1B4F9C' })}${texte(134, y, c, { taille: 11, gras: true, ancre: 'middle', coul: '#1B4F9C' })}<rect x="152" y="${y - 12}" width="54" height="17" fill="#fff" stroke="#1B4F9C"/>`).join('')}${rond(119, 164, 30, 18)}`, 'Page 2042 C PRO : numéro du formulaire en haut à gauche, numéro de case juste à gauche du montant');

export const figureFormulaires = () => `<div class="figure-formulaires">
  <figure>${F2033}<figcaption><strong>Le bilan, 2033-A.</strong> Numéro du formulaire : en haut à droite. Numéro de la case : le petit nombre à gauche du montant.</figcaption></figure>
  <figure>${F2031}<figcaption><strong>La 2031.</strong> Numéro : en haut à droite. C'est la première page de la liasse.</figcaption></figure>
  <figure>${F2042}<figcaption><strong>La 2042-C-PRO.</strong> Numéro : en haut à gauche. Page bleue, dans votre déclaration de revenus.</figcaption></figure></div>
  <p class="note">Les pages 2033-B, 2033-C et les suivantes portent leur numéro au même endroit que la 2033-A. Dessins simplifiés : votre document a plus de lignes.</p>`;
/** La même figure, repliée, à rappeler sur les écrans où l'on recopie. */
export const rappelFormulaires = () => `<details class="aide-annexe"><summary>Où lire le numéro du formulaire et de la case ?</summary>${figureFormulaires()}</details>`;
/** La page 2033-A officielle (vierge, 2026), avec des chiffres inventés et les cases à recopier surlignées. */
export const exempleBilan = () => `<details class="aide-annexe"><summary>Voir une page 2033-A en exemple</summary>
  <p class="note">Jaune vif : les quatre cases à recopier en premier. Jaune pâle : les autres, souvent vides. Le numéro de la page est entouré, en haut à droite. Sur téléphone, faites glisser l'image.</p>
  <div class="exemple-formulaire" tabindex="0" role="region" aria-label="Exemple de page 2033-A"><img src="img/aide/exemple-2033-a.webp" width="1000" height="1422" loading="lazy" alt="Page 2033-A avec des chiffres inventés : case 028, 200 000 ; case 030, 10 000 ; case 084, 700 ; case 142, 90 000 ; case 156, 100 700."></div></details>`;

/** Étape 1, « comptabilité super-simplifiée » : ce que c'est, où lire la réponse, ce que ça change. N : année déclarée. */
export const aideSuperSimplifiee = (N) => `<div class="explication">
  <p><strong>Ce que c'est :</strong> une façon plus simple de tenir ses comptes. Dans l'année, on note seulement l'argent reçu et l'argent payé. Une dépense qui revient régulièrement (assurance, internet, charges) compte en entier l'année où vous la payez.</p>
  <p><strong>Où trouver la réponse :</strong> votre liasse de l'an dernier, formulaire <strong>2031</strong>, page 1, tout en haut à droite, ligne « Option pour la comptabilité super-simplifiée ». Case cochée : répondez Oui. Case vide : répondez Non.</p>
  <figure class="figure-case"><img src="img/aide/case-super-simplifiee.webp" width="900" height="405" loading="lazy" alt="Haut du formulaire 2031 : la case « Option pour la comptabilité super-simplifiée » est sur la deuxième ligne, sous « Régime simplifié d'imposition ».">
    <figcaption>Ne confondez pas avec « Régime simplifié d'imposition », la case juste au-dessus : ce n'est pas la même.</figcaption></figure>
  <details class="aide-annexe"><summary>Oui ou Non, qu'est-ce que ça change ?</summary>
    <p class="note"><strong>Exemple :</strong> le 1er octobre ${N}, vous payez 240 € d'assurance pour un an.</p>
    <ul class="note"><li><strong>Oui :</strong> 240 € de dépense en ${N}. Rien à découper.</li>
      <li><strong>Non :</strong> 60 € en ${N} (3 mois) et 180 € en ${N + 1} (9 mois). Ces 180 € se notent à l'étape 2, ligne « Charges constatées d'avance », colonne « Au 31/12/${N} ».</li></ul>
    <p class="note"><strong>Ce qui ne change pas, dans les deux cas :</strong> un loyer de décembre payé en janvier, ou une réparation pas encore payée au 31 décembre, se notent toujours à l'étape 2, colonne « Au 31/12/${N} ». Les gros achats s'amortissent toujours.</p></details>
  <details class="aide-annexe"><summary>Je n'ai pas de 2031, ou je ne trouve pas la case</summary>
    <p class="note"><strong>Première année au réel :</strong> vous n'avez pas encore de 2031. C'est vous qui choisissez, d'après l'exemple ci-dessus. L'appli vous dira de cocher la case, ou non, au moment de recopier la liasse.</p>
    <p class="note"><strong>Vous aviez un comptable ou un logiciel :</strong> demandez-lui le formulaire 2031 déposé l'an dernier. Ou cherchez-le vous-même sur impots.gouv.fr, espace professionnel : « Compte fiscal », « Consulter », « Accès par impôt ».</p>
    <p class="note"><strong>Pas de réponse aujourd'hui ?</strong> Choisissez « Je ne sais pas encore » et continuez : l'appli vous le rappellera à l'étape 6.</p></details>
  <p class="note">Ce choix se fait chaque année. Le plus simple : garder la même réponse que l'an dernier.</p></div>`;
