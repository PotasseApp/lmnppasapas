// Module « Quittances » : préparer, vérifier, valider, envoyer et ranger la quittance du mois.
// Le bailleur valide chaque quittance ; rien n'est envoyé sans lui, et tout reste sur son ordinateur :
// le PDF est fabriqué dans le navigateur, l'envoi passe par sa propre messagerie.
import { entete, esc, euros, nombrePourSaisie, lireNombre, dateFr } from '../ui.js';
import { manquants, verifier, valider, pdfQuittance, nomFichierQuittance, nomMois, periode, paiementPropose, phraseQuittance, alertesTexte, uneLigne, avertissementPaiement } from '../quittances.js';
import { lireDossierMemorise, permission, copierDansDossier, cheminJustificatif, appliquerJustificatif, apiDossierDisponible } from '../justificatifs.js';

const etat = { saisie: null, apercu: false, message: null, erreurs: [] };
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

const fichierDe = (d, q) => new File([pdfQuittance(d, q)], nomFichierQuittance(q, d.gestion?.locNom), { type: 'application/pdf' });

function telecharger(fichier) {
  const url = URL.createObjectURL(fichier);
  const a = document.createElement('a');
  a.href = url; a.download = fichier.name; a.rel = 'noopener';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Envoi par le bailleur lui-même : partage du fichier (téléphone, Windows) ou, à défaut, téléchargement + mail prérempli. */
async function envoyer(d, q, ctx) {
  const f = fichierDe(d, q);
  const titre = `Quittance de loyer — ${nomMois(q.mois)}`;
  // La signature tient sur une ligne : un nom lu dans un fichier ne peut pas ajouter de paragraphe au message (S-8).
  const texte = `Bonjour,\n\nVeuillez trouver ci-joint votre quittance de loyer pour la période ${periode(q.mois)}.\n\nBien cordialement,\n${uneLigne(d.bien?.nom).slice(0, 200)}`;
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: titre, text: texte }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  telecharger(f);
  const mail = String(d.gestion?.locMail || '').trim();
  if (MAIL.test(mail)) {
    // Destinataire (D-5) : une adresse que le bailleur n'a pas tapée pendant cette visite vient d'un fichier ou de la
    // copie de travail. Elle lui est montrée, et il la valide, avant que sa messagerie s'ouvre vers elle.
    const dest = ctx.store.destinataire || {};
    if (dest.saisi !== mail && dest.confirme !== mail) {
      if (!confirm(`Le message va être préparé pour cette adresse :\n\n${mail}\n\nElle vient du dossier ouvert, pas d'une saisie faite pendant cette visite. Est-ce bien l'adresse de votre locataire ?`)) {
        ctx.toast('PDF téléchargé. Message non préparé : corrigez l’adresse du locataire dans les Réglages.', { duree: 6000 });
        return;
      }
      if (ctx.store.destinataire) ctx.store.destinataire.confirme = mail;
    }
    const [local, domaine] = [mail.slice(0, mail.lastIndexOf('@')), mail.slice(mail.lastIndexOf('@') + 1)];
    location.href = `mailto:${encodeURIComponent(local)}@${domaine}?subject=${encodeURIComponent(titre)}&body=${encodeURIComponent(texte)}`;
    ctx.toast('PDF téléchargé : joignez-le au message qui vient de s’ouvrir.');
  } else {
    ctx.toast('PDF téléchargé. Ajoutez l’e-mail du locataire dans les Réglages pour préparer le message.');
  }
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
    <div class="q-parties"><p><strong>Bailleur</strong><br>${esc(d.bien?.nom)}<br>${esc(d.bien?.domicile)}</p><p><strong>Locataire</strong><br>${esc(d.gestion?.locNom)}</p></div>
    <p><strong>Logement</strong> : ${esc(d.bien?.adresse)}</p>
    <table class="q-detail"><tbody>
      <tr><th scope="row">Loyer hors charges</th><td>${euros(s.loyer, 2)}</td></tr>
      ${Number(s.charges) > 0 ? `<tr><th scope="row">Charges</th><td>${euros(s.charges, 2)}</td></tr>` : ''}
      <tr class="q-total"><th scope="row">Total reçu</th><td>${euros(total, 2)}</td></tr>
    </tbody></table>
    <p>Paiement reçu le ${esc(dateFr(s.paiement))}.</p>
    <p class="q-phrase"><strong>Le texte que vous signez</strong><br>${esc(phraseQuittance(d, s))}</p>
  </div>
  ${alertesTexte(d).map((a) => `<div class="etat a_revoir q-alerte" role="alert"><span>${esc(a)}</span></div>`).join('')}`;
}

export default {
  id: 'quittances',
  titre: 'Quittances',
  sous: 'chaque mois, en un clic',
  icone: '✉',

  /** Changement de dossier : la saisie en cours (loyer, charges, aperçu) ne suit pas (S-11). */
  reinitialiser() { etat.saisie = null; etat.apercu = false; etat.message = null; etat.erreurs = []; },

  rendre(ctx) {
    const d = ctx.dossier;
    const manque = manquants(d);
    const s = etat.saisie || (etat.saisie = saisieParDefaut(d));
    const qs = (d.quittances || []).filter((q) => q.mois.startsWith(String(d.annee)));
    const optionsMois = Array.from({ length: 12 }, (_, i) => `${d.annee}-${String(i + 1).padStart(2, '0')}`)
      .map((m) => `<option value="${m}" ${m === s.mois ? 'selected' : ''}>${esc(nomMois(m))}${qs.some((q) => q.mois === m) ? ' (déjà émise)' : ''}</option>`).join('');

    return entete('Outils', 'Quittances', "Préparez la quittance du mois, vérifiez-la, puis validez. Rien ne part sans votre accord, et tout reste sur votre ordinateur.")
      + `<div class="m-quittances">
      ${manque.length ? `<div class="etat a_revoir" role="status"><span>Il manque ${esc(manque.join(', '))} pour établir la quittance.</span> <button type="button" class="bouton petit" data-vue="reglages">Compléter les réglages</button></div>` : ''}
      ${(d.logements || []).length > 1 ? `<div class="etat a_revoir" role="note"><span>Les quittances concernent le logement 1 (${esc(d.logements[0].adresse || 'adresse à compléter')}) et le locataire indiqué dans les Réglages. Pour les autres logements, les quittances ne sont pas encore prises en charge.</span></div>` : ''}
      ${etat.message ? `<div class="etat ${etat.message.ok ? 'pret' : 'a_revoir'}" role="status"><span>${esc(etat.message.texte)}</span></div>` : ''}

      <section class="carte"><div class="carte-tete"><h2>${etat.apercu ? 'Vérifiez la quittance' : 'Nouvelle quittance'}</h2></div><div class="carte-corps">
      ${etat.apercu ? `${apercuHtml(d, s)}
        <div class="q-actions">
          <button type="button" class="bouton" data-action="q-modifier">← Modifier</button>
          <button type="button" class="bouton plein" data-action="q-valider">Valider la quittance</button>
        </div>
        <p class="aide">En validant, le loyer${Number(s.charges) > 0 ? ' et les charges' : ''} du mois sont rangés dans votre journal (sans doublon), et le PDF est rangé avec vos justificatifs si vous avez choisi leur dossier.</p>`
      : `<form id="form-quittance" class="champs" novalidate>
          <div class="champ"><label for="q-mois">Mois</label><select id="q-mois" name="mois">${optionsMois}</select></div>
          <div class="champ"><label for="q-loyer">Loyer hors charges reçu (€)</label><input id="q-loyer" name="loyer" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s.loyer))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-charges">Charges reçues (€)</label><input id="q-charges" name="charges" inputmode="decimal" class="nombre" value="${esc(nombrePourSaisie(s.charges))}" autocomplete="off" maxlength="12"></div>
          <div class="champ"><label for="q-paiement">Payé le</label><input id="q-paiement" name="paiement" type="date" value="${esc(s.paiement)}" min="${d.annee}-01-01" max="${d.annee + 1}-01-31"></div>
          ${etat.erreurs.length ? `<p class="erreur" role="alert">${esc(etat.erreurs.join(' '))}</p>` : ''}
          <div class="q-actions"><button type="submit" class="bouton plein" ${manque.length ? 'disabled' : ''}>Voir la quittance</button></div>
        </form>`}
      </div></section>

      <section class="carte"><div class="carte-tete"><h2>Quittances ${esc(String(d.annee))}</h2></div><div class="carte-corps">
      ${qs.length ? `<table class="q-liste"><thead><tr><th scope="col">Mois</th><th scope="col" class="nombre">Montant</th><th scope="col">Payé le</th><th scope="col">Rangée</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${qs.map((q) => `<tr><td>${esc(nomMois(q.mois))}</td><td class="nombre">${euros(q.loyer + q.charges, 2)}</td><td>${esc(dateFr(q.paiement))}</td><td>${q.fichier ? 'Oui' : '—'}</td>
          <td class="q-boutons"><button type="button" class="bouton petit" data-action="q-pdf" data-q="${esc(q.id)}" aria-label="Télécharger la quittance de ${esc(nomMois(q.mois))}">PDF</button>
          <button type="button" class="bouton petit" data-action="q-envoyer" data-q="${esc(q.id)}" aria-label="Envoyer la quittance de ${esc(nomMois(q.mois))}">Envoyer</button>
          <button type="button" class="bouton petit q-danger" data-action="q-suppr" data-q="${esc(q.id)}" aria-label="Retirer la quittance de ${esc(nomMois(q.mois))}">Retirer</button></td></tr>`).join('')}
        </tbody></table>` : '<p class="note">Aucune quittance validée pour cette année.</p>'}
      </div></section>
    </div>`;
  },

  aside() {
    return `<div class="pourquoi"><h3>Pourquoi des quittances ?</h3><p>Le locataire peut en demander une chaque mois, gratuitement. Elle prouve qu'il a payé. Pour vous, c'est aussi le justificatif du loyer encaissé.</p></div>
    <div class="encart"><h3>Qui envoie ?</h3><p>Vous. L'appli prépare le PDF ; « Envoyer » ouvre votre propre messagerie (ou le partage du téléphone). Rien ne passe par nous.</p></div>
    <div class="encart"><h3>Paiement partiel</h3><p>Si le locataire n'a payé qu'une partie, la loi prévoit un simple reçu, pas une quittance. Saisissez alors le montant à l'étape 3.</p></div>`;
  },

  onSubmit(form, ctx) {
    if (form.id !== 'form-quittance') return false;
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

  actions: {
    'q-modifier': (b, ctx) => { etat.apercu = false; ctx.rendre(); },
    'q-valider': async (b, ctx) => {
      const d = ctx.dossier;
      let r;
      const avert = avertissementPaiement(d, etat.saisie);
      if (avert && !confirm(avert)) return;
      try { r = valider(d, etat.saisie, { uid: ctx.uid }); } catch (e) { etat.apercu = false; etat.erreurs = [e.message]; return ctx.rendre(); }
      let rangement = { range: false };
      try { rangement = await ranger(d, r.quittance); } catch { rangement = { range: false, raison: 'erreur' }; }
      const morceaux = [`Quittance de ${nomMois(r.quittance.mois)} validée.`];
      if (r.ajoutees.length) morceaux.push(`${r.ajoutees.length} ligne(s) ajoutée(s) au journal.`);
      if (r.peutEtreDecembre.length) morceaux.push(`Attention : la ligne reprise (« ${r.peutEtreDecembre[0].libelle} ») est peut-être le paiement du loyer de décembre de l'an dernier, puisqu'il restait des loyers à recevoir au 1er janvier. Si c'est le cas, supprimez cette quittance, ressaisissez ce paiement avec « Nouvelle ligne » et « Mois concerné : décembre », puis revalidez la quittance de janvier.`);
      if (r.dejaDansLAnnee.length) morceaux.push(`Attention : le journal de ${d.annee} compte déjà ce mois (ligne « ${r.dejaDansLAnnee[0].libelle} »), alors que le paiement est arrivé en ${r.quittance.paiement.slice(0, 4)}. Le total de l'année est juste, mais l'an prochain, NE ressaisissez PAS ce paiement au journal : il serait compté deux fois.`);
      if (r.quittance.aRecevoir > 0) morceaux.push(`Payé en ${r.quittance.paiement.slice(0, 4)} : ${euros(r.quittance.aRecevoir, 2)} ne sont pas ajoutés au journal de ${d.annee}, mais appartiennent pourtant à ${d.annee}. Ajoutez-les aux « Loyers à recevoir » de clôture (étape 2, case 068). L'an prochain, saisissez ce paiement au journal avec « Mois concerné : ${nomMois(r.quittance.mois)} », et mettez à jour cette case.`);
      if (r.reprises.length) morceaux.push('Le loyer était déjà dans le journal : rien en double.');
      for (const e of r.ecarts) morceaux.push(`Attention : « ${e.libelle} » vaut ${euros(e.journal, 2)} dans le journal et ${euros(e.quittance, 2)} sur la quittance.`);
      morceaux.push(rangement.range ? 'PDF rangé avec vos justificatifs.' : (rangement.raison === 'dossier' ? 'Pour ranger le PDF automatiquement, choisissez le dossier des justificatifs (écran Justificatifs).' : ''));
      etat.message = { ok: r.ecarts.length === 0, texte: morceaux.filter(Boolean).join(' ') };
      etat.apercu = false; etat.erreurs = [];
      etat.saisie = saisieParDefaut(d);
      ctx.changer();
    },
    'q-pdf': (b, ctx) => {
      const q = (ctx.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (q) telecharger(fichierDe(ctx.dossier, q));
    },
    'q-envoyer': (b, ctx) => {
      const q = (ctx.dossier.quittances || []).find((x) => x.id === b.dataset.q);
      if (q) envoyer(ctx.dossier, q, ctx);
    },
    'q-suppr': (b, ctx) => {
      const d = ctx.dossier;
      const q = (d.quittances || []).find((x) => x.id === b.dataset.q);
      if (!q) return;
      if (!confirm(`Retirer la quittance de ${nomMois(q.mois)} de la liste ? Les lignes du journal et le PDF déjà rangé ne sont pas supprimés.`)) return;
      d.quittances = d.quittances.filter((x) => x.id !== q.id);
      etat.message = { ok: true, texte: `Quittance de ${nomMois(q.mois)} retirée de la liste.` };
      ctx.changer();
    },
  },
};
