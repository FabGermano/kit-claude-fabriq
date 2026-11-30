// Vitrine da Multiestações na página inicial (1.104.0): capas dos PDFs do período numa pilha que troca sozinha
// (React Bits CardSwap) e os números do período contando (React Bits CountUp), com Preact no lugar do React.
// node construir.mjs ilha ilhas/multi-vitrine.jsx ../public/vendor/multi-vitrine.js
import { createRoot } from 'react-dom/client';
import CardSwap, { Card } from '../react-bits/CardSwap/CardSwap.jsx';
import CountUp from '../react-bits/CountUp/CountUp.jsx';
import CircularGallery from '../react-bits/CircularGallery/CircularGallery.jsx';

const raizes = new WeakMap();
const montar = (el, no) => {
  if (!raizes.has(el)) raizes.set(el, createRoot(el));
  raizes.get(el).render(no);
};

window.MultiVitrine = {
  // capas: [{src, w, h, t, pag}]; largura do cartão calculada pela caixa
  capas: (el, { capas, largura, claro, parado }) =>
    montar(
      el,
      <CardSwap
        key={capas.map((c) => c.src).join('|')}
        width={largura}
        height={Math.round(largura * 1.41)}
        cardDistance={Math.round(largura * 0.16)}
        verticalDistance={Math.round(largura * 0.2)}
        depth={80}
        skewAmount={4}
        visibleCards={Math.min(4, capas.length)}
        delay={3200}
        autoplay={!parado}
        pauseOnHover
        draggable
        hoverSpread={0.18}
        cardRadius={14}
        theme={claro ? 'light' : 'dark'}
      >
        {capas.map((c) => (
          <Card key={c.src} className="mv-capa">
            <img src={c.src} width={c.w} height={c.h} alt={'Capa: ' + c.t} draggable={false} loading="lazy" decoding="async" />
            <span className="mv-capa-rotulo">
              <b>{c.t}</b>
              <i>{c.pag} páginas</i>
            </span>
          </Card>
        ))}
      </CardSwap>
    ),
  // galeria curva com as imagens reais do atlas (React Bits CircularGallery, WebGL); gira sozinha e com o dedo
  galeria: (el, { itens, claro }) =>
    montar(
      el,
      <CircularGallery
        items={itens}
        bend={2.4}
        textColor={claro ? '#0b2a33' : '#eafff8'}
        font="bold 26px 'Plus Jakarta Sans', Inter, sans-serif"
        borderRadius={0.06}
        itemAspect={0.86}
        gap={0.22}
        scrollSpeed={2}
        scrollEase={0.06}
        autoScroll={0.5}
        openOnClick={false}
        fadeEdges={0.14}
      />
    ),
  numero: (el, { valor }) => montar(el, <CountUp key={valor} to={valor} from={0} duration={1.1} separator="." />),
};
