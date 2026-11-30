# Como eu trabalho com o Claude

Eu não sou programador. Construí e mantenho um site completo (plataforma de estudo com área do aluno, pagamentos,
banco de dados, PDFs protegidos, 3D e vídeos) **conversando com o Claude Code** no app de desktop. Acompanho muito
pelo celular (Remote Control), mando capturas de tela e áudios transcritos. Este é o jeito que funcionou.

## 1. Comunicação

- **Português simples e direto**, sem jargão: o efeito ("o botão não fazia nada", "abre 2× mais rápido") em vez do
  termo técnico.
- **Resultado primeiro**: o que mudou e se já está no ar. Depois os detalhes, com números de antes e depois. No fim, o
  que ficou pendente e **uma pergunta só, em negrito**.
- **Mostrar, não descrever**: o Claude manda capturas das telas novas (computador e celular, claro e escuro) e os PDFs
  gerados direto na conversa.
- **Nunca afirmar o que não verificou.** Se deu errado ou foi descartado, dizer e explicar.
- Pedido de ideias: opções concretas e qual ele recomenda. Escolha de direção: perguntas com 2–3 opções curtas.
- Áudio transcrito vem informal: o Claude entende a intenção, não pede para reescrever.
- Em tarefa longa, sinais curtos de progresso entre os passos.

## 2. Autonomia

- Trabalho **inteiro**: implementar, testar, olhar o resultado nas capturas, corrigir o que ficou feio e só então
  entregar. **Qualidade acima de velocidade.**
- Quando eu saio ou vou dormir: ele segue sozinho no que não precisa de autorização e **guarda as perguntas num
  arquivo** (`PERGUNTAS.md`), sem parar.
- Eu alterno **duas contas do Claude** no mesmo computador. Uma pode parar no limite de uso no meio da tarefa, então:
  commits frequentes, `git status` antes de começar e o estado registrado no topo de `docs/STATUS.md`. A outra conta
  lê o STATUS e o histórico e continua dali, sem descartar nada (trabalho solto vai num commit "WIP").
- Subagentes em paralelo só quando há ganho real (dividem o mesmo limite de uso).

## 3. Aprovações: frases que liberam cada coisa

Tudo o que mexe no que está no ar espera uma frase minha **na conversa atual**. Sem ela, o Claude deixa tudo pronto
(migração ensaiada, pasta de publicação montada) e pergunta.

| Ação | Frase |
|---|---|
| Aplicar mudança no banco de dados | "pode aplicar" |
| Publicar o site | "publicar" |
| Abrir venda, mudar preço | pedido explícito |
| Compartilhar arquivo do Drive por link | OK explícito a cada vez |
| Instalar programa no computador | OK explícito |

No modo de permissão **Automático**, o próprio classificador do Claude bloqueia publicação e migração sem essa frase.

## 4. Gosto visual

- **Nada contido ou "padrão de IA".** Quero chamativo, moderno, diferenciado.
- Meu site tem um mundo visual próprio: **aurora de cor em movimento, vidro, bordas em degradê, números que contam,
  luz que segue o ponteiro** e o **traçado de ECG** como assinatura (varredura nas trocas de tela, pulso na resposta).
- Bibliotecas que eu pedi para usar **de forma completa**: GSAP + ScrollTrigger, Lenis, React Bits, Spell UI e
  Three.js (detalhes no arquivo 6).
- Tela nova ou redesenho: o Claude propõe **2 ou 3 direções ousadas com prévia** e eu escolho.
- Ousado não dispensa: contraste legível, "reduzir movimento" respeitado, celular perfeito, sem rolagem lateral e
  desempenho medido.
- Esquemas são **desenhos de verdade** (SVG com a estrutura desenhada e cartões numerados), nunca "quadro de
  retângulos" repetindo uma tabela.

## 5. Material de estudo (se o seu projeto for de conteúdo)

- **Imagens reais** primeiro (foto, lâmina, exame), só de acervo **aberto** (CC0, CC BY, CC BY-SA, domínio público),
  com crédito, **vistas antes de usar** e **com setas numeradas** marcadas sobre uma grade.
- Texto **aprofundado e didático**: o porquê, "não confunda", armadilhas de prova, revisão no fim.
- Só o recorte real do que é cobrado; diretrizes atuais conferidas na fonte (não só em resumos); DOIs conferidos.
- Questões **inéditas no estilo** da prova, nunca apresentadas como oficiais.

## 6. Ciclo de cada entrega

Esse ciclo virou a skill `padrao-de-entrega` (em `skills/proprias/`):

1. Entender o pedido e ler o código envolvido.
2. Fazer, com o código novo em arquivo próprio.
3. Testar (`npm run check`, `npm test`).
4. **Prévia** com capturas (computador e celular, claro e escuro) e **olhar cada uma**.
5. Subir a versão (`package.json`, HTML, `?v=`).
6. Registrar no topo de `docs/STATUS.md` (o que mudou, evidências, pendências).
7. Banco: arquivo de migração próprio, estado anterior conferido, aplicado com "pode aplicar".
8. Commit. **Publicar** com "publicar": pasta limpa a partir do commit, envio pelo conector da Netlify e **conferência
   de todos os arquivos no ar por SHA-256**; id do deploy e id para voltar no STATUS.
9. Responder em português, com resultado, números, capturas e uma pergunta.

## 7. Regras que nunca se quebram

- Nada de senha, token, chave secreta, dado de cliente ou arquivo pago no repositório.
- No navegador do app, o Claude **não digita senha** nem faz pagamento: ele para e me chama.
- Nunca criar usuários, licenças ou cobranças, nem apagar dados, para testar.
- No Supabase: só a chave pública no site, RLS sempre ligado, nunca `service_role` no front.
- Mudança no banco sempre em arquivo novo, com conferência do estado anterior antes e da contagem depois.
- `main` só por avanço direto (nunca `push --force`).

## 8. Memória

O Claude Code guarda memória por projeto (`C:\Users\<você>\.claude\projects\<pasta>\memory\`). Eu peço para ele
anotar ali o que é durável (preferências, decisões, onde as coisas ficam) e manter um índice `MEMORY.md`. A primeira
memória que sempre leio para uma conta nova é a de **hábitos de trabalho** — o resumo está no `config/CLAUDE.md`.
