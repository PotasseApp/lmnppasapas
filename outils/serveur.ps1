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
  '.woff2' = 'font/woff2'; '.txt' = 'text/plain; charset=utf-8'; '.md' = 'text/plain; charset=utf-8'
}
$ecoute = New-Object System.Net.HttpListener
$adresse = "http://localhost:$Port/"
$ecoute.Prefixes.Add($adresse)
try { $ecoute.Start() } catch {
  Write-Host "Le port $Port est déjà utilisé. L'appli tourne peut-être déjà : ouvrez $adresse dans votre navigateur." -ForegroundColor Yellow
  Start-Process $adresse; Read-Host 'Appuyez sur Entrée pour fermer'; exit 1
}
Write-Host ''
Write-Host '  LMNP pas à pas est lancé.' -ForegroundColor Green
Write-Host "  Adresse : $adresse"
Write-Host '  Vos chiffres restent sur cet ordinateur. Fermez cette fenêtre pour arrêter l''appli.'
Write-Host ''
Start-Process $adresse
while ($ecoute.IsListening) {
  try { $ctx = $ecoute.GetContext() } catch { break }
  $rep = $ctx.Response
  try {
    $chemin = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($chemin -eq '') { $chemin = 'index.html' }
    $fichier = [System.IO.Path]::GetFullPath((Join-Path $racine $chemin))
    # Refuse tout chemin qui sortirait du dossier de l'appli, et les dossiers cachés (.git…)
    if (-not $fichier.StartsWith($racine, [StringComparison]::OrdinalIgnoreCase) -or $chemin -match '(^|[\\/])\.') {
      $rep.StatusCode = 403
    } elseif (Test-Path $fichier -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($fichier).ToLower()
      $rep.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $rep.Headers.Add('Cache-Control', 'no-cache')
      $octets = [System.IO.File]::ReadAllBytes($fichier)
      $rep.ContentLength64 = $octets.Length
      $rep.OutputStream.Write($octets, 0, $octets.Length)
    } else {
      $rep.StatusCode = 404
    }
  } catch { $rep.StatusCode = 500 } finally { $rep.Close() }
}
