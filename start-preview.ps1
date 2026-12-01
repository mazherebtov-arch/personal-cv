param([int]$Port = 8765)
$ErrorActionPreference = 'Stop'
$runtime = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
if (!(Test-Path -LiteralPath $runtime)) {
    $command = Get-Command python -ErrorAction SilentlyContinue
    if (!$command) { throw 'Python не найден. Откройте index.html двойным щелчком: сервер необязателен.' }
    $runtime = $command.Source
}
Write-Host "MAXIM.OS: http://127.0.0.1:$Port/"
Write-Host 'Остановка сервера: Ctrl+C. Без сервера можно открыть index.html.'
& $runtime -m http.server $Port --bind 127.0.0.1 --directory $PSScriptRoot
