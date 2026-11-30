import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import plan from '../plan30.json';

// Capa de divulgação (miniatura do vídeo e post nos grupos). Mesma identidade do anúncio v8.
// fmt: v (1080×1920, status/Reels e 1º quadro do vídeo), q (1080×1080, post), h (1280×720, horizontal).
const B = { ...plan.brand, ink2: '#060c16', glow: '#9ff0d8' };
const DISPLAY = '"Inter Display","Inter",Arial,sans-serif';
const MONO = '"DejaVu Sans Mono",monospace';
const GRAD = `linear-gradient(100deg, ${B.mint} 0%, #8fe3ff 55%, ${B.violet} 100%)`;
const GRAD_ICON = `linear-gradient(135deg, ${B.mint} 0%, ${B.mint2} 45%, ${B.blue} 100%)`;
const txtGrad = { background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' };

const Check = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={B.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
);

function Fundo({ W, H }) {
  const R = Math.max(W, H);
  const blob = (cor, x, y, r, a) => <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${cor} 0%, transparent 68%)`, opacity: a }} />;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 0%, #0d1b2b 0%, ${B.ink} 55%, ${B.ink2} 100%)`, overflow: 'hidden' }}>
      {blob(B.mint, W * 0.15, H * 0.15, R * 0.45, 0.32)}
      {blob(B.blue, W * 0.92, H * 0.5, R * 0.42, 0.26)}
      {blob(B.violet, W * 0.3, H * 0.95, R * 0.4, 0.24)}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(234,242,249,0.16) 1.2px, transparent 1.6px)', backgroundSize: '34px 34px',
        WebkitMaskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)', maskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)' }} />
    </AbsoluteFill>
  );
}

// Janela flutuante inclinada com a tela real do site.
function Janela({ w, h, img, pos, raio, rot }) {
  return (
    <div style={{ position: 'absolute', ...pos, width: w, height: h, transform: `perspective(2400px) rotateY(${rot[0]}deg) rotateX(${rot[1]}deg) rotate(${rot[2]}deg)` }}>
      <div style={{ position: 'absolute', inset: -3, borderRadius: raio + 3, background: `linear-gradient(140deg, ${B.mint}, ${B.blue}88 40%, ${B.violet}aa 75%, ${B.mint}77)`,
        boxShadow: `0 60px 140px -30px rgba(0,0,0,0.9), 0 0 120px -20px ${B.mint}66` }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: raio, overflow: 'hidden', background: B.ink }}>
        <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.10) 42%, transparent 54%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(6,12,22,0.85) 100%)' }} />
      </div>
    </div>
  );
}

// Selo de vidro com ícone em degradê.
function Selo({ txt, u, style }) {
  return (
    <div style={{ position: 'absolute', ...style, borderRadius: 999, padding: 2 * u, background: `linear-gradient(120deg, ${B.mint}, ${B.blue}88, ${B.violet}aa)`, boxShadow: `0 24px 60px -18px rgba(0,0,0,0.9), 0 0 40px -14px ${B.mint}aa` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 * u, borderRadius: 999, padding: `${12 * u}px ${26 * u}px ${12 * u}px ${12 * u}px`, background: 'linear-gradient(160deg, rgba(22,38,56,0.96), rgba(10,19,31,0.97))' }}>
        <div style={{ width: 46 * u, height: 46 * u, borderRadius: 999, background: GRAD_ICON, display: 'grid', placeItems: 'center' }}><Check s={30 * u} /></div>
        <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 36 * u, color: B.text, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>{txt}</span>
      </div>
    </div>
  );
}

const Chip = ({ u }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 * u, fontFamily: MONO, fontSize: 28 * u, color: B.mint, padding: `${10 * u}px ${22 * u}px`, borderRadius: 999,
    border: `1.5px solid ${B.mint}66`, background: 'rgba(125,225,196,0.10)' }}>
    <span style={{ width: 12 * u, height: 12 * u, borderRadius: '50%', background: B.mint, boxShadow: `0 0 12px ${B.mint}` }} /> para quem estuda medicina
  </div>
);

const Titulo = ({ size, align = 'center' }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: size, lineHeight: 0.9, letterSpacing: '-0.045em', textTransform: 'uppercase', textAlign: align }}>
    <div style={{ color: B.text }}>Prova</div>
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <span style={txtGrad}>chegando?</span>
      <svg style={{ position: 'absolute', left: '2%', bottom: -size * 0.15, width: '96%', height: size * 0.2, overflow: 'visible' }} viewBox="0 0 100 20" preserveAspectRatio="none">
        <path d="M2 14 C 30 4, 60 4, 98 10" fill="none" stroke={B.mint} strokeWidth="3.2" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${B.mint})` }} />
      </svg>
    </div>
  </div>
);

const Sub = ({ size, align = 'center', w }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: size, lineHeight: 1.22, color: B.muted, textAlign: align, maxWidth: w, letterSpacing: '-0.01em' }}>
    Questões <span style={{ color: B.text }}>comentadas</span>, provas antigas e <span style={{ color: B.text }}>caderno de erros</span> — do 1º ao 8º período.
  </div>
);

function Preco({ u, align = 'center' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start' }}>
      <div style={{ fontFamily: MONO, fontSize: 26 * u, letterSpacing: '0.14em', color: B.mint }}>2 MESES DE ACESSO</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 150 * u, letterSpacing: '-0.05em', lineHeight: 1, marginTop: 6 * u, filter: `drop-shadow(0 0 40px ${B.mint}55)` }}>
        <span style={{ color: B.text, fontSize: '0.45em', verticalAlign: '0.7em', marginRight: 12 * u }}>R$</span><span style={txtGrad}>23,99</span>
      </div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 30 * u, color: B.muted, marginTop: 4 * u }}>pagamento único · sem renovação automática</div>
    </div>
  );
}

const Rodape = ({ u, logo }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 * u }}>
    <Img src={staticFile('brand/logo-dark.svg')} style={{ width: logo, height: 'auto' }} />
    <span style={{ fontFamily: MONO, fontSize: 26 * u, color: B.muted }}>fabriqquest.com.br</span>
  </div>
);

export const Capa = ({ fmt }) => {
  if (fmt === 'v') {
    const W = 1080, H = 1920, u = 1;
    return (
      <AbsoluteFill>
        <Fundo W={W} H={H} />
        <AbsoluteFill style={{ alignItems: 'center', paddingTop: 120 }}>
          <Chip u={u} />
          <div style={{ marginTop: 40 }}><Titulo size={168} /></div>
          <div style={{ marginTop: 52 }}><Sub size={42} w={900} /></div>
        </AbsoluteFill>
        <Janela w={600} h={640} img="capa/tela-v.png" pos={{ left: 240, top: 745 }} raio={40} rot={[-14, 6, 2]} />
        <Selo txt="Questão comentada" u={1} style={{ left: 60, top: 840 }} />
        <Selo txt="Caderno de erros" u={1} style={{ right: 50, top: 1040 }} />
        <Selo txt="1º ao 8º período" u={1} style={{ left: 80, top: 1240 }} />
        <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 80 }}>
          <Preco u={1} />
          <div style={{ marginTop: 34 }}><Rodape u={1} logo={360} /></div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (fmt === 'q') {
    const W = 1080, H = 1080, u = 0.8;
    return (
      <AbsoluteFill>
        <Fundo W={W} H={H} />
        <div style={{ position: 'absolute', left: 70, top: 80, width: 560 }}>
          <Chip u={0.8} />
          <div style={{ marginTop: 34 }}><Titulo size={98} align="left" /></div>
          <div style={{ marginTop: 44 }}><Sub size={33} align="left" w={540} /></div>
          <div style={{ marginTop: 44 }}><Preco u={0.78} align="left" /></div>
        </div>
        <Janela w={350} h={600} img="capa/tela-v.png" pos={{ left: 690, top: 160 }} raio={32} rot={[-16, 5, 2]} />
        <Selo txt="Questão comentada" u={u} style={{ left: 600, top: 330 }} />
        <Selo txt="Caderno de erros" u={u} style={{ left: 640, top: 660 }} />
        <div style={{ position: 'absolute', left: 70, bottom: 64 }}><Rodape u={0.85} logo={300} /></div>
      </AbsoluteFill>
    );
  }
  const W = 1280, H = 720, u = 0.62;
  return (
    <AbsoluteFill>
      <Fundo W={W} H={H} />
      <div style={{ position: 'absolute', left: 64, top: 56, width: 640 }}>
        <Chip u={0.62} />
        <div style={{ marginTop: 22 }}><Titulo size={98} align="left" /></div>
        <div style={{ marginTop: 34 }}><Sub size={27} align="left" w={600} /></div>
        <div style={{ marginTop: 26 }}><Preco u={0.62} align="left" /></div>
      </div>
      <Janela w={510} h={400} img="capa/tela-h.png" pos={{ left: 730, top: 150 }} raio={26} rot={[-14, 5, 1.5]} />
      <Selo txt="Questão comentada" u={u} style={{ left: 700, top: 104 }} />
      <Selo txt="Caderno de erros" u={u} style={{ right: 40, top: 560 }} />
      <div style={{ position: 'absolute', right: 56, bottom: 32 }}><Rodape u={0.62} logo={220} /></div>
    </AbsoluteFill>
  );
};
