// Page d'accueil : formulaire d'inscription (prénom, nom, mail, lettre d'info).
// Sécurité et vie privée :
//  - l'envoi se fait UNIQUEMENT vers notre propre domaine (adresse lue dans <meta name="lmnp-inscription">,
//    qui doit être un chemin du même site ; la CSP n'autorise de toute façon que connect-src 'self') ;
//  - seuls le prénom, le nom, le mail et les deux consentements partent ; jamais une donnée du dossier ;
//  - tant que l'adresse du service est vide (site sur GitHub Pages), RIEN n'est envoyé : on passe
//    directement à l'appli, en le disant honnêtement.
// Le prénom et le nom sont confiés à l'appli par sessionStorage (même site, effacé à la fermeture de l'onglet),
// jamais dans l'adresse de la page.

import { VENTE } from './licence-cles.js';
import { enLancement } from './prix.js';

// Offre de lancement terminée : les prix écrits dans la page passent au prix normal, sans attendre une mise à jour du site.
if (!enLancement(VENTE.produits.declaration)) for (const x of document.querySelectorAll('[data-apres]')) x.textContent = x.dataset.apres;

const form = document.getElementById('form-acces');
const champ = (id) => document.getElementById(id);
const message = champ('s-message');
const ouvertA = Date.now();

const MAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
// Lettres de toutes langues, espaces, trait d'union, apostrophes, point ; 1 à 60 caractères.
const NOM = /^[\p{L}][\p{L}\p{M}' ’.-]{0,59}$/u;
const CLE_ACCUEIL = 'lmnp-pas-a-pas:inscription';

function adresseService() {
  const v = (document.querySelector('meta[name="lmnp-inscription"]')?.content || '').trim();
  // un chemin du même site seulement (« /inscription/inscription.php »), jamais une autre origine
  return /^\/(?!\/)[A-Za-z0-9/_.-]{1,200}$/.test(v) && !v.includes('..') ? v : '';
}

function erreur(texte, el) {
  message.textContent = texte;
  message.classList.remove('ok');
  message.classList.add('erreur');
  if (el) el.focus();
}

function versAppli(prenom, nom) {
  try { sessionStorage.setItem(CLE_ACCUEIL, JSON.stringify({ prenom, nom })); } catch { /* navigation privée stricte : l'appli demandera le prénom */ }
  location.assign('app.html');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const prenom = champ('s-prenom').value.trim().replace(/\s+/g, ' ');
  const nom = champ('s-nom').value.trim().replace(/\s+/g, ' ');
  const adresse = champ('s-mail').value.trim();
  message.classList.remove('erreur', 'ok');
  if (!NOM.test(prenom)) return erreur('Indiquez votre prénom.', champ('s-prenom'));
  if (!NOM.test(nom)) return erreur('Indiquez votre nom.', champ('s-nom'));
  if (!MAIL.test(adresse) || adresse.length > 254) return erreur('Vérifiez votre adresse mail (par exemple vous@exemple.fr).', champ('s-mail'));
  if (!champ('s-cgu').checked) return erreur('Cochez la case pour accepter les conditions d\'utilisation.', champ('s-cgu'));
  // Robot probable (champ piège rempli) : on fait comme si tout allait bien, sans rien envoyer.
  if (champ('s-site').value) return versAppli(prenom, nom);

  const url = adresseService();
  if (!url) {
    message.textContent = 'C\'est parti ! (Les mails d\'accès arrivent bientôt : pour l\'instant, votre adresse n\'est ni envoyée ni enregistrée.)';
    message.classList.add('ok');
    return setTimeout(() => versAppli(prenom, nom), 900);
  }

  const bouton = form.querySelector('button[type="submit"]');
  bouton.setAttribute('aria-busy', 'true');
  bouton.disabled = true;
  try {
    const corps = new URLSearchParams({ prenom, nom, mail: adresse, cgu: '1', lettre: champ('s-lettre').checked ? '1' : '0', site: '', duree: String(Date.now() - ouvertA) });
    const rep = await fetch(url, { method: 'POST', body: corps, credentials: 'same-origin', cache: 'no-store', redirect: 'error', headers: { Accept: 'application/json' } });
    if (rep.status === 429) return erreur('Trop de tentatives depuis cette connexion. Réessayez dans une heure.');
    if (!rep.ok) return erreur('L\'inscription n\'a pas abouti. Vérifiez vos informations et réessayez.');
    message.textContent = 'C\'est fait ! Un mail de bienvenue part vers ' + adresse + '. On vous emmène dans l\'appli…';
    message.classList.add('ok');
    setTimeout(() => versAppli(prenom, nom), 1200);
  } catch {
    erreur('Connexion impossible pour l\'instant. Réessayez dans un moment.');
  } finally {
    bouton.removeAttribute('aria-busy');
    bouton.disabled = false;
  }
});

// ---- fenêtre des vidéos (bouton « Vidéos d'une minute » en haut) et son carrousel
(() => {
  const dlg = document.getElementById('dlg-videos');
  const ouvrir = document.getElementById('ouvrir-videos');
  const piste = document.getElementById('carrousel');
  if (!dlg || !ouvrir || !piste || typeof dlg.showModal !== 'function') { if (ouvrir) ouvrir.hidden = true; return; }
  const fleches = dlg.querySelectorAll('[data-carrousel]');
  const pas = () => { const li = piste.querySelector('li'); return li ? li.getBoundingClientRect().width + 20 : 200; };
  const majFleches = () => {
    const max = piste.scrollWidth - piste.clientWidth - 2;
    dlg.querySelector('.s-fleches').hidden = max <= 0;   // tout tient à l'écran : rien à faire défiler
    fleches.forEach((b) => { b.disabled = b.dataset.carrousel === '-1' ? piste.scrollLeft <= 2 : piste.scrollLeft >= max; });
  };
  ouvrir.addEventListener('click', () => { dlg.showModal(); piste.scrollLeft = 0; majFleches(); piste.focus(); });
  document.getElementById('fermer-videos').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // clic sur le fond sombre
  dlg.addEventListener('close', () => ouvrir.focus());
  fleches.forEach((b) => b.addEventListener('click', () => piste.scrollBy({ left: Number(b.dataset.carrousel) * pas() })));
  piste.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); piste.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * pas() }); }
  });
  piste.addEventListener('scroll', majFleches, { passive: true });
  window.addEventListener('resize', majFleches);
})();

// ---- vidéos prêtes : format large sur ordinateur, vertical sur téléphone. Rien n'est téléchargé avant le clic.
(() => {
  const dlg = document.getElementById('dlg-video');
  const video = document.getElementById('video-site');
  const liens = document.querySelectorAll('a[data-video]');
  if (!dlg || !video || !liens.length || typeof dlg.showModal !== 'function') return; // le lien ouvre alors la vidéo directement
  const version = new URL(import.meta.url).search;   // « ?v=… » de ce script : une vidéo remplacée n'est jamais relue dans la mémoire du téléphone
  const vertical = window.matchMedia('(max-width: 760px) and (orientation: portrait)');
  let origine = null;
  const suite = document.getElementById('video-suite'), simu = document.getElementById('ouvrir-simu');
  const versSimu = document.getElementById('video-simu'), dlgSimu = document.getElementById('dlg-simu');
  versSimu.addEventListener('click', () => { dlg.close(); if (!dlgSimu.open) simu.click(); });   // déjà ouvert dessous : ses réponses sont gardées
  for (const lien of liens) {
    lien.addEventListener('click', (e) => {
      e.preventDefault();
      origine = lien;
      const fichier = `video/${lien.dataset.video}-${vertical.matches ? 'vertical' : 'large'}`;
      if (video.dataset.fichier !== fichier) {
        video.dataset.fichier = fichier;
        document.getElementById('titre-video').textContent = lien.querySelector('strong').textContent;
        video.querySelector('track').src = `video/${lien.dataset.video}.vtt${version}`;
        video.poster = `${fichier}.webp${version}`;
        video.src = `${fichier}.mp4${version}`;
      }
      suite.hidden = lien.dataset.video !== 'reel' || !simu;   // micro ou réel : la vidéo mène au simulateur
      versSimu.textContent = dlgSimu?.open ? 'Revenir au simulateur' : 'Testez notre simulateur';
      dlg.showModal();
      video.focus();
      video.play().catch(() => { /* lecture refusée par le navigateur : le bouton de lecture reste là */ });
    });
  }
  dlg.addEventListener('close', () => { video.pause(); origine?.focus({ preventScroll: true }); });
  document.getElementById('fermer-video').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // clic sur le fond sombre
})();
