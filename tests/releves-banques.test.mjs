// Exports de banques : un fichier INVENTÉ par mise en page connue (noms, comptes et montants fictifs), lu au centime.
// Mises en page relevées dans des aides de banques, des documentations et des projets publics, fin décembre 2026. Ce ne sont pas
// de vrais fichiers de banque : quand un vrai fichier est mal lu, ajouter ici sa forme, avec des valeurs inventées.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lireReleve, analyserReleve, decoderFichier } from '../js/releve.js';
import { assemblerFichiers, dateCase, ecriture, montantCase, reunir } from '../js/releve-csv.js';
import { lireTableur } from '../js/tableur.js';
import { dossierVide } from '../js/engine.js';

const L = (...l) => l.join('\n');
const OPS = [['2026-03-05', 650, /LOCATAIRE FICTIF/], ['2026-03-12', -45.2, /ENERGIE FICTIVE/], ['2026-03-20', -1234.56, /SYNDIC FICTIF/]];
const FORMATS = {
  'BNP, sans titres, point décimal': L('Compte de chèques;M EXEMPLE;****1234;31/03/2026;;1 034.56', '05/03/2026;SCT;VIR SEPA RECU;VIR SEPA RECU /DE LOCATAIRE FICTIF /MOTIF LOYER MARS;650.00',
    '12/03/2026;SDD;PRLV SEPA;PRLV SEPA ENERGIE FICTIVE;-45.20', '20/03/2026;SDD;PRLV SEPA;PRLV SEPA SYNDIC FICTIF;-1 234.56'),
  'BNP / Hello bank, titres en 3e ligne, dates à tirets': L('Compte de chèques;Compte de chèques;****1234;31/03/2026;;1 034,56', ';;;;', 'Date operation;Categorie operation;Sous Categorie operation;Libelle operation;Montant operation',
    '05-03-2026;Virements;Virements reçus;VIR SEPA RECU /DE LOCATAIRE FICTIF;650,00', '12-03-2026;Logement;Energie;PRLV SEPA ENERGIE FICTIVE;-45,20', '20-03-2026;Logement;Charges;PRLV SEPA SYNDIC FICTIF;-1 234,56'),
  'BNP, trois colonnes': L('Compte de chèques;****1234;31/03/2026;;1 034,56', 'Date operation;Libelle operation;Montant operation en euro', '05/03/2026;VIR LOCATAIRE FICTIF;650,00', '12/03/2026;PRLV ENERGIE FICTIVE;-45,20', '20/03/2026;PRLV SYNDIC FICTIF;-1 234,56'),
  'BNP pro, sans titres, deux dates': L('Compte courant;SCI EXEMPLE;****1234;31/03/2026;;1 034.56', '05/03/2026;SCT;Virement;VIR LOCATAIRE FICTIF;05/03/2026;650.00', '12/03/2026;SDD;Prelevement;ENERGIE FICTIVE;12/03/2026;-45.20', '20/03/2026;SDD;Prelevement;SYNDIC FICTIF;20/03/2026;-1234.56'),
  'Société Générale': L('="0000000000000000";01/03/2026;31/03/2026;3;31/03/2026;1 034,56 EUR', '', 'Date de l\'opération;Libellé;Détail de l\'écriture;Montant de l\'opération;Devise',
    '05/03/2026;VIR RECU 000001;VIR RECU 000001 DE: LOCATAIRE FICTIF MOTIF: LOYER ;650,00;EUR', '12/03/2026;PRELEVEMENT;PRELEVEMENT ENERGIE FICTIVE ;-45,20;EUR', '20/03/2026;PRELEVEMENT;PRELEVEMENT SYNDIC FICTIF ;-1 234,56;EUR'),
  'Société Générale pro, libellé sur plusieurs lignes du tableau': L('"Banque";"30003"', '"Compte";"0000000"', '"Solde";"1 034,56"', '"Date";"Nature de l\'opération";"Débit";"Crédit";"Devise";"Date de valeur";"Libellé interbancaire"',
    '"05/03/2026";"VIR RECU";"";"650,00";"EUR";"05/03/2026";"VIREMENT"', '"";"DE: LOCATAIRE FICTIF";"";"";"";"";""', '"12/03/2026";"PRLV ENERGIE FICTIVE";"45,20";"";"EUR";"12/03/2026";"PRELEVEMENT"', '"20/03/2026";"PRLV";"1 234,56";"";"EUR";"20/03/2026";"PRELEVEMENT"', '"";"SYNDIC FICTIF";"";"";"";"";""'),
  'Crédit Agricole, libellés sur plusieurs lignes': L('Téléchargement du 31/03/2026;', '', 'M. EXEMPLE', 'Compte de Dépôt n° 00000000000;', 'Solde au 31/03/2026 1 034,56 €', '', 'Liste des opérations du compte entre le 01/03/2026 et le 31/03/2026;', '', 'Date;Libellé;Débit euros;Crédit euros;',
    '05/03/2026;"VIREMENT EN VOTRE FAVEUR', 'LOCATAIRE FICTIF', '05/03 LOYER ";;650,00;', '12/03/2026;"PRELEVEMENT', 'ENERGIE FICTIVE ";45,20;;', '20/03/2026;"PRELEVEMENT', 'SYNDIC FICTIF ";1 234,56;;', '', '', '', ''),
  'Crédit Agricole, avec date de valeur': L('Téléchargement du 31/03/2026;', 'Solde au 31/03/2026 : 1034,56 EUR', 'Date;Date valeur;Libellé;Débit Euros;Crédit Euros;', '05/03/2026;06/03/2026;"VIR LOCATAIRE FICTIF";;650,00;', '12/03/2026;13/03/2026;"ENERGIE FICTIVE";45,20;;', '20/03/2026;21/03/2026;"SYNDIC FICTIF";1234,56;;'),
  'Crédit Agricole, feuille Excel': L('Mercredi 31 mars 2026', 'Compte de Dépôt n° 00000000000', 'Solde au 31/03/2026 1 034,56 €', '', 'Date\tLibellé\tDébit euros\tCrédit euros', '2026-03-05\tVIR LOCATAIRE FICTIF\t\t650', '2026-03-12\tENERGIE FICTIVE\t45,2\t', '2026-03-20\tSYNDIC FICTIF\t1234,56\t'),
  'LCL, sans titres, libellé dans une colonne variable, soldes en haut et en bas': L('01/03/2026;1664,32;;;00000 000000X', '05/03/2026;650,00;Virement;;;VIR LOCATAIRE FICTIF;;LOYER', '12/03/2026;-45,20;Prélèvement;;PRLV ENERGIE FICTIVE;FACTURE', '20/03/2026;-1234,56;Carte;;SYNDIC FICTIF', '31/03/2026;1034,56;;;00000 000000X'),
  'Caisse d\'Épargne / Banque Populaire, 13 colonnes': L('Date de comptabilisation;Libelle simplifie;Libelle operation;Reference;Informations complementaires;Type operation;Categorie;Sous categorie;Debit;Credit;Date operation;Date de valeur;Pointage operation',
    '06/03/2026;Locataire;VIR LOCATAIRE FICTIF;REF001;Loyer;Virement recu;Revenus;Loyers;;+650,00;05/03/2026;06/03/2026;0', '13/03/2026;Energie;PRLV ENERGIE FICTIVE;REF002;;Prelevement;Logement;Energie;-45,2;;12/03/2026;13/03/2026;0', '20/03/2026;Syndic;PRLV SYNDIC FICTIF;REF003;;Prelevement;Logement;Charges;-1234,56;;20/03/2026;20/03/2026;0'),
  'Caisse d\'Épargne, ancien format': L('Code de la banque : 00000;Code de l\'agence : 00000;Date de début : 01/03/2026;Date de fin : 31/03/2026;', 'Numéro de compte : 00000000000;Nom du compte : EXEMPLE;Devise : EURO;', '', 'Solde en fin de période;;;;1034,56', 'Date;Numéro d\'opération;Libellé;Débit;Crédit;Détail;',
    '05/03/26;0000001;VIR LOCATAIRE FICTIF;;+650,00;;', '12/03/26;0000002;PRLV ENERGIE FICTIVE;-45,20;;;', '20/03/26;0000003;PRLV SYNDIC FICTIF;-1234,56;;;', 'Solde en début de période;;;;1664,32'),
  'Banque Populaire pro, une case de trop par ligne': L('Compte;Date de comptabilisation;Date opération;Libellé;Référence;Date valeur;Montant', '00000000000;06/03/2026;05/03/2026;VIR LOCATAIRE FICTIF;001;06/03/2026;650,00;', '00000000000;13/03/2026;12/03/2026;ENERGIE FICTIVE;002;13/03/2026;-45,20;', '00000000000;20/03/2026;20/03/2026;SYNDIC FICTIF;003;20/03/2026;-1234,56;'),
  'Crédit Mutuel / CIC, débits négatifs et solde': L('Date;Date de valeur;Débit;Crédit;Libellé;Solde  ', '05/03/2026;05/03/2026;;650,00;"VIR ""LOCATAIRE FICTIF""; LOYER";2\u00a0314,32  ', '12/03/2026;12/03/2026;-45,20;;ENERGIE FICTIVE;2\u00a0269,12  ', '20/03/2026;20/03/2026;-1\u00a0234,56;;SYNDIC FICTIF;1\u00a0034,56  '),
  'CIC, virgules et point décimal': L('Date d\'opération,Date de valeur,Montant,Libellé,Solde', '05/03/2026,05/03/2026,650.00,VIR LOCATAIRE FICTIF,2314.32', '12/03/2026,12/03/2026,-45.20,ENERGIE FICTIVE,2269.12', '20/03/2026,20/03/2026,-1234.56,SYNDIC FICTIF,1034.56'),
  'Crédit Mutuel du Sud-Ouest, « Excel XP » en texte': L('Date operation\tDate valeur\tLibellé\tDébit\tCrédit', '\t\t\t\t', '05/03/2026\t05/03/2026\tVIR LOCATAIRE FICTIF\t\t650.00', '12/03/2026\t12/03/2026\tENERGIE FICTIVE\t45.20\t', '20/03/2026\t20/03/2026\tSYNDIC FICTIF\t1234.56\t', '\t\t\t\t'),
  'La Banque Postale, ancien format avec les francs': L('Numéro Compte   ;0000000X000', 'Type         ;CCP', 'Compte tenu en  ;euros', 'Date            ;31/03/2026', 'Solde (EUROS)   ;1034,56', 'Solde (FRANCS)  ;6786,27', '', 'Date;Libellé;Montant(EUROS);Montant(FRANCS)',
    '20/03/2026;"PRELEVEMENT DE SYNDIC FICTIF     REF 000  ";-1234,56;-8098,18', '12/03/2026;"PRELEVEMENT DE ENERGIE FICTIVE";-45,20;-296,49', '05/03/2026;"VIREMENT DE LOCATAIRE FICTIF";650,00;4263,72'),
  'La Banque Postale, nouveau format, « € » collé': L('\ufeffNuméro de compte;0000000X000', 'Type;CCP', 'Fichier téléchargé;le 31/03/2026 à 10:11:12', 'Opérations imputées;du 01/03/2026 au 31/03/2026', 'Solde comptable au 31/03/2026;1034,56 EUR', '', 'Date;Libellé;Montant',
    '20/03/2026;"PRELEVEMENT SYNDIC FICTIF";-1234,56€', '12/03/2026;"ENERGIE FICTIVE";-45,20€', '05/03/2026;"VIREMENT LOCATAIRE FICTIF";650,00€'),
  'La Nef': L('Compte;EXEMPLE', 'Numéro;0000', 'Devise;EUR', 'Du;01/03/2026', 'Au;31/03/2026', '', 'Date opération,Date Valeur,Référence,Montant,Solde,Libellé', '05/03/2026,05/03/2026,A1,"650,00","2 314,32",VIR LOCATAIRE FICTIF', '12/03/2026,12/03/2026,A2,"-45,20","2 269,12",ENERGIE FICTIVE', '20/03/2026,20/03/2026,A3,"-1 234,56","1 034,56",SYNDIC FICTIF'),
  'BoursoBank': L('dateOp;dateVal;label;category;categoryParent;supplierFound;amount;comment;accountNum;accountLabel;accountbalance', '2026-03-05;2026-03-05;"VIR LOCATAIRE FICTIF";"Virements reçus";"Virements reçus";"";650,00;;"00000000000";"COMPTE";1034.56',
    '2026-03-12;2026-03-12;"PRLV ENERGIE FICTIVE";"Energie";"Logement";"energie";-45,20;;"00000000000";"COMPTE";1034.56', '2026-03-20;2026-03-20;"PRLV SYNDIC FICTIF";"Charges";"Logement";"";-1 234,56;;"00000000000";"COMPTE";1034.56'),
  'BoursoBank 2026, montant sous un titre « Solde »': L('Date opération;Date valeur;Libellé;Catégorie;Catégorie parente;Marchand;Solde;Commentaire;Numéro de compte;Nom du compte;Solde', '2026-03-20;2026-03-20;"PRLV SYNDIC FICTIF";"Charges";"Logement";"";-1 234,56;;00000000;COMPTE;1034.56',
    '2026-03-12;2026-03-12;"PRLV ENERGIE FICTIVE";"Energie";"Logement";"";-45,20;;00000000;COMPTE;1034.56', '2026-03-05;2026-03-05;"VIR LOCATAIRE FICTIF";"Virements";"Revenus";"";650,00;;00000000;COMPTE;1034.56'),
  'Fortuneo': L('Date opération;Date valeur;libellé;Débit;Crédit;', '20/03/2026;20/03/2026;PRLV SYNDIC FICTIF;-1234,56;;', '12/03/2026;12/03/2026;PRLV ENERGIE FICTIVE;-45,2;;', '05/03/2026;05/03/2026;VIR LOCATAIRE FICTIF;;650;'),
  'Revolut': L('Type,Product,Started Date,Completed Date,Description,Amount,Fee,Currency,State,Balance', 'TRANSFER,Current,2026-03-04 23:59:00,2026-03-05 9:00:02,From LOCATAIRE FICTIF,650,0.00,EUR,COMPLETED,2314.32', 'CARD_PAYMENT,Current,2026-03-06 10:00:00,,Magasin,-30.00,0.00,EUR,PENDING,',
    'CARD_PAYMENT,Current,2026-03-11 10:00:00,2026-03-12 10:00:00,ENERGIE FICTIVE,-44.70,0.50,EUR,COMPLETED,2269.12', 'CARD_PAYMENT,Current,2026-03-13 10:00:00,2026-03-13 10:00:00,Magasin,-12.00,0.00,EUR,REVERTED,', 'TRANSFER,Current,2026-03-20 10:00:00,2026-03-20 10:00:00,To SYNDIC FICTIF,-1234.56,0.00,EUR,COMPLETED,1034.56'),
  'Revolut en français': L('Type,Produit,Date de début,Date de fin,Description,Montant,Frais,Devise,État,Solde', 'Virement,Valeur actuelle,2026-03-05 09:00:00,2026-03-05 09:00:02,De LOCATAIRE FICTIF,650.00,0.00,EUR,TERMINÉ,2314.32', 'Paiement par carte,Valeur actuelle,2026-03-06 10:00:00,,Magasin,-30.00,0.00,EUR,EN ATTENTE,',
    'Paiement par carte,Valeur actuelle,2026-03-12 10:00:00,2026-03-12 10:00:00,ENERGIE FICTIVE,-45.20,0.00,EUR,TERMINÉ,2269.12', 'Paiement par carte,Valeur actuelle,2026-03-13 10:00:00,,Magasin,-9.00,0.00,EUR,RÉVISÉ,', 'Virement,Valeur actuelle,2026-03-20 10:00:00,2026-03-20 10:00:00,Vers SYNDIC FICTIF,-1234.56,0.00,EUR,TERMINÉ,1034.56'),
  'Revolut, ancien format': L('Completed Date ; Reference ; Paid Out (EUR) ; Paid In (EUR) ; Exchange Out; Exchange In; Balance (EUR); Category', '20 mars 2026 ; Vers SYNDIC FICTIF ; 1,234.56 ;  ;  ;  ; 1,034.56 ; Général', '12 mars 2026 ; ENERGIE FICTIVE ; 45.20 ;  ;  ;  ; 2,269.12 ; Général', '5 mars 2026 ; De LOCATAIRE FICTIF ;  ; 650.00 ;  ;  ; 2,314.32 ; Général'),
  'N26': L('"Booking Date","Value Date","Partner Name","Partner Iban",Type,"Payment Reference","Account Name","Amount (EUR)","Original Amount","Original Currency","Exchange Rate"', '2026-03-05,2026-03-05,"LOCATAIRE FICTIF",,"Credit Transfer","Loyer mars","Compte principal",650.00,,,',
    '2026-03-12,,"ENERGIE FICTIVE",,Presentment,,"Compte principal",-45.20,-50.00,USD,1.10', '2026-03-20,2026-03-20,"SYNDIC FICTIF",,"Direct Debit","Appel T1","Compte principal",-1234.56,,,'),
  'N26, ancien format français': L('"Date","Bénéficiaire","Numéro de compte","Type de transaction","Référence de paiement","Catégorie","Montant (EUR)","Montant (Devise étrangère)","Sélectionnez la devise étrangère","Taux de conversion"', '"2026-03-05","LOCATAIRE FICTIF","","Revenu","Loyer","Revenus","650.0","","",""',
    '"2026-03-12","ENERGIE FICTIVE","","Paiement MasterCard","","Logement","-45.2","-45.2","EUR","1.0"', '"2026-03-20","SYNDIC FICTIF","","Virement sortant","Appel T1","Logement","-1234.56","","",""'),
  'Qonto': L('Statut;Date de la valeur (UTC);Date de l\'opération (UTC);Montant total (TTC);Débit;Crédit;Solde;Devise;Nom de la contrepartie;IBAN de la contrepartie;Méthode de paiement;Identifiant de transaction;Référence;Catégorie de trésorerie',
    'Exécuté;05-03-2026 09:00:00;05-03-2026 08:59:00;650,00;;650,00;2314,32;EUR;LOCATAIRE FICTIF;;Virement;t-1;Loyer;Ventes', 'Refusé;;06-03-2026 08:59:00;-10,00;-10,00;;;EUR;MAGASIN;;Carte;t-2;;Achats', 'Exécuté;12-03-2026 09:00:00;12-03-2026 08:59:00;-45,20;-45,20;;2269,12;EUR;ENERGIE FICTIVE;;Prélèvement;t-3;;Achats', 'Exécuté;20-03-2026 09:00:00;20-03-2026 08:59:00;-1234,56;-1234,56;;1034,56;EUR;SYNDIC FICTIF;;Prélèvement;t-4;;Achats'),
  'Qonto, export complet en anglais': L('Status,Transaction ID,Operation date (UTC),Operation date (local),Settlement date (UTC),Settlement date (local),Counterparty name,Payment method,Initiator,Category,Reference,Note,Total amount (incl. VAT),Currency,Total amount (incl. VAT) (local),Currency (local),Total VAT amount,Attachment',
    'settled,t-1,2026-03-04 23:30:00,2026-03-05 00:30:00,2026-03-05 09:00:00,2026-03-05 10:00:00,LOCATAIRE FICTIF,transfer,,Sales,Loyer,,650.00,EUR,650.00,EUR,0.00,', 'settled,t-2,2026-03-12 09:00:00,2026-03-12 10:00:00,2026-03-12 09:00:00,2026-03-12 10:00:00,ENERGIE FICTIVE,card,,Other,,,-45.20,EUR,-50.00,USD,-7.53,', 'settled,t-3,2026-03-20 09:00:00,2026-03-20 10:00:00,2026-03-20 09:00:00,2026-03-20 10:00:00,SYNDIC FICTIF,direct_debit,,Other,,,-1234.56,EUR,-1234.56,EUR,0.00,'),
  'Wise, frais sur une ligne à part': L('"TransferWise ID",Date,"Date Time",Amount,Currency,Description,"Payment Reference","Running Balance","Exchange From","Exchange To","Exchange Rate","Payer Name","Payee Name","Payee Account Number",Merchant,"Card Last Four Digits","Card Holder Full Name",Attachment,"Total fees"',
    'TRANSFER-3,20-03-2026,20-03-2026 13:43:54.496,-1234.56,EUR,"Sent money to SYNDIC FICTIF",,1034.56,,,,,"SYNDIC FICTIF",,,,,,1.20', 'CARD-2,12-03-2026,12-03-2026 13:43:54.496,-45.20,EUR,"ENERGIE FICTIVE",,2269.12,,,,,,,,,,,0.00', 'TRANSFER-1,05-03-2026,05-03-2026 13:43:54.496,650.00,EUR,"Received money from LOCATAIRE FICTIF",Loyer,2314.32,,,,"LOCATAIRE FICTIF",,,,,,,0.00'),
  'bunq, virgule partout': L('"Date","Amount","Account","Counterparty","Name","Description"', '"2026-03-05","650,00","NL00TEST0000000000","","LOCATAIRE FICTIF","Loyer"', '"2026-03-12","-45,20","NL00TEST0000000000","","ENERGIE FICTIVE",""', '"2026-03-20","-1.234,56","NL00TEST0000000000","","SYNDIC FICTIF","Appel"'),
  'Trade Republic, frais signés': L('datetime,date,account_type,category,type,asset_class,name,symbol,shares,price,amount,fee,tax,currency,original_amount,original_currency,fx_rate,description,transaction_id,counterparty_name,counterparty_iban,payment_reference,mcc_code',
    '2026-03-05T00:00:00.000000Z,2026-03-05,DEFAULT,CASH,TRANSFER_INBOUND,,,,,,651.000000,-1.000000,,EUR,,,,Incoming transfer,a1,LOCATAIRE FICTIF,,Loyer,', '2026-03-12T00:00:00.000000Z,2026-03-12,DEFAULT,CASH,CARD_TRANSACTION,,ENERGIE FICTIVE,,,,-45.200000,,,EUR,,,,,a2,,,,4900', '2026-03-20T00:00:00.000000Z,2026-03-20,DEFAULT,CASH,TRANSFER_OUTBOUND,,,,,,-1234.560000,,,EUR,,,,Outgoing transfer,a3,SYNDIC FICTIF,,,'),
  'PayPal en français, dates américaines': L('"Date","Heure","Fuseau horaire","Description","Devise","Brut","Frais","Net","Solde","N° de transaction","De l\'adresse email","Nom","Nom de la banque","Compte bancaire","TVA"', '"3/5/2026","10:00:00","Europe/Paris","Paiement","EUR","652,00","-2,00","650,00","2 314,32","T1","","LOCATAIRE FICTIF","","","0,00"',
    '"3/12/2026","10:00:00","Europe/Paris","Paiement","EUR","-45,20","0,00","-45,20","2 269,12","T2","","ENERGIE FICTIVE","","","0,00"', '"3/20/2026","10:00:00","Europe/Paris","Paiement","EUR","-1\u00a0234,56","0,00","-1\u00a0234,56","1 034,56","T3","","SYNDIC FICTIF","","","0,00"'),
  'QIF': L('!Type:Bank', 'D05/03/2026', 'T650.00', 'PVIR LOCATAIRE FICTIF', '^', 'D12/03/26', 'T-45.20', 'PENERGIE FICTIVE', '^', 'D20/03\'26', 'T-1,234.56', 'PPRLV', 'MSYNDIC FICTIF', '^'),
  'OFX, balises sans fin et montants signés': L('OFXHEADER:100', 'DATA:OFXSGML', '', '<OFX><BANKACCTFROM><ACCTID>0000</ACCTID></BANKACCTFROM><BANKTRANLIST>', '<STMTTRN><TRNTYPE>CREDIT', '<DTPOSTED>20260305', '<TRNAMT>+650.00', '<FITID>', '<NAME>VIR LOCATAIRE FICT', '<MEMO>VIR LOCATAIRE FICTIF', '</STMTTRN>',
    '<STMTTRN><DTPOSTED>20260312<TRNAMT>-45.20<NAME>ENERGIE FICTIVE</STMTTRN>', '<STMTTRN><DTPOSTED>20260320<TRNAMT>-1234.56<NAME>SYNDIC FICTIF</STMTTRN></BANKTRANLIST></OFX>'),
};
const nets = (x) => x.ops.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
for (const [nom, texte] of Object.entries(FORMATS)) test(`${nom} : lu au centime, sans colonne à corriger`, () => {
  const lu = lireReleve(texte);
  assert.equal(lu.erreur, undefined);
  assert.deepEqual(nets(lu).map((o) => [o.date, o.montant]), OPS.map((o) => o.slice(0, 2)));
  nets(lu).forEach((o, i) => { assert.match(o.libelle, OPS[i][2]); assert.doesNotMatch(o.libelle, /REF00|Virement recu|t-\d|0000000X/); });
  assert.deepEqual(analyserReleve(lu, dossierVide(2026)).constats.filter((c) => c.niveau === 'erreur'), []);
});
test('les mêmes fichiers en Windows-1252, avec des fins de ligne Windows, donnent la même lecture', () => {
  for (const [nom, texte] of Object.entries(FORMATS)) {
    const o = Uint8Array.from([...texte.replace(/^\ufeff/, '').replace(/\n/g, '\r\n')].map((c) => (c === '€' ? 0x80 : c.charCodeAt(0))));
    assert.deepEqual(lireReleve(decoderFichier(o)).ops.map((x) => [x.date, x.libelle, x.montant]), lireReleve(texte).ops.map((x) => [x.date, x.libelle, x.montant]), nom);
  }
});

const dit = (lu, re, niveau) => (lu.constats || []).some((c) => re.test(c.texte) && (!niveau || c.niveau === niveau));
test('colonne de solde : elle prouve les montants, ou signale une opération manquante', () => {
  const t = (...l) => L('Date;Libellé;Montant;Solde', ...l);
  assert.ok(dit(lireReleve(FORMATS['Crédit Mutuel / CIC, débits négatifs et solde']), /Montants vérifiés/, 'ok'));
  assert.ok(dit(lireReleve(t('01/03/2026;A;-10,00;90,00', '02/03/2026;B;-10,00;80,00', '03/03/2026;C;-10,00;70,00', '04/03/2026;D;-10,00;60,00', '06/03/2026;F;-10,00;40,00', '07/03/2026;G;-10,00;30,00')), /manque peut-être/, 'avertissement'));
  // BoursoBank répète le même solde partout : ce n'est pas une preuve, et ce n'est pas une alerte.
  assert.equal(lireReleve(FORMATS.BoursoBank).constats, undefined); assert.equal(lireReleve(FORMATS.BoursoBank).plusieursComptes, undefined);
  // Deux opérations identiques confirmées par les soldes sont deux vraies opérations.
  const a = analyserReleve(lireReleve(t('01/03/2026;RETRAIT;-20,00;80,00', '01/03/2026;RETRAIT;-20,00;60,00', '02/03/2026;B;-10,00;50,00', '03/03/2026;C;-10,00;40,00')), dossierVide(2026));
  assert.equal(a.lignes.filter((o) => o.statut === 'doublon').length, 0);
});
test('opérations annulées ou en attente : non lues, et c\'est dit ; état inconnu : lu, et signalé', () => {
  assert.ok(dit(lireReleve(FORMATS.Revolut), /2 opérations annulées/, 'avertissement'));
  assert.ok(dit(lireReleve(FORMATS.Revolut), /Frais de la banque compris/, 'info'));
  const lu = lireReleve(L('Date;Libellé;Montant;Statut', '01/03/2026;A;-10,00;Exécuté', '02/03/2026;B;-10,00;Zorglub'));
  assert.equal(lu.ops.length, 2); assert.ok(dit(lu, /Zorglub/, 'avertissement'));
});
test('montant dans une autre devise : jamais pris pour des euros', () => {
  const lu = lireReleve(L('Date;Libellé;Montant;Devise', '01/03/2026;A;-10,00;EUR', '02/03/2026;B;-100,00;USD'));
  assert.deepEqual(lu.ops.map((o) => o.montant), [-10]); assert.ok(dit(lu, /1 en USD/, 'avertissement'));
});
test('dates : jour d\'abord, sauf si la colonne prouve le contraire', () => {
  assert.deepEqual(lireReleve(L('Date;Libellé;Montant', '02/03/2026;A;-10,00', '05/03/2026;B;-1,00')).ops.map((o) => o.date), ['2026-03-02', '2026-03-05']);
  const us = lireReleve(L('Date;Libellé;Montant', '03/02/2026;A;-10,00', '03/25/2026;B;-1,00'));
  assert.deepEqual(us.ops.map((o) => o.date), ['2026-03-02', '2026-03-25']); assert.ok(dit(us, /mois\/jour/, 'avertissement'));
  // Aucune date après le 12 : l'ordre du relevé tranche (janvier, février, mars… rangés).
  assert.deepEqual(lireReleve(L('Date;Libellé;Montant', '1/9/2026;A;-1,00', '2/3/2026;B;-1,00', '3/8/2026;C;-1,00', '4/2/2026;D;-1,00')).ops.map((o) => o.date), ['2026-01-09', '2026-02-03', '2026-03-08', '2026-04-02']);
  // Les deux à la fois : une date illisible, signalée.
  const deux = lireReleve(L('Date;Libellé;Montant', '13/02/2026;A;-10,00', '02/13/2026;B;-1,00'));
  assert.deepEqual(deux.ops.map((o) => o.date), ['2026-02-13', null]);
  assert.equal(dateCase('31/02/2026'), null); assert.equal(dateCase('20261301'), null); assert.deepEqual(dateCase('20260305'), { a: 2026, m: 3, j: 5 });
});
test('montants : toutes les écritures, et un refus quand deux lectures sont possibles', () => {
  for (const [x, n, l = 'fr'] of [['1 234,56', 1234.56], ['1.234,56', 1234.56], ['-1\u202f234,56 €', -1234.56], ['−45,2', -45.2], ['45,20-', -45.2], ['(45,20)', -45.2], ['45,20 D', -45.2], ['45,20 CR', 45.2], ['+650', 650], ['1,234.56', 1234.56, 'en'], ['-1,234', -1234, 'en'], ['1\'234.50', 1234.5, 'en'], ['1.234', 1234], ['12.5', 12.5], ['1,234', null], ['12,34,56', null], ['1.2.3', null], ['abc', null], ['', null], ['12,3456', null]]) assert.equal(montantCase(x, l), n, x);
  assert.equal(ecriture(['1,234', '12.50']), 'en'); assert.equal(ecriture(['1.234', '12,50']), 'fr');
});
test('annulation d\'un débit : montant de signe contraire dans la colonne, gardé dans le bon sens', () => {
  assert.deepEqual(lireReleve(L('Date;Libellé;Débit;Crédit', '01/03/2026;A;10,00;', '02/03/2026;B;12,00;', '03/03/2026;ANNULATION B;-12,00;', '04/03/2026;C;;5,00')).ops.map((o) => o.montant), [-10, -12, 12, 5]);
});
test('guillemet jamais refermé : il n\'avale pas les opérations suivantes', () => {
  assert.deepEqual(lireReleve(L('Date;Libellé;Montant', '01/03/2026;"EDF;-45,20', '02/03/2026;"FREE";-19,99', '03/03/2026;VIR "X" Y;5,00')).ops.map((o) => [o.libelle, o.montant]), [['EDF', -45.2], ['FREE', -19.99], ['VIR "X" Y', 5]]);
});
test('plusieurs comptes dans un fichier : tous lus, et c\'est dit ; titres différents aussi', () => {
  const T = 'Date;Libellé;Débit euros;Crédit euros;';
  const ca = lireReleve(L('Compte de Dépôt n° 1;', T, '01/03/2026;A;10,00;;', '', 'Livret A n° 2;', 'Solde au 31/03/2026 5,00 €', T, '02/03/2026;B;;20,00;'));
  assert.deepEqual(ca.ops.map((o) => o.montant), [-10, 20]); assert.equal(ca.plusieursComptes, 2);
  const deux = lireReleve(L('Date;Libellé;Débit;Crédit', '01/03/2026;A;10,00;', '02/03/2026;B;11,00;', 'Date;Montant;Libellé', '03/03/2026;-7,00;C'));
  assert.deepEqual(deux.ops.map((o) => [o.libelle, o.montant]), [['A', -10], ['B', -11], ['C', -7]]); assert.equal(deux.plusieursComptes, 2);
});
test('au-dessus des titres : l\'en-tête est écarté, une vraie opération est gardée et signalée', () => {
  const lu = lireReleve(L('28/02/2026;VIR OUBLIE;12,00', 'Date;Libellé;Montant', '01/03/2026;A;-10,00'));
  assert.deepEqual(lu.ops.map((o) => o.montant), [12, -10]); assert.ok(dit(lu, /au-dessus des titres/, 'avertissement'));
});
test('historique de bourse : refusé avec la raison', () => {
  assert.match(lireReleve(L('libellé;Opération;Place;Date;Qté;Prix d\'exé;Montant brut;Courtage/Prélèvement;Montant net;Devise;', 'ACTION FICTIVE;Achat;PARIS;01/03/2026;2;10.00;-20.00;-1.00;-21.00;EUR;')).erreur, /bourse/);
});
test('choix des colonnes par la personne : respecté, aussi sur un fichier à en-tête', () => {
  const t = L('Compte;x;31/03/2026;1,00', 'Jour;Quoi;Plus;Moins', '01/03/2026;LOYER;650,00;', '02/03/2026;EDF;;45,20');
  assert.deepEqual(lireReleve(t, { roles: ['date', 'libelle', 'credit', 'debit'] }).ops.map((o) => o.montant), [650, -45.2]);
});
test('plusieurs exports du même compte : réunis, les opérations communes repérées, un fichier à vérifier refusé avec son nom', () => {
  const f = (...l) => lireReleve(L('Date;Libellé;Montant', ...l));
  const lu = assemblerFichiers([{ nom: 'a.csv', lecture: f('01/03/2026;A;-10,00', '02/03/2026;B;-11,00') }, { nom: 'b.csv', lecture: f('02/03/2026;B;-11,00', '03/03/2026;C;-12,00') }]);
  assert.deepEqual(lu.ops.map((o) => o.n), [1, 2, 3, 4]);
  assert.deepEqual(analyserReleve(lu, dossierVide(2026)).lignes.map((o) => o.statut), ['nouvelle', 'nouvelle', 'doublon', 'nouvelle']);
  assert.throws(() => assemblerFichiers([{ nom: 'a.csv', lecture: f('01/03/2026;A;-10,00') }, { nom: 'vide.csv', lecture: lireReleve('rien') }]), /vide\.csv/);
  assert.throws(() => assemblerFichiers([{ nom: 'sans.csv', lecture: lireReleve('12/02/2026;PRLV EDF;;45,20\n05/03/2026;LOYER;700,00;') }]), /sans\.csv/);
});
test('libellés réunis sans répétition', () => {
  assert.equal(reunir(['CFE', 'PRLV DGFIP CFE 2026']), 'PRLV DGFIP CFE 2026'); assert.equal(reunir(['A B', 'a b', '-', '', 'C']), 'A B C');
});

// Archive .zip fabriquée ici, sans compression : Fortuneo livre son CSV ainsi.
function zip(fichiers) {
  const crc = (o) => { let c = ~0; for (const b of o) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const corps = [], table = []; let p = 0;
  for (const [nom, d] of Object.entries(fichiers)) {
    const n = Buffer.from(nom), e = Buffer.alloc(26); e.writeUInt16LE(20, 0); e.writeUInt32LE(crc(d), 10); e.writeUInt32LE(d.length, 14); e.writeUInt32LE(d.length, 18); e.writeUInt16LE(n.length, 22);
    corps.push(Buffer.from('PK\x03\x04', 'latin1'), e, n, d);
    table.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), e, Buffer.alloc(10), (() => { const b = Buffer.alloc(4); b.writeUInt32LE(p); return b; })(), n);
    p += 30 + n.length + d.length;
  }
  const t = Buffer.concat(table), f = Buffer.alloc(22); f.write('PK\x05\x06', 0, 'latin1'); f.writeUInt16LE(Object.keys(fichiers).length, 8); f.writeUInt16LE(Object.keys(fichiers).length, 10); f.writeUInt32LE(t.length, 12); f.writeUInt32LE(p, 16);
  return new Uint8Array(Buffer.concat([...corps, t, f]));
}
test('archive .zip : les CSV qu\'elle contient sont lus ; sans relevé dedans, refus clair', async () => {
  const F = await lireTableur(zip({ 'HistoriqueOperations.csv': Buffer.from(FORMATS.Fortuneo, 'latin1') }), decoderFichier);
  assert.equal(F.length, 1); assert.deepEqual(nets(lireReleve(F[0].texte)).map((o) => o.montant), [650, -45.2, -1234.56]);
  await assert.rejects(lireTableur(zip({ 'photo.jpg': Buffer.from('x') }), decoderFichier), /ne contient pas de relevé/);
});

// ---- Contre-vérification du 30/12/2026 : chaque lecture fausse trouvée par un relecteur indépendant, une fois corrigée, reste ici.
const vu = (t) => { const lu = typeof t === 'string' ? lireReleve(t) : t, a = analyserReleve(lu, dossierVide(2026)); return { ops: lu.ops.map((o) => [o.date, o.montant]), alerte: a.constats.filter((c) => ['erreur', 'avertissement'].includes(c.niveau)).map((c) => c.texte).join(' '), lu }; };
const T = 'Date;Libellé;Montant';
test('jamais faux en silence : lectures rendues justes', () => {
  const justes = [
    [L(T, '05/03/2026 10:11;"LE CLOS" LOYER;650,00', '12/03/2026 10:11;EDF;-45,20', '20/03/2026 10:11;"SYNDIC";-100,00'), [650, -45.2, -100]],
    [L('Date;Type;Libellé;Montant', '05/03/2026;18;VIR LOYER;650,00', '12/03/2026;08;PRLV EDF;-45,20'), [650, -45.2]],
    [L('Date;Libellé;Montant;Sens', '05/03/2026;LOYER;650,00;C', '12/03/2026;EDF;45,20;D', '20/03/2026;SYNDIC;1234,56;D', '21/03/2026;ANNUL FRAIS;-12,00;D'), [650, -45.2, -1234.56, 12]],
    [L('Date;Description;Debit;Credit', '05/03/2026;RENT;;1,250', '12/03/2026;EDF;45.20;'), [1250, -45.2]],
    [L('Date;Libellé;Montant;Statut', '05/03/2026;LOYER;650,00;Validé', '12/03/2026;EDF;-45,20;Non rapproché'), [650, -45.2]],
    [L('Date;Libellé;Montant des frais;Montant', '05/03/2026;LOYER;1,00;650,00', '12/03/2026;EDF;0,50;-45,20'), [650, -45.2]],
    [L('Compte de chèques;M EXEMPLE;****1234;31/03/2026;;1 034.56', '05/03/2026;SCT;VIR SEPA RECU;VIR LOYER;650.00'), [650]],
    [L('01/03/2026;1000,00;;;00000 000000X', '05/03/2026;650,00;Virement;;VIR LOYER', '07/03/2026;-100,00;Chèque;1234567', '31/03/2026;1550,00;;;00000 000000X'), [650, -100]],
    [L('Date;Libellé;Débit;Crédit', '05/03/2026;LOYER;-;650,00', '12/03/2026;EDF;45,20;-'), [650, -45.2]],
    ['!Account\nNCourant\nTBank\n^\n!Type:Bank\nD25/03/2026\nT650.00\nPLOYER\n^', [650]],
  ];
  for (const [t, m] of justes) assert.deepEqual(vu(t).ops.map((o) => o[1]), m, t);
  assert.equal(vu(L('Date;Date comptable;Libellé;Montant', '31/12/2026;04/01/2027;LOYER;650,00')).ops[0][0], '2026-12-31');
  // Relevé trié par type, loyer à jour fixe : les dates françaises ne sont pas retournées.
  assert.deepEqual(vu(L(T, '05/01/2026;LOYER;1,00', '05/02/2026;LOYER;1,00', '05/03/2026;LOYER;1,00', '10/01/2026;EDF;-1,00')).ops.map((o) => o[0]), ['2026-01-05', '2026-02-05', '2026-03-05', '2026-01-10']);
});
test('jamais faux en silence : le doute est dit', () => {
  const D = [
    [L(T, '05/03/2026;LOYER;650,00', '12/03;EDF;-45,20', T, '20/03/2026;SYNDIC;-100,00'), /illisible/], [L(T, '05/03/2026;LOYER;650,00', 'Livret 2', T, '12/03;EDF;-45,20'), /illisible/],
    [L('Date;Libellé;Montant;Statut', '05/03/2026;LOYER;650,00;Impayé', '06/03/2026;LOYER;650,00;Payé'), /1 opération annulée/],
    [L('Date;Libellé;Débit;Crédit', '05/03/2026;LOYER;;650,00', '12/03/2026;PRLV EDF; CONTRAT GAZ;45,20;', '13/03/2026;A;1,00;', '14/03/2026;B;2,00;', '15/03/2026;C;3,00;'), /illisible/], [L('Date,Libellé,Montant', '05/03/2026,LOYER,650', '12/03/2026,EDF,-45,20'), /illisible/],
    [L('Date;Libellé;Montant;accountNum', '05/03/2026;LOYER;650,00;001', '06/03/2026;VIR;-100,00;002'), /2 comptes/],
    [L('Date;Libellé;Doit;Avoir;Solde', '05/03/2026;LOYER;650,00;;1650,00', '12/03/2026;EDF;;45,20;1604,80', '20/03/2026;SYNDIC;;100,00;1504,80', '21/03/2026;EAU;;10,00;1494,80'), /inversées/],
    [L('Date,Description,Amount', '3/5/2026,RENT,650.00', '3/12/2026,EDF,-45.20'), /mois\/jour/], [L(T, '05/03/2026;LOYER;650,00', '12/03/2026;PRLV EDF;45,20'), /crédits/],
    [L(T, '05/03/2026;LOYER;650,00', ';TOTAL ENERGIES;-45,20'), /illisible/], ['<OFX><CURDEF>USD<STMTTRN><DTPOSTED>20260305<TRNAMT>650.00<NAME>X</STMTTRN></OFX>', /USD/],
    ['<OFX><STMTTRN><DTPOSTED>20260305<TRNAMT>1,250<NAME>X</STMTTRN></OFX>', /illisible/], ['!Type:Bank\nD25/03/2026\nT1,250\nPX\n^', /illisible/],
    [L('Date;Date valeur;Libellé;Montant', '05/03/2026;05/03/2026;A;1,00', ';06/03/2026;B;-2,00'), /autre date/],
  ];
  for (const [t, re] of D) assert.match(vu(t).alerte, re, t);
});
test('plusieurs fichiers : même mois en deux formats, comptes différents, textes sans signe : dit', () => {
  const ofx = (c, lib) => lireReleve(`<OFX><ACCTID>${c}<STMTTRN><DTPOSTED>20260305<TRNAMT>650.00<NAME>${lib}</STMTTRN></OFX>`), f = (...L_) => vu(assemblerFichiers(L_.map((lecture, i) => ({ nom: `${i}.x`, lecture })))).alerte;
  assert.match(f(lireReleve(L(T, '05/03/2026;VIR SEPA LOYER;650,00')), ofx('1', 'LOYER M')), /même mois/);
  assert.match(f(ofx('1', 'A'), ofx('2', 'B')), /2 comptes/);
  assert.match(f(lireReleve('05/03/2026 LOYER 650,00'), lireReleve('12/03/2026 EDF 45,20')), /sans signe/);
});

// ---- Essais du 01/01/2027 (95 relevés inventés) : fichier coupé par un téléchargement interrompu, solde qui ne suit pas, sens contredit.
test('fichier coupé au milieu de la dernière ligne : son montant n\'est pas lu, et c\'est dit', () => {
  const coupes = [
    L('Date;Libellé;Débit;Crédit', '05/03/2026;LOYER;;650,00', '12/03/2026;EDF;45,20;', '28/03/2026;VIR LIVRET;50'),   // « 500,00; » devenu « 50 »
    L(T, '05/03/2026;LOYER;650,00', '12/03/2026;EDF;-45,20', '20/03/2026;SYNDIC;-1234,56', '28/03/2026;VIR LIVRET;-500,'),
    L(T, '05/03/2026;LOYER;650,00', '12/03/2026;EDF;-45,20', '20/03/2026;SYNDIC;-1 234,56', '28/03/2026;VIR LIVRET;-5'),
    L('<OFX><BANKTRANLIST><STMTTRN><DTPOSTED>20260305<TRNAMT>650.00<NAME>LOYER</STMTTRN>', '<STMTTRN><DTPOSTED>20260328<TRNAMT>-5'),
    L('!Type:Bank', 'D05/03/2026', 'T650,00', 'PLOYER', '^', 'D28/03/2026', 'T-5'),
  ];
  for (const t of coupes) {
    const v = vu(t);
    assert.equal(v.ops.at(-1)[1], null, t);
    assert.match(v.alerte, /interrompu/, t);
    assert.ok(v.ops.slice(0, -1).every((o) => o[1] !== null), t);
  }
  // Fichier complet sans fin de ligne, lignes inégales (LCL), montants sans centimes : rien n'est retiré.
  for (const t of [L(T, '05/03/2026;LOYER;650,00', '12/03/2026;EDF;-45,20', '20/03/2026;SYNDIC;-1234,56'), L('Date;Libellé;Débit;Crédit;', '05/03/2026;LOYER;;650,00;', '12/03/2026;EDF;45,20;;'),
    L('01/03/2026;1000,00;;;00000 000000X', '05/03/2026;650,00;Virement;;;VIR LOYER;;LOYER', '07/03/2026;-100,00;Prélèvement;;EDF'), L('Date;Date valeur;libellé;Débit;Crédit;', '12/03/2026;12/03/2026;EDF;-45,2;;', '05/03/2026;05/03/2026;LOYER;;650;'),
    L('!Type:Bank', 'D05/03/2026', 'T650,00', 'PLOYER', '^'), '<OFX><STMTTRN><DTPOSTED>20260305<TRNAMT>650.00<NAME>X</STMTTRN></OFX>']) {
    const v = vu(t);
    assert.ok(v.ops.every((o) => o[1] !== null), t);
    assert.doesNotMatch(v.alerte, /interrompu/, t);
  }
});
test('solde qui ne suit pas : la ligne est nommée ; un signe que le solde contredit est dit tel quel', () => {
  const S = 'Date;Libellé;Montant;Solde';
  const v = vu(L(S, '05/03/2026;LOYER;650,00;1650,00', '12/03/2026;EDF;45,20;1604,80', '20/03/2026;SYNDIC;-100,00;1504,80', '21/03/2026;EAU;-10,00;1494,80', '22/03/2026;EAU;-10,00;1484,80'));
  assert.match(v.alerte, /ligne 3 du fichier\) : le solde y montre le sens contraire/);
  const w = vu(L(S, '05/03/2026;LOYER;650,00;1650,00', '12/03/2026;EDF;-45,20;1604,80', '20/03/2026;SYNDIC;-100,00;1404,80', '21/03/2026;EAU;-10,00;1394,80', '22/03/2026;EAU;-10,00;1384,80'));
  assert.match(w.alerte, /ligne 4 du fichier\) : il manque peut-être une opération/);
});
test('montants signés et colonne D / C qui se contredisent sur une ligne : dit, pas tranché en silence', () => {
  const v = vu(L('Date;Libellé;Montant;Sens', '05/03/2026;LOYER;650,00;C', '12/03/2026;EDF;-45,20;D', '13/03/2026;EAU;-10,00;D', '14/03/2026;FRAIS;2,50;D'));
  assert.deepEqual(v.ops.map((o) => o[1]), [650, -45.2, -10, 2.5]);
  assert.match(v.alerte, /Ligne 5 : le signe du montant contredit la colonne « Sens »/);
  // Colonne « Statut » toute à C (comptabilisé) : ce n'est pas un sens, rien n'est dit.
  assert.doesNotMatch(vu(L('Date;Libellé;Montant;Statut', '05/03/2026;LOYER;650,00;C', '12/03/2026;EDF;-45,20;C')).alerte, /contredit/);
});
