"""Bandeau du tableau de bord : tient partout, « Prochaine étape » mène à l'étape. Dossier inventé.
Lancer : python3 tests/navigateur_bandeau.py [chromium|firefox|webkit] [dossier pour les captures]"""
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; SORTIE = sys.argv[2] if len(sys.argv) > 2 else None; errs = []
DEDANS = """() => { const h = document.querySelector('.heros'), H = h.getBoundingClientRect(), mal = [];
  for (const x of h.querySelectorAll('h1, .heros-suite, .heros-suite-t, .heros-tuile, .heros-tuile p, .heros-tuile strong')) { const r = x.getBoundingClientRect();
    if (r.left < H.left - 1 || r.right > H.right + 1 || r.bottom > H.bottom + 1 || x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline') mal.push(x.className || x.tagName); }
  const b = [...h.querySelectorAll('h1, .heros-suite, .heros-tuile')].map((x) => x.getBoundingClientRect());
  b.forEach((p, i) => b.slice(i + 1).forEach((q) => { if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) mal.push('chevauchement'); }));
  if (document.documentElement.scrollWidth > innerWidth) mal.push('page trop large'); return { mal, h: Math.round(H.height) }; }"""
with sync_playwright() as p:
    b = getattr(p, MOTEUR).launch()
    for w in (320, 360, 390, 430, 520, 521, 600, 700, 701, 768, 820, 900, 1024, 1180, 1280, 1366, 1440, 1920, 2560):
        pg = b.new_context(viewport={'width': w, 'height': 800}, service_workers='block').new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-accueil'); pg.wait_for_timeout(300); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        assert pg.locator('.heros .marche').count() == 0
        for cas, h1, titre, sommes in (('vide', None, None, None), ('exemple', 'Bonjour Camille', "Reprise de l'an dernier", ('13 680\u00a0€', '5 964\u00a0€')), ('long', 'Joyeuses Pâques Marie-Charlotte-Emmanuelle', 'Recettes et dépenses', ('123 456\u00a0€', '123 456\u00a0€'))):
            if h1: pg.evaluate("""([h, t, s]) => { document.querySelector('.heros h1').textContent = h; document.querySelector('.heros-suite-t').textContent = t; document.querySelectorAll('.heros-tuile strong').forEach((x, i) => { x.textContent = s[i]; }); }""", [h1, titre, list(sommes)])
            d = pg.evaluate(DEDANS); assert not d['mal'], (w, cas, d)
            if cas == 'exemple' and w >= 1024: assert d['h'] <= 90, (w, d, 'une seule ligne')
            if SORTIE: pg.locator('.heros').screenshot(path=f'{SORTIE}/bandeau-{MOTEUR}-{w}-{cas}.png')
        pg.evaluate("document.querySelector('.heros-suite').outerHTML = '<p class=\"heros-suite fini\">Tout est prêt : il ne reste plus qu\\'à déclarer.</p>'"); d = pg.evaluate(DEDANS); assert not d['mal'], (w, 'fini', d)
        pg.reload(); pg.wait_for_timeout(250); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())"); assert pg.locator('.heros-suite').bounding_box()['height'] >= 44
        pg.click('.heros-suite'); pg.wait_for_timeout(100); assert '#etape-1' in pg.url
        pg.context.close()
    b.close()
assert not errs, errs
print(f'Bandeau du tableau de bord : 19 largeurs, tout est bon ({MOTEUR}).')
