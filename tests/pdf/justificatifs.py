#!/usr/bin/env python3
# Justificatifs inventés (noms, adresses et montants fictifs), dessinés comme le font les logiciels de facturation les plus pénibles à lire.
# Usage : python3 tests/pdf/justificatifs.py   (reportlab). Les PDF obtenus sont dans le dépôt : à relancer seulement pour les changer.
import pathlib
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
D = pathlib.Path(__file__).resolve().parent

def page(nom):
    c = canvas.Canvas(str(D / f'justif-{nom}.pdf'), pagesize=A4, invariant=1); c.setFont('Helvetica', 10); return c

# 1. Tous les libellés d'abord, puis tous les montants ; un montant lettre par lettre, un en faux gras (dessiné deux fois), des centimes en l'air.
c = page('colonnes')
for y, t in [(780, 'MARTINET PLOMBERIE'), (760, 'Facture n° 2026-118 du 02/03/2026'), (700, 'Total HT'), (685, 'TVA 10 %'), (670, 'Total TTC'), (640, 'Net à payer')]: c.drawString(40, y, t)
c.drawRightString(540, 700, '109,55 €'); c.drawRightString(540, 685, '10,95 €')
x = 500
for l in '120,50 €': c.drawString(x, 670, l); x += c.stringWidth(l) + 0.6
for dx in (0, 0.3): c.drawRightString(540 + dx, 640, '120,50 €')
c.setFont('Helvetica', 20); c.drawString(300, 560, '120€'); w = c.stringWidth('120€'); c.setFont('Helvetica', 10); c.drawString(300 + w, 568, '50'); c.drawString(200, 560, 'À régler')
c.save()

# 2. Sept pages, le total seulement sur la dernière.
c = page('sept-pages')
for n in range(1, 8):
    c.setFont('Helvetica', 10); c.drawString(40, 780, f'FIBRE EXEMPLE - Box internet - page {n} sur 7')
    if n == 1: c.drawString(40, 760, 'Date de facture : 05/05/2026')
    if n == 7: c.drawString(40, 700, 'Montant TTC'); c.drawRightString(540, 700, '29,99 €'); c.drawString(40, 680, 'Prélèvement le 12/05/2026')
    c.showPage()
c.save()

# 3. Page en paysage, écriture tournée d'un quart de tour ; « DUPLICATA » en travers.
c = page('tourne')
c.saveState(); c.translate(560, 40); c.rotate(90)
for y, t, m in [(480, 'SERVICE DES EAUX', ''), (460, 'Facture du 12/06/2026', ''), (400, 'NET À PAYER', '143,57 €')]:
    c.drawString(20, y, t)
    if m: c.drawRightString(700, y, m)
c.restoreState(); c.saveState(); c.translate(150, 300); c.rotate(45); c.setFont('Helvetica', 40); c.drawString(0, 0, 'DUPLICATA'); c.restoreState()
c.save()
