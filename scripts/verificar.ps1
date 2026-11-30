# Confere o setup do kit e mostra OK ou FALTA, com o que fazer. Só lê, não muda nada.
# Uso: powershell -ExecutionPolicy Bypass -File scripts\verificar.ps1
$kit = Split-Path -Parent $PSScriptRoot
$claude = Join-Path $env:USERPROFILE '.claude'
$faltas = 0
function Item($ok, $nome, $dica) {
    if ($ok) { Write-Host "  OK     $nome" -ForegroundColor Green }
    else { Write-Host "  FALTA  $nome  ->  $dica" -ForegroundColor Yellow; $script:faltas++ }
}
function Tem($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

Write-Host '== Programas'
Item (Tem 'git') 'Git' 'winget install Git.Git'
Item (Tem 'node') 'Node.js' 'winget install OpenJS.NodeJS.LTS'
Item (Tem 'python') 'Python' 'winget install Python.Python.3.12'
Item (Tem 'claude') 'Claude Code no terminal (opcional)' 'o app já traz; para o terminal: npm i -g @anthropic-ai/claude-code'

Write-Host '== Claude Code'
Item (Test-Path (Join-Path $claude 'CLAUDE.md')) 'CLAUDE.md global' 'rode scripts\instalar.ps1'
$settings = Join-Path $claude 'settings.json'
$s = if (Test-Path $settings) { Get-Content $settings -Raw } else { '' }
foreach ($p in @('superpowers', 'impeccable', 'taste-skill', 'figma')) { Item ($s -match $p) "plugin $p" 'veja o arquivo 04' }
$cj = Join-Path $env:USERPROFILE '.claude.json'
Item ((Test-Path $cj) -and ((Get-Content $cj -Raw) -match '"playwright"')) 'MCP do Playwright' 'claude mcp add playwright --scope user -- npx -y @playwright/mcp@latest'

Write-Host '== Skills'
foreach ($grupo in @('proprias', 'abertas')) {
    Get-ChildItem (Join-Path $kit "skills\$grupo") -Directory | ForEach-Object {
        Item (Test-Path (Join-Path $claude ('skills\' + $_.Name + '\SKILL.md'))) "skill $($_.Name)" 'rode scripts\instalar.ps1'
    }
}

Write-Host ''
if ($faltas -eq 0) { Write-Host 'Tudo certo no computador. Falta só a parte da conta (arquivos 02 e 03).' -ForegroundColor Green }
else { Write-Host "$faltas item(ns) faltando." -ForegroundColor Yellow }
