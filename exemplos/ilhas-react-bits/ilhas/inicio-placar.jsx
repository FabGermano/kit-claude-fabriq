// Placar da página inicial (React Bits SplitFlapText + Preact): node construir.mjs ilha ilhas/inicio-placar.jsx ../public/vendor/inicio-placar.js
import { createRoot } from 'react-dom/client';
import SplitFlapText from '../react-bits/SplitFlapText/SplitFlapText.jsx';

const raizes = new WeakMap();
const montar = (el, no) => {
  if (!raizes.has(el)) raizes.set(el, createRoot(el));
  raizes.get(el).render(no);
};

window.InicioIlhas = {
  ...window.InicioIlhas,
  placar: (el, { texto, tam, casas, claro }) =>
    montar(
      el,
      <SplitFlapText
        text={texto}
        padTo={casas}
        fontSize={tam}
        gap={Math.max(2, Math.round(tam / 14))}
        tileRadius={Math.round(tam / 6)}
        tileColor={claro ? '#10303a' : '#0c1b26'}
        textColor="#eafff8"
        flipDuration={0.09}
        stagger={0.035}
        flipsPerChar={6}
        loop={false}
        glare={0.25}
        charset="ABCDEFGHIJKLMNOPRSTUVI0123456789"
      />
    ),
};
