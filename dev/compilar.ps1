$ErrorActionPreference = 'Stop'
$modules = '00_catalogo.js', '00_motor.js', '20_p02.js', '21_aportes.js', '22_obras.js', '23_magia.js', '24_carreras.js', '25_catalogo_libros.js', '25_catalogo_mods.js', '25_catalogo_oficios.js', '25_objetivos.js', '25_objetivos_mods.js', '25_procedencia.js', '25_libros.js', '26_recorrido.js', '30_comandos.js'
$sourceDir = Join-Path $PSScriptRoot 'src'
# Incorporar la matriz al JS privado en la compilación; el servidor no necesita leer Markdown.
$matrix = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '../docs/F5_Matriz_Contratos.md'))
$cards = [ordered]@{}
foreach ($section in ($matrix -split '(?m)^## ' | Select-Object -Skip 1)) {
    if ($section -notmatch '^(CTR-\d\d) · ([^\r\n]+)') { continue }
    $id = $Matches[1]
    $card = [ordered]@{ name = $Matches[2] }
    if ($cards.Contains($id)) { throw "Ficha duplicada: $id" }
    foreach ($field in ([ordered]@{ goal='Objetivo oficial'; reward='Recompensas'; conditions='Participación y condiciones'; chapter='Capítulo'; mode='Modalidad'; blocker='Bloqueos' }).GetEnumerator()) {
        if ($section -notmatch ('(?m)^\| ' + $field.Value + ' \| ([^|]+) \|')) { throw "Falta $($field.Value) en $id" }
        $card[$field.Key] = $Matches[1].Trim()
    }
    if ($section -notmatch '(\d+) (min|h|días) · F4-D04') { throw "Falta duración en $id" }
    $card.hours = [double]$Matches[1] * @{ min=1/60; h=1; días=24 }[$Matches[2]]
    $cards[$id] = $card
}
foreach ($n in 1..64) { if (!$cards.Contains(('CTR-{0:D2}' -f $n))) { throw "Falta contrato $n" } }
$parts = foreach ($moduleName in $modules) {
    if ($moduleName -eq '30_comandos.js') {
        'let mc8Cards = ' + ($cards | ConvertTo-Json -Depth 3 -Compress)
        [IO.File]::ReadAllText((Join-Path $sourceDir '27_contratos.js'))
        [IO.File]::ReadAllText((Join-Path $sourceDir '28_ensayo_contratos.js'))
    }
    [IO.File]::ReadAllText((Join-Path $sourceDir $moduleName))
}
$directory = Join-Path (Split-Path -Parent $PSScriptRoot) 'kubejs/server_scripts'
if (!(Test-Path -LiteralPath $directory -PathType Container)) { throw 'Falta el directorio de scripts del servidor.' }
$destination = Join-Path $directory 'mistral_dev.js'
[IO.File]::WriteAllText($destination, ($parts -join "`n"), [Text.UTF8Encoding]::new($false))
Write-Output $destination
