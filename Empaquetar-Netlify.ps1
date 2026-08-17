$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$archivos = @(
    'index.html',
    'styles.css',
    'script.js',
    'chatbot.js',
    'form-handler.js',
    'logo.png',
    'hsg-video.mp4',
    'centralaser-video-2.mp4',
    'robots.txt',
    'sitemap.xml',
    'netlify.toml',
    '_redirects'
)

$faltantes = @()
foreach ($nombre in $archivos) {
    $ruta = Join-Path $root $nombre
    if (-not (Test-Path $ruta)) { $faltantes += $nombre }
}

if ($faltantes.Count -gt 0) {
    Write-Error "Faltan archivos: $($faltantes -join ', ')"
}

$zipPath = Join-Path $root 'CENTRALASER_netlify.zip'
if (Test-Path $zipPath) { Remove-Item $zipPath -Force }

$temp = Join-Path $env:TEMP ("centralaser-netlify-" + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $temp | Out-Null

try {
    foreach ($nombre in $archivos) {
        Copy-Item (Join-Path $root $nombre) (Join-Path $temp $nombre)
    }
    $servicios = Join-Path $root 'servicios'
    if (Test-Path $servicios) {
        $serviciosDest = Join-Path $temp 'servicios'
        New-Item -ItemType Directory -Path $serviciosDest | Out-Null
        Copy-Item (Join-Path $servicios '*') $serviciosDest -Force
    }
    Compress-Archive -Path (Join-Path $temp '*') -DestinationPath $zipPath -CompressionLevel Optimal
    $mb = [math]::Round((Get-Item $zipPath).Length / 1MB, 1)
    Write-Host "Listo: $zipPath ($mb MB)"
    Write-Host "Sube este ZIP en https://app.netlify.com -> Deploy manually"
}
finally {
    Remove-Item $temp -Recurse -Force -ErrorAction SilentlyContinue
}
