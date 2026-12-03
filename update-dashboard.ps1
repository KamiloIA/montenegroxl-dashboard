<#
.SYNOPSIS
  Script de Actualización Automática para el Dashboard Financiero Montenegro
.DESCRIPTION
  Descarga los datos frescos de las 5 hojas desde Google Sheets (ADMON 2026 TAPICERIA),
  regenera el snapshot local y sube los cambios automáticamente a GitHub Pages.
#>

param(
  [string]$Token = $env:GITHUB_TOKEN,
  [string]$Repo = "KamiloIA/montenegroxl-dashboard",
  [string]$SpreadsheetId = "1J8ZwTsfI8OT073KmlQpQJ9n21Y14gXDZwvpcdiCZGqY"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$cacheDir = Join-Path $scriptDir "cache_sheets"
if (-not (Test-Path $cacheDir)) { New-Item -ItemType Directory -Path $cacheDir | Out-Null }

# Leer token de archivo local si no está en variable de entorno
$tokenFile = Join-Path $scriptDir ".token"
if (-not $Token -and (Test-Path $tokenFile)) {
  $Token = (Get-Content $tokenFile -Raw).Trim()
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  MONTENEGRO · ACTUALIZADOR DE DASHBOARD FINANCIERO" -ForegroundColor Cyan
Write-Host "  Hoja de cálculo: ADMON 2026 TAPICERIA" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Exportar las 5 hojas de Google Sheets
$sheets = @(
  @{ name = "BANCO DAVID V"; file = "banco_david_v.csv" },
  @{ name = "BANCO FABRICA MONTENEGRO"; file = "banco_fabrica_montenegro.csv" },
  @{ name = '$$CAJA GENERAL'; file = "caja_general.csv" },
  @{ name = "DAVIVIENDA FABRICA"; file = "davivienda_fabrica.csv" },
  @{ name = "BANCO CAMILO"; file = "banco_camilo.csv" }
)

Write-Host "`n[1/4] Descargando datos desde Google Sheets..." -ForegroundColor Yellow
foreach ($item in $sheets) {
  $out = Join-Path $cacheDir $item.file
  $sName = $item.name
  Write-Host "  -> Exportando '$sName'..." -NoNewline
  & gsheets readonly export $SpreadsheetId $out --sheet "$sName" | Out-Null
  if (Test-Path $out) {
    $count = (Get-Content $out).Count
    Write-Host " OK ($count filas)" -ForegroundColor Green
  } else {
    Write-Host " ERROR" -ForegroundColor Red
  }
}

# 2. Generar bundle JSON
Write-Host "`n[2/4] Procesando transacciones y creando bundle..." -ForegroundColor Yellow
Add-Type -AssemblyName Microsoft.VisualBasic

function Read-CsvRows($path) {
  $rows = [System.Collections.Generic.List[object]]::new()
  $parser = New-Object Microsoft.VisualBasic.FileIO.TextFieldParser($path, [System.Text.Encoding]::UTF8)
  $parser.TextFieldType = [Microsoft.VisualBasic.FileIO.FieldType]::Delimited
  $parser.SetDelimiters(',')
  $parser.HasFieldsEnclosedInQuotes = $true
  while (-not $parser.EndOfData) {
    $fields = $parser.ReadFields()
    if ($null -eq $fields) { continue }
    $maxCol = [Math]::Min(11, $fields.Length)
    $trimmed = @()
    $hasVal = $false
    for ($i = 0; $i -lt $maxCol; $i++) {
      $v = if ($null -ne $fields[$i]) { $fields[$i].Trim() } else { '' }
      if ($v -ne '') { $hasVal = $true }
      $trimmed += $v
    }
    if ($hasVal) {
      while ($trimmed.Count -gt 0 -and $trimmed[$trimmed.Count - 1] -eq '') {
        if ($trimmed.Count -eq 1) { $trimmed = @(); break }
        $trimmed = $trimmed[0..($trimmed.Count - 2)]
      }
      if ($trimmed.Count -gt 0) { $rows.Add($trimmed) }
    }
  }
  $parser.Close()
  return ,$rows
}

$bundle = [ordered]@{
  generatedAt = (Get-Date -Format "yyyy-MM-ddTHH:mm:sszzz")
  spreadsheetId = $SpreadsheetId
  sheets = [ordered]@{
    'BANCO CAMILO' = (Read-CsvRows (Join-Path $cacheDir "banco_camilo.csv"))
    'BANCO DAVID V' = (Read-CsvRows (Join-Path $cacheDir "banco_david_v.csv"))
    'BANCO FABRICA MONTENEGRO' = (Read-CsvRows (Join-Path $cacheDir "banco_fabrica_montenegro.csv"))
    '$$CAJA GENERAL' = (Read-CsvRows (Join-Path $cacheDir "caja_general.csv"))
    'DAVIVIENDA FABRICA' = (Read-CsvRows (Join-Path $cacheDir "davivienda_fabrica.csv"))
  }
}

$bundlePath = Join-Path $scriptDir "initial_sheets.json"
$bundleJson = $bundle | ConvertTo-Json -Depth 5 -Compress
[System.IO.File]::WriteAllText($bundlePath, $bundleJson, [System.Text.UTF8Encoding]::new($false))
Write-Host "  -> Bundle generado: $((Get-Item $bundlePath).Length) bytes" -ForegroundColor Green

# 3. Compilar index.html con diseño Impeccable
Write-Host "`n[3/4] Compilando index.html..." -ForegroundColor Yellow
$builder = Join-Path $scriptDir "build_impeccable.js"
& node $builder
Write-Host "  -> index.html generado con diseño ejecutivo." -ForegroundColor Green

# 4. Desplegar a GitHub Pages si hay token
if ($Token) {
  Write-Host "`n[4/4] Subiendo actualización a GitHub Pages..." -ForegroundColor Yellow
  $htmlPath = Join-Path $scriptDir "index.html"
  $bytes = [System.IO.File]::ReadAllBytes($htmlPath)
  $b64 = [Convert]::ToBase64String($bytes)

  $blobPayload = @{ content = $b64; encoding = "base64" } | ConvertTo-Json -Compress
  $blobFile = Join-Path $scriptDir "cache_sheets\blob.json"
  [System.IO.File]::WriteAllText($blobFile, $blobPayload, [System.Text.UTF8Encoding]::new($false))

  $headers = @{
    Authorization = "Bearer $Token"
    Accept = "application/vnd.github+json"
    "X-GitHub-Api-Version" = "2022-11-28"
  }

  $blobRes = & curl.exe -s -X POST -H "Authorization: Bearer $Token" -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" --data-binary "@$blobFile" "https://api.github.com/repos/$Repo/git/blobs" | ConvertFrom-Json
  $blobSha = $blobRes.sha

  $ref = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/git/ref/heads/main" -Headers $headers -Method GET
  $parentSha = $ref.object.sha
  $commitObj = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/git/commits/$parentSha" -Headers $headers -Method GET
  $baseTreeSha = $commitObj.tree.sha

  $treeBody = @{
    base_tree = $baseTreeSha
    tree = @(@{ path = "index.html"; mode = "100644"; type = "blob"; sha = $blobSha })
  } | ConvertTo-Json -Depth 5

  $newTree = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/git/trees" -Headers $headers -Method POST -Body $treeBody -ContentType "application/json"
  $newTreeSha = $newTree.sha

  $nowStr = Get-Date -Format "dd/MM/yyyy HH:mm"
  $commitBody = @{
    message = "fix: actualizacion automatica de datos $nowStr"
    tree = $newTreeSha
    parents = @($parentSha)
  } | ConvertTo-Json -Depth 5

  $newCommit = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/git/commits" -Headers $headers -Method POST -Body $commitBody -ContentType "application/json"
  $newCommitSha = $newCommit.sha

  $refBody = @{ sha = $newCommitSha; force = $false } | ConvertTo-Json
  $updatedRef = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repo/git/refs/heads/main" -Headers $headers -Method PATCH -Body $refBody -ContentType "application/json"

  Write-Host "`n==========================================================" -ForegroundColor Green
  Write-Host "  ACTUALIZACIÓN COMPLETADA CON ÉXITO" -ForegroundColor Green
  Write-Host "  Commit: $newCommitSha" -ForegroundColor Green
  Write-Host "  Dashboard: https://kamiloia.github.io/montenegroxl-dashboard/" -ForegroundColor Cyan
  Write-Host "==========================================================" -ForegroundColor Green
} else {
  Write-Host "`n[Aviso] No se encontró GITHUB_TOKEN. index.html fue actualizado localmente pero no subido a GitHub." -ForegroundColor Yellow
}
