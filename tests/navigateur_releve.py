#!/usr/bin/env python3
# Étape 5, dans un vrai navigateur : les relevés PDF de la banque arrivent dans le journal, sans aucune requête extérieure.
# Usage : python3 tests/navigateur_releve.py [dossier de captures] [relevé PDF à montrer]   (Playwright et Chromium)
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; cap = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None; PORT = 8126
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs, dehors = [], []; P = lambda n: str(R / f'tests/pdf/{n}.pdf')
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nom, w, h, tactile in (('ordi', 1300, 850, False), ('tel', 375, 740, True)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', has_touch=tactile, is_mobile=tactile); x.add_init_script("localStorage.setItem('lmnp-pas-a-pas:copie-navigateur', 'oui')"); pg = x.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
            pg.on('request', lambda r: dehors.append(r.url) if '127.0.0.1' not in r.url and not r.url.startswith('data:') else None)
            def photo(n):
                if cap: cap.mkdir(parents=True, exist_ok=True); pg.wait_for_timeout(150); pg.screenshot(path=str(cap / f'{nom}-{n}.png'))
            tient = lambda: pg.evaluate("(()=>{const d=document.getElementById('dlg-releve');return d.scrollWidth<=d.clientWidth})()")
            pg.goto(f'http://127.0.0.1:{PORT}/app.html#etape-5'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
            ouvrir = lambda: (pg.click('#import-releve'), pg.wait_for_timeout(150))
            ouvrir(); photo('releve-1'); assert tient()
            if len(sys.argv) > 2:
                pg.set_input_files('#rel-fichier', sys.argv[2]); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); photo('vrai-1'); assert tient()
                pg.locator('[data-rel=choisir]').first.click(); photo('vrai-2-categories'); pg.click('#dlg-rel-cat [data-rel-cat=ignorer]'); photo('vrai-3'); pg.click('#rel-ignorer'); photo('vrai-4'); pg.click('#rel-retour')
            # Fichiers refusés : le bon fichier est nommé, et la fenêtre reste prête.
            for f, attendu in ((P('scan'), 'scan'), (P('quadrille'), 'CSV ou OFX'), ([P('releve-valeur'), P('scan')], '« scan.pdf »'), ([P('releve-valeur'), str(R / 'README.md')], 'd\'abord les uns')):
                pg.set_input_files('#rel-fichier', f); pg.locator('#rel-erreur', has_text=attendu).wait_for(timeout=20000); assert pg.locator('#rel-saisie').is_visible()
            photo('releve-2-refus')
            # Solde faux : rien ne peut être ajouté.
            pg.set_input_files('#rel-fichier', P('releve-faux')); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); assert 'pas bon' in pg.inner_text('#rel-contenu') and pg.locator('#rel-valider').is_disabled(); photo('releve-3-faux'); pg.click('#rel-retour')
            # Deux mois d'un coup : on trie, une opération à la fois ou d'un coup.
            pg.set_input_files('#rel-fichier', [P('releve-mois-suivant'), P('releve-valeur')]); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); t = pg.locator('#rel-contenu').text_content()
            assert '2 relevés lus en entier' in t and 'ne se suivent pas' not in t, t[:600]; assert tient(); photo('releve-4-lu')
            compte = lambda k: int(pg.inner_text(f'[data-rel-onglet={k}] strong'))
            assert compte('aclasser') == 7 and pg.locator('#rel-valider').is_disabled() and 'Encore 7' in pg.inner_text('#rel-valider')
            op = lambda t: pg.locator('.rel-op', has_text=t).first
            op('Chèque').locator('[data-rel=non]').click(); assert (compte('aclasser'), compte('ecartees')) == (6, 1); pg.click('#rel-defaire'); assert compte('aclasser') == 7
            op('SYNDIC').locator('[data-rel=choisir]').click(); photo('releve-4-categories'); pg.click('#dlg-rel-cat [data-rel-cat=honoraires]'); assert compte('ajouter') == 1 and 'honoraires' in pg.inner_text('#rel-message')
            pg.click('#rel-accepter'); assert compte('ajouter') == 4; pg.click('#rel-ignorer'); assert (compte('ajouter'), compte('ecartees')) == (4, 3); photo('releve-4-trie')
            pg.click('#rel-valider'); pg.wait_for_timeout(300); assert not pg.locator('#dlg-releve').evaluate('d=>d.open'), pg.inner_text('#rel-erreur-valider')
            assert '4 lignes ajoutées' in pg.inner_text('#toast'); photo('releve-5-toast')
            # Une seconde lecture reconnaît ce qui est déjà là.
            ouvrir(); pg.set_input_files('#rel-fichier', P('releve-valeur')); pg.wait_for_selector('#rel-recap:not([hidden])', timeout=20000); assert '2 déjà dans le journal' in pg.locator('#rel-contenu').text_content(); pg.click('#rel-retour')
            # Copier-coller ; ce qui a été classé une fois se range seul, et se relit avant d'être ajouté.
            coller = lambda t: (pg.locator('#rel-coller[open]').count() or pg.click('#rel-coller summary'), pg.fill('#rel-texte', t), pg.click('#rel-lire'), pg.wait_for_selector('#rel-recap:not([hidden])'))
            coller('Date;Libellé;Débit;Crédit\n05/03/2026;PRLV SEPA SYNDIC DUPONT;210,00;\n06/03/2026;PRLV SEPA EDF;40,00;'); assert (compte('aclasser'), compte('ajouter')) == (0, 2) and 'comme la dernière fois' in pg.inner_text('#rel-contenu') and pg.locator('#rel-valider').is_disabled(); photo('releve-6-connu')
            pg.check('#rel-lu'); pg.click('#rel-valider'); pg.wait_for_timeout(200)
            # Même nom dans un même relevé : une réponse suffit.
            ouvrir(); coller('Date;Libellé;Débit;Crédit\n05/04/2026;CB PLOMBERIE MARTIN;80,00;\n06/05/2026;CB PLOMBERIE MARTIN;90,00;\n07/06/2026;CB BOULANGERIE;9,00;'); op('PLOMBERIE').locator('[data-rel=choisir]').click(); pg.click('#dlg-rel-cat [data-rel-cat=entretien]'); assert (compte('aclasser'), compte('ajouter')) == (1, 2); op('BOULANGERIE').locator('[data-rel=non]').click(); pg.click('#rel-valider'); pg.wait_for_timeout(200)
            # Journal : tableau sur ordinateur ; sur téléphone, une ligne par opération et sa fenêtre.
            if tactile:
                mois = lambda n: pg.locator(f'.jl-bloc[data-mois="{n}"]')
                assert not pg.locator('table.journal').is_visible() and pg.locator('.jl-ligne').count() == 8 and pg.locator('.jl-bloc').count() == 5 and pg.locator('.jl-bloc[open]').count() == 1; pg.locator('.jl-liste').evaluate('t=>t.scrollIntoView()'); photo('journal-0')
                mois('2026-04').locator('summary').click(); assert pg.locator('.jl-bloc[open]').count() == 2
                pg.locator('.jl-ligne:visible', has_text='PLOMBERIE').first.click(); photo('journal-2')
                pg.fill('#jl-montant', '85'); pg.press('#jl-montant', 'Tab'); pg.check('#dlg-jl .je-lai input'); pg.wait_for_timeout(150); assert pg.locator('#dlg-jl .piece-garde').count() == 1
                # Une catégorie à soi : son nom sur la ligne, sa catégorie de rattachement dans la liasse.
                pg.click('#dlg-jl .jl-plus'); pg.click('#form-cat-perso [type=submit]'); assert 'nom' in pg.inner_text('#cp-erreur'); pg.fill('#cp-nom', 'Ménage'); pg.select_option('#cp-base', 'entretien'); photo('journal-3-categorie'); pg.click('#form-cat-perso [type=submit]'); pg.wait_for_timeout(150)
                assert pg.locator('#jl-categorie option:checked').inner_text() == 'Ménage'; pg.click('#dlg-jl .plein')
                l = pg.locator('.jl-ligne:visible', has_text='PLOMBERIE').first; t = l.inner_text(); assert '85,00' in t and 'Ménage' in t and l.locator('.piece-garde').count() == 1, t
                assert mois('2026-04').evaluate('d=>d.open'), 'le mois ouvert le reste'
                pg.click('#jl-tout'); assert pg.locator('.jl-bloc[open]').count() == 5; pg.locator('.jl-liste').evaluate('t=>t.scrollIntoView()'); photo('journal-1')
                pg.click('#jl-filtrer'); pg.fill('#f-rech', 'menage'); pg.wait_for_timeout(100); assert pg.locator('.jl-ligne:visible').count() == 1; pg.click('#jl-filtrer'); assert pg.locator('.jl-ligne').count() == 8
                pg.locator('.jl-ligne:visible').first.click(); pg.click('#dlg-jl .danger'); pg.click('.dlg-confirmer .bouton.rouge'); pg.wait_for_timeout(200); assert pg.locator('.jl-ligne').count() == 7 and not pg.locator('#dlg-jl').evaluate('d=>d.open')
                # La catégorie ajoutée se propose dans le relevé, et revient seule pour le même nom.
                ouvrir(); coller('Date;Libellé;Débit;Crédit\n05/07/2026;CB PLOMBERIE MARTIN;70,00;\n06/07/2026;CB VITRERIE;60,00;'); assert (compte('aclasser'), compte('ajouter')) == (1, 1), 'même nom : rangé seul'
                op('VITRERIE').locator('[data-rel=choisir]').click(); photo('releve-7-mes-categories'); pg.click('#rel-cat-ajouter'); pg.fill('#cp-nom', 'Vitres'); pg.select_option('#cp-base', 'entretien'); pg.click('#form-cat-perso [type=submit]'); assert compte('ajouter') == 2 and 'Vitres' in pg.inner_text('#rel-contenu') and 'Ménage' in pg.inner_text('#rel-contenu')
                pg.check('#rel-lu'); pg.click('#rel-valider'); pg.wait_for_timeout(200)
                pg.click('#ajout-journal'); pg.click('[data-nl-sens=depense]'); photo('nouvelle-ligne'); pg.locator('.nl-tuile', has_text='Vitres').click(); pg.fill('#nl-montant', '12'); pg.locator('#form-nl [type=submit]').click(); assert 'Vitres' in pg.inner_text('.dlg-confirmer') and '12,00' in pg.inner_text('.dlg-confirmer'); pg.click('.dlg-confirmer .bouton.citron'); pg.wait_for_timeout(150)
                pg.goto(f'http://127.0.0.1:{PORT}/app.html#vue-categories'); pg.reload(); pg.wait_for_timeout(400); assert '72,00' in pg.locator('.c-miennes li', has_text='Vitres').inner_text(); photo('categories')
                pg.once('dialog', lambda q: q.accept()); pg.locator('.c-miennes li', has_text='Vitres').locator('button').click(); pg.wait_for_timeout(150); assert pg.locator('.c-miennes li').count() == 1
            else: assert pg.locator('table.journal').is_visible() and not pg.locator('.jl-liste').is_visible(); photo('journal-1')
            x.close()
    assert not errs, errs
    assert not dehors, dehors
    print('Relevés : PDF seul, plusieurs mois, refus, copier-coller, tout est bon ; aucune requête extérieure.')
finally: srv.terminate()
