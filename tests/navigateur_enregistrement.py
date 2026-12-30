"""La disquette : elle enregistre, elle dit où, et le bon fichier change. Dossier inventé.
Lancer : python3 tests/navigateur_enregistrement.py [chromium|firefox|webkit] [dossier pour les captures]"""
import http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
S = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); PORT = S.server_address[1]; threading.Thread(target=S.serve_forever, daemon=True).start()
MOTEUR = sys.argv[1] if len(sys.argv) > 1 else 'chromium'; SORTIE = sys.argv[2] if len(sys.argv) > 2 else None; errs, vues = [], set()
# Un vrai fichier inscriptible (stockage privé du navigateur) à la place de la fenêtre du système, qui ne se pilote pas.
FAUX = """window.demandes = 0; window.showSaveFilePicker = async (o) => { window.demandes++; const r = await navigator.storage.getDirectory(); return r.getFileHandle(o.suggestedName, { create: true }); };"""
LIRE = """async (n) => { const r = await navigator.storage.getDirectory(); return JSON.parse(await (await (await r.getFileHandle(n)).getFile()).text()).bien.prenom; }"""
NOM = r'LMNP-TEST-2026 \d{4}-\d{2}-\d{2} \d{2}h\d{2}\.lmnp'
propre = lambda t: t.replace('\u00a0', ' ').replace('\u202f', ' ')
with sync_playwright() as p:
    b = getattr(p, MOTEUR).launch()
    for w, h in ((1300, 850), (390, 780), (320, 640)):
        for auto in ((True, False) if MOTEUR == 'chromium' else (False,)):
            x = b.new_context(viewport={'width': w, 'height': h}, service_workers='block', accept_downloads=True); x.add_init_script(FAUX if auto else 'delete window.showSaveFilePicker; delete Window.prototype.showSaveFilePicker;')
            pg = x.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)) if 'ResizeObserver' not in str(e) else None)
            etat = lambda: propre(pg.inner_text('#etat-sauvegarde'))
            def taper(champ, v): pg.fill(f'[data-bind="{champ}"]', v); pg.keyboard.press('Tab'); pg.wait_for_timeout(120)
            def photo(n):
                if SORTIE: pg.wait_for_timeout(150); pg.screenshot(path=f'{SORTIE}/enreg-{MOTEUR}-{w}-{"auto" if auto else "copie"}-{n}.png')
            pg.goto(f'http://localhost:{PORT}/app.html#etape-1'); pg.wait_for_timeout(400); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x => x.close())")
            taper('bien.nom', 'TEST'); pg.click('#btn-enregistrer'); assert pg.locator('#dlg-enreg[open]').count() == 1, 'première fois : on demande où'
            # La même fenêtre partout : un nom, aucune question sur l'emplacement ; seule une phrase change.
            vues.add((propre(pg.inner_text('#dlg-enreg')).replace(propre(pg.inner_text('#enreg-lieu-note')), ''))); assert not pg.locator('#enreg-lieux').is_visible()
            assert ('Documents' if auto else 'téléchargements') in pg.inner_text('#enreg-lieu-note')
            assert pg.evaluate("(() => { const d = document.getElementById('dlg-enreg'); return d.scrollWidth <= d.clientWidth; })()"); photo('1-fenetre')
            if auto:
                pg.click('#form-enreg [type=submit]'); pg.wait_for_timeout(500); nom = 'LMNP-TEST-2026.lmnp'; assert f'Enregistré dans {nom} à ' in etat(), etat()
                # Une modification part toute seule ; la disquette enregistre tout de suite, sans fenêtre, dans le même fichier.
                taper('bien.prenom', 'Camille'); pg.wait_for_timeout(1900); assert pg.evaluate(LIRE, nom) == 'Camille' and 'Enregistré' in etat()
                taper('bien.prenom', 'Lou'); pg.click('#btn-enregistrer'); pg.wait_for_timeout(400); assert pg.locator('#dlg-enreg[open]').count() == 0 and pg.evaluate(LIRE, nom) == 'Lou'
                assert f'Enregistré dans {nom}' in propre(pg.inner_text('.toast')); photo('2-disquette')
                # Tapé pendant l'écriture : écrit aussi, juste après.
                pg.evaluate("""async () => { const m = await import('/js/store.js'); const f = m.store.fichier, v = f.createWritable.bind(f); Object.defineProperty(f, 'createWritable', { configurable: true, value: async (...a) => { await new Promise((r) => setTimeout(r, 900)); return v(...a); } }); m.modifier('bien.prenom', 'Un'); }""")
                pg.wait_for_timeout(1500); pg.evaluate("import('/js/store.js').then((m) => m.modifier('bien.prenom', 'Deux'))"); pg.wait_for_timeout(5000); assert pg.evaluate(LIRE, nom) == 'Deux' and 'Enregistré' in etat(), (pg.evaluate(LIRE, nom), etat())
                assert pg.evaluate('window.demandes') == 1
                # « Enregistrer sous… » rouvre la fenêtre ; le fichier ne s'écrit plus : une copie est téléchargée, et c'est dit.
                pg.evaluate("document.getElementById('menu-dossier').open = true"); pg.click('#btn-enregistrer-sous'); assert pg.locator('#dlg-enreg[open]').count() == 1 and pg.locator('#form-enreg [name=lieu]:checked').get_attribute('value') == 'meme' and pg.locator('#enreg-lieux').is_visible() and nom in pg.inner_text('#enreg-fichier'); photo('3-sous'); pg.click('#enreg-annuler')
                pg.evaluate("import('/js/store.js').then((m) => Object.defineProperty(m.store.fichier, 'createWritable', { value: async () => { throw new DOMException('non', 'NotAllowedError'); } }))")
                with pg.expect_download() as dl: pg.click('#btn-enregistrer')
                assert re.fullmatch(NOM, dl.value.suggested_filename), dl.value.suggested_filename; pg.wait_for_timeout(200); assert 'dans vos téléchargements' in etat() and "Impossible d'écrire" in propre(pg.inner_text('.toast')), etat()
            else:
                with pg.expect_download() as dl: pg.click('#form-enreg [type=submit]')
                n1 = dl.value.suggested_filename; assert re.fullmatch(NOM, n1), n1; pg.wait_for_timeout(200); assert f'Enregistré dans {n1} à ' in etat() and 'dans vos téléchargements' in etat(), etat()
                taper('bien.prenom', 'Camille'); assert 'À enregistrer : cliquez sur la disquette' in etat(), etat(); photo('2-a-enregistrer')
                # La disquette télécharge tout de suite une copie complète, et dit laquelle rouvrir. Une seule date dans le nom.
                with pg.expect_download() as dl: pg.click('#btn-enregistrer')
                assert pg.locator('#dlg-enreg[open]').count() == 0 and re.fullmatch(NOM, dl.value.suggested_filename), dl.value.suggested_filename
                assert json.load(open(dl.value.path()))['bien']['prenom'] == 'Camille'; pg.wait_for_timeout(200); assert "C'est elle qu'il faudra rouvrir" in propre(pg.inner_text('.toast')); photo('3-disquette')
            x.close()
    b.close()
assert not errs, errs[:3]
assert len(vues) == 1, vues
print(f'Enregistrement : fenêtre, disquette, même fichier, copies, frappe pendant l\'écriture, tout est bon ({MOTEUR}).')
