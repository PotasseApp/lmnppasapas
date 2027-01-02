#!/usr/bin/env python3
"""Lecture des photos et des PDF scannés (js/lecture-image.js) dans un vrai navigateur, avec les en-têtes de production. Images inventées, dessinées ici (Pillow).
Vérifie : montant et date lus (photo droite, penchée à l'ombre, de travers, tête en bas, PDF scanné) ; rien n'est chargé au démarrage ; aucune requête hors du site ;
aucune violation de la politique de sécurité ; HEIC, page blanche, fichier quelconque, délai, arrêt, file d'attente ; sans la règle du seul fil, rien ne marche
(le droit est bien limité à lui) ; et la lecture hors connexion après une première fois.
Lancer : python3 tests/navigateur_ocr.py [chromium|firefox|webkit]      (Firefox et WebKit : PLAYWRIGHT_BROWSERS_PATH=/tmp/pwb)"""
import base64, http.server, io, pathlib, re, sys, threading, time
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'

# ---------------------------------------------------------------- serveur : la politique de sécurité du modèle de production, règle <Files> comprise
MODELE = '\n'.join(l for l in (R / 'deploiement/htaccess.modele').read_text('utf8').splitlines() if not l.strip().startswith('#'))
GENERALE = re.search(r'Header always set Content-Security-Policy "([^"]+)"', MODELE).group(1)
PROPRES = dict(re.findall(r'<Files "([^"]+)">\s*Header always set Content-Security-Policy "([^"]+)"', MODELE))
regle = [True]; poids = {}
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.wasm': 'application/wasm', '.js': 'text/javascript'}
    def __init__(self, *a): super().__init__(*a, directory=str(R))
    def log_message(self, *a): pass
    def end_headers(self):
        f = self.path.split('?')[0].split('/')[-1]
        for k, v in {'Content-Security-Policy': PROPRES.get(f, GENERALE) if regle[0] else GENERALE, 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cache-Control': 'no-cache'}.items(): self.send_header(k, v)
        super().end_headers()
    def do_GET(self):
        p = self.path.split('?')[0].lstrip('/')
        if p.startswith('lib/ocr/'): poids[p[8:]] = (R / p).stat().st_size
        super().do_GET()
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); BASE = f'http://127.0.0.1:{S.server_address[1]}/'; threading.Thread(target=S.serve_forever, daemon=True).start()

# Tout ce qui ne va pas à ce serveur passe par ce faux relais, qui refuse et note : même la requête d'un fil à part, que Playwright ne voit pas toujours.
relais = []
class Relais(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def refuser(self): relais.append(self.path); self.send_error(403)
    do_GET = do_POST = do_CONNECT = do_HEAD = do_PUT = do_OPTIONS = refuser
P = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Relais); threading.Thread(target=P.serve_forever, daemon=True).start()

# ---------------------------------------------------------------- images inventées
def police(t, gras=False):
    for f in ('dejavu/DejaVuSans%s.ttf' % ('-Bold' if gras else ''), 'liberation/LiberationSans-%s.ttf' % ('Bold' if gras else 'Regular')):
        p = pathlib.Path('/usr/share/fonts/truetype') / f
        if p.exists(): return ImageFont.truetype(str(p), t)
    return ImageFont.load_default(t)
def feuille(titre, lignes, l=1400, h=1700, corps=30):
    im = Image.new('RGB', (l, h), (250, 249, 245)); d = ImageDraw.Draw(im); d.text((100, 90), titre, font=police(int(corps * 1.6), True), fill=(20, 40, 90)); y = 240
    for g, x in lignes:
        f = police(corps, g.startswith(('Total TTC', 'TOTAL'))); d.text((100, y), g, font=f, fill=(25, 25, 25))
        if x: d.text((l - 100 - d.textlength(x, font=f), y), x, font=f, fill=(25, 25, 25))
        y += int(corps * 1.9)
    return im
def table(im, angle=0, marge=90, ombre=False):
    """La feuille posée sur une table sombre, un peu tournée, avec une ombre à bord net."""
    im = im.convert('RGBA').rotate(angle, expand=True, resample=Image.BICUBIC); f = Image.new('RGB', (im.width + 2 * marge, im.height + 2 * marge), (96, 70, 48)); d = ImageDraw.Draw(f)
    for y in range(0, f.height, 9): d.line((0, y, f.width, y), fill=(70 + y * 7 % 40, 52 + y * 5 % 30, 36), width=3)
    f.paste(im, (marge, marge), im)
    if ombre:
        m = Image.new('L', f.size, 255); ImageDraw.Draw(m).polygon([(0, 0), (f.width * .62, 0), (f.width * .4, f.height), (0, f.height)], fill=110); f = Image.composite(f, Image.new('RGB', f.size), m)
    return f
def jpeg(im, q=82, **k): b = io.BytesIO(); im.save(b, 'JPEG', quality=q, **k); return b.getvalue()
FACTURE = feuille('PLOMBERIE EXEMPLE', [('12 rue des Tilleuls, 72000 EXEMPLE', ''), ('Facture n° F-2026-118', 'Date : 04/03/2026'), ('', ''), ('Recherche de fuite sous évier', '900,00'), ('Remplacement du siphon', '222,33'), ('', ''), ('Total HT', '1 122,33 €'), ('TVA 10 %', '112,23 €'), ('Total TTC', '1 234,56 €'), ('', ''), ('Règlement par virement à réception.', '')])
TICKET = feuille('BRICO EXEMPLE', [('4 rue du Moulin', ''), ('Le 11/04/2026', '14:32'), ('PEINTURE BLANC 10L', '65,80'), ('ROULEAU 180MM', '18,55'), ('TOTAL TTC', '84,35 €'), ('CARTE BANCAIRE', '84,35'), ('Merci de votre visite', '')], 640, 760, 26)
AVIS = feuille('ÉNERGIE EXEMPLE', [('Votre facture d’électricité', ''), ('Facture du 6 février 2026', ''), ('Abonnement', '18,40 €'), ('Consommation', '55,93 €'), ('Total hors taxes', '74,33 €'), ('TVA 20 %', '14,87 €'), ('Total TTC', '89,20 €'), ('Ce montant sera prélevé le 20/02/2026', '')])
exif = Image.Exif(); exif[0x0112] = 6
def pdf(*L): b = io.BytesIO(); L[0].save(b, 'PDF', resolution=150, save_all=True, append_images=list(L[1:])); return b.getvalue()
BLANC = Image.new('RGB', (1400, 1700), 'white')
PHOTOS = [('photo droite', jpeg(FACTURE), 1234.56, '2026-03-04'), ('penchée, ombre, table', jpeg(table(FACTURE, 5, ombre=True)), 1234.56, '2026-03-04'), ('prise de travers', jpeg(table(FACTURE.rotate(90, expand=True), 1)), 1234.56, '2026-03-04'),
          ('tête en bas', jpeg(table(AVIS.rotate(180), -2)), 89.20, '2026-02-20'), ('sens dit par l’appareil (EXIF)', jpeg(FACTURE.rotate(90, expand=True), exif=exif.tobytes()), 1234.56, '2026-03-04'), ('ticket étroit', jpeg(table(TICKET, -3)), 84.35, '2026-04-11')]
PDFS = [('PDF scanné, 1 page', pdf(AVIS), 89.20, '2026-02-20'), ('PDF scanné, total en dernière page', pdf(BLANC, BLANC, BLANC, BLANC, BLANC, FACTURE), 1234.56, '2026-03-04'), ('PDF d’un scanner de bureau (fax)', pdf(FACTURE.convert('L').point(lambda v: 255 * (v > 150)).convert('1')), 1234.56, '2026-03-04')]

LIRE = """async ([b64, quoi, options, avant]) => { const m = await import('/js/lecture-image.js'), a = await import('/js/a-traiter.js'), o = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), pas = [], t = performance.now();
  const r = await m[quoi](new Blob([o]), { ...options, avancer: (p) => pas.push(p) }), x = r.texte ? a.indices('IMG_1234.jpg', r.texte, 2026) : { montants: [], dates: [] };
  return { ...r, ms: Math.round(performance.now() - t), montant: x.montants[0]?.valeur, dates: x.dates.map((d) => d.iso), pas }; }"""
b64 = lambda o: base64.b64encode(o).decode()
errs, dehors, demandes = [], [], []

with sync_playwright() as p:
    nav = getattr(p, MOTEUR).launch(proxy={'server': f'http://127.0.0.1:{P.server_address[1]}', 'bypass': '127.0.0.1'})
    essai = nav.new_page()
    try: essai.goto('http://exemple.invalid/')
    except Exception: pass
    essai.close(); assert relais, 'le faux relais voit bien passer ce qui sort'; relais.clear()
    def page(**k):
        c = nav.new_context(**k); pg = c.new_page()
        # Tout ce qui viserait un autre site est bloqué ET compté : la preuve que rien ne sort.
        c.route(lambda u: not u.startswith((BASE, 'data:', 'blob:', 'about:')), lambda r: (dehors.append(r.request.url), r.abort()))
        pg.on('request', lambda r: demandes.append(r.url)); pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver' not in str(e) else None)
        pg.on('console', lambda m: errs.append(m.text) if re.search(r'Content.Security|Refused to|violat', m.text) else None)
        pg.goto(BASE + 'app.html'); pg.wait_for_load_state('networkidle'); return pg
    pg = page(service_workers='block')
    assert not poids and not [u for u in demandes if 'lib/ocr' in u or 'ocr-ouvrier' in u], 'rien du lecteur de photos n’est chargé au démarrage'
    for quoi, L in (('lireImage', PHOTOS), ('lirePdfScanne', PDFS)):
        for nom, o, montant, date in L:
            r = pg.evaluate(LIRE, [b64(o), quoi, {}, 0]); print(f"{MOTEUR} | {nom} : {r['etat']} {r['confiance']} {r['montant']} {r['dates'][:1]} {r['ms']} ms")
            assert r['etat'] == 'ok' and r['montant'] == montant and date in r['dates'], (nom, r)
            assert round(montant * 100) in r['relus'] and r['pas'][-1] == 1 and r['pas'] == sorted(r['pas']), (nom, r['relus'], r['pas'])
    assert re.search(r'^Total TTC   1 ?234,56 ?€$', pg.evaluate(LIRE, [b64(PHOTOS[1][1]), 'lireImage', {}, 0])['texte'], re.M), 'libellé et montant sur la même ligne'
    assert set(poids) == {'fra-best-int.bin', 'tesseract-core-simd-lstm.js', 'tesseract-core-simd-lstm.wasm'}, poids   # un seul moteur, une seule fois
    etat = lambda o, quoi='lireImage', **k: pg.evaluate(LIRE, [b64(o), quoi, k, 0])
    assert etat(b'\0\0\0\x18ftypheic\0\0\0\0mif1heic' + bytes(200))['etat'] == 'pas_lisible_ici'
    for o in (b'bonjour', b'<svg xmlns="http://www.w3.org/2000/svg"/>', jpeg(BLANC), jpeg(FACTURE)[:400], b''): r = etat(o); assert r['etat'] == 'illisible' and r['texte'] == '', r
    assert etat(b'%PDF-1.4 rien', 'lirePdfScanne')['etat'] == 'illisible'
    # Délai dépassé : le fil est fermé, la lecture suivante repart.
    assert etat(PHOTOS[0][1], delai=30)['etat'] == 'trop_long' and etat(PHOTOS[0][1])['montant'] == 1234.56
    # Deux demandes à la fois : lues l'une après l'autre ; puis la fenêtre se ferme en pleine lecture ; puis une nouvelle lecture ; puis un arrêt par signal.
    r = pg.evaluate("""async (L) => { const m = await import('/js/lecture-image.js'), B = L.map((b) => new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), t = (r) => [r.etat, !!r.arrete, /84,35/.test(r.texte)];
      const deux = await Promise.all(B.map((b) => m.lireImage(b))), coupees = B.map((b) => m.lireImage(b)); setTimeout(m.arreterOcr, 60); const arret = await Promise.all(coupees), apres = await m.lireImage(B[1]);
      const c = new AbortController(), s = m.lireImage(B[0], { signal: c.signal }); setTimeout(() => c.abort(), 60); const signal = await s, fin = await m.lireImage(B[1]); m.arreterOcr(); return { deux: deux.map(t), arret: arret.map(t), apres: t(apres), signal: t(signal), fin: t(fin) }; }""", [b64(PHOTOS[0][1]), b64(PHOTOS[5][1])])
    assert r == {'deux': [['ok', False, False], ['ok', False, True]], 'arret': [['panne', True, False]] * 2, 'apres': ['ok', False, True], 'signal': ['panne', True, False], 'fin': ['ok', False, True]}, r
    assert not errs, errs
    # Sans la règle propre au fil : WebAssembly refusé, état « panne », jamais d'erreur levée. Le droit vient donc bien d'elle, et d'elle seule.
    regle[0] = False; pg2 = page(service_workers='block'); r = pg2.evaluate(LIRE, [b64(PHOTOS[5][1]), 'lireImage', {}, 0]); assert r['etat'] == 'panne', r; regle[0] = True; errs.clear()
    # Hors connexion : une première photo avec le service worker, puis le serveur s'arrête pour de bon.
    pg3 = page()
    if pg3.evaluate("async () => { if (!navigator.serviceWorker) return false; await navigator.serviceWorker.ready; for (let i = 0; i < 100 && !navigator.serviceWorker.controller; i++) await new Promise((r) => setTimeout(r, 50)); return !!navigator.serviceWorker.controller; }"):
        cache = "async () => { const L = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/lib\\/ocr/.test(r.url)) L.push(r.url.split('/').pop()); return L.sort(); }"
        assert pg3.evaluate(cache) == [], 'le lecteur de photos n’est pas gardé d’avance'
        assert pg3.evaluate(LIRE, [b64(PHOTOS[5][1]), 'lireImage', {}, 0])['montant'] == 84.35; time.sleep(1)
        assert pg3.evaluate(cache) == ['fra-best-int.bin', 'tesseract-core-simd-lstm.js', 'tesseract-core-simd-lstm.wasm']
        S.shutdown(); S.server_close(); pg3.reload(); r = pg3.evaluate(LIRE, [b64(PHOTOS[5][1]), 'lireImage', {}, 0]); assert r['montant'] == 84.35, r; print(f'{MOTEUR} | hors connexion : lu')
    else: print(f'{MOTEUR} | service worker absent ici : lecture hors connexion non essayée')
    nav.close()
relais = [u for u in relais if 'exemple.invalid' not in u]   # l’icône de notre propre essai, demandée en retard par Firefox
assert not dehors and not relais, (dehors, relais)
assert all(u.startswith((BASE, 'data:', 'blob:', 'about:')) for u in demandes), [u for u in demandes if not u.startswith(BASE)][:5]
print(f"OK {MOTEUR} : {len(PHOTOS) + len(PDFS)} documents lus, aucune requête hors du site ({len(demandes)} vues), {sum(poids.values()) // 1024} Ko chargés à la première photo.")
