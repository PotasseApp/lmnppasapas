@echo off
rem Double-cliquez sur ce fichier pour lancer LMNP pas a pas sur cet ordinateur.
title LMNP pas a pas
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0outils\serveur.ps1"
