// Défense contre l'encadrement (clickjacking), côté navigateur — en complément des en-têtes du serveur
// (Content-Security-Policy: frame-ancestors 'none' et X-Frame-Options: DENY, voir deploiement/htaccess.modele).
// Script classique, chargé en premier et sans « defer » : il s'exécute avant l'affichage de la page.
//
// app.html porte class="cadre-inconnu" sur <html> : la page est masquée par défaut (css/app.css) et n'est
// montrée que si elle n'est PAS affichée dans le cadre d'une autre page. Encadrée, elle reste masquée et
// js/app.js refuse de démarrer : aucun bouton à détourner. Si ce script ne s'exécute pas (cadre « sandbox »
// sans script), la page reste masquée ou inerte : l'appli ne fait rien sans JavaScript.
(function () {
  'use strict';
  var racine = document.documentElement;
  var encadree = true;
  try { encadree = window.self !== window.top; } catch (e) { encadree = true; }
  if (encadree) racine.classList.add('cadre-inconnu');
  else racine.classList.remove('cadre-inconnu');
})();
