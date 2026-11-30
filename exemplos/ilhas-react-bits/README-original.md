# Bibliotecas de animação e interface

| Biblioteca | Versão | Onde está | Licença |
|---|---|---|---|
| GSAP + ScrollTrigger | 3.15.1 | `public/vendor/gsap*.min.js` | gratuita, uso comercial permitido (gsap.com/standard-license) |
| Lenis | 1.3.27 | `public/vendor/lenis.min.js` e `lenis.css` | MIT |
| React Bits | registro oficial, 24/11/2026 | `ui/react-bits/` (219 componentes, JS + CSS) | MIT + Commons Clause: pode usar no site, inclusive pago; não pode vender nem redistribuir os componentes |

A partir da 1.98.0 a página inicial usa GSAP, Lenis e duas ilhas (`ilhas/inicio-placar.jsx` e `ilhas/inicio-passe.jsx`; `bilhete.jsx` é o
TearTicket com o aviso em português). A Spell UI (MIT, spell.sh) entrou como CSS adaptado em `landing.css`, sem instalar pacote.

Desde a 1.93.0, a Multiestações usa (`public/multi-motion.js`); o resto do site continua em JavaScript puro. As ilhas React Bits
ficam em `ui/ilhas/` e usam Preact (`preact/compat`) para pesar pouco.

- Instalar numa máquina nova: `cd ui` e `npm ci --ignore-scripts`.
- Atualizar `public/vendor/`: `npm run vendor`. Conferir se tudo compila: `npm run conferir`.
- React Bits é React: escreva uma entrada `.jsx` e gere um arquivo só com `node construir.mjs ilha entrada.jsx ../public/nome.js`
  (com Preact no lugar do React). Carregue só na tela que usa.
- GSAP e Lenis são `<script src="/vendor/…" defer>`; respeite "reduzir movimento" e o padrão de desempenho (só `transform`/`opacity`).
- A regra de segurança do site (CSP) só aceita arquivos do próprio site: troque imagens, fontes e modelos de exemplo que apontam
  para fora (unsplash, picsum, Google Fonts, jsDelivr) e evite componentes que criam `<style>` em tempo de execução.
- O pacote `react-bits` do npm é outro projeto: não instalar. Fora: `ShapeWaves` e `AeroShards` (dependem de `vgpu`, com falhas altas no `npm audit`).
