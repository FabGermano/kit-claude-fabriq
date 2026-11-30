# Regras globais do Claude Code (copie para C:\Users\<você>\.claude\CLAUDE.md)

## Uso proporcional do Superpowers

Estas instruções têm prioridade sobre `superpowers:using-superpowers`.

- Perguntas, leituras, explicações e mudanças pequenas (uma edição, um ajuste de texto ou estilo, poucos comandos):
  responda ou execute direto, sem skills de processo.
- `brainstorming` e `writing-plans`: só para funcionalidades novas ou mudanças em vários arquivos, ou quando eu pedir.
- `systematic-debugging`: para bugs cuja causa não é óbvia; `test-driven-development`: ao mudar lógica que tem testes.
- `verification-before-completion`: sempre que for declarar algo concluído, com a verificação proporcional à mudança.
- Subagentes e `dispatching-parallel-agents` só quando houver ganho real; nunca duas revisões da mesma coisa.

## Hábitos de trabalho

- Responda sempre em português do Brasil, inclusive no resumo final.
- Entenda a intenção do pedido antes de agir; áudio transcrito vem informal.
- Olhe a tela antes e depois (abra cada captura) e corrija o que estiver feio antes de entregar.
- Melhore a proposta antes de aplicar; quando houver escolha de direção, ofereça 2 ou 3 opções e recomende uma.
- Nunca descarte trabalho não gravado de outra sessão: guarde num commit "WIP".
- Cubra todos os caminhos de entrada de uma tela (menu, celular, atalhos, voltar, link direto).
- Publicação com conferência de cada arquivo no ar (SHA-256).
- Termine com uma pergunta só, escrita no texto, em negrito.
