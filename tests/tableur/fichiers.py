"""Fabrique les fichiers Excel inventés de tests/tableur.test.mjs (aucune donnée réelle).
Lancer : pip install openpyxl xlwt ; python3 tests/tableur/fichiers.py   (LibreOffice sert aux variantes « lo-* »)."""
import datetime as D, os, subprocess, shutil
import openpyxl, xlwt
from openpyxl.styles import Font
os.chdir(os.path.dirname(os.path.abspath(__file__)))
j = D.date
OPS = [(j(2026, 1, 5), 'VIR LOYER JANVIER "LILAS"', None, 800), (j(2026, 1, 12), 'PRLV EDF ÉLECTRICITÉ', 45.9, None), (j(2026, 2, 5), 'VIR LOYER FÉVRIER', None, 800),
       (j(2026, 2, 20), 'CB LEROY MERLIN\nLAVAL', 1234.56, None), (j(2026, 3, 5), 'VIR LOYER MARS', None, 800), (j(2026, 12, 31), 'PRLV ASSURANCE PNO', 12.300000000000001, None)]
def releve(ws, ecrire, fdate, fnum):
    ecrire(0, 0, 'Banque Exemple'); ecrire(1, 0, 'Compte de Camille EXEMPLE'); ecrire(2, 0, 'Solde au 31/12/2026'); ecrire(2, 3, 2107.24, fnum)
    for k, t in enumerate(('Date', 'Libellé', 'Débit euros', 'Crédit euros')): ecrire(4, k, t)
    for i, (d, l, de, cr) in enumerate(OPS):
        ecrire(5 + i, 0, d, fdate); ecrire(5 + i, 1, l)
        if de is not None: ecrire(5 + i, 2, de, fnum)
        if cr is not None: ecrire(5 + i, 3, cr, fnum)
def pret(ecrire, fdate, fnum, capital=100000.0, taux=.018):
    for k, t in enumerate(('N°', "Date d'échéance", 'Capital amorti', 'Intérêts', 'Assurance', 'Échéance', 'Capital restant dû')): ecrire(0, k, t)
    r = capital
    for i in range(36):
        it = round(r * taux / 12, 2); ca = round(500 + i * .75, 2); r = round(r - ca, 2)
        for k, x in enumerate((i + 1, j(2025 + i // 12, i % 12 + 1, 5), ca, it, 9.5, round(ca + it + 9.5, 2), r)): ecrire(i + 1, k, x, fdate if k == 1 else fnum if k > 1 else None)
def xlsx(nom, *feuilles, d1904=False):
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    if d1904: wb.epoch = openpyxl.utils.datetime.CALENDAR_MAC_1904
    for titre, f, etat in feuilles:
        ws = wb.create_sheet(titre); ws.sheet_state = etat
        def e(l, c, v, fmt=None, ws=ws):
            x = ws.cell(l + 1, c + 1, v)
            if fmt: x.number_format = fmt
            if l in (0, 4): x.font = Font(bold=True)
        f(e)
    wb.save(nom)
def xls(nom, *feuilles):
    wb = xlwt.Workbook(encoding='utf-8')
    for titre, f, etat in feuilles:
        ws = wb.add_sheet(titre); ws.visibility = 0 if etat == 'visible' else 1
        f(lambda l, c, v, fmt=None, ws=ws: ws.write(l, c, v, xlwt.easyxf(num_format_str=fmt or 'General')))
    wb.save(nom)
R = lambda e: releve(None, e, 'dd/mm/yyyy', '#,##0.00')
R2 = lambda e: [e(0, k, t) for k, t in enumerate(('Date', 'Libellé', 'Montant'))] + [e(1, 0, j(2026, 4, 1), 'dd/mm/yyyy'), e(1, 1, 'VIR LIVRET'), e(1, 2, -50, '#,##0.00')]
P = lambda e: pret(e, 'dd/mm/yyyy', '#,##0.00')
N = lambda e: e(0, 0, 'Notes personnelles, sans opération')
for ext, f in (('xlsx', xlsx), ('xls', xls)):
    f(f'releve.{ext}', ('Relevé', R, 'visible'), ('Notes', N, 'visible'), ('Cachée', R2, 'hidden'))
    f(f'deux-comptes.{ext}', ('Compte courant', R, 'visible'), ('Livret A', R2, 'visible'))
    f(f'pret.{ext}', ('Échéancier', P, 'visible'))
xlsx('releve-1904.xlsx', ('Relevé', R, 'visible'), d1904=True)
wb = xlwt.Workbook(); wb.add_sheet('Vide'); wb.save('vide.xls')
if shutil.which('soffice'):
    os.makedirs('/tmp/lo', exist_ok=True)
    for src, cible, filtre in (('releve.xlsx', 'xls', 'xls:MS Excel 97'), ('releve.xls', 'xlsx', 'xlsx:Calc MS Excel 2007 XML')):
        subprocess.run(['soffice', '--headless', '--convert-to', filtre, '--outdir', '/tmp/lo', src], check=True, capture_output=True)
        shutil.copy(f'/tmp/lo/releve.{cible}', f'lo-releve.{cible}')
    subprocess.run(['soffice', '--headless', '--convert-to', 'docx', '--outdir', '/tmp/lo', 'page.html'], capture_output=True) if os.path.exists('page.html') else None
