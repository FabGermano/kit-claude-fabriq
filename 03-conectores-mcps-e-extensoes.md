# Conectores, MCPs, extensões e navegadores

## 1. Conectores do claude.ai (ligados à conta)

Onde: claude.ai → **Configurações → Conectores** (ou `https://claude.ai/directory`) → procurar → **Conectar** → fazer
login no serviço. **O login é seu**: o Claude nunca vê a senha. Conector novo só aparece em sessões do Code abertas
depois de ligado.

| Conector | Para que eu uso | Prioridade |
|---|---|---|
| **Supabase** | Banco de dados: consultas, migrações (com "pode aplicar"), funções, registros de erro, avisos de segurança | essencial |
| **Netlify** | Publicar o site (`deploy-site`) e ver os deploys | essencial |
| **Google Drive** (+ Docs, Sheets, Slides) | Pastas de PDFs e materiais, conferir permissões, ler planilhas | essencial |
| **GitHub** (pelo app ou `gh`) | Repositórios | essencial |
| **PubMed**, **Consensus**, **SciSpace**, **bioRxiv**, **Clinical Trials**, **ChEMBL** | Evidência científica, diretrizes, fármacos (conteúdo médico) | se fizer conteúdo |
| **ElevenLabs** | Voz da narração e trilha dos anúncios | vídeos |
| **Figma** | Ler e escrever designs (vem pelo plugin) | opcional |

Ative também, em **Configurações → Capacidades**: **Execução de código e criação de arquivos** e **Pesquisa na web**.

Já vêm com o app (sem ação): navegador embutido (**Claude Browser**), **Claude in Chrome** (precisa da extensão),
**computer-use** (o app pede permissão por aplicativo), terminal, tarefas agendadas e o **visualize** (gráficos e
diagramas na conversa).

## 2. MCPs do Claude Code (no computador)

| MCP | Como instalar | Para quê |
|---|---|---|
| **Playwright** | `claude mcp add playwright --scope user -- npx -y @playwright/mcp@latest` | Navegador automatizado: capturas, conferir o site no ar e **subir arquivos para o Drive** (o conector do Drive não envia arquivo do computador; pelo Playwright, eu entro no Google uma vez na janela que ele abre e o Claude sobe tudo) |

A definição está em `config/mcp-playwright.json` (o `scripts/instalar.ps1` já adiciona).

## 3. Extensões do app de desktop

| Extensão | Para quê | Como |
|---|---|---|
| **Scholar Sidekick** | Confere se uma citação é real (pega "DOI real com título inventado"), retratação, acesso aberto, formata referências | App → Configurações → **Extensões** → Procurar → "Scholar Sidekick" → colar a chave da RapidAPI (plano gratuito: assine a API na rapidapi.com) |

## 4. Navegadores

- **Navegador embutido do app**: o padrão para o Claude abrir páginas, testar o site e ler documentação. Os logins que
  você faz nele ficam salvos.
- **Claude in Chrome**: extensão do Chrome (Chrome Web Store → "Claude") para o Claude usar o seu Chrome de verdade, com
  as suas sessões. Precisa ficar conectada (ícone do Claude na barra).
- **Playwright** (MCP acima): janela separada, útil para enviar arquivos do computador para sites.

## 5. Ajustes do app que eu uso

- Modo de permissão **Automático** (o classificador bloqueia sozinho o que é arriscado sem a minha frase).
- **Remote Control** ligado: acompanho e respondo pelo celular.
- "Manter acordado" durante tarefas longas; notificações quando o Claude precisa de mim.
- Visualização de tarefas (lista de passos) e capítulos na conversa.

## 6. O que nunca copiar de um computador para outro

`~/.claude/.credentials.json`, `settings.local.json` de projetos (pode ter links com token), chaves de API (Supabase
`service_role`, Mercado Pago, ElevenLabs, RapidAPI, Brevo, Cloudflare). Cada pessoa gera as suas.
