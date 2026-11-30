# Bibliotecas e efeitos do site

O site é **HTML, CSS e JavaScript puro** (sem framework pesado), servido pela Netlify, com Supabase de banco. As
animações e os efeitos vêm de bibliotecas pequenas, carregadas só na tela que usa.

## 1. Bibliotecas

| Biblioteca | Versão | Para quê | Licença |
|---|---|---|---|
| **GSAP** + **ScrollTrigger** | 3.15.1 | Entradas, cenas presas à rolagem (o "caos → ordem"), salas da área de estudo | gratuita, uso comercial permitido |
| **Lenis** | 1.3.27 | Rolagem suave na página inicial | MIT |
| **React Bits** | registro oficial | Componentes animados prontos (CardSwap, CircularGallery, SplitFlapText, CountUp, MagicBento, TearTicket…) | MIT + Commons Clause: pode usar no seu site, **não pode redistribuir** — por isso não estão neste kit |
| **Preact** | 11.2 | Roda os componentes React Bits leves, como "ilhas" dentro do HTML puro | MIT |
| **esbuild** | 0.28 | Compila cada ilha num arquivo `.js` só | MIT |
| **Spell UI** | — | Bordas e brilhos (CSS adaptado, sem pacote) | MIT |
| **Three.js** (+ R3F, drei) | 0.180 | Corpo humano 3D; no fim eu fiz um motor WebGL2 próprio, mais leve | MIT |

Como uso as ilhas React Bits (exemplo em `exemplos/ilhas-react-bits/`):

1. `cd ui && npm ci --ignore-scripts`.
2. `node baixar-react-bits.mjs` baixa os componentes do **registro oficial** do React Bits (não use o pacote `react-bits`
   do npm, é outro projeto).
3. Escreva uma entrada `.jsx` que monta o componente num elemento da página (veja `ilhas/inicio-placar.jsx`).
4. `node construir.mjs ilha ilhas/inicio-placar.jsx ../public/inicio-placar.js` gera um arquivo só, com Preact no lugar
   do React, e você carrega com `<script src="/inicio-placar.js" defer>` só na tela que usa.

Regras que aprendi:

- Respeitar **"reduzir movimento"** (`prefers-reduced-motion`): sem animação, a tela tem que funcionar parada.
- Em loop, só animar `transform` e `opacity`. Listas grandes: `element.animate` em vez de GSAP em cada cartão.
- Se o site tem CSP rígida, nada de CDN, Google Fonts ou `<style>` criado na hora: tudo servido pelo próprio site.
- Medir antes e depois (quadros por segundo e tempo de carga no celular lento).

## 2. Os efeitos da página inicial

Cada um está em `exemplos/` com um `index.html` que abre direto no navegador (dois cliques), o `trecho.html` (marcação
original), o `estilo.css` (só as regras desse efeito) e o JavaScript.

### O coração que pulsa — `exemplos/coracao-particulas/`

Um **coração anatômico feito de partículas**, em **WebGL2 puro, sem biblioteca**: as formas são geradas por código
(nada de modelo 3D baixado). Ele bate junto com o traçado de ECG do "monitor" embaixo; o visitante pode "assumir o
plantão" e escolher a conduta em quatro casos, e o ritmo muda conforme a escolha. Sem WebGL ou com "reduzir movimento",
o plantão funciona parado. Arquivo: `coracao.js` (~20 KB). Como pedir algo parecido ao Claude: *"um elemento 3D de
partículas em WebGL2 puro, sem biblioteca, que reage ao que o visitante faz, com versão parada para reduzir
movimento"*.

### A rotina bagunçada que se organiza — `exemplos/caos-para-ordem/`

Os "papéis" da rotina do aluno (foto do quadro, áudio do grupo, pasta 2024.2, PDF final_v3…) começam **espalhados e
girados** pela tela, com o título "Seu período está espalhado." Conforme você rola, eles **voam para uma grade
organizada** dentro de uma janela de navegador e o título vira "Aqui ele cabe numa tela." É uma timeline do GSAP presa
à rolagem (`ScrollTrigger` com `scrub`): cada papel tem um lugar no caos (grade torta e embaralhada) e um lugar na
ordem; a ordem de saída é embaralhada para parecer natural. Arquivo: `efeito.js`.

### A estante de livros — `exemplos/estante-de-livros/`

Uma estante com **um livro por período**, de alturas e cores diferentes. Tocar (ou usar as setas do teclado) puxa o
livro e mostra o painel daquele período, com um **placar estilo aeroporto** (SplitFlapText do React Bits no site; no
exemplo, o texto fixo) e os números do acervo. Por dentro é um grupo de **abas acessíveis** (`role="tab"`,
`aria-selected`, foco com setas, Home e End). Arquivo: `efeito.js`.

### Outros que eu usei e você pode pedir

- **Aurora** de cor em movimento no fundo e **vidro** (backdrop-filter) nos cartões.
- **Traçado de ECG** em SVG que percorre o topo e "pulsa" nas trocas de tela.
- **Números que contam** quando aparecem (IntersectionObserver + `requestAnimationFrame`).
- **Luz que segue o mouse** nos cartões (variáveis CSS `--x`/`--y` atualizadas no `pointermove`).
- **Faixa infinita** de palavras (marquee em CSS, pausada quando sai da tela).
- **Galeria curva** do React Bits (CircularGallery) e **cartões que trocam sozinhos** (CardSwap).
