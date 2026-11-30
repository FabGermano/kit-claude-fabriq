// Passe que se destaca (React Bits TearTicket + Preact): node construir.mjs ilha ilhas/inicio-passe.jsx ../public/vendor/inicio-passe.js
// bilhete.jsx é o TearTicket com o aviso de leitor de tela em português.
import { createRoot } from 'react-dom/client';
import TearTicket from './bilhete.jsx';

const raizes = new WeakMap();
const montar = (el, no) => {
  if (!raizes.has(el)) raizes.set(el, createRoot(el));
  raizes.get(el).render(no);
};

window.InicioIlhas = {
  ...window.InicioIlhas,
  passe: (el, { corpo, canhoto, largura, altura, vertical, fundo, fundoCanhoto, aoDestacar, usado }) =>
    montar(
      el,
      <TearTicket
        orientation={vertical ? 'vertical' : 'horizontal'}
        width={largura}
        height={altura}
        stubSize={vertical ? 124 : 132}
        radius={24}
        holes={vertical ? 14 : 12}
        holeSize={8}
        roughness={1.4}
        stretch={7}
        resistance={0.05}
        tearAngle={9}
        rotate={vertical ? 0 : -3}
        background={fundo}
        stubBackground={fundoCanhoto}
        color="#ecfffa"
        borderColor="rgba(62,230,181,.45)"
        torn={usado}
        onTear={aoDestacar}
        ariaLabel="Destacar o canhoto e criar minha conta"
        stub={<div className="passe-canhoto">{canhoto.map((t, i) => (i ? <b key={i}>{t}</b> : <span key={i}>{t}</span>))}</div>}
      >
        <div className="passe-corpo">
          <small>{corpo.selo}</small>
          <strong data-curto={corpo.titulo.length < 3 ? '' : undefined}>
            {corpo.titulo}
            <em>período</em>
          </strong>
          <span className="passe-sub">{corpo.sub}</span>
          <div className="passe-rodape">
            <span>
              <i>Validade</i>
              <b>2 meses</b>
            </span>
            <span>
              <i>Pagamento único</i>
              <b>R$ 23,99</b>
            </span>
          </div>
        </div>
      </TearTicket>
    ),
};
