// Étape 3, « Biens amortis » : une carte par bien, et une fenêtre pour le remplir. Du texte et des calculs déjà faits par
// js/engine.js : rien n'est calculé ici. Toute donnée du dossier est échappée.
import { esc, euros, champ, dateFr, bulleAide } from './ui.js';
import { aideBien } from './aides-bilan.js';
import { POSTES } from './categories.js';
import { pl } from './mots.js';

const nature = (im) => POSTES.find((p) => p.id === im.poste) || POSTES[2];
const vide = (x) => x === null || x === undefined || x === '';
/** Bien créé puis laissé sans rien : il ne compte pas, la fenêtre le retire en se fermant. */
export const bienVide = (im) => !String(im.designation || '').trim() && !Number(im.valeur) && !im.miseEnService && !Number(im.cumulDebut) && !im.sortie;

/** Ce qui manque ou ne va pas, en clair. */
function points(im) {
  if (!/incomplète/.test(im.problemes[0] || '')) return im.problemes;
  const m = [Number(im.valeur) ? '' : 'la valeur', im.miseEnService ? '' : 'la date', im.poste !== 'terrains' && !Number(im.duree) ? 'la durée' : ''].filter(Boolean);
  return [m.length ? `Il manque ${m.length > 1 ? `${m.slice(0, -1).join(', ')} et ${m.at(-1)}` : m[0]}` : 'À compléter'];
}

/** Cartes, dans l'ordre terrain, logement, meubles. avant : dans la reprise de la liasse, on compare les cumuls de l'an dernier. */
export function cartesBiens(immos, d, { avant = false, libelle = () => '' } = {}) {
  const rang = (im) => POSTES.findIndex((p) => p.id === im.poste);
  return `<div class="biens">${[...immos].sort((a, b) => rang(a) - rang(b)).map((im) => {
    const terrain = im.poste === 'terrains', v = Number(im.valeur) || 0, P = points(im);
    const infos = [
      v ? ['Valeur', euros(v)] : null,
      avant ? (terrain ? null : [`Amorti au 31/12/${d.annee - 1}`, euros(Number(im.cumulDebut) || 0)]) : (terrain || !v ? null : [`Amorti en ${d.annee}`, euros(im.dotation)]),
      avant || terrain || !v ? null : ['Reste à amortir', euros(im.valeurNette)],
    ].filter(Boolean);
    const duree = terrain ? 'Ne s\'amortit pas' : im.duree ? `Sur ${pl(im.duree, 'an', 'ans')}` : '';
    const date = im.sortie ? `sorti le ${dateFr(im.sortie)}` : im.miseEnService && !terrain ? `depuis le ${dateFr(im.miseEnService)}` : '';
    const aide = bulleAide(im.designation || nature(im).label, aideBien(im));
    return `<div class="bien-boite"><button type="button" class="bien-carte${P.length ? ' a-corriger' : ''}" data-bien="${esc(im.id)}" aria-haspopup="dialog" aria-describedby="${aide.id}">
      <span class="bien-nature">${esc(nature(im).label)}</span><strong>${esc(im.designation || 'Sans nom')}</strong>
      ${d.logements.length > 1 ? `<span class="bien-note">${esc(libelle(im.logement))}</span>` : ''}
      ${infos.length ? `<span class="bien-chiffres">${infos.map(([t, x]) => `<span><small>${t}</small>${x}</span>`).join('')}</span>` : ''}
      ${duree || date ? `<span class="bien-note">${[duree, date].filter(Boolean).join(', ')}</span>` : ''}
      ${avant && im.statut === 'acquis' ? `<span class="bien-note">Acheté en ${d.annee} : il ne fait pas partie de la liasse ${d.annee - 1}.</span>` : ''}
      ${P.length ? `<span class="bien-alerte">${esc(P.join('. '))}</span>` : ''}
      <span class="bien-modifier" aria-hidden="true">Modifier</span></button>${aide.html}</div>`;
  }).join('')}</div>`;
}

export function totalBiens(lignes) {
  return `<dl class="biens-total" id="total-biens" tabindex="-1">${lignes.map(([t, x]) => `<div><dt>${t}</dt><dd>${euros(x)}</dd></div>`).join('')}</dl>`;
}

const EXEMPLE = { terrains: 'Ex. terrain', constructions: 'Ex. gros œuvre, toiture, cuisine', autres: 'Ex. canapé, lave-linge' };
/** Contenu de la fenêtre d'un bien. im : bien calculé ; sortie : partie « jeté, donné ou vendu » ouverte. */
export function fenetreBien(im, d, { options, sortie = false }) {
  const p = `immos#${im.id}`, N = d.annee, terrain = im.poste === 'terrains', acquis = im.statut === 'acquis';
  const P = im.problemes.filter((x) => !/incomplète/.test(x));
  const cumul = acquis || terrain ? !!Number(im.cumulDebut) : true;
  // Sous chaque case : où lire l'information. Personne ne doit deviner. Trois cas : repris de l'an dernier par l'appli,
  // recopié du tableau du comptable, ou premier enregistrement (achat de l'année, première année au réel).
  const cas = !acquis && d.source?.annee ? 'suite' : !acquis && !d.reprise.premierReel ? 'copie' : 'neuf';
  const ou = (copie, neuf) => ({ suite: `Repris de votre dossier ${N - 1} : ne changez rien.`, copie, neuf })[cas];
  return `<div class="dlg-tete"><h2 id="t-bien" tabindex="-1">${esc(im.designation || 'Votre bien')}</h2><button type="button" class="dlg-fermer" data-fermer="dlg-bien" aria-label="Fermer (vos saisies sont gardées)">✕</button></div>
    <fieldset class="bien-natures"><legend class="sr-only">Nature du bien</legend>${POSTES.map((x) => `<label><input type="radio" name="bien-poste" data-bind="${esc(p)}.poste" value="${x.id}" ${x.id === im.poste ? 'checked' : ''}><span><strong>${esc(x.label)}</strong><small>${esc(x.aide)}</small></span></label>`).join('')}</fieldset>
    <div class="champs champs-2">
      ${champ(`${p}.designation`, 'Nom du bien', im.designation, { aide: esc(aideBien(im)), ou: ou("Où : le nom de la ligne, dans le tableau d'amortissement de votre comptable.", 'Un nom simple, que vous reconnaîtrez.'), attrs: `placeholder="${EXEMPLE[im.poste] || ''}" maxlength="200"` })}
      ${champ(`${p}.valeur`, 'Valeur (€)', im.valeur, { nombre: true, aide: terrain ? 'La part du terrain dans le prix du logement.' : im.poste === 'constructions' ? 'Sans la part du terrain, à mettre sur une carte à part.' : 'Le prix payé.',
        ou: ou("Où : même ligne, colonne « Valeur d'origine », « Valeur brute » ou « Prix d'achat ».", terrain ? 'Où : le prix total est dans l\'acte de vente du notaire. La part du terrain est souvent de 10 à 20 % de ce prix.' : im.poste === 'constructions' ? 'Où : l\'acte de vente du notaire (prix total moins le terrain), ou la facture des travaux.' : 'Où : la facture ou le ticket, montant TTC.') })}
      ${champ(`${p}.miseEnService`, 'Mise en service', im.miseEnService, { type: 'date', aide: 'Le jour où ce bien a commencé à servir à la location.', ou: ou("Où : même ligne, colonne « Mise en service », « Date d'entrée » ou « Date d'acquisition ».", 'Où : la date de début du premier bail. Acheté pendant la location : la date de la facture.') })}
      ${terrain && !im.duree ? '' : champ(`${p}.duree`, 'Durée (en années)', im.duree, { nombre: true, aide: esc(terrain ? 'Un terrain ne s\'amortit pas : videz cette case.' : POSTES.find((x) => x.id === im.poste)?.aide || ''),
        ou: ou('Où : même ligne, colonne « Durée ». Un taux à la place ? Divisez 100 par le taux : 20 % font 5 ans.', terrain ? '' : im.poste === 'constructions' ? 'Repères : gros œuvre 50 à 75 ans, toiture et étanchéité 25, installations 20 à 30, aménagements 10 à 15.' : 'Repères : meubles et électroménager, 5 à 10 ans.') })}
      ${cumul ? champ(`${p}.cumulDebut`, `Déjà amorti au 1er janvier ${N} (€)`, im.cumulDebut || null, { nombre: true, aide: 'Tout ce qui a déjà été amorti sur ce bien, depuis le début.',
        ou: ou(`Où : même ligne, colonne « Cumul au 31/12/${N - 1} ». Deux colonnes, « antérieurs » et « dotation ${N - 1} » ? Additionnez-les.`, `Laissez vide. Si vous louiez déjà avant ${N}, l'appli affiche plus bas le montant exact à recopier, une fois la valeur, la date et la durée remplies.`), attrs: 'placeholder="0"' }) : ''}
      ${d.logements.length > 1 ? `<div class="champ"><label for="bien-logement">Logement</label><select id="bien-logement" data-bind="${esc(p)}.logement">${options(im.logement)}</select></div>` : ''}
    </div>
    ${acquis ? `<label class="bien-deja"><input type="checkbox" data-bind="${esc(p)}.dejaPossede" ${im.dejaPossede ? 'checked' : ''}><span><strong>Déjà à vous avant</strong> de le mettre en location</span></label>
      <p class="note">${im.dejaPossede ? "Rien à noter à l'étape 5." : `Acheté en ${N} : notez aussi l'achat à l'étape 5 (« Gros achat »), pour le même montant.`}</p>` : ''}
    <details class="bien-sortie" ${sortie || im.sortie || !vide(im.prixSortie) ? 'open' : ''}><summary>Il a été jeté, donné ou vendu</summary><div class="champs champs-2">
      ${champ(`${p}.sortie`, 'Date de sortie', im.sortie || '', { type: 'date', ou: 'Le jour où il a quitté le logement.' })}
      ${champ(`${p}.prixSortie`, 'Prix de vente (€)', im.prixSortie, { nombre: true, aide: 'Vide s\'il est jeté ou donné.', ou: 'Vendu, ou pas encore entièrement amorti ? L\'appli ne sait pas encore le calculer : faites-vous aider avant de déposer.' })}</div></details>
    ${P.length ? `<div class="bien-points" role="status">${P.map((x) => `<p>${esc(x)}.</p>`).join('')}</div>` : ''}
    <p class="bien-calcul" role="status">${terrain ? 'Un terrain ne s\'amortit pas : il figure seulement au bilan.' : im.dotation > 0 ? `Amortissement ${N} : <strong>${euros(im.dotation, 2)}</strong>. Il restera <strong>${euros(im.valeurNette, 2)}</strong> à amortir.` : ''}</p>
    <div class="dlg-actions"><button type="button" class="bouton petit danger bien-suppr" data-suppr-immo="${esc(im.id)}">Supprimer ce bien</button><button type="button" class="bouton citron" data-fermer="dlg-bien">Terminé</button></div>`;
}

/** Questions fréquentes de l'étape, une réponse courte chacune. */
export function questionsBiens(N) {
  const Q = [
    ['Pourquoi séparer le terrain du logement ?', '<p>Le terrain ne s\'amortit pas, même pour un appartement. Retirez sa part du prix (souvent 10 à 20 %) et ajoutez-la sur une carte « Terrain ».</p>'],
    ['Quelle durée choisir ?', '<p>Meubles et équipements : 5 à 10 ans. Logement et travaux : 10 à 75 ans, selon la partie (gros œuvre, toiture, installations).</p><p>Vous recopiez une liasse ? Gardez ses durées.</p>'],
    ['Où mettre les frais de notaire et d\'agence ?', '<p>Au choix :</p><ul><li><strong>dans le prix du logement</strong> : ils s\'amortissent avec lui, répartis entre terrain et construction ;</li><li><strong>en charges</strong>, mais seulement l\'année de l\'achat. À l\'étape 5 : les taxes dans « Autres impôts et taxes », les honoraires dans « Autres charges externes ».</li></ul><p>Où : le décompte du notaire, reçu après la vente.</p><p>Vous avez acheté avant de passer au réel ? Mettez-les dans le prix.</p>'],
    [`J'ai acheté un bien en ${N}`, '<ol><li>Ajoutez-le ici.</li><li>Notez l\'achat à l\'étape 5 (« Gros achat »).</li></ol><p>L\'appli vérifie que les deux montants sont égaux.</p>'],
    ['Je l\'avais déjà avant de le louer', `<p>Loué depuis ${N} ? Mettez la date de mise en location, puis cochez « Déjà à vous avant ». Rien à noter à l'étape 5.</p>`],
    ['J\'ai jeté, donné ou vendu un bien', '<p>Ne le supprimez pas : la liasse doit montrer cette sortie (2033-C). Ouvrez sa carte et indiquez la date, et le prix s\'il est vendu.</p><p>L\'appli ne gère pas encore les ventes.</p>'],
  ];
  return `<section class="carte"><div class="carte-tete"><h2>Vos questions</h2></div><div class="questions">${Q.map(([q, r]) => `<details name="questions-biens"><summary>${esc(q)}</summary><div>${r}</div></details>`).join('')}</div></section>`;
}
