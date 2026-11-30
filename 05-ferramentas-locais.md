# Ferramentas instaladas no computador (Windows)

O `scripts/instalar.ps1` instala as três primeiras pelo `winget`. As outras o Claude instala quando precisar, com o seu
OK (ele pede antes de baixar qualquer programa).

| Ferramenta | Como instalar | Para quê |
|---|---|---|
| **Git** | `winget install Git.Git` | Tudo: versões, commits, envio para o GitHub (o Claude usa o Git Bash) |
| **Node.js LTS** | `winget install OpenJS.NodeJS.LTS` | Site, prévias, Remotion, esbuild, MCP do Playwright |
| **Python 3.12** | `winget install Python.Python.3.12` | PDFs, questões, imagens, scripts de áudio |
| Pacotes Python | `pip install pyyaml markdown pillow pymupdf matplotlib segno opencv-python-headless imageio-ffmpeg` | ler/gerar PDF, imagens, QR code, vídeo |
| **Playwright + Chromium** | `npm i -D playwright` e `npx playwright install chromium` no projeto | Prévias e capturas do site (computador e celular), testes de tela |
| **GitHub CLI** (opcional) | `winget install GitHub.cli` e `gh auth login` | Criar repositórios e PRs pelo Claude |
| **WeasyPrint** | release em github.com/Kozea/WeasyPrint (versão "onedir" para Windows) | HTML → PDF bonito (Tratados, cadernos, guias) |
| **qpdf** | release em github.com/qpdf/qpdf | Linearizar PDFs para abrir rápido na web (`--linearize --object-streams=disable`) |
| **ffmpeg** | vem com `imageio-ffmpeg` (Python) | Áudio e vídeo dos anúncios |
| **Docker Desktop + WSL 2** | docker.com (só se for usar o Strix) | Teste de segurança com o Strix |

Dicas que aprendi:

- Deixe o Python no PATH na instalação; se não estiver, o Claude acha em `%LOCALAPPDATA%\Programs\Python`.
- Para prévias com WebGL (3D), o Playwright precisa do Chrome de verdade: `chromium.launch({ channel: 'chrome' })`.
- Fontes do PDF (Inter, Poppins) ficam numa pasta `fonts/` do projeto, com `@font-face` apontando para o arquivo.
