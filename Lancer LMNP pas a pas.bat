@echo off
rem Double-cliquez sur ce fichier pour lancer LMNP pas a pas sur cet ordinateur.
title LMNP pas a pas
rem Chemin complet de PowerShell : un fichier nomme powershell.bat ou powershell.exe depose dans ce dossier ne peut pas etre lance a sa place.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0outils\serveur.ps1"
