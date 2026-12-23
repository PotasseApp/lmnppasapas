// Démonstration de l'interface admin : données inventées, aucun bouton n'agit. Pages fabriquées à partir de serveur/licence/admin.php.
const $=q=>[...document.querySelectorAll(q)],note=document.getElementById('note');let t;
const dire=x=>{note.textContent=x;note.hidden=false;clearTimeout(t);t=setTimeout(()=>note.hidden=true,4000)};
const voir=()=>{const id=location.hash.slice(1),m=$('main').find(x=>x.id===id)||$('main')[0];$('main').forEach(x=>x.hidden=x!==m);const o=m.id.startsWith('vente')?'ventes':/^(modele|envoi)/.test(m.id)?'message':m.id;$('nav a').forEach(a=>a.hash==='#'+o?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',voir);voir();
addEventListener('submit',e=>{e.preventDefault();dire(e.submitter?.dataset.non||'Démonstration : rien n\'est envoyé. Dans la vraie admin, l\'action serait faite et notée.')});
addEventListener('click',e=>{const a=e.target.closest('a[data-non]');if(a){e.preventDefault();dire(a.dataset.non)}});
