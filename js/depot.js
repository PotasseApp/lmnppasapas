// Étape 7 : guide de dépôt pas à pas, dans l'ordre des écrans d'impots.gouv.fr.
// Sources (relevées le 16/12/2026) : fiche FOCUS « Régime simplifié d'imposition — Déclarer le résultat BIC »
// (mise à jour du 22/10/2026), fiche FOCUS « Créer un espace professionnel simplifié » (12/10/2026), FAQ
// professionnelle sur la date de dépôt (14/10/2026), dépliant GP 178 « Loueurs en meublé non professionnels » (mars 2026),
// formulaires 2031-SD et 2042-C-PRO millésime 2026, brochure IR 2026.
// Les libellés des boutons peuvent changer d'une campagne à l'autre : à relire chaque année sur les écrans réels.
// Toute valeur du dossier passe par esc() : ce module produit du HTML inséré par app.js.

import { esc } from './ui.js';
import { regles } from './millesimes/index.js';

const montant = (x) => (typeof x === 'number' ? new Intl.NumberFormat('fr-FR').format(x) + ' €' : esc(x));

/** Dates de dépôt connues. Une année absente donne la règle générale, sans date. */
const DATES = {
  2026: "au plus tard le <strong>4 mai 2027</strong>. L'administration accorde 15 jours de plus aux dépôts en ligne, soit le 19 mai 2027 d'après notre calcul. Vérifiez la date sur impots.gouv.fr.",
};


/** Valeur d'une case de la liasse calculée (ou null). */
function valeur(liasse, form, kase) {
  const l = liasse.find((x) => x.form === form && x.case === kase);
  return l ? l.valeur : null;
}

/**
 * HTML du guide. faites : objet des cases cochées (dossier.liasseFaites), clés « depot:… ».
 * masque : montants cachés tant que la déclaration n'est pas débloquée.
 */
export function guideDepot(dossier, resultat, { masque = false } = {}) {
  const fmt = masque ? () => '•••' : montant;
  const an = dossier.annee;
  const L = resultat.liasse;
  const f = dossier.liasseFaites || {};
  const rf = resultat.valeurs.rf;
  const opt = dossier.optionSuperSimplifiee;
  const C = regles(an).codes2042;
  const defs = L.filter((l) => l.form === '2042-C-PRO' && C.deficitsAnterieurs.includes(l.case) && Number(l.valeur) > 0);
  const siret = String(dossier.bien?.siret || '').replace(/\s/g, '');
  const etape = (cle, titre, corps) => `<li class="depot-etape${f['depot:' + cle] ? ' fait' : ''}">
      <label class="depot-tete"><input type="checkbox" data-liasse="depot:${cle}" ${f['depot:' + cle] ? 'checked' : ''}> <span>${titre}</span></label>
      <div class="depot-corps">${corps}</div></li>`;

  const avant = [
    etape('espace', 'Créer votre espace professionnel (une seule fois)', `<p>Sur impots.gouv.fr : « Connexion à l'espace professionnel », puis « Créer votre espace professionnel » et « Créez votre espace en mode simplifié ». Il vous faut votre numéro SIREN (les 9 premiers chiffres du SIRET${siret.length === 14 ? ` : <strong>${esc(siret.slice(0, 9))}</strong>` : ''}).</p>
      <p><strong>Commencez tôt :</strong> un lien de confirmation arrive par courriel (valable 72 heures), puis un <strong>code d'activation par courrier</strong>, à utiliser dans les 60 jours. Vous déclarez ensuite un compte bancaire.</p>`),
  ];
  const liasse = [
    etape('acces', 'Ouvrir la déclaration de résultat', `<p>Dans votre espace professionnel : « Déclarer et payer », puis la vignette « Résultat ». Sur la liste de vos activités, cliquez sur « Déclarer », puis de nouveau sur « Déclarer » à la ligne de l'année ${an} (2031 RSI).</p>
      <p>Si la ligne de l'année n'apparaît pas (premier dépôt, passage du micro-BIC au réel) : écrivez à votre service des impôts des entreprises par la messagerie sécurisée de l'espace professionnel.</p>`),
    etape('annexes', 'Remplir les annexes 2033 d\'abord', `<p>L'administration conseille de commencer par les annexes. Ouvrez les onglets 2033-A, 2033-B, 2033-C et 2033-D, et recopiez les cases des onglets du même nom ci-dessous. Une case à 0 reste vide ; les zones grisées se calculent seules.</p>`),
    etape('bic', 'Cadre « BIC non professionnels »', `<p>Dans l'onglet 2031-BIS (appelé « 2031 TER » dans certaines versions de la saisie en ligne), cadre I « BIC non professionnels », ligne « Autres locations meublées non professionnelles » : ${rf >= 0 ? `bénéfice <strong>${fmt(rf)}</strong>` : `déficit <strong>${fmt(-rf)}</strong>`}.</p>`),
    etape('2031', 'Onglet 2031', `<ul>
        <li>En tête : « Option pour la comptabilité super simplifiée » : <strong>${opt === null || opt === undefined ? 'à indiquer à l\'étape 1' : (opt ? 'cocher' : 'ne pas cocher')}</strong>.</li>
        <li>Cadre A : la question « J'accepte de recevoir des informations par messagerie » est obligatoire (oui ou non).</li>
        <li>Ligne 7 « dont BIC non professionnels » : ${rf >= 0 ? `7a, bénéfice <strong>${fmt(rf)}</strong>` : `7b, déficit <strong>${fmt(-rf)}</strong>`}. Les lignes 1, 3 et 4 restent à 0.</li>
        <li>Ligne 9 « Comptabilité informatisée » : <strong>Oui</strong>, logiciel : LMNP pas à pas.</li>
      </ul>`),
    etape('envoi', 'Vérifier, signer et envoyer', `<p>Cliquez sur « Continuer » : le récapitulatif s'affiche. Comparez-le avec l'onglet « 2033-B » ci-dessous, puis cliquez sur « Valider » et sur « Signer et envoyer ».</p>
      <p>« Sauvegarder » garde un brouillon deux mois, mais <strong>un brouillon n'est pas une déclaration</strong>.</p>`),
    etape('certificat', 'Garder le certificat de dépôt', `<p>Le certificat de dépôt (accusé de réception) s'affiche aussitôt : c'est la preuve de votre déclaration. Enregistrez-le ou imprimez-le, avec la liasse et le FEC.</p>
      <p>Si vous voyez une erreur après l'envoi, vous avez 24 heures pour cliquer sur « Modifier ma déclaration ». Ensuite, il faut ressaisir toute la liasse.</p>`),
  ];
  const revenus = [
    etape('ir-case', 'Déclaration de revenus : cocher la bonne rubrique', `<p>Déclarez vos revenus sur le site impots.gouv.fr (la 2042-C-PRO n'est pas proposée dans l'application mobile). À l'étape 3 « Revenus et charges », cochez <strong>« Revenus des locations meublées non professionnelles »</strong>, et non « Revenus industriels et commerciaux non professionnels ».</p>
      <p>Déposez la liasse <strong>avant</strong> la déclaration de revenus : ses montants peuvent alors y être reportés. Vérifiez-les dans tous les cas.</p>`),
    etape('ir-montants', 'Reporter le résultat', `<ul>
        <li>Identification de l'exploitant : votre numéro SIRET${siret.length === 14 ? ` (<strong>${esc(siret)}</strong>)` : ''} est obligatoire.</li>
        <li>${rf >= 0 ? `Bénéfice : case <strong>${C.benefice}</strong> (${C.beneficeDeclarant2} pour le déclarant 2) : <strong>${fmt(valeur(L, '2042-C-PRO', C.benefice) ?? rf)}</strong>.` : `Déficit : case <strong>${C.deficit}</strong> (${C.deficitDeclarant2} pour le déclarant 2) : <strong>${fmt(valeur(L, '2042-C-PRO', C.deficit) ?? -rf)}</strong>.`}</li>
        <li>${defs.length ? `Déficits des années antérieures encore à déduire : ${defs.map((l) => `case <strong>${esc(l.case)}</strong> : ${fmt(l.valeur)}`).join(', ')}.` : `Déficits des années antérieures (${C.deficitsAnterieurs[0]} à ${C.deficitsAnterieurs.at(-1)}) : aucun.`}</li>
        <li>Adresse de la location : à indiquer dans la rubrique.</li>
      </ul>
      <p>Ne cochez pas la case 5NK : elle concerne le micro-BIC.</p>`),
  ];
  // Une partie ouverte à la fois : la première qui n'est pas finie, et celle où l'on a déjà coché quelque chose.
  const groupes = [avant, liasse, revenus].map((g) => { const c = g.filter((x) => x.startsWith('<li class="depot-etape fait"')).length; return { fini: c === g.length, entame: c > 0 }; });
  const premier = groupes.findIndex((g) => !g.fini);
  const ouvert = (i) => (i === premier || (groupes[i].entame && !groupes[i].fini) ? ' open' : '');
  const nb = [...avant, ...liasse, ...revenus].length;
  const faites = Object.keys(f).filter((k) => k.startsWith('depot:') && f[k]).length;
  return `<section class="carte depot" aria-labelledby="t-depot">
    <div class="carte-tete"><h2 id="t-depot">Déposer pas à pas</h2><span class="note">${Math.min(faites, nb)} sur ${nb}</span></div>
    <div class="carte-corps">
      <p class="encart jaune">Guide établi d'après les fiches officielles d'impots.gouv.fr (octobre 2026). Il n'a pas encore été suivi sur un vrai dépôt : si un écran diffère, suivez l'écran.</p>
      <p><strong>Quand ?</strong> La liasse de ${an} se dépose en ligne ${DATES[an] || `au plus tard le deuxième jour ouvré après le 1er mai ${an + 1}, avec 15 jours de plus en ligne : vérifiez la date exacte sur impots.gouv.fr.`} La déclaration de revenus suit, aux dates du printemps ${an + 1}.</p>
      <details class="depot-groupe"${ouvert(0)}><summary>Avant mai : votre espace professionnel</summary><ol class="depot-liste">${avant.join('')}</ol></details>
      <details class="depot-groupe"${ouvert(1)}><summary>La liasse 2031 et 2033 (espace professionnel)</summary><ol class="depot-liste" start="2">${liasse.join('')}</ol></details>
      <details class="depot-groupe"${ouvert(2)}><summary>La déclaration de revenus (2042-C-PRO, espace particulier)</summary><ol class="depot-liste" start="8">${revenus.join('')}</ol></details>
    </div></section>`;
}
