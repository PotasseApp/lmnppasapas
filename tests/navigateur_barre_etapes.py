"""Barre des étapes : liste à ouvrir et « Valider cette étape », sur toutes les largeurs d'ordinateur. Dossier vide.
Lancer : python3 tests/navigateur_barre_etapes.py [chromium|firefox|webkit] [dossier pour les captures]"""
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; SORTIE = sys.argv[2] if len(sys.argv) > 2 else None; errs = []
BOITE = "(s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }"
TAILLES = ((761, 700), (820, 620), (1024, 600), (1024, 768), (1280, 720), (1366, 768), (1440, 900), (1536, 730), (1920, 1080), (2560, 1440), (3440, 1440))
with sync_playwright() as p:
    b = getattr(p, MOTEUR).launch()
    for w, h in TAILLES:
        pg = b.new_context(viewport={'width': w, 'height': h}, service_workers='block').new_page(); pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver' not in str(e) else None)
        for n in range(1, 8):
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-{n}'); pg.wait_for_timeout(250 if n == 1 else 120); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            retour, liste = pg.evaluate(BOITE, '.fil-retour'), pg.evaluate(BOITE, '.fil summary'); assert abs(retour[1] - liste[1]) < 8 and retour[2] < liste[0], (w, n, 'une seule ligne')
            assert f'Étape {n} sur 7' in pg.locator('.fil summary').inner_text() and pg.locator('.fil-tel-titre').is_visible()
            if n < 7:
                s = pg.evaluate(BOITE, '.fil-suivant'); assert pg.locator('.fil-suivant').inner_text() == 'Valider cette étape' and s[0] > liste[2] and s[2] <= w and abs(s[1] - liste[1]) < 8, (w, n, s, liste)
            assert pg.evaluate('document.documentElement.scrollWidth') <= w, (w, n, 'déborde')
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-3'); pg.wait_for_timeout(150); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        # Ouverte : les 7 étapes, entières dans l'écran (ou qui défilent), rien ne passe devant.
        pg.click('.fil summary'); r = pg.evaluate(BOITE, '.fil-etapes-liste'); assert r[3] <= h and r[0] >= 0 and r[2] <= w, (w, h, r)
        for n in range(1, 8):
            e = pg.locator(f'.fil-etape[data-etape="{n}"]'); e.scroll_into_view_if_needed()
            assert e.evaluate("(x) => { const r = x.getBoundingClientRect(), d = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return x.contains(d); }"), (w, n, 'caché')
        if SORTIE: pg.screenshot(path=f'{SORTIE}/barre-{MOTEUR}-{w}.png')
        pg.mouse.click(w - 5, h - 5); assert not pg.locator('.fil-etape').first.is_visible(), 'un clic à côté referme'
        pg.locator('.fil summary').focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(50); assert pg.locator('.fil-etape').first.is_visible(), 'ouvre au clavier'
        pg.keyboard.press('Escape'); pg.wait_for_timeout(50); assert not pg.locator('.fil-etape').first.is_visible(), 'Échap referme'
        pg.click('.fil summary'); pg.click('.fil-etape[data-etape="1"]'); pg.wait_for_timeout(100); assert '#etape-1' in pg.url
        pg.click('.fil-suivant'); assert 'Il manque encore' in pg.locator('#dlg-valider').inner_text()
        pg.context.close()
    b.close()
assert not errs, errs
print(f'Barre des étapes : {len(TAILLES)} tailles d\'ordinateur, tout est bon ({MOTEUR}).')
