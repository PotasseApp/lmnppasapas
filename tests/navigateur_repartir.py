#!/usr/bin/env python3
# Relevé importé, dans un vrai navigateur : répartir une opération entre plusieurs postes, « à revoir plus tard »,
# et la même répartition proposée au relevé suivant.
# Usage : python3 tests/navigateur_repartir.py [chromium|firefox|webkit] [dossier de captures]
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; NAV = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; cap = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None; PORT = 8132
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
RELEVE = 'Date;Libellé;Montant\n05/03/2026;PRLV FOURNISSEUR BOX ET ENERGIE;-89,99\n08/03/2026;CB QUINCAILLERIE;-24,50'
try:
    with sync_playwright() as p:
        b = getattr(p, NAV).launch()
        for nom, w, h in (('ordi', 1300, 850), ('tel', 375, 740)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block'); x.add_init_script("localStorage.setItem('lmnp-pas-a-pas:copie-navigateur', 'oui')"); pg = x.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver loop' not in str(e) else None); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ResizeObserver' not in m.text and not (cap and m.text.startswith('Refused to apply a stylesheet')) else None)
            def photo(n):
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.wait_for_timeout(150); pg.screenshot(path=str(cap / f'{NAV}-{nom}-{n}.png'))
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            def lire(t):
                pg.click('#import-releve'); pg.wait_for_timeout(150)
                if not pg.locator('#rel-coller[open]').count(): pg.click('#rel-coller summary')
                pg.fill('#rel-texte', t); pg.click('#rel-lire'); pg.wait_for_selector('#rel-recap:not([hidden])')
            op = lambda t: pg.locator('.rel-op', has_text=t).first
            compte = lambda k: int(pg.inner_text(f'[data-rel-onglet={k}] strong'))
            lire(RELEVE); assert compte('aclasser') == 2
            # Répartir : 2 lignes ; écrire 60 dans la 1re met 29,99 dans la 2e ; « Reste à répartir » suit.
            op('FOURNISSEUR').locator('[data-rel=repartir]').click(); f = pg.locator('.dlg-repartir'); assert f.is_visible()
            assert pg.input_value('#rep-m-0') == '89,99' and pg.input_value('#rep-m-1') == '0'
            pg.select_option('#rep-c-0', 'energie'); pg.select_option('#rep-c-1', 'internet')
            pg.fill('#rep-m-0', ''); pg.locator('#rep-m-0').press_sequentially('60', delay=30); assert pg.input_value('#rep-m-1') == '29,99', pg.input_value('#rep-m-1')
            assert 'Tout tombe juste' in f.locator('#rep-reste').inner_text().replace('\xa0', ' '); photo('1-repartir')
            # Un 3e poste : la dernière case non remplie prend le reste ; un montant trop grand est dit.
            pg.click('[data-rep=ajouter]'); pg.select_option('#rep-c-2', 'entretien'); pg.fill('#rep-m-1', ''); pg.locator('#rep-m-1').press_sequentially('20', delay=30)
            assert pg.input_value('#rep-m-2') == '9,99', pg.input_value('#rep-m-2')
            pg.fill('#rep-m-2', ''); pg.locator('#rep-m-2').press_sequentially('95', delay=30); assert 'Trop réparti' in f.locator('#rep-reste').inner_text()
            pg.click('[data-rep=valider]'); assert 'dépassent' in f.locator('#rep-erreur').inner_text() and f.is_visible()
            pg.click('[data-rep-suppr="2"]'); pg.fill('#rep-m-1', ''); pg.locator('#rep-m-1').press_sequentially('29,99', delay=30); assert 'Tout tombe juste' in f.locator('#rep-reste').inner_text().replace('\xa0', ' ')
            # Clic à côté : la fenêtre reste ouverte. Échap : fermée sans rien changer.
            pg.mouse.click(5, 5); assert f.is_visible()
            # Corriger ensuite un montant déjà rempli : l'autre suit toujours.
            pg.fill('#rep-m-0', ''); pg.locator('#rep-m-0').press_sequentially('50', delay=30); assert pg.input_value('#rep-m-1') == '39,99', pg.input_value('#rep-m-1')
            pg.fill('#rep-m-0', ''); pg.locator('#rep-m-0').press_sequentially('72', delay=30); assert pg.input_value('#rep-m-1') == '17,99', pg.input_value('#rep-m-1')   # 50 corrigé en 72 : l'autre suit
            pg.locator('#rep-m-0').select_text(); pg.keyboard.type('50', delay=30); assert pg.input_value('#rep-m-1') == '39,99', pg.input_value('#rep-m-1')   # tout sélectionné puis retapé
            pg.fill('#rep-m-1', ''); pg.locator('#rep-m-1').press_sequentially('29,99', delay=30); assert pg.input_value('#rep-m-0') == '60', pg.input_value('#rep-m-0')
            pg.click('[data-rep=valider]'); pg.wait_for_selector('.dlg-repartir', state='detached'); assert compte('ajouter') == 1
            pg.click('[data-rel-onglet=ajouter]'); assert 'Réparti' in op('FOURNISSEUR').inner_text() and 'Internet' in op('FOURNISSEUR').inner_text(); pg.click('[data-rel-onglet=aclasser]')
            # À revoir sur la 2e opération, classée à la main.
            op('QUINCAILLERIE').locator('[data-rel=choisir]').click(); pg.click('#dlg-rel-cat [data-rel-cat=entretien]')
            pg.click('[data-rel-onglet=ajouter]'); op('QUINCAILLERIE').locator('[data-rel-revoir]').check(); photo('2-ajouter')
            if pg.locator('#rel-lu').count(): pg.check('#rel-lu')
            pg.click('#rel-valider'); pg.wait_for_timeout(300); assert not pg.locator('#dlg-releve').evaluate('d=>d.open'), pg.inner_text('#rel-erreur-valider')
            J = pg.evaluate("import('/js/store.js').then(m=>m.store.dossier.journal.map(l=>[l.categorie,l.montant,!!l.aRevoir]))")
            assert sorted(J) == sorted([['energie', 60, False], ['internet', 29.99, False], ['entretien', 24.5, True]]), J
            # Relevé suivant : même nom, même montant → « Oui : réparti comme la dernière fois » ; autre montant → répartir de nouveau.
            lire('Date;Libellé;Montant\n05/04/2026;PRLV FOURNISSEUR BOX ET ENERGIE;-89,99\n05/05/2026;PRLV FOURNISSEUR BOX ET ENERGIE;-95,10')
            assert (compte('aclasser'), compte('ajouter')) == (1, 1); photo('3-suivant')
            mai = pg.locator('.rel-op', has_text='-95,10').first; assert 'montant a changé' in mai.inner_text() and mai.locator('[data-rel=oui]').count() == 0
            pg.click('[data-rel-onglet=ajouter]'); avril = pg.locator('.rel-op', has_text='-89,99').first; assert 'Réparti' in avril.inner_text() and 'comme la dernière fois' in avril.inner_text(); pg.click('[data-rel-onglet=aclasser]')
            pg.locator('.rel-op', has_text='-95,10').first.locator('[data-rel=repartir]').first.click()
            assert pg.input_value('#rep-m-0') == '60' and pg.input_value('#rep-m-1') == '29,99' and 'Reste à répartir' in pg.locator('#rep-reste').inner_text()
            pg.keyboard.press('Escape'); pg.wait_for_selector('.dlg-repartir', state='detached'); assert compte('aclasser') == 1
            print(nom, pg.evaluate("(()=>{const d=document.getElementById('dlg-releve'),R=d.getBoundingClientRect();return [...d.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect();return r.width&&r.right>R.right+1&&!x.closest('.defile')}).slice(0,6).map(x=>x.tagName+'.'+x.className+'|'+x.textContent.slice(0,30))})()"))
            assert pg.evaluate('document.documentElement.scrollWidth') <= w and pg.evaluate("(()=>{const d=document.getElementById('dlg-releve');return d.scrollWidth<=d.clientWidth})()")
            x.close()
    assert not errs, errs
    print(f'Répartir et à revoir dans le relevé ({NAV}) : tout est bon.')
finally:
    srv.terminate()
