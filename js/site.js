// Page d'accueil : formulaire d'inscription.
// Sécurité et vie privée : tant que le service d'accès n'existe pas (décision attendue en janvier 2027),
// RIEN n'est envoyé ni stocké. Le formulaire vérifie la saisie et l'annonce honnêtement.
// Quand le service existera, l'envoi se fera en POST vers notre propre domaine uniquement,
// avec la seule adresse mail (jamais de donnée du dossier), et la CSP sera ouverte à ce seul point.

const form = document.getElementById('form-acces');
const mail = document.getElementById('s-mail');
const cgu = document.getElementById('s-cgu');
const message = document.getElementById('s-message');

// Contrôle volontairement simple : un @, un point après, pas d'espace, 254 caractères au plus.
const MAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const adresse = mail.value.trim();
  message.classList.remove('erreur', 'ok');
  if (!MAIL.test(adresse) || adresse.length > 254) {
    message.textContent = 'Vérifiez votre adresse mail (par exemple vous@exemple.fr).';
    message.classList.add('erreur');
    mail.focus();
    return;
  }
  if (!cgu.checked) {
    message.textContent = 'Cochez la case pour accepter les conditions d\'utilisation.';
    message.classList.add('erreur');
    cgu.focus();
    return;
  }
  message.textContent = 'Les inscriptions ouvrent bientôt. En attendant, l\'appli est utilisable gratuitement : votre adresse n\'a été ni envoyée ni enregistrée.';
  message.classList.add('ok');
  form.reset();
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
