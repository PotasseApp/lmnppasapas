"""Menu Dossier (quatre choix) et question du navigateur à la fermeture. Dossier inventé.
Lancer : python3 tests/navigateur_fermeture.py [chromium|firefox|webkit]"""
import http.server,threading,os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);P=S.server_address[1];threading.Thread(target=S.serve_forever,daemon=True).start()
m=sys.argv[1] if len(sys.argv)>1 else 'chromium'
with sync_playwright() as p:
    b=getattr(p,m).launch(); x=b.new_context(viewport={'width':1300,'height':850},service_workers='block'); x.add_init_script('delete window.showSaveFilePicker;'); pg=x.new_page(); aide=x.new_page()
    pg.goto(f'http://localhost:{P}/app.html#etape-1'); pg.wait_for_timeout(500); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
    # Menu : quatre choix, chacun ouvre sa fenêtre.
    pg.click('#menu-dossier summary'); t=pg.locator('#menu-dossier .menu-item').all_inner_texts(); assert t==['Ouvrir un dossier…','Nouveau dossier…','Enregistrer sous…','Ordinateur partagé…'],t
    for b_,d in (('#btn-depart','#dlg-depart'),('#btn-enregistrer-sous','#dlg-enreg'),('#btn-menu-confid','#dlg-confid')):
        pg.evaluate("document.getElementById('menu-dossier').open = true"); pg.click(b_); pg.wait_for_timeout(100); assert pg.locator(d+'[open]').count()==1,b_; assert not pg.locator('#menu-dossier').evaluate('d=>d.open'); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(x=>x.close())")
    assert 'Tout effacer maintenant' in pg.inner_text('#dlg-confid')
    # Fermer avec une modification non enregistrée : le navigateur demande.
    pg.fill('[data-bind="bien.nom"]','TEST'); pg.keyboard.press('Tab'); pg.wait_for_timeout(200); pg.mouse.click(5,300)
    vu=[]; pg.on('dialog',lambda d:(vu.append(d.type),d.dismiss()))
    pg.close(run_before_unload=True); aide.wait_for_timeout(800); assert vu==['beforeunload'],vu
    # Rien à enregistrer : pas de question.
    pg=x.new_page(); pg.goto(f'http://localhost:{P}/app.html#etape-1'); pg.wait_for_timeout(500); vu=[]; pg.on('dialog',lambda d:(vu.append(d.type),d.dismiss())); pg.mouse.click(5,300); pg.close(run_before_unload=True); aide.wait_for_timeout(600); assert vu==[],vu
    b.close(); print('menu et fermeture : bon',m)
