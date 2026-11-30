# Plugins e skills

## 1. Plugins do Claude Code

O `scripts/instalar.ps1` grava o `config/settings.json` e instala. À mão, numa sessão do Code:

```
/plugin marketplace add anthropics/claude-plugins-official
/plugin marketplace add pbakaus/impeccable
/plugin marketplace add Leonxlnx/taste-skill
/plugin install superpowers@claude-plugins-official
/plugin install figma@claude-plugins-official
/plugin install impeccable@impeccable
/plugin install taste-skill@taste-skill
```

| Plugin | Para quê |
|---|---|
| **Superpowers** | Processos: brainstorming, planos, TDD, depuração sistemática, verificação antes de concluir, worktrees. Eu limito o uso a coisas que valem a pena (regras em `config/CLAUDE.md`) |
| **Impeccable** | Desenhar, criticar e polir front-end; tem auditoria automática (`impeccable detect --json`) |
| **Taste Skill** | Front-end "anti-genérico": evita a cara de site feito por IA |
| **Figma** | Ler e criar designs no Figma |

## 2. Skills

Skills são pastas com um `SKILL.md` que ensinam o Claude a fazer um tipo de tarefa. No Claude Code ficam em
`C:\Users\<você>\.claude\skills\<nome>\`. Para usar também no chat do claude.ai: compacte a pasta em `.zip` e envie
em **Personalizar → Skills → + → Enviar uma skill**.

### 2.1 Minhas (em `skills/proprias/`)

| Skill | Para quê |
|---|---|
| `padrao-de-entrega` | A lista de cada entrega do site (prévia, testes, versão, STATUS, publicação com SHA-256) — adapte ao seu projeto |
| `medical-exam-intelligence` | Analisa provas antigas e cria questões inéditas no estilo da prova, simulados e gabaritos comentados |
| `medical-master-content` | Capítulos e resumos médicos aprofundados |
| `medical-evidence-validator` | Audita evidências, citações, diretrizes e doses |
| `medical-visual-curator` | Seleciona figuras, ECGs e imagens com créditos e licenças |
| `medical-osce-simulator` | Estações de prova prática (OSCE) com paciente simulado, checklist e debriefing |

### 2.2 De terceiros com licença aberta (em `skills/abertas/`)

| Skill | Para quê | Licença |
|---|---|---|
| citation-management, literature-review, paper-lookup | Buscar artigos (PubMed, OpenAlex, 18 APIs), revisões e referências | MIT |
| scientific-writing, scientific-critical-thinking, scientific-visualization, scientific-schematics, scientific-slides | Escrita, gráficos, esquemas e slides científicos | MIT |
| markitdown | Converter PDF/Word/planilha em Markdown | MIT |
| markdown-mermaid-writing | Documentos e diagramas Mermaid | Apache-2.0 |
| task-observer | Observa tarefas e propõe skills novas | ver `LICENSE.txt` |
| Strix (9): penetration-testing-with-strix, find-security-vulnerabilities-in-code, web-app-penetration-testing, api-security-testing, owasp-top-10-testing, fix-security-vulnerabilities-with-strix, ci-security-scanning-with-strix, managed-pentesting-with-strix, application-security-testing | Teste de segurança do site com o Strix (precisa de Docker) — projeto oficial `usestrix/strix` | Apache-2.0 |

### 2.3 De design e animação (instale pela fonte)

Uso também um conjunto de skills de animação e acabamento no estilo de Emil Kowalski e da Apple: `animate`,
`animation-performance`, `animation-vocabulary`, `apple-design`, `break-ui`, `choreograph`, `emil-design-eng`,
`find-animation-opportunities`, `gestures`, `improve-animations`, `mobile-native`, `pick-ui-library`, `prototype`,
`remove-animations`, `review-animations`. Elas não trazem licença de redistribuição, então **não estão copiadas aqui**:
peça ao Claude "use a skill find-skills para instalar as skills de animação de Emil Kowalski" ou procure pelos nomes em
https://skills.sh. Também uso `infographics` e `find-skills` da mesma forma.

### 2.4 Que já vêm com o app

docx, pdf, pptx, xlsx, docs, skill-creator, deep-research, consolidate-memory, built-in-browser, chrome-browser,
computer-use, artifact-design, dataviz e as do Claude Code (code-review, simplify, run, schedule, loop,
security-review, update-config…).
