---
name: padrao-de-entrega
description: Padrão de entrega de um projeto web feito com o Claude Code (pedido → prévia → testes → versão → registro → publicação → conferência). Use em qualquer mudança no site, visual, desempenho, banco ou conteúdo. Adapte os nomes entre colchetes ao seu projeto.
---

# Padrão de entrega

Leia antes de começar: `docs/STATUS.md` (estado atual, topo) e `docs/PADRAO_DE_TRABALHO.md` (como o dono quer o trabalho).

## Lista de cada entrega

- [ ] Entendi a **intenção** do pedido (áudio transcrito vem informal: entenda, não peça para reescrever) e li o código
      envolvido. Escolhas de direção: perguntei com 2–3 opções curtas e uma recomendação.
- [ ] Visual novo: 2–3 direções **ousadas**, com prévia, nunca contido ou "padrão". Usar GSAP, Lenis, React Bits (ilhas
      Preact), Spell UI e Three.js quando fizer sentido (ver `06-site-bibliotecas-e-efeitos.md` do kit).
- [ ] Imagens de acervo aberto (CC0, CC BY, CC BY-SA, domínio público), com crédito, **vistas antes de usar**.
- [ ] Código novo em arquivo próprio quando for um bloco; nada de `innerHTML` com dados do usuário.
- [ ] Verificação do projeto (`npm run check`, `npm test` ou o equivalente) passando; teste novo para lógica nova.
- [ ] Prévia da tela real (computador e celular, claro e escuro) e **olhei cada captura**: vazio, sobreposto, cortado,
      contraste. Corrigi e repeti até ficar limpo.
- [ ] Animação, rolagem ou troca de tela mexida: medi antes e depois (quadros por segundo, tempo de carga).
- [ ] Versão nova no `package.json`, nos HTML e nos `?v=` dos arquivos estáticos.
- [ ] Seção nova no topo de `docs/STATUS.md` com o que mudou, as evidências e o que ficou pendente.
- [ ] Banco: alteração em arquivo próprio, estado anterior conferido, **aplicada só depois do "pode aplicar"** do dono.
- [ ] Commit. **Publicar só com "publicar"**: pasta limpa a partir do commit, envio, e **conferência de todos os
      arquivos no ar por SHA-256**. Anote o id do deploy e o id para voltar no STATUS. `main` só por avanço direto.
- [ ] Resposta ao dono **em português**: resultado primeiro, números antes/depois, capturas e PDFs na conversa,
      pendências e **uma pergunta só**, em negrito.

## Nunca

- Prometer o que não verificou. Se deu errado ou foi descartado, dizer e explicar.
- Criar usuários, licenças ou cobranças, nem apagar dados, para testar.
- Pôr senhas, tokens, dados de clientes ou arquivos pagos no repositório.
- Animar em loop algo que não seja `transform`/`opacity`.
- Descartar trabalho não gravado de outra sessão (`git checkout --`, `restore`, `reset --hard`, `rm -rf`): guarde num
  commit "WIP" e continue dali.
