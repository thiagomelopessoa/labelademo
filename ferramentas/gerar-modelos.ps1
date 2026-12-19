# MORENA CLEAN - gera os JPGs das modelos ilustradas (usa Node e o Microsoft Edge)
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas\gerar-modelos.ps1 -Trabalho <pasta temporaria> [-Destino <pasta do site>]
param([Parameter(Mandatory)][string]$Trabalho, [string]$Destino)
$ErrorActionPreference = 'Stop'
if (-not $Destino) { $Destino = Split-Path $PSScriptRoot }
node "$PSScriptRoot\gerar-modelos.js" $Trabalho
if ($LASTEXITCODE) { throw 'falha ao desenhar' }
$Trabalho = (Resolve-Path $Trabalho).Path
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$folhas = Get-Content "$Trabalho\lista.json" -Raw -Encoding UTF8 | ConvertFrom-Json
Add-Type -AssemblyName System.Drawing
$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$q = New-Object Drawing.Imaging.EncoderParameters 1
$q.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 88L
for ($i = 0; $i -lt $folhas.Count; $i += 3) {
    # tres folhas por vez, para nao pesar no computador
    $procs = foreach ($f in $folhas[$i..([math]::Min($i + 2, $folhas.Count - 1))]) {
        $png = "$Trabalho\$($f.nome).png"
        if (Test-Path $png) { Remove-Item $png }
        $url = ([Uri]"$Trabalho\$($f.nome).html").AbsoluteUri
        Start-Process $edge -PassThru -WindowStyle Hidden -ArgumentList '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--force-device-scale-factor=1', "--user-data-dir=`"$Trabalho\perfil-$($f.nome)`"", "--window-size=$($f.w),$($f.h)", "--screenshot=`"$png`"", $url
    }
    $procs | Wait-Process -Timeout 90
}
foreach ($f in $folhas) {
    $img = [Drawing.Bitmap]::FromFile("$Trabalho\$($f.nome).png")
    if ($img.Width -lt $f.w -or $img.Height -lt $f.h) { throw "folha $($f.nome) saiu com $($img.Width)x$($img.Height)" }
    for ($k = 0; $k -lt $f.arquivos.Count; $k++) {
        $r = New-Object Drawing.Rectangle (($k % $f.cols) * $f.cw), ([math]::Floor($k / $f.cols) * $f.ch), $f.cw, $f.ch
        $alvo = Join-Path $Destino $f.arquivos[$k]
        New-Item -ItemType Directory -Force (Split-Path $alvo) | Out-Null
        $c = $img.Clone($r, [Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $c.Save($alvo, $jpg, $q)
        $c.Dispose()
    }
    $img.Dispose()
}
"pronto: $(@($folhas | ForEach-Object { $_.arquivos }).Count) imagens em $Destino"
