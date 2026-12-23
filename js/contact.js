// Page « Nous écrire » : problème technique ou avis.
//  - L'appli (app.html) n'a pas le droit d'envoyer quoi que ce soit (CSP connect-src 'none') : elle ouvre cette page à part.
//  - Rien du dossier n'est lu ici. L'appli ne confie que l'étape en cours, sa version et, pour préremplir, le prénom et l'adresse
//    mail ; ces deux-là passent par le navigateur (jamais par l'adresse de la page) et sont effacés aussitôt lus.
//  - L'envoi va UNIQUEMENT vers notre propre domaine (<meta name="lmnp-contact">). Adresse vide : rien ne part, et la page le dit.
const $ = (id) => document.getElementById(id);
const form = $('form-contact'), reponse = $('k-reponse'), ouvertA = Date.now();
const MAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/, NOM = /^[\p{L}][\p{L}\p{M}' ’.-]{0,59}$/u;
const CLE_CONTACT = 'lmnp-pas-a-pas:contact';

/** Adresse de la page : #motif=…&ou=…&v=… ; seules des valeurs prévues sont acceptées. */
function depuisAdresse() {
  const p = new URLSearchParams(location.hash.slice(1)), v = p.get('v') || '';
  return { motif: p.get('motif') === 'avis' ? 'avis' : 'probleme', ou: p.get('ou') || '', version: /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v) ? v : '' };
}
function identite() {
  try {
    const brut = localStorage.getItem(CLE_CONTACT);
    localStorage.removeItem(CLE_CONTACT);
    const x = JSON.parse(brut || '{}');
    return { prenom: NOM.test(x?.prenom) ? x.prenom : '', mail: typeof x?.mail === 'string' && MAIL.test(x.mail) ? x.mail : '' };
  } catch { return { prenom: '', mail: '' }; }
}
/** « Firefox 146, Windows » : lisible par la personne, qui voit exactement ce qu'elle joint. */
function navigateur(ua) {
  const n = [['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/], ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/], ['Safari', /Version\/(\d+).*Safari/]].map(([nom, re]) => [nom, re.exec(ua)]).find(([, m]) => m);
  const s = [['Android', /Android/], ['iPhone', /iPhone/], ['iPad', /iPad/], ['Windows', /Windows/], ['Mac', /Mac OS/], ['Linux', /Linux/]].find(([, re]) => re.test(ua));
  return `${n ? `${n[0]} ${n[1][1]}` : 'navigateur inconnu'}${s ? `, ${s[0]}` : ''}`;
}

const arrivee = depuisAdresse(), moi = identite();
const technique = `${arrivee.version ? `appli ${arrivee.version}, ` : ''}${navigateur(navigator.userAgent)}, écran ${window.innerWidth} × ${window.innerHeight}`;
const motif = () => form.elements.motif.value;
function adapter() {
  const avis = motif() === 'avis';
  for (const x of form.querySelectorAll('[data-pour]')) x.hidden = x.dataset.pour !== motif();
  $('l-message').textContent = avis ? 'Votre avis' : 'Que se passe-t-il\u00a0?';
  $('l-mail').textContent = avis ? 'Votre adresse mail (facultatif)' : 'Votre adresse mail, pour la réponse';
}
form.elements.motif.value = arrivee.motif;
if ([...$('k-ou').options].some((o) => o.value === arrivee.ou)) $('k-ou').value = arrivee.ou;
$('k-prenom').value = moi.prenom;
$('k-mail').value = moi.mail;
$('k-technique').textContent = technique;
adapter();
form.addEventListener('change', (e) => { if (e.target.name === 'motif') adapter(); });

function dire(texte, classe, el) {
  reponse.textContent = texte;
  reponse.className = `s-message ${classe}`;
  if (el) el.focus();
}
function adresseService() {
  const v = (document.querySelector('meta[name="lmnp-contact"]')?.content || '').trim();
  return /^\/(?!\/)[A-Za-z0-9/_.-]{1,200}$/.test(v) && !v.includes('..') ? v : '';   // un chemin du même site, jamais une autre origine
}
/** Message en clair, pour le copier si l'envoi est impossible. */
function enClair() {
  const avis = motif() === 'avis', ou = $('k-ou');
  return [avis ? 'Avis' : `Problème technique : ${ou.value ? ou.selectedOptions[0].textContent.trim() : 'non précisé'}`, '', $('k-message').value.trim(), '', $('k-prenom').value.trim(), $('k-mail').value.trim(), ...(!avis && $('k-infos').checked ? [technique] : [])].join('\n').trim();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  $('k-copier').hidden = true;
  const avis = motif() === 'avis', message = $('k-message').value.trim(), prenom = $('k-prenom').value.trim().replace(/\s+/g, ' '), mail = $('k-mail').value.trim();
  if (!avis && !$('k-ou').value) return dire('Dites où se trouve le problème.', 'erreur', $('k-ou'));
  if (message.length < 10) return dire(avis ? 'Écrivez votre avis en quelques mots.' : 'Décrivez le problème en quelques mots.', 'erreur', $('k-message'));
  if (/(?:\d[ .\u00a0]?){14}/.test(message)) return dire('Votre message contient un numéro à 14 chiffres, sans doute un SIRET. Enlevez-le : je n\'en ai pas besoin.', 'erreur', $('k-message'));
  if (!NOM.test(prenom)) return dire('Indiquez votre prénom.', 'erreur', $('k-prenom'));
  if (mail ? !MAIL.test(mail) || mail.length > 254 : !avis) return dire('Indiquez votre adresse mail, sinon je ne peux pas vous répondre.', 'erreur', $('k-mail'));
  const merci = () => { dire(mail ? `C'est envoyé, merci ! Je vous réponds sous 48 h à ${mail}.` : 'C\'est envoyé, merci pour votre avis !', 'ok'); form.querySelector('[type=submit]').hidden = true; $('k-message').readOnly = true; };
  if ($('k-site').value) return merci();   // robot probable : rien ne part

  const url = adresseService();
  if (!url) { $('k-copier').hidden = false; return dire('Rien n\'est parti : l\'envoi n\'est pas encore branché sur ce site d\'essai. Vous pouvez copier votre message.', 'erreur'); }
  const bouton = form.querySelector('[type=submit]');
  bouton.disabled = true;
  bouton.setAttribute('aria-busy', 'true');
  try {
    const corps = new URLSearchParams({ motif: motif(), ou: avis ? '' : $('k-ou').value, note: avis ? form.elements.note.value : '', message, prenom, mail, infos: !avis && $('k-infos').checked ? technique : '', publier: avis && $('k-publier').checked ? '1' : '0', site: '', duree: String(Date.now() - ouvertA) });
    const rep = await fetch(url, { method: 'POST', body: corps, credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: { Accept: 'application/json' } });
    if (rep.ok) return merci();
    $('k-copier').hidden = false;
    dire(rep.status === 429 ? 'Trop de messages envoyés d\'ici. Réessayez dans une heure.' : 'Votre message n\'est pas parti. Réessayez dans un moment, ou copiez-le pour ne pas le perdre.', 'erreur');
  } catch {
    $('k-copier').hidden = false;
    dire('Connexion impossible : votre message n\'est pas parti. Réessayez dans un moment, ou copiez-le pour ne pas le perdre.', 'erreur');
  } finally {
    bouton.disabled = false;
    bouton.removeAttribute('aria-busy');
  }
});
$('k-copier').addEventListener('click', () => {
  const rate = () => { $('k-message').focus(); $('k-message').select(); dire('Copie refusée par le navigateur : le texte est sélectionné, faites Ctrl+C.', 'erreur'); };
  if (!navigator.clipboard) return rate();
  navigator.clipboard.writeText(enClair()).then(() => dire('Message copié.', 'ok'), rate);
});
