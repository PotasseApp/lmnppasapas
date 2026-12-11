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
  '.woff2' = 'font/woff2'
}
$ecoute = New-Object System.Net.HttpListener
$adresse = "http://localhost:$Port/"
$ecoute.Prefixes.Add($adresse)
try { $ecoute.Start() } catch {
  Write-Host "Le port $Port est déjà utilisé. L'appli tourne peut-être déjà : ouvrez $adresse dans votre navigateur." -ForegroundColor Yellow
  Start-Process "${adresse}app.html"; Read-Host 'Appuyez sur Entrée pour fermer'; exit 1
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
    $rep.Headers.Add('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
    $rep.Headers.Add('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; font-src 'self'; script-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'")
    # Lecture seulement
    if ($ctx.Request.HttpMethod -ne 'GET' -and $ctx.Request.HttpMethod -ne 'HEAD') { $rep.StatusCode = 405; continue }
    # Seuls les appels venant de cet ordinateur sont servis
    if (-not $ctx.Request.IsLocal) { $rep.StatusCode = 403; continue }
    $chemin = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($chemin -eq '') { $chemin = 'index.html' }
    elseif ($chemin -eq 'app') { $chemin = 'app.html' }   # adresse courte de l'appli
    $fichier = [System.IO.Path]::GetFullPath((Join-Path $racine $chemin))
    # Refuse tout chemin qui sortirait du dossier de l'appli, et les dossiers cachés (.git…)
    if (-not $fichier.StartsWith($racine, [StringComparison]::OrdinalIgnoreCase) -or $chemin -match '(^|[\\/])\.') {
      $rep.StatusCode = 403
    } elseif ((Test-Path $fichier -PathType Leaf) -and $types.ContainsKey([System.IO.Path]::GetExtension($fichier).ToLower()) -and $chemin -notmatch '^(outils|tests)[\\/]') {
      # Liste blanche : seuls les fichiers de l'appli (html, css, js, polices, images…) sont servis, jamais les scripts du lanceur
      $ext = [System.IO.Path]::GetExtension($fichier).ToLower()
      $rep.ContentType = $types[$ext]
      $rep.Headers.Add('Cache-Control', 'no-cache')
      $octets = [System.IO.File]::ReadAllBytes($fichier)
      $rep.ContentLength64 = $octets.Length
      $rep.OutputStream.Write($octets, 0, $octets.Length)
    } else {
      $rep.StatusCode = 404
    }
  } catch { $rep.StatusCode = 500 } finally { $rep.Close() }
}
