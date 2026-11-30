# Instala o setup do kit no Windows: programas básicos, regras e configuração do Claude Code, skills, plugins e MCP.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1
# Antes de sobrescrever qualquer arquivo do Claude, guarda uma cópia em ~/.claude/backup-kit-<data>.
$ErrorActionPreference = 'Continue'
$kit = Split-Path -Parent $PSScriptRoot
$claude = Join-Path $env:USERPROFILE '.claude'
$backup = Join-Path $claude ('backup-kit-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))

function Passo($t) { Write-Host ''; Write-Host "== $t" -ForegroundColor Cyan }
function Tem($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

Passo '1. Programas (winget)'
if (Tem 'winget') {
    foreach ($p in @(@('git', 'Git.Git'), @('node', 'OpenJS.NodeJS.LTS'), @('python', 'Python.Python.3.12'))) {
        if (Tem $p[0]) { Write-Host "  OK  $($p[0]) já instalado" }
        else { Write-Host "  ... instalando $($p[1])"; winget install --id $p[1] -e --accept-source-agreements --accept-package-agreements }
    }
    Write-Host '  Feche e abra o PowerShell depois, para o PATH novo valer.'
} else { Write-Host '  winget não encontrado: instale Git, Node.js LTS e Python 3.12 pelos sites oficiais.' -ForegroundColor Yellow }

Passo '2. Regras e configuração do Claude Code'
New-Item -ItemType Directory -Force -Path $claude, (Join-Path $claude 'skills'), $backup | Out-Null
foreach ($f in @('CLAUDE.md', 'settings.json')) {
    $dest = Join-Path $claude $f
    if (Test-Path $dest) { Copy-Item $dest $backup -Force; Write-Host "  cópia de segurança de $f em $backup" }
}
Copy-Item (Join-Path $kit 'config\CLAUDE.md') (Join-Path $claude 'CLAUDE.md') -Force
$settingsDest = Join-Path $claude 'settings.json'
$novo = Get-Content (Join-Path $kit 'config\settings.json') -Raw | ConvertFrom-Json
if (Test-Path $settingsDest) {
    # junta com o que já existe, sem apagar as suas configurações
    $atual = Get-Content $settingsDest -Raw | ConvertFrom-Json
    foreach ($prop in $novo.PSObject.Properties) { $atual | Add-Member -NotePropertyName $prop.Name -NotePropertyValue $prop.Value -Force }
    $atual | ConvertTo-Json -Depth 20 | Out-File $settingsDest -Encoding utf8
} else { $novo | ConvertTo-Json -Depth 20 | Out-File $settingsDest -Encoding utf8 }
Write-Host '  OK  CLAUDE.md e settings.json'

Passo '3. Skills'
foreach ($grupo in @('proprias', 'abertas')) {
    Get-ChildItem (Join-Path $kit "skills\$grupo") -Directory | ForEach-Object {
        $dest = Join-Path $claude ('skills\' + $_.Name)
        if (Test-Path $dest) { Copy-Item $dest (Join-Path $backup ('skills-' + $_.Name)) -Recurse -Force }
        Copy-Item $_.FullName $dest -Recurse -Force
        Write-Host "  OK  $($_.Name)"
    }
}

Passo '4. Plugins e MCP (precisa do Claude Code instalado: comando claude)'
if (Tem 'claude') {
    foreach ($m in @('anthropics/claude-plugins-official', 'pbakaus/impeccable', 'Leonxlnx/taste-skill')) { claude plugin marketplace add $m }
    foreach ($p in @('superpowers@claude-plugins-official', 'figma@claude-plugins-official', 'impeccable@impeccable', 'taste-skill@taste-skill')) { claude plugin install $p }
    claude mcp add playwright --scope user -- npx -y '@playwright/mcp@latest'
} else {
    Write-Host '  O comando "claude" não está no PATH. Abra uma sessão no app (aba Code) e rode lá:' -ForegroundColor Yellow
    Write-Host '    /plugin marketplace add anthropics/claude-plugins-official   (e os outros do arquivo 04)'
    Write-Host '    claude mcp add playwright --scope user -- npx -y @playwright/mcp@latest'
}

Passo '5. Pacotes Python'
if (Tem 'python') { python -m pip install --upgrade pyyaml markdown pillow pymupdf matplotlib segno opencv-python-headless imageio-ffmpeg }

Passo 'Pronto'
Write-Host 'Rode scripts\verificar.ps1 para conferir. Depois faça a parte da conta: conectores (arquivo 03) e preferências (arquivo 02).'
