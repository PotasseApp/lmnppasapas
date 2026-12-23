#!/usr/bin/env python3
# Guidage, dans un vrai navigateur : bulles « ? », « Voir la case », question de l'étape 2, biens en cartes (étape 3).
# Usage : python3 tests/navigateur_guidage.py [dossier de captures]   (Playwright et Chromium)
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8124
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
BULLES = """(sel) => [...document.querySelectorAll(sel)].filter(b => b.offsetWidth).map(b => { b.scrollIntoView({block:'center'}); b.click();
  const u = b.matches('.titre-q') ? b.querySelector('.titre-bulle') : b.nextElementSibling, r = u.getBoundingClientRect(), q = b.getBoundingClientRect(), D = b.closest('dialog')?.getBoundingClientRect() || {left:0, right:innerWidth};
  const c = b.closest('.champ')?.querySelector('input,select')?.getBoundingClientRect(), p = r.left + parseFloat(u.style.getPropertyValue('--pointe')) + 6;
  const o = { t: b.getAttribute('aria-label'), taille: q.width === q.height && q.width <= 16, dedans: r.left >= D.left && r.right <= D.right + 1, vise: Math.abs(p - (q.left + q.width / 2)) < 12, libre: (!c || u.classList.contains('dessous') || r.bottom <= c.top) && (b.matches('.titre-q') || (l => r.bottom <= l.top + 1 || r.top >= l.bottom - 1)(b.parentElement.querySelector('label, legend').getBoundingClientRect())), h: r.height };
  b.click(); return o; })"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h in (('ordi', 1300, 850), ('tel', 375, 740)):
            c = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); pg = c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if 'Content Security' in m.text else None)
            def photo(n):
                pg.wait_for_timeout(120)
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(cap / f'{nom}-{n}.png'))
            etroit = lambda: pg.evaluate('document.documentElement.scrollWidth') <= w
            va = lambda n: (pg.evaluate(f"location.hash='etape-{n}'"), pg.wait_for_timeout(150))
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-1'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            # 1. Bulles : même « ? » partout, il ne bouge pas au survol ; la bulle vise le « ? », tient dans l'écran et laisse la case libre.
            q = pg.locator('.bulle-btn').first; style = "e=>{const s=getComputedStyle(e);return [s.width,s.height,s.color,s.backgroundColor,s.opacity,s.borderColor].join()}"
            avant = q.evaluate(style); q.hover(); photo('1-bulle'); assert q.evaluate(style) == avant, 'le « ? » change au survol'
            pg.mouse.move(0, 0); mauvais = [x for x in pg.evaluate(BULLES, '.bulle-btn, .titre-q') if not (x['taille'] and x['dedans'] and x['vise'] and x['libre'] and x['h'])]; assert not mauvais, mauvais
            # 2. « Voir la case » : la fenêtre se ferme, la case ressort, et redevient normale une fois remplie.
            pg.evaluate('scrollTo(0,99999)'); pg.locator('[data-valider]').click(); photo('2-manque')
            pg.locator('.valider-liste li', has_text='SIRET').locator('button').click(); pg.wait_for_timeout(150)
            assert pg.locator('dialog[open]').count() == 0 and pg.evaluate("document.activeElement.dataset.bind") == 'bien.siret' and pg.locator('input.a-voir').count() == 1; photo('3-case')
            r = pg.locator('.a-voir').bounding_box(); assert 0 < r['y'] < h - 60, r
            pg.keyboard.type('12345678900011'); pg.keyboard.press('Tab'); pg.wait_for_timeout(150); assert pg.locator('.a-voir').count() == 0
            pg.evaluate('scrollTo(0,99999)'); pg.locator('[data-valider]').click(); pg.locator('.valider-liste li', has_text='nuitée').locator('button').click(); assert pg.locator('fieldset.a-voir').count() == 1
            # 3. Étape 2 : la question s'ouvre seule tant qu'elle n'a pas de réponse ; le premier cadre a disparu.
            va(2); assert pg.locator('#dlg-choix-reprise[open]').count() == 1; photo('4-question')
            pg.keyboard.press('Escape'); assert pg.locator('[name=premier-reel]').count() == 0
            pg.evaluate('scrollTo(0,99999)'); pg.locator('[data-valider]').click(); pg.locator('.valider-liste button').first.click(); assert pg.locator('#dlg-choix-reprise[open]').count() == 1, 'la réponse manquante rouvre la question'
            pg.click('[data-choix=zero]'); pg.evaluate("document.getElementById('dlg-zero').close()"); pg.wait_for_timeout(100)
            assert 'Première année au réel' in pg.locator('#principal').inner_text(); photo('5-etape2'); assert etroit()
            va(1); va(2); assert pg.locator('dialog[open]').count() == 0, 'répondu : la question ne revient pas'
            pg.click('#changer-reprise'); assert pg.locator('#dlg-choix-reprise[open]').count() == 1; pg.keyboard.press('Escape')
            pg.evaluate('scrollTo(0,99999)'); pg.locator('[data-valider]').click(); pg.locator('.valider-liste li', has_text='Banque').locator('button').click(); assert pg.evaluate("document.activeElement.dataset.bind") == 'cloture.dispo' and pg.locator('input.a-voir').count() == 1; photo('6-banque'); assert pg.evaluate("document.querySelector('.postes-bilan').parentElement.scrollLeft") == 0, 'le nom du poste reste visible'
            # 4. Étape 3 : ajouter ouvre une fenêtre ; vide, elle ne laisse rien ; remplie, une carte.
            va(3); pg.click('#ajout-immo'); assert pg.locator('#dlg-bien[open]').count() == 1; pg.keyboard.press('Escape'); pg.wait_for_timeout(100); assert pg.locator('.bien-carte').count() == 0, 'bien vide retiré'
            def bien(poste, n, v, d, du=None, cumul=None):
                pg.click('#ajout-immo'); pg.locator(f'#dlg-bien [value={poste}]').check(); pg.wait_for_timeout(100)
                f = lambda k, x: (pg.locator(f'#dlg-bien [data-bind$=".{k}"]').fill(x), pg.keyboard.press('Tab'), pg.wait_for_timeout(60))
                f('designation', n); f('valeur', v); f('miseEnService', d)
                if du: f('duree', du)
                if cumul: f('cumulDebut', cumul)
            bien('terrains', 'Terrain', '20000', '2024-01-01'); assert pg.locator('#dlg-bien [data-bind$=".duree"]').count() == 0, 'un terrain n\'a pas de durée'
            pg.click('#dlg-bien .bouton.citron')
            bien('constructions', 'Gros œuvre', '100000', '2024-01-01', '50', '4000'); t = pg.locator('#dlg-bien .bien-calcul').inner_text().replace('\u202f', ' ').replace('\xa0', ' '); assert '2 000,00 €' in t, t; photo('7-bien')
            m = [x for x in pg.evaluate(BULLES, '#dlg-bien .bulle-btn') if not (x['dedans'] and x['vise'] and x['libre'])]; assert not m, m
            pg.click('#dlg-bien .bouton.citron')
            bien('autres', 'Canapé convertible', '1200', '2026-07-01'); assert pg.locator('#dlg-bien .bien-deja').count() == 1; pg.click('#dlg-bien .bouton.citron')
            pg.click('#ajout-immo'); pg.locator('#dlg-bien [data-bind$=".designation"]').fill('Lave-linge'); pg.keyboard.press('Tab'); pg.click('#dlg-bien .bouton.citron'); pg.wait_for_timeout(100)
            assert pg.locator('.bien-carte').count() == 4 and 'Il manque la valeur et la date' in pg.locator('.bien-carte.a-corriger').inner_text() and etroit()
            pg.evaluate("document.getElementById('ajout-immo').scrollIntoView()"); photo('8-cartes')
            assert pg.evaluate("[...document.querySelectorAll('.defile')].every(x=>x.scrollWidth<=x.clientWidth)"), 'plus rien à faire glisser de côté'
            pg.locator('.questions summary').nth(2).click(); pg.evaluate("document.querySelector('.questions').scrollIntoView({block:'center'})"); photo('9-questions')
            # 5. Étape 6 : un bien incomplet s'ouvre sur sa case.
            va(6); pg.locator('.controle', has_text='Biens amortis').locator('button').click(); pg.wait_for_timeout(200)
            assert '#etape-3' in pg.url and pg.evaluate("document.activeElement.dataset.bind").endswith('.valeur') and pg.locator('#dlg-bien .a-voir').count() == 1; photo('10-vers-bien')
            pg.once('dialog', lambda x: x.accept()); pg.click('.bien-suppr'); pg.wait_for_timeout(150); assert pg.locator('#dlg-bien[open]').count() == 0 and pg.locator('.bien-carte').count() == 3
            va(6); n = pg.locator('[data-voir]').count(); assert n > 4
            for i in range(n):
                va(6); t = pg.locator('.controle').filter(has=pg.locator('[data-voir]')).nth(i); titre = t.locator('strong').inner_text(); t.locator('[data-voir]').click(); pg.wait_for_timeout(120)
                assert pg.locator('.a-voir').count() or pg.locator('#dlg-choix-reprise[open]').count(), f'« {titre} » : aucune case mise en évidence'
                pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            # 6. Reprise de la liasse : mêmes cartes, fenêtre par-dessus la fenêtre.
            va(2); pg.click('#ouvrir-reprise'); pg.click('[data-choix=liasse]'); pg.wait_for_timeout(100)
            pg.click('[data-reprise=suivant]'); [ (pg.fill(f'#dlg-reprise [data-bind="reprise.{k}"]', v), pg.keyboard.press('Tab'), pg.wait_for_timeout(60)) for k, v in (('brut', '120000'), ('amort', '4000'), ('capitaux', '116000')) ]
            pg.click('[data-reprise=suivant]'); pg.wait_for_timeout(150); assert pg.locator('#dlg-reprise .bien-carte').count() == 3; photo('11-reprise')
            pg.locator('#dlg-reprise .bien-carte').nth(1).click(); assert pg.locator('dialog[open]').count() == 2; pg.keyboard.press('Escape'); assert pg.locator('#dlg-reprise[open]').count() == 1 and pg.locator('#dlg-bien[open]').count() == 0
            pg.click('[data-reprise=suivant]'); assert 'déficits' in pg.locator('#t-reprise').inner_text().lower()
            c.close()
    # Au doigt : juste après une saisie, la bulle s'ouvre du premier coup, au-dessus du nom de la case, et reste.
        c = b.new_context(viewport={'width': 360, 'height': 640}, has_touch=True, is_mobile=True, service_workers='block'); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-1'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
        pg.locator('[data-bind="bien.nom"]').tap(); pg.keyboard.type('Exemple'); pg.locator('.bulle-btn[aria-label*="SIRET"]').tap()
        for _ in range(2):
            pg.wait_for_timeout(900); u = pg.locator('.bulle:visible'); assert u.count() == 1 and '14 chiffres' in u.inner_text()
            n = pg.locator('label', has_text='Numéro SIRET').bounding_box(); r = u.bounding_box(); assert r['y'] + r['height'] <= n['y'], (r, n)
        if cap: pg.screenshot(path=str(cap / 'doigt-bulle.png'))
        pg.locator('#principal .carte-tete').first.tap(); assert pg.locator('.bulle:visible').count() == 0
        c.close()
    assert not errs, errs
    print('Guidage : tout est bon, sur ordinateur et téléphone.')
finally: srv.terminate()
