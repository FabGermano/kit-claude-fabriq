# Kit do meu setup com o Claude

Este repositório reúne **como eu monto e trabalho no meu projeto com o Claude Code** (app de desktop do Claude, aba
Code): minhas preferências, as regras que dou ao Claude, os conectores e MCPs, os plugins e as skills, as ferramentas
instaladas no computador, as bibliotecas e efeitos do site (o coração que pulsa, a rotina bagunçada que se organiza, a
estante de livros) e o fluxo dos vídeos de anúncio com voz e trilha do ElevenLabs.

A ideia é você deixar o seu computador **igual ao meu** e aplicar o mesmo jeito de trabalhar nos seus projetos.

> Nada aqui tem senha, token ou chave. Cada serviço (Supabase, Netlify, Google, ElevenLabs…) você conecta com a sua
> própria conta. Os dados e o conteúdo pago do meu site não estão aqui.

## Por onde começar

| Ordem | Arquivo | O que tem |
|---|---|---|
| 1 | [`01-como-trabalhar-com-o-claude.md`](01-como-trabalhar-com-o-claude.md) | Como eu peço as coisas e como quero que o Claude trabalhe: comunicação, autonomia, aprovações, gosto visual, ciclo de entrega |
| 2 | [`02-texto-para-preferencias.md`](02-texto-para-preferencias.md) | Texto pronto para colar nas Preferências pessoais do claude.ai |
| 3 | [`03-conectores-mcps-e-extensoes.md`](03-conectores-mcps-e-extensoes.md) | Conectores do claude.ai, MCPs do Claude Code, extensões do app e navegadores |
| 4 | [`04-plugins-e-skills.md`](04-plugins-e-skills.md) | Plugins (Superpowers, Impeccable, Taste, Figma) e as 40+ skills, com o que cada uma faz |
| 5 | [`05-ferramentas-locais.md`](05-ferramentas-locais.md) | Git, Node, Python, Playwright, WeasyPrint, qpdf, ffmpeg, Docker… |
| 6 | [`06-site-bibliotecas-e-efeitos.md`](06-site-bibliotecas-e-efeitos.md) | GSAP, Lenis, React Bits, Three.js, Preact, Spell UI e como fiz os efeitos da página inicial |
| 7 | [`07-videos-e-anuncios.md`](07-videos-e-anuncios.md) | Remotion + Playwright + ElevenLabs (voz e música): como os anúncios são feitos |

## Instalar em um clique (Windows)

1. Instale o app do Claude (claude.ai/download) e entre na sua conta.
2. Baixe este repositório (botão **Code → Download ZIP**, ou `git clone`).
3. Clique com o botão direito em `scripts\instalar.ps1` → **Executar com o PowerShell** (ou rode
   `powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1`). Ele instala Git, Node e Python (pelo `winget`),
   copia as regras (`CLAUDE.md`), a configuração (`settings.json`), as skills e o MCP do Playwright, e instala os
   plugins. Antes de sobrescrever qualquer coisa, faz cópia de segurança.
4. Rode `scripts\verificar.ps1` para ver o que ficou OK e o que falta.
5. Faça a parte da conta (não dá para automatizar): conectores, preferências e extensões — veja os arquivos 2 e 3.

## O que tem em cada pasta

| Pasta | Conteúdo |
|---|---|
| `config/` | `CLAUDE.md` (regras globais), `settings.json` (plugins e marketplaces), `mcp-playwright.json` |
| `skills/proprias/` | Skills que eu escrevi: 5 médicas (questões, conteúdo, evidência, imagens, OSCE) e o `padrao-de-entrega` |
| `skills/abertas/` | Skills de terceiros com licença aberta (MIT/Apache), com o crédito no próprio `SKILL.md` |
| `exemplos/` | Os três efeitos da página inicial, cada um com `index.html` que abre direto no navegador |
| `video/` | O projeto Remotion dos anúncios e os scripts de voz e trilha (ElevenLabs) |
| `scripts/` | `instalar.ps1` e `verificar.ps1` |

## Licença

O texto e o código **meus** (documentos, skills próprias, exemplos e vídeo) podem ser usados nos seus projetos. As
skills de `skills/abertas/` mantêm a licença de origem indicada em cada uma. As bibliotecas (GSAP, Lenis, Three.js,
React Bits, Remotion…) têm licenças próprias — confira antes de usar comercialmente (a do Remotion exige licença paga
para empresas a partir de certo tamanho).
