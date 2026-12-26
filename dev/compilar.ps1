$ErrorActionPreference = 'Stop'
$modules = '00_catalogo.js', '00_motor.js', '20_p02.js', '21_aportes.js', '22_obras.js', '23_magia.js', '24_carreras.js', '25_catalogo_libros.js', '25_catalogo_mods.js', '25_catalogo_oficios.js', '25_objetivos.js', '25_objetivos_mods.js', '25_procedencia.js', '25_libros.js', '26_recorrido.js', '27_monedero.js', '28_contratos.js', '29_anuncios.js', '29_guia.js', '29_mapa.js', '29_web.js', '29_comunidad.js', '30_comandos.js'
$root = Split-Path -Parent $PSScriptRoot
$sourceDir = Join-Path $PSScriptRoot 'src'

# Fichas de los contratos, leidas de docs/F5_Matriz_Contratos.md. El script no lleva letras acentuadas: Windows PowerShell
# lo leeria mal sin BOM: en las expresiones, \u00B7 es el punto medio y \u00ed la i con tilde.
function Read-Cards {
    $matrix = [IO.File]::ReadAllText((Join-Path $root 'docs/F5_Matriz_Contratos.md')) -replace "`r", ''
    $cards = [ordered]@{}
    foreach ($block in ($matrix -split '(?m)^## ' | Select-Object -Skip 1)) {
        $head = [regex]::Match($block, '^(CTR-\d\d) \u00B7 (.+)')
        if (!$head.Success) { continue }
        $lines = $block -split "`n"
        $row = {
            param($name)
            $line = $lines | Where-Object { $_ -match ('^\| ' + $name + ' \| ') } | Select-Object -First 1
            if (!$line) { throw "Falta '$name' en $($head.Groups[1].Value)" }
            ($line -replace ('^\| ' + $name + ' \| '), '') -replace ' \|$', ''
        }
        $time = [regex]::Match($block, '\u00B7 (\d+(?:[.,]\d+)?) (min|h|d\u00EDas?) \u00B7')
        if (!$time.Success) { throw "Falta la duracion de $($head.Groups[1].Value)" }
        $amount = [double]($time.Groups[1].Value -replace ',', '.')
        $hours = switch -regex ($time.Groups[2].Value) { '^min$' { $amount / 60 } '^h$' { $amount } default { $amount * 24 } }
        $cards[$head.Groups[1].Value] = [ordered]@{
            name = $head.Groups[2].Value.Trim(); goal = & $row 'Objetivo oficial'; reward = & $row 'Recompensas'
            conditions = & $row 'Participaci\u00F3n y condiciones'; chapter = & $row 'Cap\u00EDtulo'; mode = & $row 'Modalidad'
            blocker = & $row 'Bloqueos'; hours = $hours
        }
    }
    if ($cards.Count -ne 64) { throw "La matriz tiene $($cards.Count) fichas y se esperaban 64." }
    $cards | ConvertTo-Json -Compress -Depth 3
}

$placeholder = 'let mc8Cards = {}'
$parts = foreach ($moduleName in $modules) {
    $text = [IO.File]::ReadAllText((Join-Path $sourceDir $moduleName))
    if ($moduleName -eq '28_contratos.js') {
        if (!$text.Contains($placeholder)) { throw 'Falta la linea de fichas en 28_contratos.js.' }
        $text = $text.Replace($placeholder, 'let mc8Cards = ' + (Read-Cards))
    }
    $text
}
$directory = Join-Path $root 'kubejs/server_scripts'
if (!(Test-Path -LiteralPath $directory -PathType Container)) { throw 'Falta el directorio de scripts del servidor.' }
$destination = Join-Path $directory 'mistral_dev.js'
[IO.File]::WriteAllText($destination, ($parts -join "`n"), [Text.UTF8Encoding]::new($false))
Write-Output $destination
