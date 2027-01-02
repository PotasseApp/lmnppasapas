# LMNP pas à pas — petit serveur local pour Windows (PowerShell, aucune installation).
# Il sert les fichiers de l'appli sur http://localhost:8080 et n'écoute QUE l'ordinateur lui-même :
# personne d'autre sur le réseau ne peut s'y connecter. Fermez cette fenêtre pour l'arrêter.
param([int]$Port = 8080)
$ErrorActionPreference = 'Stop'
$racine = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path.TrimEnd('\') + '\'
$types = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
  '.mjs' = 'text/javascript; charset=utf-8'; '.json' = 'application/json'; '.webmanifest' = 'application/manifest+json'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.ico' = 'image/x-icon'
  '.woff2' = 'font/woff2'; '.wasm' = 'application/wasm'; '.bin' = 'application/octet-stream'
}
# Signature de ce lanceur : l'empreinte du manifeste de CE dossier, envoyée dans un en-tête de chaque réponse.
# Elle sert à reconnaître, quand le port est déjà pris, si c'est bien cette appli qui répond.
$signature = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $racine 'manifest.webmanifest')).Hash
$ecoute = New-Object System.Net.HttpListener
$adresse = "http://localhost:$Port/"
$ecoute.Prefixes.Add($adresse)
try { $ecoute.Start() } catch {
  # Le port est pris. Le navigateur n'est ouvert QUE si c'est ce lanceur qui répond déjà :
  # la page d'un autre programme servie à cette adresse partagerait la copie de travail gardée par le navigateur.
  $notre = $false
  try {
    $essai = Invoke-WebRequest -UseBasicParsing -Uri "${adresse}manifest.webmanifest" -TimeoutSec 3
    $notre = ([string]$essai.Headers['X-LMNP-Lanceur'] -eq $signature)
  } catch { $notre = $false }
  if ($notre) {
    Write-Host "LMNP pas à pas tourne déjà sur cet ordinateur : ouverture de $adresse" -ForegroundColor Green
    Start-Process "${adresse}app.html"
  } else {
    Write-Host "Le port $Port est utilisé par un AUTRE programme : l'appli n'a pas été lancée, le navigateur n'a pas été ouvert." -ForegroundColor Yellow
    Write-Host "Fermez ce programme, puis relancez. N'ouvrez pas $adresse : ce ne serait pas LMNP pas à pas."
  }
  Read-Host 'Appuyez sur Entrée pour fermer'; exit 1
}
Write-Host ''
Write-Host '  LMNP pas à pas est lancé.' -ForegroundColor Green
Write-Host "  Adresse : $adresse"
Write-Host '  Vos chiffres restent sur cet ordinateur. Fermez cette fenêtre pour arrêter l''appli.'
Write-Host ''
Start-Process "${adresse}app.html"
while ($ecoute.IsListening) {
  try { $ctx = $ecoute.GetContext() } catch { break }
  $rep = $ctx.Response
  try {
    # En-têtes de sécurité sur chaque réponse
    $rep.Headers.Add('X-Content-Type-Options', 'nosniff')
    $rep.Headers.Add('Referrer-Policy', 'no-referrer')
    $rep.Headers.Add('X-Frame-Options', 'DENY')
    $rep.Headers.Add('Cross-Origin-Opener-Policy', 'same-origin')
    $rep.Headers.Add('Cross-Origin-Resource-Policy', 'same-origin')
    $rep.Headers.Add('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
    # Même politique que l'hébergement en ligne (deploiement/htaccess.modele) ; un test compare les deux.
    $rep.Headers.Add('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    $rep.Headers.Add('X-LMNP-Lanceur', $signature)
    # Lecture seulement
    if ($ctx.Request.HttpMethod -ne 'GET' -and $ctx.Request.HttpMethod -ne 'HEAD') { $rep.StatusCode = 405; continue }
    # Seuls les appels venant de cet ordinateur sont servis
    if (-not $ctx.Request.IsLocal) { $rep.StatusCode = 403; continue }
    $chemin = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($chemin -eq '') { $chemin = 'index.html' }
    elseif ($chemin -eq 'app') { $chemin = 'app.html' }   # adresse courte de l'appli
    $fichier = [System.IO.Path]::GetFullPath((Join-Path $racine $chemin))
    # Chemin relatif APRÈS normalisation : c'est lui qui décide (une forme encodée ne contourne pas les exclusions).
    $relatif = ''
    if ($fichier.StartsWith($racine, [StringComparison]::OrdinalIgnoreCase)) { $relatif = $fichier.Substring($racine.Length) }
    # Refuse tout chemin qui sortirait du dossier de l'appli, et les dossiers cachés (.git…)
    if (-not $fichier.StartsWith($racine, [StringComparison]::OrdinalIgnoreCase) -or $chemin -match '(^|[\\/])\.' -or $relatif -match '(^|[\\/])\.') {
      $rep.StatusCode = 403
    } elseif ((Test-Path $fichier -PathType Leaf) -and $types.ContainsKey([System.IO.Path]::GetExtension($fichier).ToLower()) -and $chemin -notmatch '^(outils|tests)[\\/]' -and $relatif -notmatch '^(outils|tests|scripts|deploiement|dist)[\\/]') {
      # Liste blanche : seuls les fichiers de l'appli (html, css, js, polices, images…) sont servis, jamais les scripts du lanceur ni les outils du dépôt
      $ext = [System.IO.Path]::GetExtension($fichier).ToLower()
      $rep.ContentType = $types[$ext]
      # Lecteur de photos : son fil à part a sa propre politique, la même que dans deploiement/htaccess.modele (un test compare les deux).
      if ([System.IO.Path]::GetFileName($fichier) -eq 'ocr-ouvrier.js') { $rep.Headers.Set('Content-Security-Policy', "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'") }
      $rep.Headers.Add('Cache-Control', 'no-cache')
      $octets = [System.IO.File]::ReadAllBytes($fichier)
      $rep.ContentLength64 = $octets.Length
      $rep.OutputStream.Write($octets, 0, $octets.Length)
    } else {
      $rep.StatusCode = 404
    }
  } catch { $rep.StatusCode = 500 } finally { $rep.Close() }
}
