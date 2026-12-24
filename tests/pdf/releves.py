#!/usr/bin/env python3
# Relevés de compte inventés (noms, banques et montants fictifs), dans les mises en page qu'on rencontre en France.
# Usage : python3 tests/pdf/releves.py   (reportlab). Les PDF obtenus sont dans le dépôt : à relancer seulement pour les changer.
import pathlib
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
D = pathlib.Path(__file__).resolve().parent
fr = lambda v, m=' ': f'{v:,.2f}'.replace(',', '#').replace('.', ',').replace('#', m)

class Page:
    def __init__(s, nom, taille=8):
        s.c = canvas.Canvas(str(D / f'releve-{nom}.pdf'), pagesize=A4, invariant=1); s.t = taille; s.y = 60; s.c.setFont('Helvetica', taille)
    def g(s, x, t, dy=0): s.c.drawString(x, 842 - s.y - dy, t)
    def d(s, x, t, dy=0): s.c.drawRightString(x, 842 - s.y - dy, t)
    def bas(s, n=12): s.y += n
    def page(s): s.c.showPage(); s.c.setFont('Helvetica', s.t); s.y = 60
    def fin(s): s.c.save()

# 1. Dates courtes « 28.12 », date de valeur, libellés sur plusieurs lignes, deux pages, à cheval sur deux années.
def valeur(nom, ops, ouverture, fermeture, periode='du 15 décembre 2025 au 15 janvier 2026', debut='15.12.2025', fin='15.01.2026'):
    p = Page(nom); p.g(205, 'RELEVE DE COMPTE CHEQUES'); p.bas(); p.g(230, periode); p.bas(20)
    p.g(30, 'Depuis le 1er octobre 2020, les clients peuvent faire des dons.'); p.g(354, 'MME EXEMPLE CLAIRE'); p.bas(); p.g(354, '12 RUE DES LILAS'); p.bas(); p.g(354, '75000 PARIS'); p.bas(30)
    def titres(): p.g(31, 'Date'); p.g(74, 'Nature des opérations'); p.g(316, 'Valeur'); p.d(451, 'Débit'); p.d(546, 'Crédit'); p.bas(20)
    def solde(t, v): p.g(74, t); p.d(544 if v >= 0 else 452, fr(abs(v))); p.bas(15)
    titres(); solde(f'SOLDE CREDITEUR AU {debut}', ouverture)
    for i, (date, val, lib, m) in enumerate(ops):
        if i == 5: p.g(30, '(1) Coût d\'un appel local'); p.page(); p.g(205, 'RELEVE DE COMPTE CHEQUES'); p.bas(12); p.g(230, periode); p.bas(40); titres()
        p.g(31, date); p.g(320, val); p.d(544 if m > 0 else 452, fr(abs(m)))
        for l in lib.split('|'): p.g(74, l); p.bas(10)
        p.bas(5)
    deb = -sum(m for *_, m in ops if m < 0); cre = sum(m for *_, m in ops if m > 0)
    if fermeture is not None:
        p.g(74, 'TOTAL DES OPERATIONS'); p.d(452, fr(deb)); p.d(544, fr(cre)); p.bas(15); solde(f'SOLDE CREDITEUR AU {fin}', fermeture)
    p.bas(10); p.g(30, 'Montant de votre autorisation de débit en compte : 0,00 Euro.'); p.bas(); p.g(74, 'Votre satisfaction est notre priorité. Vous pouvez saisir le médiateur dans un délai de 2 mois.'); p.fin()
OPS = [('19.12', '20.12', 'VIR SEPA RECU /DE LOCATAIRE FICTIF|/MOTIF LOYER DECEMBRE /REF|NOTPROVIDED', 650.0), ('28.12', '28.12', 'PRLV SEPA EDF ECH/281225 ID|EMETTEUR/FR00ZZZ000000|MDT/ABC123|REF/XYZ456', -43.10),
       ('30.12', '31.12', 'FACTURE(S) CARTE 0000XXXXXXXX0000|DU 291225 MAGASIN|FRA    74,00EUR', -74.0), ('02.01', '02.01', 'VIR SEPA RECU /DE LOCATAIRE FICTIF|/MOTIF LOYER JANVIER', 1250.5), ('03.01', '03.01', 'CHEQUE 0000001', -8.55),
       ('05.01', '05.01', 'PRLV SEPA SYNDIC DUPONT', -210.0), ('09.01', '10.01', 'RETRAIT DAB', -20.0), ('09.01', '10.01', 'RETRAIT DAB', -20.0)]
S = round(100 + sum(m for *_, m in OPS), 2)
valeur('valeur', OPS, 100.0, S)
valeur('faux', OPS, 100.0, round(S + 5, 2))
valeur('sans-solde', OPS, 100.0, None)
SUITE = [('20.01', '20.01', 'PRLV SEPA EDF', -44.0), ('02.02', '02.02', 'VIR SEPA RECU LOYER FEVRIER', 650.0)]
valeur('mois-suivant', SUITE, S, round(S + 606, 2), 'du 15 janvier 2026 au 15 février 2026', '15.01.2026', '15.02.2026')

# 2. Deux dates au début de la ligne, titres centrés, « Ancien solde » et « Nouveau solde », petits signes de la banque.
p = Page('deux-dates'); p.g(40, 'Relevé de comptes'); p.g(300, 'Date d\'arrêté : 31 Mars 2026'); p.bas(40)
p.g(40, 'Date'); p.g(80, 'Date'); p.bas(9); p.g(40, 'opé.'); p.g(80, 'valeur'); p.g(125, 'Libellé des opérations'); p.g(420, 'Débit'); p.g(505, 'Crédit'); p.bas(16)
p.g(125, 'Ancien solde créditeur au 28.02.2026'); p.d(535, '1 000,00'); p.bas(14)
for a, b, l, m in [('02.03', '02.03', 'Virement LOCATAIRE FICTIF|Loyer mars', 650), ('05.03', '06.03', 'Prelevement Assurance PNO', -12.35), ('16.03', '16.03', 'Prelevement EAU DE LA VILLE', -1030.20), ('27.03', '27.03', 'Virement REMBOURSEMENT', 15)]:
    p.g(40, a); p.g(80, b); p.g(480, 'þ'); p.d(445 if m < 0 else 535, fr(abs(m)))
    for x in l.split('|'): p.g(125, x); p.bas(10)
    p.bas(3)
p.g(300, 'Total des opérations'); p.d(445, '1 042,55'); p.d(535, '665,00'); p.bas(14); p.g(125, 'Nouveau solde créditeur au 31.03.2026'); p.d(535, '622,45'); p.fin()

# 3. Dates entières, milliers avec un point, « Débit EUROS », deux comptes dans le même PDF.
p = Page('deux-comptes'); p.g(40, 'Extrait de comptes'); p.bas(40)
def compte(titre, o, ops):
    p.g(40, titre); p.bas(16); p.g(40, 'Date'); p.g(95, 'Date valeur'); p.g(160, 'Opération'); p.d(465, 'Débit EUROS'); p.d(550, 'Crédit EUROS'); p.bas(14)
    p.g(160, 'SOLDE CREDITEUR AU 31/03/2026'); p.d(550, fr(o, '.')); p.bas(14)
    for d, l, m in ops: p.g(40, d); p.g(95, d); p.g(160, l); p.d(465 if m < 0 else 550, fr(abs(m), '.')); p.bas(14)
    p.g(160, 'SOLDE CREDITEUR AU 30/04/2026'); p.d(550, fr(o + sum(x[2] for x in ops), '.')); p.bas(30)
compte('C/C CONTRAT PERSONNEL', 2500, [('01/04/2026', 'VIR LOYER AVRIL', 650), ('14/04/2026', 'PRLV TOTAL ENERGIES', -1080.4)])
compte('LIVRET', 300, [('10/04/2026', 'VIR DE COMPTE A COMPTE', 1200)]); p.fin()

# 4. Banque en ligne : date en toutes lettres, un seul montant signé, puis le solde après l'opération.
p = Page('signe'); p.g(40, 'Relevé de compte'); p.bas(); p.g(40, 'Du 1 mai 2026 au 31 mai 2026'); p.bas(20); p.g(40, 'Date'); p.g(120, 'Description'); p.d(470, 'Montant'); p.d(550, 'Solde'); p.bas(14)
p.g(120, 'Solde initial'); p.d(550, '10,00 €'); p.bas(14); s = 10
for d, l, m in [('2 mai 2026', 'Loyer mai', 650), ('12 mai 2026', 'FREE TELECOM', -29.99), ('28 mai 2026', 'SYNDIC DUPONT', -120)]:
    s += m; p.g(40, d); p.g(120, l); p.d(470, ('+' if m > 0 else '-') + fr(abs(m)) + ' €'); p.d(550, fr(s) + ' €'); p.bas(14)
p.g(120, 'Solde final'); p.d(550, fr(s) + ' €'); p.fin()
