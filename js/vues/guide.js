// Module « Mode d'emploi » : reprend les 12 parties du mode d'emploi du classeur de référence,
// adaptées à l'appli (étapes et outils, fichier .lmnp, dossier local des justificatifs, installation).
import { entete, esc } from '../ui.js';

// [numéro ou '', terme, texte (HTML statique écrit ici, jamais une donnée utilisateur)]
const PARTIES = [
  {
    id: 'essentiel', titre: "L'essentiel",
    lignes: [
      ['', "À quoi sert l'appli", "Elle tient la comptabilité de votre logement loué meublé et calcule tout ce qu'il faut déclarer aux impôts (liasse 2031 et 2033), puis la case à reporter sur votre déclaration de revenus."],
      ['', 'Où saisir', "Dans les étapes 1 à 5 : <strong>Votre bien</strong>, <strong>Reprise de l'an dernier</strong>, <strong>Recettes et dépenses</strong> (le journal : loyers et dépenses), <strong>L'emprunt</strong> (échéances du prêt) et <strong>Biens amortis</strong> (gros achats). Et dans les outils <strong>Récurrences</strong> (ce qui revient), <strong>Réglages</strong> (le bail) et <strong>Justificatifs</strong>. Tout le reste se calcule."],
      ['', 'Vos chiffres restent chez vous', "Tout se calcule dans votre navigateur : rien n'est envoyé sur Internet. Votre dossier est un fichier <strong>.lmnp</strong> que vous enregistrez sur votre ordinateur avec le bouton « Enregistrer sur mon ordinateur ». Entre deux enregistrements, l'appli garde un brouillon dans ce navigateur : il ne remplace pas le fichier."],
      ['', 'Savoir où on en est', "<strong>Accueil</strong> : chiffres de l'année et état du dossier. <strong>Étape 6 « Vérifications »</strong> : la liste de ce qui manque ou de ce qui cloche. Dans la liste des étapes, une coche signale une étape terminée."],
    ],
  },
  {
    id: 'mois', titre: 'Chaque mois (5 minutes)',
    lignes: [
      ['1', 'Recettes et dépenses', "Outil Récurrences, bouton « Générer les écritures ». Puis, à l'étape 3, une ligne par dépense ponctuelle : date, libellé, catégorie (liste déroulante), montant. Le montant est positif : c'est la catégorie qui dit si c'est une recette ou une dépense. Exceptions, en négatif dans la catégorie concernée : un remboursement reçu (régularisation en votre faveur) et un trop-perçu de charges rendu au locataire."],
      ['2', "L'emprunt", "Étape 4 : recopiez la ligne du mois du tableau d'amortissement de la banque : capital remboursé, intérêts, assurance emprunteur."],
      ['3', 'Justificatifs', "Outil Justificatifs, « Joindre un justificatif » pour chaque facture, quittance ou avis : rangement et chemin automatiques. À conserver 6 ans."],
      ['4', 'Enregistrer', "Bouton « Enregistrer sur mon ordinateur », en haut de l'écran. Le bandeau sous l'en-tête vous rappelle s'il reste des modifications non enregistrées."],
    ],
    aller: [['etape', 3, 'Étape 3'], ['etape', 4, 'Étape 4'], ['vue', 'justificatifs', 'Justificatifs']],
  },
  {
    id: 'reglages', titre: 'Réglages, récurrences et justificatifs',
    lignes: [
      ['', 'Réglages', "Outil Réglages : bailleur, bien, locataire et bail. Une case cochée crée d'un coup les récurrences « Loyer » et « Charges » à partir du bail."],
      ['', 'Récurrences', "Outil Récurrences, une ligne par dépense ou recette qui revient : fréquence (mensuelle, trimestrielle, semestrielle, annuelle ou dates choisies), première échéance, fin éventuelle, montant fixe ou variable, et type de justificatif."],
      ['', 'Générer les écritures', "Bouton « Générer les écritures » de l'outil Récurrences : choisissez la date limite (aujourd'hui par défaut). Les échéances manquantes sont ajoutées au journal, et chaque récurrence retient jusqu'où elle a été générée (« Générée jusqu'au ») : une échéance n'est jamais recréée, même supprimée. Pour annuler une échéance, mettez son montant à 0 avec une remarque plutôt que de supprimer la ligne. Une récurrence désactivée saute définitivement la période pendant laquelle elle l'est."],
      ['', "« Générée jusqu'au »", "Seule date calculée que vous pouvez vider : la vider fait repartir la récurrence du 1er janvier. Les échéances encore présentes ne sont pas recréées, mais toutes celles qui ont été supprimées reviennent. Utile après avoir ajouté des dates choisies ou avancé la première échéance d'une récurrence déjà générée."],
      ['', 'Loyer automatique', "Le loyer généré est dû même s'il n'est pas payé : vérifiez chaque mois sur votre relevé qu'il est bien arrivé. En cas d'impayé, faites-vous accompagner (partie 12). Départ du locataire : saisissez la date de fin de la récurrence AVANT de générer. Premier ou dernier mois incomplet : corrigez le montant à la main. Révision annuelle du loyer : changez le montant de la récurrence. Loyer payé à terme échu (en fin de mois) : demandez conseil avant de saisir."],
      ['', 'Montant variable', "La ligne est créée sans montant. Elle apparaît dans « Montants à compléter » (Accueil et étape 6) jusqu'à ce que vous saisissiez le montant de la facture."],
      ['', 'Joindre un justificatif', "Outil Justificatifs : choisissez le fichier (PDF ou photo, 10 Mo au maximum), puis cochez la ou les lignes concernées. Avec Chrome ou Edge, l'appli copie le fichier dans votre dossier des justificatifs, choisi une fois (sous-dossiers « année / catégorie de la première ligne cochée »), le renomme avec la date et le libellé, et inscrit son chemin dans la colonne Justificatif du journal. Un nouveau justificatif remplace le précédent dans la ligne (l'ancien fichier reste dans le dossier). Avec un autre navigateur, l'appli note seulement le nom du fichier : rangez-le vous-même."],
      ['', 'Un justificatif pour la période', "Pour un document annuel (échéancier, avis de taxe, attestation d'assurance) : joignez-le une fois. Il est rattaché à toutes les échéances de la récurrence, y compris celles générées plus tard dans l'année."],
      ['', 'Aucun justificatif', "Les lignes reçoivent la mention « Sans justificatif (récurrence) ». À réserver aux cas où la pièce existe ailleurs (le loyer, en attendant les quittances)."],
      ['', 'Ordre du journal', "Le journal de l'étape 3 s'affiche toujours par date. Saisissez dans l'ordre qui vous arrange : chaque ligne garde son lien avec sa récurrence."],
    ],
    aller: [['vue', 'reglages', 'Réglages'], ['vue', 'recurrences', 'Récurrences'], ['vue', 'justificatifs', 'Justificatifs']],
  },
  {
    id: 'date', titre: 'Quelle date saisir ?',
    lignes: [
      ['', 'Loyer', "Le mois auquel il se rapporte. Le loyer de décembre encaissé début janvier se saisit en décembre (31/12 si besoin)."],
      ['', 'Dépense', "La date de la facture ou de l'avis d'imposition."],
      ['', 'Assurance, abonnement annuel', "Si vous avez répondu Oui à « comptabilité super-simplifiée » (étape 1, pratique des années précédentes) : la date du paiement, même si la période couverte déborde sur l'année suivante. Si vous avez répondu Non : faites-vous accompagner, la prime doit être répartie entre les deux années."],
      ['', "Date hors de l'année", "La ligne est surlignée, n'est pas comptée et déclenche une ALERTE : corrigez la date, ou saisissez la ligne dans le dossier de la bonne année."],
    ],
  },
  {
    id: 'categorie', titre: 'Quelle catégorie ?',
    lignes: [
      ['', 'Loyer charges comprises', "Deux lignes : « Loyers (hors charges) » pour le loyer et « Charges refacturées au locataire » pour le forfait ou la provision de charges."],
      ['', 'Appel de fonds du syndic', "Jusqu'à trois lignes, en lisant le détail de l'appel : « Charges de copropriété courantes », « Travaux votés en copropriété », « Fonds travaux ALUR ». Le fonds ALUR n'est pas déductible : l'appli le réintègre toute seule."],
      ['', 'Taxe foncière', "Le montant total de l'avis, sur une seule ligne."],
      ['', 'CFE', "Catégorie « CFE ». L'avis n'arrive pas par courrier : il est dans votre espace professionnel sur impots.gouv.fr, en novembre."],
      ['', 'Dépôt de garantie', "Ce n'est ni une recette ni une dépense : catégorie « Dépôt de garantie (reçu ou rendu) », sans effet sur le résultat. Ne le saisissez jamais en loyer."],
      ['', 'Régularisation des charges', "Seulement si les charges sont en « provision » : complément payé par le locataire = ligne positive en « Charges refacturées au locataire » ; trop-perçu rendu = même catégorie, en négatif. Justificatif : le décompte de régularisation."],
      ['', 'À ne PAS saisir', "Remboursement du capital du prêt (il va à l'étape 4) · virements entre vos propres comptes · dépenses personnelles · impôt sur le revenu et prélèvements sociaux."],
      ['', 'Aide-mémoire', "L'outil Catégories donne, pour chaque catégorie, ce qu'elle contient et le total de l'année."],
    ],
    aller: [['vue', 'categories', 'Catégories']],
  },
  {
    id: 'immobilisation', titre: 'Charge ou immobilisation ?',
    lignes: [
      ['', 'Charge (journal)', "Réparation, entretien, remplacement à l'identique, et tout achat de 500 € TTC ou moins par objet (catégorie « Petit équipement »)."],
      ['', 'Immobilisation', "Meuble ou équipement de plus de 500 € l'unité, lot acheté d'un coup (salon complet, cuisine, renouvellement de tout le mobilier) même si chaque pièce coûte moins, travaux qui améliorent le logement ou prolongent sa durée de vie. Deux saisies : une ligne au journal (étape 3) en « Achat amortissable », ET un bien à l'étape 5 « Biens amortis » (désignation, nature, date de mise en service, valeur, durée)."],
      ['', 'Quelle nature, quelle durée', "Meubles et électroménager : « Meubles et équipements », 5 à 10 ans. Travaux dans le logement : « Logement et travaux », 10 à 15 ans. En cas de doute, faites-vous accompagner."],
      ['', 'Contrôle', "Le total des « Achats amortissables » du journal doit être égal aux biens acquis dans l'année à l'étape 5 : sinon une ALERTE apparaît."],
    ],
    aller: [['etape', 5, 'Étape 5']],
  },
  {
    id: 'cloturer', titre: "En fin d'année : clôturer",
    lignes: [
      ['1', "L'emprunt", "Étape 4 : les 12 mois saisis, et le capital restant dû calculé égal à celui de la banque au 31/12 (à saisir sous le tableau, pour le contrôle)."],
      ['2', 'Deux montants à mettre à jour', "« Autres revenus d'activité du foyer » (étape 1, pour le test loueur professionnel) et « Capital à rembourser l'an prochain » (étape 4)."],
      ['3', 'Vérifications', "Étape 6 : corrigez chaque ALERTE. Lisez chaque « À VÉRIFIER » : certains sont normaux (une dépense ponctuelle sans facture, par exemple)."],
      ['4', 'PDF', "Étape 7, bouton « Imprimer ou garder en PDF » : enregistrez le PDF à côté de votre fichier .lmnp. C'est l'archive de l'année."],
      ['5', 'Copie de sécurité', "Enregistrez le dossier, puis copiez le fichier .lmnp et le dossier des justificatifs sur une clé USB ou un disque externe (partie 10)."],
    ],
    aller: [['etape', 4, 'Étape 4'], ['etape', 6, 'Étape 6'], ['etape', 7, 'Étape 7']],
  },
  {
    id: 'declarer', titre: 'Déclarer (avril-mai)',
    lignes: [
      ['1', 'Liasse en ligne', "impots.gouv.fr &gt; Espace professionnel &gt; Déclarer &gt; Résultat (BIC, régime simplifié), saisie en ligne. Formulaires à remplir : 2031, 2031 bis/ter, 2033-A à D. Recopiez l'étape 7 « Liasse à recopier » case par case, dans l'ordre, en cochant au fur et à mesure. Une case à 0 reste vide ; les zones grisées de l'écran des impôts se calculent seules. Le brouillon en ligne est conservé deux mois."],
      ['2', "Vérifier avant d'envoyer", "Le total de l'actif net doit être égal au total du passif (case 180), et le résultat fiscal (case 370 ou 372) identique à celui de l'Accueil."],
      ['3', 'Certificat de dépôt', "Seul le certificat de dépôt prouve que la liasse est partie : téléchargez-le et rangez-le avec le PDF de la liasse."],
      ['4', 'Déclaration de revenus', "Dans l'espace particulier, cochez l'annexe 2042-C-PRO et reportez le résultat dans la case indiquée à l'étape 7. Déposez la liasse AVANT la déclaration de revenus : la case est alors préremplie."],
      ['', 'Date limite', "Deuxième jour ouvré après le 1er mai, plus 15 jours pour le dépôt en ligne : soit vers le 19 mai 2027 pour l'exercice 2026. La date exacte est publiée chaque année dans le calendrier fiscal d'impots.gouv.fr."],
    ],
    aller: [['etape', 7, 'Étape 7']],
  },
  {
    id: 'annee', titre: "Passer à l'année suivante",
    lignes: [
      ['', 'Le bouton', "Outil Année suivante : il fabrique un nouveau dossier .lmnp pour la nouvelle année. Le dossier de l'année écoulée n'est pas modifié : il reste l'archive. Enregistrez le nouveau sous son propre nom."],
      ['', 'Ce qui est prérempli', "Année · capital restant dû de l'emprunt · capitaux propres · valeurs et amortissements cumulés des biens amortis · amortissements reportés · déficits · fonds ALUR · suivi plus-value · réglages · récurrences. Le journal et l'emprunt sont vidés, ainsi que les justificatifs de période de l'année écoulée."],
      ['', 'À faire ensuite', "Dans le nouveau dossier : vérifiez que l'étape 6 ne montre aucune ALERTE sur la reprise de l'an dernier, puis saisissez la nouvelle année."],
      ['', 'Quand', "Dès janvier si vous voulez commencer à saisir, ou après le dépôt de la liasse. Si l'année écoulée est corrigée ensuite (une facture oubliée…) : ouvrez le NOUVEAU dossier et mettez à jour ses soldes d'ouverture (outil Année suivante, ou étape 2 à partir de la liasse corrigée)."],
    ],
    aller: [['vue', 'annee', 'Année suivante']],
  },
  {
    id: 'installer', titre: "Installer l'appli et garder vos fichiers",
    lignes: [
      ['', "Installer l'appli", "Sur ordinateur, dans Chrome ou Edge : cliquez sur « Installer » à droite de la barre d'adresse (ou menu du navigateur &gt; « Installer LMNP pas à pas »). L'appli s'ouvre alors dans sa propre fenêtre, comme un logiciel."],
      ['', 'Sans Internet', "Une fois ouverte une première fois, l'appli fonctionne hors ligne. Elle n'envoie rien : vos chiffres et vos justificatifs restent sur votre ordinateur."],
      ['', 'Votre fichier .lmnp', "Bouton « Enregistrer sur mon ordinateur ». Chrome et Edge écrivent directement dans le fichier choisi ; les autres navigateurs téléchargent une copie (dossier Téléchargements) : rangez-la. Un fichier par année. Pour le rouvrir : « Ouvrir un dossier »."],
      ['', 'Le dossier des justificatifs', "Choisi une fois dans l'outil Justificatifs, par exemple « Justificatifs LMNP » dans vos Documents. Le navigateur redemande votre accord à chaque nouvelle session : c'est normal. Ne renommez pas les fichiers rangés : le journal garde leur chemin."],
      ['', 'Copie de sécurité', "Copiez régulièrement le fichier .lmnp et le dossier des justificatifs sur une clé USB ou un disque externe : après chaque mois saisi, et après la déclaration. Si l'ordinateur tombe en panne, c'est votre seule sauvegarde. Gardez-les 6 ans."],
      ['', 'Le brouillon', "Le brouillon gardé par le navigateur disparaît si vous effacez les données de navigation. La référence, c'est votre fichier .lmnp."],
      ['', 'Ordinateur partagé', "Le brouillon est visible par toute personne qui utilise la même session du navigateur. Avant de partir : enregistrez votre fichier, puis cliquez sur « Nouveau dossier » pour effacer le brouillon. Le mieux reste une session à votre nom."],
      ['', 'Téléphone', "La saisie fonctionne dans le navigateur d'un téléphone, mais l'enregistrement direct dans le fichier et le rangement des justificatifs ne marchent que sur ordinateur, avec Chrome ou Edge."],
    ],
  },
  {
    id: 'controles', titre: 'Lire les vérifications',
    lignes: [
      ['', 'OK', 'Rien à faire.'],
      ['', 'À VÉRIFIER', "L'appli ne peut pas trancher seule : lisez le détail, corrigez si besoin."],
      ['', 'ALERTE', "Erreur certaine ou risque fiscal : à corriger avant de déclarer. L'état du dossier passe à BLOQUANT."],
      ['', 'Loueur professionnel', "Si les recettes dépassent 23 000 € ET les autres revenus d'activité du foyer, le statut change (LMP) : cotisations sociales, autre régime de plus-values. Ne déclarez rien sans conseil."],
    ],
    aller: [['etape', 6, 'Étape 6']],
  },
  {
    id: 'accompagner', titre: 'Cas particuliers : faites-vous accompagner avant de saisir',
    lignes: [
      ['', 'Événements inhabituels', "Vente du logement ou d'un meuble · gros travaux · renégociation ou remboursement anticipé du prêt · loyer impayé · sinistre et indemnité d'assurance · logement utilisé à titre personnel · deuxième logement · location saisonnière · travaux payés par le fonds ALUR · recettes proches de 23 000 €."],
      ['', 'Qui consulter', "Un expert-comptable, ou un centre de gestion agréé. Ces situations changent la façon de compter, ou votre statut fiscal. L'appli explique les règles générales et fait les calculs : elle ne remplace pas le conseil d'un professionnel sur votre situation."],
    ],
  },
];

const ancre = (p) => 'g-' + p.id;

function boutonsAller(aller) {
  if (!aller || !aller.length) return '';
  return `<p class="g-aller"><span>Ouvrir :</span>${aller.map(([type, cible, lab]) => `<button type="button" class="bouton" data-${type}="${esc(cible)}">${esc(lab)}</button>`).join('')}</p>`;
}

function partie(p, i) {
  return `<section class="carte g-partie" aria-labelledby="${ancre(p)}">
    <div class="carte-tete"><h2 id="${ancre(p)}" tabindex="-1"><span class="g-num">${i + 1}.</span> ${esc(p.titre)}</h2>
      <a class="g-haut" href="#g-sommaire">Sommaire</a></div>
    <dl class="g-liste">${p.lignes.map(([n, terme, texte]) => `<div class="g-item${n ? ' g-numerote' : ''}">
      <dt>${n ? `<span class="g-pas" aria-hidden="true">${esc(n)}</span><span class="sr-only">Point ${esc(n)} : </span>` : ''}${esc(terme)}</dt><dd>${texte}</dd></div>`).join('')}</dl>
    ${boutonsAller(p.aller)}
  </section>`;
}

export default {
  id: 'guide',
  titre: "Mode d'emploi",
  sous: 'tout pour bien démarrer',
  icone: '?',
  rendre() {
    return `<div class="m-guide">
    ${entete('Outils', "Mode d'emploi", 'À lire une fois en entier, puis à garder sous la main.')}
    <nav class="carte g-sommaire" aria-labelledby="g-sommaire">
      <div class="carte-tete"><h2 id="g-sommaire" tabindex="-1">Sommaire</h2></div>
      <ol>${PARTIES.map((p) => `<li><a href="#${ancre(p)}">${esc(p.titre)}</a></li>`).join('')}</ol>
    </nav>
    ${PARTIES.map(partie).join('')}
    </div>`;
  },
  aside() {
    return `<div class="pourquoi"><h3>Par où commencer ?</h3><p>Lisez « L'essentiel » et « Chaque mois ». Puis suivez les étapes 1 à 7 dans l'ordre : chaque écran explique ce qu'il attend.</p></div>
      <div class="encart"><h3>Une aide générale</h3><p class="note">LMNP pas à pas explique les règles en général et fait les calculs. Il ne remplace pas le conseil d'un professionnel sur votre situation.</p></div>`;
  },
  init() {
    // Sommaire : défilement vers la partie sans changer l'adresse (#vue-guide reste l'écran affiché).
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('.m-guide a[href^="#g-"]');
      if (!a) return;
      const cible = document.getElementById(a.getAttribute('href').slice(1));
      if (!cible) return;
      e.preventDefault();
      cible.scrollIntoView({ block: 'start' });
      cible.focus({ preventScroll: true });
    });
  },
};

export { PARTIES };
