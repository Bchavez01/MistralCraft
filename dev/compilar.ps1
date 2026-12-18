$ErrorActionPreference = 'Stop'
$modules = '00_catalogo.js', '00_motor.js', '20_p02.js', '21_aportes.js', '22_obras.js', '23_magia.js', '24_carreras.js', '25_catalogo_libros.js', '25_catalogo_mods.js', '25_catalogo_oficios.js', '25_objetivos.js', '25_objetivos_mods.js', '25_procedencia.js', '25_libros.js', '26_recorrido.js', '27_monedero.js', '30_comandos.js'
$sourceDir = Join-Path $PSScriptRoot 'src'
$parts = foreach ($moduleName in $modules) {
    [IO.File]::ReadAllText((Join-Path $sourceDir $moduleName))
}
$directory = Join-Path (Split-Path -Parent $PSScriptRoot) 'kubejs/server_scripts'
if (!(Test-Path -LiteralPath $directory -PathType Container)) { throw 'Falta el directorio de scripts del servidor.' }
$destination = Join-Path $directory 'mistral_dev.js'
[IO.File]::WriteAllText($destination, ($parts -join "`n"), [Text.UTF8Encoding]::new($false))
Write-Output $destination
