// Module « Récurrences » : ce qui revient chaque mois, chaque trimestre ou chaque année.
// Tableau éditable (comme l'onglet du classeur), ajout contrôlé, puis génération des écritures avec aperçu.
import { entete, esc, dateFr, nombrePourSaisie, lireNombre } from '../ui.js';
import { CATEGORIES } from '../categories.js';
import {
  FREQUENCES, JUSTIFS, CATEGORIES_EXCLUES, generer, probleme, numeroter, controler, ajouterRecurrence, borner, estActive,
  textesGeneration,
} from '../recurrences.js';

// État propre à l'écran (non enregistré dans le dossier)
let limite = '';            // date limite choisie pour la génération
let ajoutOuvert = false;
let erreurAjout = '';
let brouillon = {};         // valeurs du formulaire d'ajout, gardées si une erreur s'affiche
// Seuls champs d'une récurrence que le tableau peut modifier (S-15) : ni « id », ni « jusqua », ni une clé interne.
const CHAMPS_MODIFIABLES = new Set(['active', 'libelle', 'categorie', 'frequence', 'debut', 'fin', 'variable', 'montant', 'justif', 'lien', 'dates', 'remarque']);

const aujourdhui = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
};

const GROUPES = [['produit', 'Recettes'], ['charge', 'Dépenses'], ['fiscal', 'Fonds ALUR'], ['immobilisation', 'Achat amortissable'], ['hors_resultat', 'Hors résultat']];
const optionsCategorie = (sel) => '<option value="">— choisir —</option>' + GROUPES.map(([t, lab]) => `<optgroup label="${lab}">`
  + CATEGORIES.filter((c) => c.type === t && (!CATEGORIES_EXCLUES.includes(c.id) || c.id === sel)).map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.label)}</option>`).join('') + '</optgroup>').join('');
const majuscule = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const options = (liste, sel) => liste.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');

function ligne(r) {
  const p = `recurrences#${esc(r.id)}`;
  const pb = probleme(r) || '';   // calculé, jamais écrit dans le dossier (J-36)
  const actif = estActive(r);
  const nom = r.libelle ? ` ${r.libelle}` : '';
  return `<tr class="${actif ? '' : 'inactive'} ${pb ? 'a-corriger' : ''}">
    <th scope="row" class="numero">${esc(r.id)}</th>
    <td class="centre"><input type="checkbox" data-bind="${p}.active" ${actif ? 'checked' : ''} aria-label="Active : ${esc(r.id + nom)}"></td>
    <td><input aria-label="Libellé ${esc(r.id)}" data-bind="${p}.libelle" value="${esc(r.libelle)}"></td>
    <td><select aria-label="Catégorie ${esc(r.id)}" data-bind="${p}.categorie">${optionsCategorie(r.categorie)}</select></td>
    <td><select aria-label="Fréquence ${esc(r.id)}" data-bind="${p}.frequence">${options(FREQUENCES, r.frequence)}</select></td>
    <td><input type="date" aria-label="Première échéance ${esc(r.id)}" data-bind="${p}.debut" value="${esc(r.debut)}"></td>
    <td><input type="date" aria-label="Fin ${esc(r.id)}" data-bind="${p}.fin" value="${esc(r.fin)}"></td>
    <td><select aria-label="Montant fixe ou variable ${esc(r.id)}" data-bind="${p}.variable">${options([['fixe', 'Fixe'], ['variable', 'Variable']], r.variable ? 'variable' : 'fixe')}</select></td>
    <td class="num"><input class="nombre" inputmode="decimal" aria-label="Montant en euros ${esc(r.id)}" data-nombre data-bind="${p}.montant" value="${esc(r.variable ? '' : nombrePourSaisie(r.montant))}" ${r.variable ? 'disabled placeholder="à la facture"' : ''}></td>
    <td><select aria-label="Justificatif ${esc(r.id)}" data-bind="${p}.justif">${options(JUSTIFS, r.justif)}</select>
      ${r.justif === 'periode' ? `<input aria-label="Document de la période ${esc(r.id)}" placeholder="nom du fichier" data-bind="${p}.lien" value="${esc(r.lien)}">` : ''}</td>
    <td><input aria-label="Dates choisies ${esc(r.id)}" placeholder="${r.frequence === 'dates' ? '15/01, 15/07' : ''}" data-bind="${p}.dates" value="${esc(r.dates)}" ${r.frequence === 'dates' ? '' : 'disabled'}></td>
    <td><input aria-label="Remarque ${esc(r.id)}" data-bind="${p}.remarque" value="${esc(r.remarque)}"></td>
    <td class="controle-rec">${pb ? `<span class="ko">${esc(majuscule(pb))}</span>` : '<span class="ok">OK</span>'}</td>
    <td class="memoire">${r.jusqua ? `<span>${esc(dateFr(r.jusqua) || r.jusqua)}</span>
      <button type="button" class="bouton petit" data-action="recVider" data-id="${esc(r.id)}" aria-label="Vider la date « générée jusqu'au » de ${esc(r.id)}">Vider</button>` : '<span class="note">—</span>'}</td>
    <td><button type="button" class="bouton petit danger" data-action="recSupprimer" data-id="${esc(r.id)}" aria-label="Supprimer la récurrence ${esc(r.id + nom)}">✕</button></td>
  </tr>`;
}

function formulaireAjout(d) {
  const b = brouillon;
  const v = (k, def = '') => esc(b[k] ?? def);
  return `<form id="form-rec-ajout" class="ajout" novalidate>
    <div class="champs">
      <div class="champ"><label for="ra-libelle">Libellé</label><input id="ra-libelle" name="libelle" value="${v('libelle')}" required><span class="aide">Exemple : Charges de copropriété.</span></div>
      <div class="champ"><label for="ra-categorie">Catégorie</label><select id="ra-categorie" name="categorie">${optionsCategorie(b.categorie)}</select></div>
      <div class="champ"><label for="ra-frequence">Fréquence</label><select id="ra-frequence" name="frequence">${options(FREQUENCES, b.frequence || 'mensuelle')}</select></div>
      <div class="champ"><label for="ra-debut">Première échéance</label><input id="ra-debut" name="debut" type="date" value="${v('debut', `${d.annee}-01-01`)}"></div>
      <div class="champ"><label for="ra-fin">Fin (facultatif)</label><input id="ra-fin" name="fin" type="date" value="${v('fin')}"><span class="aide">Vide : sans fin.</span></div>
      <div class="champ"><label for="ra-variable">Montant</label><select id="ra-variable" name="variable">${options([['fixe', 'Fixe : toujours le même'], ['variable', 'Variable : à compléter à chaque facture']], b.variable ? 'variable' : 'fixe')}</select></div>
      <div class="champ"><label for="ra-montant">Montant fixe (€)</label><input id="ra-montant" name="montant" inputmode="decimal" class="nombre" value="${v('montant')}"><span class="aide">Toujours positif. Laissé de côté si le montant est variable.</span></div>
      <div class="champ"><label for="ra-justif">Justificatif</label><select id="ra-justif" name="justif">${options(JUSTIFS, b.justif || 'echeance')}</select></div>
      <div class="champ"><label for="ra-lien">Document de la période</label><input id="ra-lien" name="lien" value="${v('lien')}" placeholder="nom du fichier"><span class="aide">Facultatif. Pour « Un pour la période » : le document (échéancier, contrat) recopié sur chaque ligne. Vous pourrez aussi le joindre plus tard dans Justificatifs.</span></div>
      <div class="champ"><label for="ra-dates">Dates choisies</label><input id="ra-dates" name="dates" value="${v('dates')}" placeholder="15/01, 15/07"><span class="aide">Seulement pour la fréquence « Dates choisies » : jj/mm, séparées par des virgules.</span></div>
      <div class="champ"><label for="ra-remarque">Remarque</label><input id="ra-remarque" name="remarque" value="${v('remarque')}"></div>
    </div>
    ${erreurAjout ? `<p class="erreur" role="alert">${esc(erreurAjout)}</p>` : ''}
    <div class="boutons"><button type="submit" class="bouton plein">Ajouter</button><button type="button" class="bouton" data-action="recFermerAjout">Annuler</button></div>
  </form>`;
}

function blocGeneration(d) {
  const lim = borner(d, limite || aujourdhui());
  const g = generer(d, lim);
  const parRec = g.resume.map((x) => `<li><strong>${esc(x.id)}</strong> · ${esc(textesGeneration.ligne(x))}
      ${x.dates.length ? `<span class="dates">${x.dates.map((s) => esc(dateFr(s))).join(', ')}</span>` : ''}</li>`).join('');
  const ign = g.ignorees.map((x) => `<li>${esc(textesGeneration.ignoree(x))}</li>`).join('');
  return `<section class="carte"><div class="carte-tete"><h2>Générer les écritures</h2></div><div class="carte-corps">
    <div class="champs limite">
      <div class="champ"><label for="rec-limite">Créer les échéances jusqu'au</label>
        <input id="rec-limite" type="date" value="${esc(lim)}" min="${d.annee}-01-01" max="${d.annee}-12-31">
        <span class="aide">Aujourd'hui par défaut, dans l'année ${d.annee}.</span></div>
    </div>
    <h3>Aperçu</h3>
    <p class="total">${esc(textesGeneration.apercu(g))}</p>
    ${parRec ? `<ul class="apercu">${parRec}</ul>` : ''}
    ${ign ? `<ul class="apercu ignorees">${ign}</ul>` : ''}
    <div class="boutons">
      <button type="button" class="bouton plein" data-action="recGenerer" data-limite="${esc(lim)}" ${g.total ? '' : 'disabled'}>${g.total ? `Créer ${g.total} écriture(s) dans le journal` : 'Rien à créer'}</button>
      <button type="button" class="bouton" data-etape="3">Voir le journal</button>
    </div>
  </div></section>`;
}

export default {
  id: 'recurrences',
  titre: "Récurrences",
  sous: "ce qui revient chaque mois",
  icone: '↻',

  /** Changement de dossier : formulaire d'ajout et date limite ne suivent pas (S-11). */
  reinitialiser() { limite = ''; ajoutOuvert = false; erreurAjout = ''; brouillon = {}; },

  rendre(ctx) {
    const d = ctx.dossier;
    d.recurrences = d.recurrences || [];
    numeroter(d);
    controler(d);
    const recs = d.recurrences;
    const nbKO = recs.filter((r) => r.probleme).length;
    return entete('Outils', 'Récurrences', "Notez une fois ce qui revient à date fixe : loyer, charges, assurance, abonnements. L'appli crée ensuite les lignes du journal pour vous.")
      + `<div class="m-recurrences">
      ${nbKO ? `<div class="etat a_revoir"><span>${nbKO} récurrence(s) à corriger : elles ne seront pas générées tant que la colonne Contrôle n'indique pas OK.</span></div>` : ''}
      <section class="carte"><div class="carte-tete"><h2>Vos récurrences</h2>
        ${ajoutOuvert ? '' : '<button type="button" class="bouton plein" data-action="recOuvrirAjout">+ Ajouter une récurrence</button>'}</div>
        ${ajoutOuvert ? `<div class="carte-corps">${formulaireAjout(d)}</div>` : ''}
        ${recs.length ? `<div class="defile"><table class="grille recs">
          <thead><tr><th scope="col">N°</th><th scope="col">Active</th><th scope="col">Libellé</th><th scope="col">Catégorie</th><th scope="col">Fréquence</th><th scope="col">Première échéance</th><th scope="col">Fin</th><th scope="col">Fixe ou variable</th><th scope="col" class="num">Montant</th><th scope="col">Justificatif</th><th scope="col">Dates choisies</th><th scope="col">Remarque</th><th scope="col">Contrôle</th><th scope="col">Générée jusqu'au</th><th scope="col"><span class="sr-only">Supprimer</span></th></tr></thead>
          <tbody>${recs.map(ligne).join('')}</tbody></table></div>`
        : (ajoutOuvert ? '' : '<p class="vide">Aucune récurrence. Ajoutez-en une, ou créez le loyer et les charges depuis les Réglages du bail.</p>')}
      </section>
      ${recs.length ? blocGeneration(d) : ''}
    </div>`;
  },

  aside() {
    return `<div class="m-recurrences aside-rec"><div class="pourquoi"><h3>À quoi ça sert ?</h3><p>Une récurrence, c'est une recette ou une dépense qui revient à date fixe. Vous la décrivez une fois, puis l'appli crée les lignes du journal jusqu'à la date choisie. Vous pouvez relancer sans risque : rien n'est créé deux fois.</p></div>
    <div class="encart"><h3>Les mots du tableau</h3>
      <dl class="lexique">
        <dt>Première échéance</dt><dd>La date du premier paiement. Les suivantes tombent le même jour, chaque mois, trimestre, semestre ou année. Un 31 devient le dernier jour des mois plus courts.</dd>
        <dt>Dates choisies</dt><dd>Pour ce qui tombe à des dates irrégulières, par exemple 15/01, 15/07.</dd>
        <dt>Fixe ou variable</dt><dd>Variable : la ligne est créée sans montant. Vous le complétez à l'étape 3 quand la facture arrive.</dd>
        <dt>Justificatif</dt><dd>« Un par échéance » : une pièce à joindre à chaque ligne. « Un pour la période » : un seul document (échéancier, contrat) recopié sur chaque ligne. « Aucun » : la ligne est marquée sans justificatif.</dd>
        <dt>Active</dt><dd>Décochez pour suspendre. Les échéances passées pendant la pause sont sautées pour de bon.</dd>
        <dt>Générée jusqu'au</dt><dd>La date jusqu'où les lignes ont déjà été créées. Videz-la pour recréer les échéances manquantes, par exemple après avoir avancé la première échéance : celles déjà au journal ne sont pas recréées.</dd>
      </dl></div>
    <div class="encart"><h3>Un cas particulier ?</h3><p class="note">Loyer qui change en cours d'année, mois offert, bail qui s'arrête : modifiez la récurrence (fin, montant) avant de générer, ou corrigez la ligne à l'étape 3. En cas de doute, faites-vous accompagner.</p></div></div>`;
  },

  actions: {
    recOuvrirAjout(b, ctx) { ajoutOuvert = true; erreurAjout = ''; brouillon = {}; ctx.rendre(); document.getElementById('ra-libelle')?.focus(); },
    recFermerAjout(b, ctx) { ajoutOuvert = false; erreurAjout = ''; brouillon = {}; ctx.rendre(); },
    recVider(b, ctx) {
      const r = ctx.dossier.recurrences.find((x) => x.id === b.dataset.id);
      if (!r) return;
      r.jusqua = '';
      ctx.toast(`${r.id} : mémoire vidée. Les échéances déjà au journal ne seront pas recréées.`);
      ctx.changer();
    },
    recSupprimer(b, ctx) {
      const d = ctx.dossier;
      const r = d.recurrences.find((x) => x.id === b.dataset.id);
      if (!r) return;
      if (!confirm(`Supprimer la récurrence ${r.id}${r.libelle ? ' « ' + r.libelle + ' »' : ''} ? Les lignes déjà créées restent dans le journal.`)) return;
      d.recurrences = d.recurrences.filter((x) => x !== r);
      ctx.toast(`Récurrence ${r.id} supprimée.`);
      ctx.changer();
    },
    recGenerer(b, ctx) {
      const g = generer(ctx.dossier, b.dataset.limite, { ecrire: true, uid: ctx.uid });
      ctx.toast(textesGeneration.fait(g));
      ctx.changer();
    },
  },

  onChange(el, ctx) {
    if (el.id === 'rec-limite') { limite = el.value; ctx.rendre(); return true; }
    if (el.closest && el.closest('#form-rec-ajout')) return true;
    const chemin = el.dataset && el.dataset.bind;
    if (!chemin || !chemin.startsWith('recurrences#')) return false;
    const [tete, champ] = chemin.split('.');
    if (!CHAMPS_MODIFIABLES.has(champ)) return true;
    const r = (ctx.dossier.recurrences || []).find((x) => x.id === tete.slice('recurrences#'.length));
    if (!r) return true;
    let v = el.value;
    if (champ === 'active') v = el.checked;
    else if (champ === 'variable') v = el.value === 'variable';
    else if (champ === 'montant') {
      v = lireNombre(v);
      // Un texte illisible n'est jamais enregistré : il compterait 0 sans prévenir.
      if (typeof v === 'string') { el.setAttribute('aria-invalid', 'true'); ctx.toast(`« ${v.slice(0, 30)} » n'est pas un montant : tapez des chiffres, par exemple 1 550,50.`); return true; }
      el.removeAttribute('aria-invalid');
    }
    if (champ === 'debut' && r.jusqua && v && r.debut && v < r.debut && r.jusqua >= v) {
      ctx.toast("Première échéance avancée : videz « Générée jusqu'au » pour créer les échéances plus anciennes.");
    }
    r[champ] = v;
    r.probleme = probleme(r);
    ctx.changer();
    return true;
  },

  onSubmit(form, ctx) {
    if (form.id !== 'form-rec-ajout') return false;
    const f = Object.fromEntries(new FormData(form).entries());
    brouillon = { ...f, variable: f.variable === 'variable' };
    const res = ajouterRecurrence(ctx.dossier, {
      libelle: f.libelle, categorie: f.categorie, frequence: f.frequence, debut: f.debut, fin: f.fin,
      variable: f.variable === 'variable', montant: f.montant, justif: f.justif, lien: f.lien,
      dates: f.dates, remarque: f.remarque, active: true,
    });
    if (!res.ok) {
      erreurAjout = res.erreur;
      ctx.rendre();
      document.querySelector('#form-rec-ajout [role="alert"]')?.scrollIntoView({ block: 'nearest' });
      return true;
    }
    ajoutOuvert = false; erreurAjout = ''; brouillon = {};
    ctx.toast(`Récurrence ${res.rec.id} ajoutée. Générez ses écritures plus bas.`);
    ctx.changer();
    return true;
  },
};
