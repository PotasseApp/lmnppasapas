// Module « Réglages » : bailleur, bien, locataire et bail (onglet Paramètres du classeur).
// Chaque case est contrôlée comme dans le classeur (verifierReglage_) : une valeur refusée n'est pas enregistrée.
import { entete, esc, nombrePourSaisie, pointDeMilliers } from '../ui.js';
import { verifierReglage, recurrencesDuBail, estActive, TYPES_BAIL, MODES_CHARGES, TYPES_REGLAGES } from '../recurrences.js';

let messageBail = null;   // { ok, texte } : résultat de la dernière création des récurrences du bail
const refus = {};         // chemin -> { saisie, msg } : saisie refusée, affichée jusqu'à correction

const LIBELLES = {
  'bien.nom': 'Nom et prénom', 'bien.prenom': 'Votre prénom', 'bien.domicile': 'Adresse de votre domicile', 'gestion.mailGestion': 'Adresse e-mail de gestion',
  'bien.adresse': 'Adresse du logement loué', 'bien.siret': 'Numéro SIRET', 'bien.sie': 'Service des impôts des entreprises (SIE)',
  'gestion.locNom': 'Nom et prénom du locataire', 'gestion.locMail': 'Adresse e-mail du locataire',
  'gestion.bailDebut': 'Début du bail', 'gestion.bailType': 'Type de bail', 'gestion.loyerHC': 'Loyer mensuel hors charges (€)',
  'gestion.charges': 'Charges mensuelles (€)', 'gestion.chargesMode': 'Les charges sont', 'gestion.jourPaiement': 'Jour de paiement du loyer',
  'gestion.depot': 'Dépôt de garantie (€)', 'gestion.irl': 'Indice de référence des loyers (IRL)',
};
const NOMBRES = new Set(['gestion.loyerHC', 'gestion.charges', 'gestion.depot', 'gestion.jourPaiement']);

const lire = (d, chemin) => chemin.split('.').reduce((o, k) => (o ? o[k] : undefined), d);

function caseReglage(d, chemin, o = {}) {
  const id = 'rg-' + chemin.replace(/[^a-z0-9]/gi, '-');
  const r = refus[chemin];
  const valeur = r ? r.saisie : lire(d, chemin);
  const decrit = [o.aide ? id + '-aide' : '', r ? id + '-err' : ''].filter(Boolean).join(' ');
  const communs = `id="${id}" data-reglage="${esc(chemin)}" ${decrit ? `aria-describedby="${decrit}"` : ''} ${r ? 'aria-invalid="true"' : ''}`;
  let saisie;
  if (o.options) {
    saisie = `<select ${communs}><option value="">Choisir…</option>${o.options.map((x) => `<option value="${esc(x)}" ${x === valeur ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`;
  } else {
    const nombre = NOMBRES.has(chemin);
    const v = nombre && !r ? nombrePourSaisie(valeur) : valeur ?? '';
    saisie = `<input ${communs} type="${o.type || 'text'}" ${nombre ? 'inputmode="decimal" class="nombre"' : ''} value="${esc(v)}" ${o.attrs || ''}>`;
  }
  return `<div class="champ ${r ? 'en-erreur' : ''}"><label for="${id}">${esc(LIBELLES[chemin])}</label>${saisie}
    ${o.aide ? `<span class="aide" id="${id}-aide">${esc(o.aide)}</span>` : ''}
    ${r ? `<span class="erreur" id="${id}-err">${esc(r.msg)} : la valeur n'est pas enregistrée.</span>` : ''}</div>`;
}

export default {
  id: 'reglages',
  titre: "Réglages",
  sous: "bailleur, locataire, bail",
  icone: '⚙',

  /** Changement de dossier : une saisie refusée dans l'ancien dossier ne s'affiche pas dans le nouveau. */
  reinitialiser() { messageBail = null; for (const k of Object.keys(refus)) delete refus[k]; },

  rendre(ctx) {
    const d = ctx.dossier;
    d.gestion = d.gestion || {};
    const G = d.gestion;
    const c = (chemin, o) => caseReglage(d, chemin, o);
    const recLoyer = (d.recurrences || []).find((r) => r.categorie === 'loyers' && estActive(r));
    const mobilite = G.bailType === 'Bail mobilité';
    return entete('Outils', 'Réglages', "Les informations sur vous, le logement et le bail. Elles servent à remplir la liasse et à créer les loyers automatiquement.")
      + `<div class="m-reglages">
      <section class="carte"><div class="carte-tete"><h2>Le bailleur</h2></div><div class="carte-corps champs">
        ${c('bien.nom', { attrs: 'autocomplete="name"' })}
        ${c('bien.domicile', { attrs: 'autocomplete="street-address"' })}
        ${c('bien.prenom', { aide: 'Pour vous accueillir sur le tableau de bord. Il ne figure pas sur la liasse.', attrs: 'autocomplete="given-name" maxlength="40"' })}
        ${c('gestion.mailGestion', { type: 'email', aide: "L'adresse que vous utilisez pour la location.", attrs: 'autocomplete="email"' })}
      </div></section>

      <section class="carte"><div class="carte-tete"><h2>Le bien</h2></div><div class="carte-corps champs">
        ${c('bien.adresse')}
        ${c('bien.siret', { aide: '14 chiffres, sur votre avis de situation Insee.', attrs: 'inputmode="numeric" maxlength="17"' })}
        ${c('bien.sie', { aide: 'Indiqué dans votre espace professionnel.' })}
      </div></section>

      <section class="carte"><div class="carte-tete"><h2>Le locataire</h2></div><div class="carte-corps champs">
        ${c('gestion.locNom')}
        ${c('gestion.locMail', { type: 'email' })}
        <p class="aide">Vous êtes responsable de ces informations. Dites à votre locataire que vous les utilisez pour ses quittances. Nous ne les recevons pas.</p>
      </div></section>

      <section class="carte"><div class="carte-tete"><h2>Le bail</h2></div><div class="carte-corps">
        <div class="champs">
          ${c('gestion.bailDebut', { type: 'date' })}
          ${c('gestion.bailType', { options: TYPES_BAIL })}
          ${c('gestion.loyerHC')}
          ${c('gestion.charges')}
          ${c('gestion.chargesMode', { options: MODES_CHARGES, aide: 'Forfait : montant fixe, sans régularisation. Provision : régularisée chaque année.' })}
          ${c('gestion.jourPaiement', { aide: 'De 1 à 31. Un 31 devient le dernier jour des mois plus courts.' })}
          ${c('gestion.depot', { aide: mobilite ? 'Interdit en bail mobilité.' : 'Au plus 2 mois de loyer hors charges en meublé.' })}
          ${c('gestion.irl', { aide: "Celui du bail : l'indice ou son trimestre (ex. T2 2026)." })}
        </div>
        ${mobilite ? '<div class="etat a_revoir"><span>Bail mobilité : charges obligatoirement au forfait et dépôt de garantie interdit.</span></div>' : ''}
        <div class="creer-recs">
          <input type="checkbox" id="rg-creer-recs" ${recLoyer ? 'checked disabled' : ''} aria-describedby="rg-creer-recs-aide">
          <div><label for="rg-creer-recs">Créer les récurrences Loyer et Charges</label>
            <p class="aide" id="rg-creer-recs-aide">${recLoyer
              ? `Déjà créée : ${esc(recLoyer.id)} · ${esc(recLoyer.libelle)}. Pour la modifier ou l'arrêter, passez par l'écran Récurrences.`
              : "Une ligne par mois, au jour de paiement : à partir de janvier, ou du premier paiement après le début du bail. Rien n'est créé en double."}</p>
            ${messageBail ? `<p class="message ${messageBail.ok ? 'ok' : 'ko'}" role="status">${esc(messageBail.texte)}</p>` : ''}
            ${recLoyer ? '<button type="button" class="bouton petit" data-vue="recurrences">Voir les récurrences</button>' : ''}
          </div>
        </div>
      </div></section>
    </div>`;
  },

  aside() {
    return `<div class="pourquoi"><h3>Pourquoi ces réglages ?</h3><p>Vous les saisissez une fois. Le nom, l'adresse et le SIRET figurent en tête de la liasse. Le loyer, les charges et le jour de paiement servent à créer les loyers de l'année sans les retaper.</p></div>
    <div class="encart"><h3>Forfait ou provision ?</h3><p>Avec un forfait, le locataire paie un montant fixe, sans régularisation. Avec une provision, vous comparez chaque année avec les vraies dépenses et vous régularisez.</p></div>
    <div class="encart"><h3>Bail commencé en cours d'année</h3><p>Le premier loyer est souvent au prorata. Saisissez-le ou corrigez-le à la main à l'étape 3.</p></div>`;
  },

  onChange(el, ctx) {
    if (el.id === 'rg-creer-recs') {
      if (!el.checked) return true;
      const r = recurrencesDuBail(ctx.dossier);
      messageBail = r.ok
        ? { ok: true, texte: `Récurrences créées : ${r.faites.join(', ')} (${r.crees.map((x) => x.id).join(', ')}).` }
        : { ok: false, texte: `Les réglages sont enregistrés, mais les récurrences du bail n'ont pas été créées : ${r.raison}.` };
      ctx.toast(messageBail.texte);
      if (r.ok) ctx.changer(); else ctx.rendre();
      return true;
    }
    const chemin = el.dataset && el.dataset.reglage;
    if (!chemin || !Object.prototype.hasOwnProperty.call(TYPES_REGLAGES, chemin)) return false;
    const v = verifierReglage(TYPES_REGLAGES[chemin], el.value);
    if (!v.ok) {
      refus[chemin] = { saisie: el.value, msg: v.msg[0].toUpperCase() + v.msg.slice(1) };
      ctx.toast(`${LIBELLES[chemin]} : ${v.msg}`);
      ctx.rendre();
      return true;
    }
    // En meublé, le dépôt de garantie ne peut pas dépasser deux mois de loyer hors charges (loi du 6 juillet 1989, art. 25-6).
    const loyerHC = chemin === 'gestion.loyerHC' ? v.valeur : Number(ctx.dossier.gestion?.loyerHC) || 0;
    const depot = chemin === 'gestion.depot' ? v.valeur : Number(ctx.dossier.gestion?.depot) || 0;
    // Contrôlé seulement quand on modifie le dépôt : il est fixé à la signature, une baisse de loyer ensuite ne le rend pas irrégulier.
    if (chemin === 'gestion.depot' && loyerHC > 0 && depot > 2 * loyerHC + 0.005) {
      const msg = `le dépôt de garantie d'un meublé est limité à deux mois de loyer hors charges, soit ${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(2 * loyerHC)} €`;
      refus[chemin] = { saisie: el.value, msg: msg[0].toUpperCase() + msg.slice(1) };
      ctx.toast(`${LIBELLES[chemin]} : ${msg}`);
      ctx.rendre();
      return true;
    }
    // Le bail mobilité interdit tout dépôt de garantie (loi du 6 juillet 1989, art. 25-13).
    const typeBail = chemin === 'gestion.bailType' ? v.valeur : ctx.dossier.gestion?.bailType;
    if (typeBail === 'Bail mobilité' && ((chemin === 'gestion.depot' && Number(v.valeur) > 0) || (chemin === 'gestion.bailType' && Number(ctx.dossier.gestion?.depot) > 0))) {
      const msg = 'aucun dépôt de garantie ne peut être demandé dans un bail mobilité';
      refus[chemin] = { saisie: el.value, msg: msg[0].toUpperCase() + msg.slice(1) };
      ctx.toast(`${LIBELLES[chemin]} : ${msg}${chemin === 'gestion.bailType' ? ' (mettez le dépôt à 0 d\'abord)' : ''}`);
      ctx.rendre();
      return true;
    }
    if (TYPES_REGLAGES[chemin] === 'montant' && pointDeMilliers(el.value)) ctx.toast(`${LIBELLES[chemin]} : « ${el.value.trim()} » lu comme ${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(v.valeur)} €.`);
    delete refus[chemin];
    let valeur = v.valeur;
    if (NOMBRES.has(chemin) && valeur === '') valeur = null;
    // L'adresse du locataire tapée ici pendant cette visite est connue du bailleur : pas de question à l'envoi.
    if (chemin === 'gestion.locMail' && ctx.store && ctx.store.destinataire) ctx.store.destinataire.saisi = valeur || null;
    ctx.modifier(chemin, valeur);
    return true;
  },
};
