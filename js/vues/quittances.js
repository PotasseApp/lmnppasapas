// Module « Quittances » : préparer, vérifier, valider, envoyer et ranger la quittance du mois.
// Le bailleur valide chaque quittance ; rien n'est envoyé sans lui, et tout reste sur son ordinateur :
// le PDF est fabriqué dans le navigateur, l'envoi passe par sa propre messagerie.
import { carteBail } from './reglages.js';
import { pl, nomLoueur } from '../mots.js';
import { entete, esc, euros, nombrePourSaisie, lireNombre, dateFr } from '../ui.js';
import { manquants, verifier, valider, pdfQuittance, nomFichierQuittance, nomMois, periode, paiementPropose, phraseQuittance, alertesTexte, uneLigne, relecture, moisAvantLeBail, destinataire, loyersSansQuittance, messageQuittance } from '../quittances.js';
import { lireDossierMemorise, permission, copierDansDossier, cheminJustificatif, appliquerJustificatif, apiDossierDisponible } from '../justificatifs.js';

// envoi : identifiant de la quittance dont la carte « Envoyer » est ouverte.
const etat = { saisie: null, apercu: false, message: null, erreurs: [], envoi: '' };
const aujourdhui = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
const MAIL = /^[^\s@<>()"'\\,;:]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;

function moisParDefaut(d) {
  const faits = new Set((d.quittances || []).map((q) => q.mois));
  const now = new Date();
  if (now.getFullYear() === d.annee) {
    const m = `${d.annee}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    if (!faits.has(m)) return m;
  }
  for (let i = 1; i <= 12; i++) { const m = `${d.annee}-${String(i).padStart(2, '0')}`; if (!faits.has(m)) return m; }
  return `${d.annee}-12`;
}

function saisieParDefaut(d) {
  const G = d.gestion || {};
  const mois = moisParDefaut(d);
  return { mois, loyer: G.loyerHC ?? null, charges: G.charges ?? null, paiement: paiementPropose(mois, G.jourPaiement || 1) };
}

const fichierDe = (d, q) => new File([pdfQuittance(d, q)], nomFichierQuittance(q, destinataire(d, q).nom), { type: 'application/pdf' });

function telecharger(fichier) {
  const url = URL.createObjectURL(fichier);
  const a = document.createElement('a');
  a.href = url; a.download = fichier.name; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Partage avec la pièce jointe : téléphones, et ordinateurs dont le navigateur le permet. */
function partagePossible(f) { try { return !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch { return false; } }

async function partager(d, q, ctx) {
  const f = fichierDe(d, q), m = messageQuittance(d, q);
  try { await navigator.share({ files: [f], title: m.sujet, text: m.texte }); } catch (e) {
    if (e && e.name === 'AbortError') return;
    ctx.toast('Le partage n’a pas fonctionné : enregistrez le PDF, puis ouvrez le message.', { duree: 6000 });
  }
}

/** Ouvre la messagerie du bailleur, message prêt. Un lien « mailto: » ne peut pas porter de pièce jointe. */
function ouvrirMessage(d, q, ctx) {
  const mail = destinataire(d, q).mail;
  if (!MAIL.test(mail)) return ctx.toast('Ajoutez l’adresse mail du locataire dans Locataire et bail.');
  // Destinataire : une adresse que le bailleur n'a pas tapée pendant cette visite vient d'un fichier ou de la
  // copie de travail. Elle lui est montrée, et il la valide, avant que sa messagerie s'ouvre vers elle.
  const dest = ctx.store.destinataire || {};
  if (dest.saisi !== mail && dest.confirme !== mail) {
    if (!confirm(`Le message va être préparé pour cette adresse :\n\n${mail}\n\nElle vient du dossier ouvert, pas d'une saisie faite pendant cette visite. Est-ce bien l'adresse de votre locataire ?`)) {
      return ctx.toast('Message non préparé : corrigez l’adresse du locataire dans Locataire et bail.', { duree: 6000 });
    }
    if (ctx.store.destinataire) ctx.store.destinataire.confirme = mail;
  }
  const m = messageQuittance(d, q);
  const [local, domaine] = [mail.slice(0, mail.lastIndexOf('@')), mail.slice(mail.lastIndexOf('@') + 1)];
  location.href = `mailto:${encodeURIComponent(local)}@${domaine}?subject=${encodeURIComponent(m.sujet)}&body=${encodeURIComponent(m.texte)}`;
}

const PERDU = "Cette quittance date d'avant le bail actuel, et le nom de l'ancien locataire n'y est pas noté. Envoyez le PDF enregistré à l'époque, pour ne pas l'adresser au nouveau locataire.";

/** Carte « Envoyer » : ouverte après la validation, ou depuis la liste. L'appli prépare, le bailleur envoie. */
function carteEnvoi(d, q) {
  const qui = destinataire(d, q);
  if (qui.perdu) return `<section class="carte q-envoi" aria-labelledby="t-envoi"><div class="carte-tete"><h2 id="t-envoi" tabindex="-1">Quittance de ${esc(nomMois(q.mois))}</h2></div><div class="carte-corps">
    <p>${esc(PERDU)} Si c'est toujours le même locataire, cliquez d'abord sur « PDF » dans la liste : l'appli vous demandera de le confirmer.</p><div class="q-actions"><button type="button" class="bouton" data-action="q-plus-tard">Fermer</button></div></div></section>`;
  const m = messageQuittance(d, q), mail = destinataire(d, q).mail, ok = MAIL.test(mail);
  const f = fichierDe(d, q), partage = partagePossible(f), id = esc(q.id);
  return `<section class="carte q-envoi" aria-labelledby="t-envoi"><div class="carte-tete"><h2 id="t-envoi" tabindex="-1">Envoyer la quittance de ${esc(nomMois(q.mois))}</h2></div><div class="carte-corps">
    <dl class="q-message"><div><dt>À</dt><dd>${ok ? esc(mail) : (q.pour && uneLigne(d.gestion?.locNom) !== q.pour.nom ? `Quittance validée pour ${esc(q.pour.nom)}, sans adresse mail. Si c'est la même personne que ${esc(uneLigne(d.gestion?.locNom))}, validez de nouveau ce mois.` : 'Adresse mail du locataire à compléter <button type="button" class="bouton petit" data-vue="reglages">Réglages</button>')}</dd></div>
      <div><dt>Objet</dt><dd>${esc(m.sujet)}</dd></div>
      <div><dt>Message</dt><dd class="q-texte">${esc(m.texte)}</dd></div>
      <div><dt>Pièce jointe</dt><dd>${esc(f.name)}</dd></div></dl>
    ${partage ? `<p class="q-pas"><button type="button" class="bouton plein" data-action="q-partager" data-q="${id}">Envoyer avec le PDF joint</button> <span class="aide">Choisissez votre messagerie, puis le locataire.</span></p>
      <p class="aide">Votre messagerie n'est pas proposée ? Faites-le en deux temps :</p>` : ''}
    <ol class="q-etapes"><li><button type="button" class="bouton${partage ? '' : ' plein'}" data-action="q-pdf" data-q="${id}">Enregistrer le PDF</button></li>
      <li><button type="button" class="bouton${partage ? '' : ' plein'}" data-action="q-message" data-q="${id}" ${ok ? '' : 'disabled'}>Ouvrir le message</button> <span class="aide">Joignez-y le PDF, puis envoyez.</span></li></ol>
    <div class="q-actions"><button type="button" class="bouton" data-action="q-plus-tard">Plus tard</button><button type="button" class="bouton plein" data-action="q-envoyee" data-q="${id}">C'est envoyé</button></div>
  </div></section>`;
}

/** Loyers notés au journal, en attente de la confirmation du bailleur. */
function carteLoyers(liste, manque, avant) {
  const note = avant ? `<p class="aide">${esc(pl(avant, "mois d'avant le bail actuel n'est pas proposé", "mois d'avant le bail actuel ne sont pas proposés"))} : ${avant > 1 ? 'ils concernent' : 'il concerne'} peut-être un autre locataire.</p>` : '';
  if (!liste.length) return note;
  return `<section class="carte"><div class="carte-tete"><h2>Loyers à confirmer</h2><span class="note">${liste.length} mois sans quittance</span></div><div class="carte-corps">
    <p class="aide">Ces loyers sont dans votre journal. Avez-vous bien reçu l'argent ? Confirmez, relisez la quittance, puis envoyez-la.</p>
    <table class="q-liste"><thead><tr><th scope="col">Mois</th><th scope="col" class="nombre">Montant</th><th scope="col">Date au journal</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>
    ${liste.map((x) => `<tr><td>${esc(nomMois(x.mois))}</td><td class="nombre">${euros(x.loyer + x.charges, 2)}</td><td>${esc(dateFr(x.paiement))}</td>
      <td class="q-boutons"><button type="button" class="bouton petit" data-action="q-recu" data-mois="${esc(x.mois)}" ${manque ? 'disabled' : ''} aria-label="J'ai reçu le loyer de ${esc(nomMois(x.mois))}">Loyer reçu</button></td></tr>`).join('')}
    </tbody></table>${note}</div></section>`;
}

/** Range le PDF dans le dossier des justificatifs (s'il a été choisi) et le relie aux lignes du journal. */
async function ranger(d, q) {
  if (!apiDossierDisponible()) return { range: false, raison: 'navigateur' };
  const racine = await lireDossierMemorise();
  if (!racine) return { range: false, raison: 'dossier' };
  if ((await permission(racine, true)) !== 'granted') return { range: false, raison: 'permission' };
  const premiere = d.journal.find((l) => l.id === q.lignes[0]) || { date: q.paiement, categorie: 'loyers', libelle: `Quittance ${nomMois(q.mois)}` };
  const f = fichierDe(d, q);
  const { dossiers, nom } = cheminJustificatif(d.annee, { ...premiere, libelle: `Quittance ${nomMois(q.mois)}` }, f.name, f.type);
  const chemin = await copierDansDossier(racine, dossiers, nom, f);
  q.fichier = chemin;
  appliquerJustificatif(d, q.lignes, chemin, { periode: false });
  return { range: true, chemin };
}

function apercuHtml(d, s) {
  const total = (Number(s.loyer) || 0) + (Number(s.charges) || 0);
  return `<div class="q-apercu" aria-label="Aperçu de la quittance">
    <p class="q-titre">Quittance de loyer</p>
    <p>Période ${esc(periode(s.mois))}</p>
    <div class="q-parties"><p><strong>Bailleur</strong><br>${esc(nomLoueur(d.bien))}<br>${esc(d.bien?.domicile)}</p><p><strong>Locataire</strong><br>${esc(d.gestion?.locNom)}</p></div>
    <p><strong>Logement</strong> : ${esc(d.bien?.adresse)}</p>
    <table class="q-detail"><tbody>
      <tr><th scope="row">Loyer hors charges</th><td>${euros(s.loyer, 2)}</td></tr>
      ${Number(s.charges) > 0 ? `<tr><th scope="row">Charges</th><td>${euros(s.charges, 2)}</td></tr>` : ''}
      <tr class="q-total"><th scope="row">Total reçu</th><td>${euros(total, 2)}</td></tr>
    </tbody></table>
    <p>Paiement reçu le ${esc(dateFr(s.paiement))}.</p>
    <p class="q-phrase"><strong>Le texte que vous signez</strong><br>${esc(phraseQuittance(d, s))}</p>
  </div>
  ${[...relecture(d, s).alertes, ...alertesTexte(d)].map((a) => `<div class="etat a_revoir q-alerte" role="alert"><span>${esc(a)}</span></div>`).join('')}
  ${relecture(d, s).notes.map((n) => `<p class="aide q-note">${esc(n)}</p>`).join('')}`;
}

// Gratuites aujourd'hui. Si elles redevenaient une option payante (js/licence-cles.js) : sans elle, aucun accès aux quittances (ni préparation, ni PDF, ni envoi), même par un bouton resté à l'écran.
const accessible = (ctx) => !ctx.acces || ctx.acces.quittances === true;
const reserver = (actions) => Object.fromEntries(Object.entries(actions).map(([nom, f]) => [nom, (b, ctx, e) => (accessible(ctx) ? f(b, ctx, e) : ctx.rendre())]));

const trouver = (b, ctx) => (ctx.dossier.quittances || []).find((x) => x.id === b.dataset.q);
/** Après la validation, la page montre la carte d'envoi (et les lecteurs d'écran l'annoncent). */
function montrerEnvoi() { setTimeout(() => { const t = document.getElementById('t-envoi'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); } }, 0); }

export default {
  id: 'quittances',
  titre: 'Quittances',
  sous: 'chaque mois, en un clic',
  icone: '✉',

  /** Changement de dossier : la saisie en cours (loyer, charges, aperçu) ne suit pas. */
  reinitialiser() { etat.saisie = null; etat.apercu = false; etat.message = null; etat.erreurs = []; etat.envoi = ''; },

  rendre(ctx) {
    const d = ctx.dossier;
    if (!accessible(ctx)) {
      etat.saisie = null; etat.apercu = false; etat.envoi = ''; etat.message = null; etat.erreurs = [];
      const n = (d.quittances || []).length;
      return entete('Outils', 'Quittances', "Préparez la quittance du mois, vérifiez-la, puis envoyez-la.")
        + `<div class="m-quittances">${ctx.blocDeblocage('quittances')}${n ? `<div class="etat a_revoir" role="note"><span>${pl(n, 'quittance déjà validée reste', 'quittances déjà validées restent')} dans votre dossier. Vous y aurez de nouveau accès avec l'option.</span></div>` : ''}${carteBail(ctx)}</div>`;
    }
    const manque = manquants(d);
    const s = etat.saisie || (etat.saisie = saisieParDefaut(d));
    const qs = (d.quittances || []).filter((q) => q.mois.startsWith(String(d.annee)));
    const aEnvoyer = etat.envoi && qs.find((q) => q.id === etat.envoi);
    const optionsMois = Array.from({ length: 12 }, (_, i) => `${d.annee}-${String(i + 1).padStart(2, '0')}`)
      .map((m) => `<option value="${m}" ${m === s.mois ? 'selected' : ''}>${esc(nomMois(m))}${qs.some((q) => q.mois === m) ? ' (déjà émise)' : ''}</option>`).join('');

    return entete('Outils', 'Quittances', "Préparez la quittance du mois, vérifiez-la, puis validez.")
      + `<div class="m-quittances">
      ${manque.length ? `<div class="etat a_revoir" role="status"><span>Il manque ${esc(manque.join(', '))} pour établir la quittance.</span> ${!d.bien.nom || !d.bien.domicile || !d.bien.adresse ? '<button type="button" class="bouton petit" data-etape="1">Compléter l\'étape 1</button>' : ''} ${d.gestion?.locNom ? '' : '<button type="button" class="bouton petit" data-vue="reglages">Compléter le locataire</button>'}</div>` : ''}
      ${(d.logements || []).length > 1 ? `<div class="etat a_revoir" role="note"><span>Les quittances concernent le logement 1 (${esc(d.logements[0].adresse || 'adresse à compléter')}) et le locataire indiqué dans Locataire et bail. Pour les autres logements, les quittances ne sont pas encore prises en charge.</span></div>` : ''}
      ${etat.message ? `<div class="etat ${etat.message.ok ? 'pret' : 'a_revoir'}" role="status"><span>${esc(etat.message.texte)}</span></div>` : ''}

      ${aEnvoyer ? carteEnvoi(d, aEnvoyer) : ''}
      ${etat.apercu || aEnvoyer ? '' : carteLoyers(loyersSansQuittance(d, aujourdhui()), manque.length > 0, moisAvantLeBail(d))}

      ${aEnvoyer ? '' : `<section class="carte"><div class="carte-tete"><h2>${etat.apercu ? 'Vérifiez la quittance' : 'Nouvelle quittance'}</h2></div><div class="carte-corps">
      ${etat.apercu ? `${apercuHtml(d, s)}
        <div class="q-actions">
          <button type="button" class="bouton" data-action="q-modifier">Modifier</button>
          <button type="button" class="bouton plein" data-action="q-valider">Valider la quittance</button>
        </div>
        <p class="aide">En validant, le loyer${Number(s.charges) > 0 ? ' et les charges' : ''} du mois sont rangés dans votre journal (sans doublon), et le PDF est rangé avec vos justificatifs si vous avez choisi leur dossier.</p>`
      : `<form id="form-quittance" class="champs" novalidate>
          <div class="champ"><label for="q-mois">Mois</label><select id="q-mois" name="mois">${optionsMois}</select></div>
          <div class="champ"><label for="q-loyer">Loyer hors charges reçu (€)</label><input id="q-loyer" name="loyer" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s.loyer))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-charges">Charges reçues (€)</label><input id="q-charges" name="charges" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s.charges))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-paiement">Payé le</label><input id="q-paiement" name="paiement" type="date" value="${esc(s.paiement)}" min="${d.annee}-01-01" max="${d.annee + 1}-01-31"></div>
          <p class="note toute-largeur">Où : le virement du locataire, sur votre relevé de compte. Le partage entre loyer et charges est sur le bail.</p>
          ${etat.erreurs.length ? `<p class="erreur" role="alert">${esc(etat.erreurs.join(' '))}</p>` : ''}
          <div class="q-actions"><button type="submit" class="bouton plein" ${manque.length ? 'disabled' : ''}>Voir la quittance</button></div>
        </form>`}
      </div></section>`}

      <section class="carte"><div class="carte-tete"><h2>Quittances ${esc(String(d.annee))}</h2></div><div class="carte-corps">
      ${qs.length ? `<table class="q-liste"><thead><tr><th scope="col">Mois</th><th scope="col" class="nombre">Montant</th><th scope="col">Payé le</th><th scope="col">Envoyée</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${qs.map((q) => `<tr><td>${esc(nomMois(q.mois))}</td><td class="nombre">${euros(q.loyer + q.charges, 2)}</td><td>${esc(dateFr(q.paiement))}</td><td>${q.envoyee ? `Le ${esc(dateFr(q.envoyee))}` : 'À envoyer'}</td>
          <td class="q-boutons"><button type="button" class="bouton petit" data-action="q-pdf" data-q="${esc(q.id)}" aria-label="Télécharger la quittance de ${esc(nomMois(q.mois))}">PDF</button>
          <button type="button" class="bouton petit" data-action="q-envoyer" data-q="${esc(q.id)}" aria-label="Envoyer la quittance de ${esc(nomMois(q.mois))}">Envoyer</button>
          <button type="button" class="bouton petit q-danger" data-action="q-suppr" data-q="${esc(q.id)}" aria-label="Retirer la quittance de ${esc(nomMois(q.mois))}">Retirer</button></td></tr>`).join('')}
        </tbody></table>` : '<p class="note">Aucune quittance validée pour cette année.</p>'}
      </div></section>
      ${carteBail(ctx)}
    </div>`;
  },

  aside() {
    return `<div class="pourquoi"><h3>Pourquoi des quittances ?</h3><p>Le locataire peut en demander une chaque mois, gratuitement. Elle prouve qu'il a payé. Pour vous, c'est aussi le justificatif du loyer encaissé.</p></div>
    <div class="encart"><h3>Envoyer la quittance</h3><p>L'appli prépare le PDF et le message. Ils partent de votre propre messagerie, quand vous le décidez : rien ne passe par nous.</p></div>
    <div class="encart"><h3>Où sont ces informations ?</h3><p>Votre nom et les adresses se saisissent à l'étape 1, le locataire et le loyer en bas de cette page. Ils restent dans votre dossier, sur votre ordinateur : nous ne les recevons pas.</p></div>
    <div class="encart"><h3>Paiement partiel</h3><p>Si le locataire n'a payé qu'une partie, la loi prévoit un simple reçu, pas une quittance. Saisissez alors le montant à l'étape 5.</p></div>`;
  },

  onSubmit(form, ctx) {
    if (form.id !== 'form-quittance') return false;
    if (!accessible(ctx)) { ctx.rendre(); return true; }
    const s = {
      mois: form.elements.mois.value,
      loyer: lireNombre(form.elements.loyer.value),
      charges: lireNombre(form.elements.charges.value),
      paiement: form.elements.paiement.value,
    };
    if (typeof s.loyer === 'string') s.loyer = NaN;
    if (typeof s.charges === 'string') s.charges = NaN;
    etat.saisie = s; etat.message = null;
    etat.erreurs = verifier(ctx.dossier, s);
    etat.apercu = etat.erreurs.length === 0;
    ctx.rendre();
    return true;
  },

  onChange(el, ctx) {
    if (el.id !== 'q-mois') return false;
    // Nouveau mois : on repropose la date de paiement habituelle.
    const pay = document.getElementById('q-paiement');
    if (pay) pay.value = paiementPropose(el.value, ctx.dossier.gestion?.jourPaiement || 1);
    return true;
  },

  actions: reserver({
    'q-modifier': (b, ctx) => { etat.apercu = false; ctx.rendre(); },
    'q-valider': async (b, ctx) => {
      const d = ctx.dossier;
      let r;
      if (!etat.saisie || !etat.apercu) return;   // second clic pendant que la première validation se termine
      const avert = relecture(d, etat.saisie).alertes;
      if (avert.length && !confirm(`À relire avant de signer :\n\n${avert.join('\n\n')}\n\nValider quand même cette quittance ?`)) return;
      try { r = valider(d, etat.saisie, { uid: ctx.uid }); } catch (e) { etat.apercu = false; etat.erreurs = [e.message]; return ctx.rendre(); }
      // Enregistrée tout de suite : le rangement du PDF peut attendre une autorisation du navigateur.
      const generation = ctx.store.generation;
      etat.apercu = false; etat.erreurs = [];
      etat.saisie = saisieParDefaut(d);
      etat.envoi = r.quittance.id;
      ctx.changer();
      let rangement = { range: false };
      try { rangement = await ranger(d, r.quittance); } catch { rangement = { range: false, raison: 'erreur' }; }
      if (generation !== ctx.store.generation) return;   // un autre dossier a été ouvert entre-temps
      const morceaux = [`Quittance de ${nomMois(r.quittance.mois)} validée.`];
      if (r.ajoutees.length) morceaux.push(`${pl(r.ajoutees.length, 'ligne ajoutée', 'lignes ajoutées')} au journal.`);
      if (r.peutEtreDecembre.length) morceaux.push(`Attention : la ligne reprise (« ${r.peutEtreDecembre[0].libelle} ») est peut-être le paiement du loyer de décembre de l'an dernier, puisqu'il restait des loyers à recevoir au 1er janvier. Si c'est le cas, supprimez cette quittance, ressaisissez ce paiement avec « Nouvelle ligne » et « Mois concerné : décembre », puis revalidez la quittance de janvier.`);
      if (r.dejaDansLAnnee.length) morceaux.push(`Ce loyer est déjà dans le journal de ${d.annee} (ligne « ${r.dejaDansLAnnee[0].libelle} »), alors qu'il a été payé en ${r.quittance.paiement.slice(0, 4)}. Le total de l'année est juste. L'an prochain, ne ressaisissez pas ce paiement : il serait compté deux fois.`);
      if (r.quittance.aRecevoir > 0) morceaux.push(`Payé en ${r.quittance.paiement.slice(0, 4)} : ${euros(r.quittance.aRecevoir, 2)} ne sont pas ajoutés au journal de ${d.annee}, mais appartiennent pourtant à ${d.annee}. Ajoutez-les aux « Loyers à recevoir » de clôture (étape 2, case 068). L'an prochain, saisissez ce paiement au journal avec « Mois concerné : ${nomMois(r.quittance.mois)} », et mettez à jour cette case.`);
      if (r.reprises.length) morceaux.push('Le loyer était déjà dans le journal : rien en double.');
      for (const e of r.ecarts) morceaux.push(`Attention : « ${e.libelle} » vaut ${euros(e.journal, 2)} dans le journal et ${euros(e.quittance, 2)} sur la quittance.`);
      morceaux.push(rangement.range ? 'PDF rangé avec vos justificatifs.' : (rangement.raison === 'dossier' ? 'Pour ranger le PDF automatiquement, choisissez le dossier des justificatifs (écran Justificatifs).' : ''));
      etat.message = { ok: r.ecarts.length === 0, texte: morceaux.filter(Boolean).join(' ') };
      if (rangement.range) ctx.changer(); else ctx.rendre();
      montrerEnvoi();
    },
    'q-pdf': (b, ctx) => {
      const q = (ctx.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      if (destinataire(ctx.dossier, q).perdu) {
        // Même locataire avec un nouveau bail, ou date corrigée : le bailleur le sait, l'appli non. Sa réponse est notée.
        const nom = uneLigne(ctx.dossier.gestion?.locNom);
        if (!nom || !confirm(`Cette quittance de ${nomMois(q.mois)} date d'avant le début du bail actuel, et le nom du locataire n'y est pas noté.\n\nCe locataire était-il déjà ${nom} ?\n\nOK : oui, le PDF est établi à ce nom.\nAnnuler : non, c'était quelqu'un d'autre.`)) return ctx.toast(PERDU, { duree: 9000 });
        q.pour = { nom, mail: String(ctx.dossier.gestion?.locMail || '').trim(), adresse: uneLigne(ctx.dossier.bien?.adresse) };
        ctx.changer();
      }
      telecharger(fichierDe(ctx.dossier, q));
    },
    'q-envoyer': (b, ctx) => {
      const q = (ctx.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      etat.envoi = q.id; etat.apercu = false; etat.message = null;
      ctx.rendre();
      montrerEnvoi();
    },
    'q-recu': (b, ctx) => {
      const x = loyersSansQuittance(ctx.dossier, aujourdhui()).find((l) => l.mois === b.dataset.mois);
      if (!x) return;
      etat.saisie = { mois: x.mois, loyer: x.loyer, charges: x.charges, paiement: x.paiement };
      etat.message = null;
      etat.erreurs = verifier(ctx.dossier, etat.saisie);
      etat.apercu = etat.erreurs.length === 0;
      ctx.rendre();
    },
    'q-partager': (b, ctx) => { const q = trouver(b, ctx); if (q) partager(ctx.dossier, q, ctx); },
    'q-message': (b, ctx) => { const q = trouver(b, ctx); if (q) ouvrirMessage(ctx.dossier, q, ctx); },
    'q-plus-tard': (b, ctx) => { etat.envoi = ''; ctx.rendre(); },
    'q-envoyee': (b, ctx) => {
      const q = trouver(b, ctx);
      if (!q) return;
      q.envoyee = aujourdhui();
      etat.envoi = '';
      etat.message = { ok: true, texte: `Quittance de ${nomMois(q.mois)} notée comme envoyée le ${dateFr(q.envoyee)}.` };
      ctx.changer();
    },
    'q-suppr': (b, ctx) => {
      const d = ctx.dossier;
      const q = (d.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      if (!confirm(`Retirer la quittance de ${nomMois(q.mois)} de la liste ? Les lignes du journal et le PDF déjà rangé ne sont pas supprimés.`)) return;
      d.quittances = d.quittances.filter((x) => x.id !== q.id);
      if (etat.envoi === q.id) etat.envoi = '';
      etat.message = { ok: true, texte: `Quittance de ${nomMois(q.mois)} retirée de la liste.` };
      ctx.changer();
    },
  }),
};
