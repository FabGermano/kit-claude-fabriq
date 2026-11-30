import React from 'react';
import { AbsoluteFill, Sequence, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing, spring, delayRender, continueRender } from 'remotion';
import voz from '../voz_multi.json';

// Anúncio da Multiestações (1º ao 5º período), 26/11/2026.
// Tempo: a narração (out/voz/multi/take1.mp3, Lari Diniz) manda; cada cena começa na frase dela (plano_voz.json).
// Estilo: motion graphics de produto (referências do proprietário): interface recriada como movimento, fundos de cor
// sólida da marca nos momentos-chave, números que contam, objetos reais do site (corpo 3D e tomografia gravados do motor).

export const FPS = 30;
export const TOTAL_S = 59.8;
const f = s => Math.round(s * FPS);
const B = { ink: '#09111d', ink2: '#060c16', mint: '#7de1c4', mint2: '#35c8ad', blue: '#63b4fc', violet: '#ae9bff', text: '#eaf2f9', muted: '#9fb2c4', glow: '#9ff0d8',
  rosa: '#ff7088', ambar: '#f6b93b', ciano: '#38c6f4', lilas: '#b9a6ff', verde: '#3ee0b0', papel: '#f7f4ec', tinta: '#1b2430', ok: '#22c55e', erro: '#ef4444' };
const GRAD = `linear-gradient(100deg, ${B.mint} 0%, #8fe3ff 55%, ${B.violet} 100%)`;
const GRAD_ICON = `linear-gradient(135deg, ${B.mint} 0%, ${B.mint2} 45%, ${B.blue} 100%)`;
const DISP = '"Jakarta","InterV",Arial,sans-serif';
const BODY = '"InterV",Arial,sans-serif';
const MONO = '"DejaVu Sans Mono",Consolas,monospace';
const OUT3 = Easing.bezier(0.215, 0.61, 0.355, 1);
const IN3 = Easing.bezier(0.55, 0.055, 0.675, 0.19);
const OUT2 = Easing.bezier(0.25, 0.46, 0.45, 0.94);
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ramp = (fr, a, b, from, to, easing = OUT3) => interpolate(fr, [a, b], [from, to], { ...clamp, easing });
const mola = (fr, k, cfg = {}) => fr < k ? 0 : spring({ frame: fr - k, fps: FPS, config: { damping: 15, stiffness: 140, mass: 0.7, ...cfg } });
const gradTxt = g => ({ background: g, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' });
const milhar = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const A = p => staticFile('multi/' + p);

// Fontes do site (Plus Jakarta Sans nos títulos, Inter no texto), carregadas antes do primeiro quadro.
if (typeof document !== 'undefined' && !window.__fontesMulti) {
  window.__fontesMulti = true;
  const h = delayRender('fontes');
  Promise.all([
    new FontFace('Jakarta', `url(${staticFile('fonts/plus-jakarta-sans-latin-wght-normal.woff2')}) format("woff2")`, { weight: '200 800' }).load(),
    new FontFace('InterV', `url(${staticFile('fonts/inter-latin-wght-normal.woff2')}) format("woff2")`, { weight: '100 900' }).load(),
  ]).then(fs => { fs.forEach(x => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
}

// Cenas: [id, início, fim] em segundos (início = começo da frase).
const I = voz.inicios;
const CENAS = [
  ['gancho', 0, I[1]], ['marca', I[1], I[2]], ['labs', I[2], I[3]], ['atlas', I[3], I[4]], ['estacao', I[4], I[5]], ['bancada', I[5], I[6]],
  ['corpo', I[6], I[7]], ['tc', I[7], I[8]], ['casos', I[8], I[9]], ['precheck', I[9], I[10]], ['questoes', I[10], I[11]], ['tratados', I[11], I[12]],
  ['preco', I[12], I[13]], ['combo', I[13], I[14]], ['final', I[14], TOTAL_S],
];
// Momento em que uma palavra é dita (procura a partir do início da frase n).
const P = voz.palavras;
const quando = (n, w, desde = 0) => { const p = P.find(x => x.s >= I[n] - 0.01 && x.w.toLowerCase().replace(/[^\p{L}\d]/gu, '').startsWith(w) && x.s >= desde); return p ? p.s : I[n]; };

// ---------------------------------------------------------------- base visual
const GRAO = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>')}")`;
function Fundo({ W, H, tom = 0 }) {
  const fr = useCurrentFrame() + tom;
  const t = fr / FPS;
  const R = Math.max(W, H);
  const blob = (cor, x, y, r, fx, fy, a) => (
    <div style={{ position: 'absolute', left: x + Math.sin(t * fx) * W * 0.08 - r, top: y + Math.cos(t * fy) * H * 0.06 - r, width: r * 2, height: r * 2,
      borderRadius: '50%', background: `radial-gradient(circle, ${cor} 0%, transparent 68%)`, opacity: a }} />
  );
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 0%, #0d1b2b 0%, ${B.ink} 55%, ${B.ink2} 100%)`, overflow: 'hidden' }}>
      {blob(B.mint, W * 0.15, H * 0.15, R * 0.45, 0.31, 0.23, 0.26)}
      {blob(B.blue, W * 0.9, H * 0.5, R * 0.42, 0.27, 0.35, 0.22)}
      {blob(B.violet, W * 0.3, H * 0.92, R * 0.4, 0.22, 0.29, 0.22)}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(234,242,249,0.14) 1.2px, transparent 1.6px)', backgroundSize: '34px 34px',
        backgroundPosition: `0 ${(fr * 0.6) % 34}px`, WebkitMaskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)', maskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)' }} />
    </AbsoluteFill>
  );
}
function Solido({ cor = 'mint', fr, abre = true }) {
  const r = abre ? ramp(fr, 0, 14, 0, 160, EXPO) : 160;
  const bg = cor === 'mint' ? `radial-gradient(120% 80% at 50% 20%, #a6f5dd 0%, ${B.mint} 45%, ${B.mint2} 100%)`
    : `radial-gradient(120% 80% at 50% 20%, #a9d6ff 0%, ${B.blue} 50%, #3d8fe0 100%)`;
  return (
    <AbsoluteFill style={{ clipPath: `circle(${r}% at 50% 50%)`, background: bg }}>
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(9,17,29,0.13) 1.3px, transparent 1.8px)', backgroundSize: '30px 30px', backgroundPosition: `0 ${(fr * 0.8) % 30}px` }} />
    </AbsoluteFill>
  );
}
function Grao() {
  const fr = useCurrentFrame();
  const j = Math.floor(fr / 2);
  return <AbsoluteFill style={{ backgroundImage: GRAO, backgroundPosition: `${(j * 73) % 240}px ${(j * 151) % 240}px`, opacity: 0.06, mixBlendMode: 'overlay', pointerEvents: 'none' }} />;
}
function Vidro({ u = 1, fr, style, children, raio = 26, borda = true }) {
  const ang = (fr * 2.2) % 360;
  return (
    <div style={{ position: 'relative', borderRadius: raio * u, padding: 2 * u, background: borda ? `conic-gradient(from ${ang}deg, ${B.mint}, ${B.blue}88, ${B.violet}99, ${B.mint}33, ${B.mint})` : 'rgba(255,255,255,0.1)',
      boxShadow: `0 ${30 * u}px ${70 * u}px -${24 * u}px rgba(0,0,0,0.85), 0 0 ${50 * u}px -${18 * u}px ${B.mint}88`, ...style }}>
      <div style={{ position: 'relative', borderRadius: (raio - 2) * u, background: 'linear-gradient(160deg, rgba(22,38,56,0.94), rgba(10,19,31,0.96))', overflow: 'hidden', height: '100%' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.07), transparent 40%)' }} />
        {children}
      </div>
    </div>
  );
}
const Reflexo = ({ fr, k, dur = 18 }) => {
  const b = ramp(fr, k, k + dur, -0.3, 1.3, OUT2);
  if (b <= -0.3 || b >= 1.3) return null;
  return <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${(b - 0.15) * 100}%, rgba(255,255,255,0.25) ${b * 100}%, transparent ${(b + 0.15) * 100}%)`, pointerEvents: 'none' }} />;
};
const ICONES = {
  check: 'M5 12.5l4.5 4.5L19 7', x: 'M6 6l12 12M18 6L6 18',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  micro: 'M9 3h4M11 3v3M8 6h6l-1 7H9zM6 20h12M12 13v3M7 17a5 5 0 0 0 10 0',
  pulse: 'M3 12h4l2.2-5.5 4.2 11 2.4-5.5H21',
  rx: 'M6 3h12v18H6zM12 7v10M9 9c1 .7 2 .9 3 .9s2-.2 3-.9M9 12.5c1 .7 2 .9 3 .9s2-.2 3-.9M9 16c1 .5 2 .7 3 .7s2-.2 3-.7',
  laudo: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
  rotate: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4', layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', tap: 'M9 11V5a2 2 0 0 1 4 0v5l4.3 1.2a2 2 0 0 1 1.4 2.3L18 19H9.5L6 14.5a1.6 1.6 0 0 1 2.4-2.1z',
  clock: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v4.5l3 2', book: 'M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-6M19 5v12h-6', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
};
const Icone = ({ nome, size, cor = B.ink, traco = 2.4, desenho = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONES[nome]} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - desenho} />
  </svg>
);
function Letras({ txt, fr, k, passo = 1.2, cor, grad, sobe = 70 }) {
  // cada palavra fica inteira na mesma linha; as letras entram em cascata
  let n = 0;
  return txt.split(' ').map((pal, wi, arr) => (
    <React.Fragment key={wi}>
      <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
        {[...pal].map((ch, i) => {
          const q = mola(fr, k + (n++) * passo, { damping: 13, stiffness: 150 });
          return (
            <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * sobe}px) rotate(${(1 - q) * 8}deg)`, filter: `blur(${Math.max(0, 1 - q) * 12}px)`,
              ...(grad ? gradTxt(grad) : { color: cor }) }}>{ch}</span>
          );
        })}
      </span>
      {wi < arr.length - 1 ? (n++, ' ') : null}
    </React.Fragment>
  ));
}
// Dígitos que rolam até o valor (um por coluna).
function Rolo({ txt, fr, k, dur = 16, grad, cor, direto = false }) {
  let col = 0;
  return [...txt].map((ch, i) => {
    if (!/\d/.test(ch)) return <span key={i} style={grad ? gradTxt(grad) : { color: cor }}>{ch}</span>;
    const d = +ch, kk = k + col++ * 3;
    const pos = ramp(fr, kk, kk + dur, 0, direto ? d : 10 + d, EXPO);
    const atual = Math.floor(pos) % 10, frac = pos - Math.floor(pos);
    return (
      <span key={i} style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', height: '1.02em', verticalAlign: 'top', width: '0.64em' }}>
        {[atual, (atual + 1) % 10].map((v, j) => (
          <span key={j} style={{ position: 'absolute', left: 0, top: 0, width: '100%', textAlign: 'center', transform: `translateY(${(j - frac) * 100}%)`, filter: `blur(${(fr < kk + dur ? 1 - ramp(fr, kk, kk + dur, 0, 1) : 0) * 5}px)`,
            ...(grad ? gradTxt(grad) : { color: cor }) }}>{v}</span>
        ))}
      </span>
    );
  });
}
// Pílula com ícone que entra com mola.
function Pilula({ fr, k, txt, icone = 'check', cor = B.mint, u = 1, claro = false, style }) {
  const q = mola(fr, k, { damping: 13, stiffness: 170 });
  if (q <= 0) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 * u, padding: `${12 * u}px ${26 * u}px ${12 * u}px ${12 * u}px`, borderRadius: 999,
      background: claro ? 'rgba(9,17,29,0.9)' : 'rgba(12,24,38,0.86)', border: `1.5px solid ${cor}66`, boxShadow: `0 18px 40px -14px rgba(0,0,0,0.8), 0 0 30px -10px ${cor}88`,
      opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 30}px) scale(${0.8 + 0.2 * q})`, ...style }}>
      <div style={{ width: 46 * u, height: 46 * u, borderRadius: 999, background: cor, display: 'grid', placeItems: 'center', flex: 'none' }}>
        <Icone nome={icone} size={28 * u} traco={2.8} desenho={ramp(fr, k + 3, k + 12, 0, 1, OUT2)} />
      </div>
      <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 36 * u, color: B.text, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{txt}</div>
    </div>
  );
}
// Saída padrão de uma cena (últimos 7 quadros): sobe, amplia e desfoca.
const AREA = fmt => (fmt === 'v' ? { paddingTop: 50, paddingBottom: 500 } : { paddingBottom: 110 });
const saida = (fr, dur) => { const s = ramp(fr, dur - 7, dur, 0, 1, IN3); return { opacity: 1 - s, transform: `scale(${1 + s * 0.08}) translateY(${-s * 40}px)`, filter: s > 0.01 ? `blur(${s * 10}px)` : 'none' }; };
// Rótulo de seção no alto (mono, com ponto pulsando).
function Rotulo({ fr, k, txt, claro, u = 1 }) {
  const q = ramp(fr, k, k + 10, 0, 1);
  const n = Math.max(0, Math.min(txt.length, Math.floor((fr - k) / FPS * 44)));
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 * u, fontFamily: MONO, fontSize: 27 * u, letterSpacing: '0.05em', color: claro ? B.ink : B.mint, opacity: q,
      padding: `${9 * u}px ${20 * u}px`, borderRadius: 999, border: `1.5px solid ${claro ? 'rgba(9,17,29,0.35)' : B.mint + '55'}`, background: claro ? 'rgba(9,17,29,0.08)' : 'rgba(125,225,196,0.08)' }}>
      <span style={{ width: 11 * u, height: 11 * u, borderRadius: '50%', background: claro ? B.ink : B.mint, boxShadow: claro ? 'none' : `0 0 12px ${B.mint}`, opacity: 0.5 + 0.5 * Math.sin(fr / 4) }} />
      {txt.slice(0, n)}
    </div>
  );
}

// ---------------------------------------------------------------- 1 · gancho
const FLUT = ['p1-img1', 'p3-img1', 'p5-img1', 'p2-img2', 'p4-img4', 'p1-img3'];
function Gancho({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const k1 = f(quando(0, 'prova')), k2 = f(quando(0, 'laborat')), k3 = f(quando(0, 'treino')), k4 = f(quando(0, 'agora'));
  const ecg = ramp(fr, 0, 26, 0, 1, OUT2);
  const pulso = ramp(fr, k3, k3 + 16, 0, 1, EXPO);
  const traco = ramp(fr, k4, k4 + 14, 0, 1, EXPO);
  const posFl = V ? [[70, 180, -9], [700, 140, 7], [40, 1250, 6], [690, 1290, -8], [380, 90, -3], [380, 1420, 4]] : [[80, 90, -9], [1480, 80, 8], [120, 700, 6], [1500, 690, -7], [760, 40, -3], [800, 820, 4]];
  const tamFl = V ? 330 : 300;
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      {FLUT.map((n, i) => {
        const q = mola(fr, 2 + i * 3, { damping: 18, stiffness: 90 });
        const [x, y, r] = posFl[i];
        const dy = Math.sin((fr + i * 20) / 22) * 12;
        return <Img key={n} src={A(`atlas/${n}.webp`)} style={{ position: 'absolute', left: x, top: y + dy, width: tamFl, height: tamFl * 0.75, objectFit: 'cover', borderRadius: 22,
          opacity: 0.32 * q, transform: `rotate(${r}deg) scale(${0.7 + 0.3 * q})`, filter: 'saturate(1.1) blur(1.5px)', boxShadow: '0 30px 60px -20px #000' }} />;
      })}
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at 50% ${V ? 48 : 50}%, rgba(9,17,29,0.92) 30%, transparent 100%)` }} />
      <svg style={{ position: 'absolute', left: 0, top: (V ? H * 0.47 : H * 0.5) - 140, width: W, height: 280, overflow: 'visible' }} viewBox="0 0 1000 200" preserveAspectRatio="none">
        <path d="M0 100 L300 100 L330 100 L345 78 L360 100 L420 100 L440 18 L462 186 L482 100 L520 100 L545 82 L575 100 L1000 100" fill="none" stroke={B.mint} strokeWidth={3 + 3 * (1 - pulso) * (fr >= k3 ? 1 : 0)}
          vectorEffect="non-scaling-stroke" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - ecg} style={{ filter: `drop-shadow(0 0 ${8 + 20 * (fr >= k3 ? 1 - pulso : 0)}px ${B.mint})` }} opacity={0.55} />
      </svg>
      {fr >= k3 && <div style={{ position: 'absolute', left: W / 2 - 300, top: (V ? H * 0.47 : H * 0.5) - 300, width: 600, height: 600, borderRadius: '50%', border: `3px solid ${B.glow}`, opacity: (1 - pulso) * 0.6, transform: `scale(${0.3 + 1.4 * pulso})` }} />}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', fontFamily: DISP, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 0.95, transform: `translateY(${V ? -40 : 0}px)` }}>
          <div style={{ fontSize: V ? 74 : 70, color: B.muted, letterSpacing: '0.02em' }}><Letras txt="A PROVA DE" fr={fr} k={k1} passo={0.8} cor={B.text} sobe={40} /></div>
          <div style={{ fontSize: V ? 136 : 170, marginTop: 10 }}><Letras txt="LABORATÓRIO" fr={fr} k={k2} passo={1.1} cor={B.text} /></div>
          <div style={{ position: 'relative', display: 'inline-block', fontSize: V ? 112 : 130, marginTop: 18, paddingBottom: 10 }}>
            <Letras txt="tem treino agora." fr={fr} k={k3} passo={0.9} grad={GRAD} />
            <div style={{ position: 'absolute', left: '2%', bottom: -10, width: '96%', height: 9, borderRadius: 9, background: GRAD_ICON, transform: `scaleX(${traco}) rotate(-0.6deg)`, transformOrigin: '0 50%', boxShadow: `0 0 14px ${B.mint}` }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 2 · marca (fundo menta sólido)
function Marca({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kFQ = f(quando(1, 'fabriq') - t0), kP = f(quando(1, 'primeiro') - t0), kQ = f(quando(1, 'quinto') - t0);
  const qFQ = mola(fr, kFQ);
  const passo = (kQ - kP) / 4;
  const romanos = ['I', 'II', 'III', 'IV', 'V'];
  const s = V ? 1 : 0.86;
  return (
    <AbsoluteFill>
      <Solido cor="mint" fr={fr} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
        <div style={{ textAlign: 'center', transform: `translateY(${V ? -30 : -10}px)` }}>
          <Rotulo fr={fr} k={4} txt="NOVO NO FABRIQ QUEST" claro u={s} />
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: (V ? 232 : 190), lineHeight: 0.86, letterSpacing: '-0.055em', color: B.ink, marginTop: 30 * s }}>
            <div><Letras txt="MULTI" fr={fr} k={3} passo={1.3} cor={B.ink} sobe={110} /></div>
            <div style={{ fontSize: V ? 178 : 190 }}><Letras txt="ESTAÇÕES" fr={fr} k={7} passo={1.2} cor={B.ink} sobe={110} /></div>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18 * s, marginTop: 34 * s, opacity: Math.min(1, qFQ * 1.4), transform: `translateY(${(1 - qFQ) * 30}px)` }}>
            <Img src={staticFile('brand/symbol.svg')} style={{ width: 70 * s, height: 70 * s, borderRadius: 18 * s }} />
            <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 56 * s, color: B.ink, letterSpacing: '-0.02em' }}>do Fabriq Quest</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: (V ? 22 : 30) * s, marginTop: 56 * s }}>
            {romanos.map((r, i) => {
              const k = kP + i * passo;
              const q = mola(fr, k, { damping: 10, stiffness: 190, mass: 0.6 });
              return (
                <div key={r} style={{ textAlign: 'center', opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 60}px) scale(${0.5 + 0.5 * q}) rotate(${(1 - q) * -20}deg)` }}>
                  <div style={{ width: 156 * s, height: 156 * s, borderRadius: '50%', background: B.ink, display: 'grid', placeItems: 'center', boxShadow: '0 20px 40px -14px rgba(9,17,29,0.7)' }}>
                    <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 70 * s, ...gradTxt(GRAD) }}>{i + 1}º</span>
                  </div>
                  <div style={{ fontFamily: MONO, fontSize: 24 * s, color: B.ink, marginTop: 12 * s, fontWeight: 700 }}>SOI {r}</div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 3 · laboratórios divididos
const LABS = [
  { g: '1º e 2º período', itens: [['Anatomia', 'heart', B.rosa, 'p2-img1', 'peças e modelos'], ['Histologia', 'micro', B.lilas, 'p1-img1', 'lâmina na ocular'], ['Fisiologia', 'pulse', B.verde, 'p2-img3', 'roteiro e gráfico']] },
  { g: '3º ao 5º período', itens: [['Imagem', 'rx', B.ciano, 'p3-img1', 'RX, US, TC e RM'], ['Anatomopatologia', 'micro', B.lilas, 'p4-img4', 'peça e lâmina'], ['Farmacologia', 'laudo', B.ambar, 'p3-img2', 'laudo e fármaco']] },
];
function CartaoLab({ fr, k, nome, icone, cor, img, sub, w, h }) {
  const q = mola(fr, k, { damping: 14, stiffness: 120 });
  const qi = mola(fr, k + 6, { damping: 11, stiffness: 170 });
  return (
    <div style={{ width: w, height: h, perspective: 1400, flex: 'none' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 30, overflow: 'hidden', border: `2px solid ${cor}88`, background: B.ink,
        transform: `rotateY(${(1 - q) * 80}deg) translateY(${(1 - q) * 40}px)`, opacity: Math.min(1, q * 2), boxShadow: `0 30px 60px -20px rgba(0,0,0,0.9), 0 0 50px -16px ${cor}aa` }}>
        <Img src={A(`atlas/${img}.webp`)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5, transform: `scale(${1.15 - 0.1 * q})` }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${cor}33 0%, rgba(9,17,29,0.55) 45%, rgba(9,17,29,0.96) 100%)` }} />
        <div style={{ position: 'absolute', left: 22, top: 22, width: 76, height: 76, borderRadius: 22, background: cor, display: 'grid', placeItems: 'center', transform: `scale(${0.4 + 0.6 * qi})`, boxShadow: `0 10px 30px -6px ${cor}` }}>
          <Icone nome={icone} size={44} cor={B.ink} desenho={ramp(fr, k + 8, k + 20, 0, 1, OUT2)} />
        </div>
        <div style={{ position: 'absolute', left: 22, right: 16, bottom: 24 }}>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: nome.length > 12 ? (w < 300 ? 26 : 30) : 40, color: B.text, letterSpacing: '-0.025em', lineHeight: 1 }}>{nome}</div>
          <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 22, color: cor, marginTop: 10 }}>{sub}</div>
        </div>
        <Reflexo fr={fr} k={k + 10} />
      </div>
    </div>
  );
}
function Labs({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kD = f(quando(2, 'dividido') - t0), kL = f(quando(2, 'laborat') - t0);
  const ks = [kD - 2, kL - 4];
  const w = V ? 312 : 280, h = V ? 400 : 420;
  const qT = mola(fr, 2);
  const grupo = (gi) => (
    <div key={gi} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <Rotulo fr={fr} k={ks[gi] - 4} txt={LABS[gi].g.toUpperCase()} />
      <div style={{ display: 'flex', gap: V ? 18 : 20 }}>
        {LABS[gi].itens.map(([n, ic, c, img, sub], i) => <CartaoLab key={n} fr={fr} k={ks[gi] + i * 4} nome={n} icone={ic} cor={c} img={img} sub={sub} w={w} h={h} />)}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
      <div style={{ textAlign: 'center', marginBottom: V ? 46 : 40, opacity: Math.min(1, qT * 1.4), transform: `translateY(${(1 - qT) * 40}px)` }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 104 : 96, letterSpacing: '-0.045em', color: B.text, lineHeight: 1 }}>
          <span style={gradTxt(GRAD)}>3 laboratórios</span>
        </div>
        <div style={{ fontFamily: DISP, fontWeight: 700, fontSize: V ? 48 : 44, color: B.muted, marginTop: 10 }}>em cada período, como na prova</div>
      </div>
      <div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', gap: V ? 40 : 60, alignItems: 'center' }}>
        {grupo(0)}{grupo(1)}
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 4 · atlas (parede em perspectiva + contador)
const ATLAS = [1, 2, 3, 4, 5].flatMap(p => [1, 2, 3, 4].map(i => `p${p}-img${i}`));
function Atlas({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kN = f(quando(3, '700') - t0) - 2, kS = f(quando(3, 'setas') - t0), kL = f(quando(3, 'leitura') - t0);
  const kHero = kS - 8;
  const qH = mola(fr, kHero, { damping: 16, stiffness: 110 });
  const dim = ramp(fr, kHero - 4, kHero + 10, 0, 1);
  const cont = ramp(fr, kHero - 6, kHero + 6, 0, 1, IN3);
  const cols = V ? 4 : 6, tw = 360, th = 270, gap = 26;
  const ordem = [...ATLAS, ...ATLAS];
  const altura = Math.ceil(ordem.length / cols) * (th + gap);
  const rolagem = (fr * 4.2) % (altura / 2);
  const hw = V ? 940 : 1000;
  const passos = ['O que você vê?', 'As setas, uma a uma', 'O que cai na prova'];
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: '50% 30%', opacity: 1 - dim * 0.72 }}>
        <div style={{ position: 'absolute', left: W / 2 - (cols * (tw + gap)) / 2, top: -200, width: cols * (tw + gap), transform: `rotateX(32deg) rotateZ(-12deg) translateY(${-rolagem}px) scale(${1.05 + 0.04 * Math.sin(fr / 40)})`, transformOrigin: '50% 0' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap }}>
            {ordem.map((n, i) => {
              const q = mola(fr, (i % 12) * 1.2, { damping: 18, stiffness: 120 });
              return <Img key={i} src={A(`atlas/${n}.webp`)} style={{ width: tw, height: th, objectFit: 'cover', borderRadius: 18, background: '#fff', opacity: q, transform: `translateY(${(1 - q) * 80}px)`, boxShadow: '0 20px 40px -14px #000' }} />;
            })}
          </div>
        </div>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${B.ink} 0%, transparent 22%, transparent 70%, ${B.ink} 100%)` }} />
      </AbsoluteFill>
      {/* contador */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: 1 - cont, transform: `scale(${1 - 0.2 * cont})` }}>
        <div style={{ textAlign: 'center', padding: '40px 60px', borderRadius: 48, background: 'radial-gradient(closest-side, rgba(9,17,29,0.92), rgba(9,17,29,0.6) 70%, transparent)' }}>
          <Rotulo fr={fr} k={kN - 6} txt="ATLAS DO 1º AO 5º" />
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 300 : 280, letterSpacing: '-0.06em', lineHeight: 1, marginTop: 16, filter: `drop-shadow(0 0 40px ${B.mint}55)` }}>
            <Rolo txt="748" fr={fr} k={kN} grad={GRAD} dur={18} />
          </div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 70 : 64, color: B.text, letterSpacing: '-0.03em', opacity: ramp(fr, kN + 8, kN + 18, 0, 1) }}>imagens do atlas</div>
        </div>
      </AbsoluteFill>
      {/* imagem com setas e a leitura passo a passo */}
      {fr >= kHero && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: V ? 34 : 50 }}>
            <div style={{ width: V ? hw : 900, transform: `perspective(1600px) rotateY(${(1 - qH) * -35}deg) translateY(${(1 - qH) * 200}px) scale(${0.7 + 0.3 * qH})`, opacity: Math.min(1, qH * 1.6) }}>
              <Vidro fr={fr} raio={34}>
                <div style={{ position: 'relative', padding: 14 }}>
                  <Img src={A('atlas/p2-img2.webp')} style={{ width: '100%', borderRadius: 22, display: 'block' }} />
                  {/* varredura de luz sobre as setas */}
                  <div style={{ position: 'absolute', left: 14, right: 14, top: 14 + ((fr - kS) % 40) / 40 * 640, height: 60, background: `linear-gradient(180deg, transparent, ${B.mint}55, transparent)`, opacity: fr > kS ? 0.7 : 0, mixBlendMode: 'screen' }} />
                  <Reflexo fr={fr} k={kHero + 8} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 26px 20px' }}>
                  <span style={{ fontFamily: DISP, fontWeight: 800, fontSize: 32, color: B.text }}>Glomérulo renal</span>
                  <span style={{ fontFamily: MONO, fontSize: 22, color: B.lilas }}>Histologia · 2º</span>
                </div>
              </Vidro>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: V ? 'center' : 'flex-start' }}>
              <Pilula fr={fr} k={kS} txt="com setas" icone="check" />
              {passos.map((p, i) => {
                const k = kL + i * 6;
                const q = mola(fr, k, { damping: 14, stiffness: 160 });
                return (
                  <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, q * 1.5), transform: `translateX(${(1 - q) * 60}px)` }}>
                    <div style={{ width: 58, height: 58, borderRadius: 18, background: GRAD_ICON, display: 'grid', placeItems: 'center', fontFamily: DISP, fontWeight: 800, fontSize: 32, color: B.ink }}>{i + 1}</div>
                    <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 40, color: B.text, letterSpacing: '-0.02em' }}>{p}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 5 · estações (contador + folha do caderno)
const ALTS = [['A', 'Esquerdo: mais largo e mais curto'], ['B', 'Os dois, igualmente'], ['C', 'Direito: mais largo, curto e vertical'], ['D', 'Esquerdo: o coração desvia o ar']];
function Estacao({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kN = 0, kC = f(quando(4, 'formato') - t0) - 6, kCor = f(quando(4, 'corre') - t0), kCom = f(quando(4, 'comentada') - t0);
  const sai1 = ramp(fr, kC - 8, kC + 4, 0, 1, IN3);
  const qF = mola(fr, kC, { damping: 16, stiffness: 120 });
  const porP = [25, 25, 21, 47, 29];
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      {/* parte 1: 147 */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: 1 - sai1, transform: `translateY(${-sai1 * 120}px) scale(${1 - 0.15 * sai1})` }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 330 : 300, letterSpacing: '-0.06em', lineHeight: 1, filter: `drop-shadow(0 0 40px ${B.mint}55)` }}>
            <Rolo txt="147" fr={fr} k={kN} grad={GRAD} dur={16} />
          </div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 76 : 70, color: B.text, letterSpacing: '-0.03em', marginTop: 4 }}><Letras txt="estações inéditas" fr={fr} k={f(quando(4, 'esta') - t0)} passo={0.7} cor={B.text} sobe={40} /></div>
          <div style={{ display: 'flex', gap: 18, justifyContent: 'center', alignItems: 'flex-end', marginTop: 40, height: 300 }}>
            {porP.map((n, i) => {
              const q = ramp(fr, 8 + i * 3, 26 + i * 3, 0, 1, EXPO);
              return (
                <div key={i} style={{ width: 120, textAlign: 'center' }}>
                  <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 34, color: B.text, opacity: q }}>{Math.round(n * q)}</div>
                  <div style={{ height: n * 4.6 * q, borderRadius: 14, background: GRAD_ICON, marginTop: 8, boxShadow: `0 0 24px -6px ${B.mint}` }} />
                  <div style={{ fontFamily: MONO, fontSize: 22, color: B.muted, marginTop: 10 }}>{i + 1}º</div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      {/* parte 2: a estação, em folha de caderno */}
      {fr >= kC - 2 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: V ? 960 : 1240, transform: `perspective(1800px) rotateX(${(1 - qF) * 40}deg) translateY(${(1 - qF) * 300}px) rotate(${(1 - qF) * -4}deg)`, opacity: Math.min(1, qF * 1.8) }}>
            <div style={{ position: 'relative', background: B.papel, borderRadius: 34, padding: V ? '40px 44px 36px' : '36px 48px', boxShadow: '0 50px 100px -30px rgba(0,0,0,0.9)',
              backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 57px, rgba(80,120,170,0.16) 57px 59px)', backgroundPosition: '0 30px', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: V ? 30 : 34, top: 0, bottom: 0, width: 3, background: 'rgba(239,68,68,0.35)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 24, color: '#5b6878', paddingLeft: 10 }}>
                <span>ESTAÇÃO 1 · BANCADA DE ANATOMIA</span><span style={{ color: B.rosa, fontWeight: 700 }}>1º período</span>
              </div>
              <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 50 : 48, color: B.tinta, letterSpacing: '-0.03em', lineHeight: 1.08, marginTop: 16, paddingLeft: 10 }}>O amendoim que foi para o pulmão</div>
              <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: V ? 31 : 30, color: '#3a4656', lineHeight: 1.35, marginTop: 14, paddingLeft: 10 }}>Para qual brônquio o corpo estranho aspirado vai com mais frequência, e por quê?</div>
              <div style={{ display: 'grid', gridTemplateColumns: V ? '1fr' : '1fr 1fr', gap: 14, marginTop: 24 }}>
                {ALTS.map(([l, t], i) => {
                  const k = kC + 6 + i * 3;
                  const q = mola(fr, k, { damping: 15, stiffness: 170 });
                  const certa = l === 'C';
                  const pc = ramp(fr, kCor, kCor + 8, 0, 1);
                  const cor = certa ? B.ok : B.erro;
                  return (
                    <div key={l} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 18, padding: '16px 20px', borderRadius: 20, overflow: 'hidden',
                      background: pc > 0 ? (certa ? `rgba(34,197,94,${0.16 * pc})` : 'rgba(255,255,255,0.6)') : 'rgba(255,255,255,0.75)', border: `2px solid ${pc > 0 ? (certa ? B.ok : `rgba(239,68,68,${0.45 * pc})`) : 'rgba(27,36,48,0.12)'}`,
                      opacity: Math.min(1, q * 1.5) * (certa ? 1 : 1 - 0.45 * pc), transform: `translateX(${(1 - q) * 80}px) scale(${certa ? 1 + 0.03 * ramp(fr, kCor, kCor + 6, 0, 1, EXPO) * (1 - ramp(fr, kCor + 6, kCor + 16, 0, 1)) + 0.0 : 1})` }}>
                      <div style={{ width: 52, height: 52, borderRadius: 16, flex: 'none', display: 'grid', placeItems: 'center', fontFamily: DISP, fontWeight: 800, fontSize: 28,
                        background: pc > 0.5 ? cor : '#e6e1d6', color: pc > 0.5 ? '#fff' : B.tinta }}>
                        {pc > 0.5 ? <Icone nome={certa ? 'check' : 'x'} size={30} cor="#fff" traco={3.2} desenho={ramp(fr, kCor + 4, kCor + 12, 0, 1)} /> : l}
                      </div>
                      <div style={{ fontFamily: BODY, fontWeight: 650, fontSize: V ? 31 : 28, color: B.tinta, lineHeight: 1.2 }}>{t}</div>
                    </div>
                  );
                })}
              </div>
              {(() => {
                const q = mola(fr, kCom, { damping: 16, stiffness: 140 });
                return (
                  <div style={{ marginTop: 18, maxHeight: 260 * q, opacity: q, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: 18, padding: '20px 22px', borderRadius: 20, background: '#e9f7ef', border: `2px solid ${B.ok}55` }}>
                      <div style={{ width: 8, borderRadius: 8, background: B.ok, flex: 'none' }} />
                      <div>
                        <div style={{ fontFamily: MONO, fontSize: 22, color: '#15803d', fontWeight: 700 }}>CORREÇÃO COMENTADA</div>
                        <div style={{ fontFamily: BODY, fontWeight: 550, fontSize: V ? 29 : 27, color: B.tinta, lineHeight: 1.35, marginTop: 6 }}>O brônquio direito sai da carina num ângulo mais fechado: é mais curto, mais largo e quase continua a traqueia.</div>
                      </div>
                    </div>
                  </div>
                );
              })()}
              <Reflexo fr={fr} k={kC + 8} dur={22} />
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 6 · bancada: ocular, negatoscópio e laudo
function Bancada({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kO = 0, kN = f(quando(5, 'exame') - t0), kL = f(quando(5, 'laudo') - t0) - 6;
  const qO = mola(fr, kO, { damping: 15, stiffness: 120 }), qN = mola(fr, kN, { damping: 15, stiffness: 120 }), qL = mola(fr, kL, { damping: 15, stiffness: 130 });
  const foco = ramp(fr, kO + 4, kO + 26, 14, 0, OUT2);
  const luz = fr < kN + 3 ? 0 : fr < kN + 5 ? 1 : fr < kN + 7 ? 0.3 : ramp(fr, kN + 7, kN + 14, 0.6, 1);
  const lab = (txt, cor, k) => {
    const q = mola(fr, k + 4, { damping: 14, stiffness: 170 });
    return <div style={{ display: 'inline-block', marginTop: 16, padding: '10px 22px', borderRadius: 999, background: cor, color: B.ink, fontFamily: DISP, fontWeight: 800, fontSize: 34, opacity: q, transform: `scale(${0.7 + 0.3 * q})` }}>{txt}</div>;
  };
  // posições (vertical: colagem; horizontal: três em linha)
  const pos = V ? { o: [40, 170, 520], n: [520, 390, 520], l: [70, 900, 470] } : { o: [90, 170, 520], n: [690, 120, 560], l: [1340, 170, 470] };
  const linhas = [['Leucócitos', '18.500 /mm³', true], ['Neutrófilos', '82 %', true], ['Bastonetes', '12 %', true], ['Linfócitos', '10 %', false], ['PCR', '96 mg/L', true]];
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      {/* ocular */}
      <div style={{ position: 'absolute', left: pos.o[0], top: pos.o[1], width: pos.o[2], textAlign: 'center', opacity: Math.min(1, qO * 1.5), transform: `scale(${0.6 + 0.4 * qO}) rotate(${(1 - qO) * -20}deg)` }}>
        <div style={{ position: 'relative', width: pos.o[2], height: pos.o[2], borderRadius: '50%', overflow: 'hidden', background: '#000', boxShadow: `0 0 0 16px #1a2533, 0 0 0 20px ${B.lilas}88, 0 40px 80px -20px #000` }}>
          <Img src={A('atlas/p1-img1.webp')} style={{ position: 'absolute', inset: '-10%', width: '120%', height: '120%', objectFit: 'cover', filter: `blur(${foco}px)`, transform: `rotate(${fr * 0.15}deg) scale(1.05)` }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: 'inset 0 0 90px 40px #000' }} />
          <div style={{ position: 'absolute', left: '50%', top: '50%', width: 4, height: '38%', background: '#111', transformOrigin: '50% 0', transform: 'rotate(-140deg)', opacity: 0.85 }} />
        </div>
        {lab('Lâmina na ocular', B.lilas, kO)}
      </div>
      {/* negatoscópio */}
      <div style={{ position: 'absolute', left: pos.n[0], top: pos.n[1], width: pos.n[2], textAlign: 'center', opacity: Math.min(1, qN * 1.5), transform: `translateX(${(1 - qN) * 200}px) rotate(${(1 - qN) * 10 + 2}deg)` }}>
        <div style={{ position: 'relative', padding: 26, borderRadius: 26, background: '#cfd8e2', boxShadow: `0 40px 90px -20px #000, 0 0 ${120 * luz}px ${20 * luz}px rgba(200,230,255,${0.35 * luz})` }}>
          <div style={{ position: 'absolute', left: '22%', top: -12, width: 60, height: 26, borderRadius: 6, background: '#8796a8' }} />
          <div style={{ position: 'absolute', right: '22%', top: -12, width: 60, height: 26, borderRadius: 6, background: '#8796a8' }} />
          <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', background: `rgba(235,245,255,${luz})` }}>
            <Img src={A('atlas/p3-img1.webp')} style={{ width: '100%', display: 'block', opacity: 0.15 + 0.85 * luz, mixBlendMode: 'multiply', filter: 'grayscale(1) contrast(1.1)' }} />
          </div>
        </div>
        {lab('Exame no negatoscópio', B.ciano, kN)}
      </div>
      {/* laudo */}
      <div style={{ position: 'absolute', left: pos.l[0], top: pos.l[1], width: pos.l[2], textAlign: 'center', opacity: Math.min(1, qL * 1.5), transform: `translateY(${(1 - qL) * 260}px) rotate(${-4 + (1 - qL) * -12}deg)` }}>
        <div style={{ background: B.papel, borderRadius: 18, padding: '30px 32px', textAlign: 'left', boxShadow: '0 40px 90px -20px #000' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 21, color: '#5b6878' }}><span>LAUDO · HEMOGRAMA</span><span>3º</span></div>
          <div style={{ height: 3, background: B.tinta, opacity: 0.8, margin: '12px 0 14px' }} />
          {linhas.map(([a, b, alto], i) => {
            const q = ramp(fr, kL + 6 + i * 3, kL + 12 + i * 3, 0, 1);
            return (
              <div key={a} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 26, color: B.tinta, padding: '7px 0', borderBottom: '1px dashed rgba(27,36,48,0.2)', opacity: q }}>
                <span>{a}</span><span style={{ color: alto ? '#c2410c' : B.tinta, fontWeight: alto ? 700 : 400 }}>{b}{alto ? ' ↑' : ''}</span>
              </div>
            );
          })}
        </div>
        {lab('Laudo no papel', B.ambar, kL)}
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 7 · corpo 3D (gravado do motor do site)
function Corpo({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kG = f(quando(6, 'giri') - t0), kD = f(quando(6, 'disseque') - t0), kT = f(quando(6, 'toque') - t0);
  const kCorte = kG - 10; // troca do giro para a dissecção
  const rateD = 90 / (dur - kCorte); // dissecção: 90 quadros (músculo, vísceras, esqueleto) até o fim da cena
  const fase = fr < kCorte ? -1 : Math.min(2, Math.floor((fr - kCorte) * rateD / 30));
  const nomes = ['Músculos', 'Órgãos e vasos', 'Esqueleto'];
  const q = mola(fr, 0, { damping: 18, stiffness: 90 });
  const vw = V ? 1080 : 864, vh = vw * 1350 / 1080;
  const vx = V ? 0 : W * 0.56 - vw / 2, vy = V ? 150 : (H - vh) / 2 + 20;
  const flash = fase >= 0 ? (() => { const kk = kCorte + Math.ceil(Math.max(0, fase) * 30 / rateD); return ramp(fr, kk, kk + 8, 0.6, 0); })() : 0;
  // posição do coração no quadro da dissecção (coordenadas do vídeo 1080 × 1350)
  const cor = [558, 565];
  const qT = mola(fr, kT, { damping: 12, stiffness: 170 });
  const pT = ramp(fr, kT, kT + 18, 0, 1, EXPO);
  const chips = [['3.684 estruturas', 'layers', 6], ['17 camadas', 'layers', 16]];
  const lado = V ? { left: 48, top: 1080 } : { left: 90, top: 400 };
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 120 : 60, textAlign: 'center', fontFamily: DISP, fontWeight: 800, fontSize: V ? 560 : 600, lineHeight: 1, letterSpacing: '-0.06em',
        color: 'transparent', WebkitTextStroke: `3px ${B.mint}44`, transform: `translateY(${(1 - q) * 100}px) scale(${1 + fr * 0.0012})`, opacity: q }}>3D</div>
      <div style={{ position: 'absolute', left: vx, top: vy, width: vw, height: vh, opacity: Math.min(1, q * 1.4), transform: `scale(${0.92 + 0.08 * q})`,
        WebkitMaskImage: 'radial-gradient(60% 55% at 50% 50%, #000 62%, transparent 100%)', maskImage: 'radial-gradient(60% 55% at 50% 50%, #000 62%, transparent 100%)' }}>
        {fr < kCorte
          ? <OffthreadVideo src={A('corpo.mp4')} playbackRate={1.25} muted style={{ width: '100%', height: '100%' }} />
          : <Sequence from={kCorte}><OffthreadVideo src={A('disseca.mp4')} startFrom={30} playbackRate={rateD} muted style={{ width: '100%', height: '100%' }} /></Sequence>}
        <AbsoluteFill style={{ background: '#fff', opacity: flash, mixBlendMode: 'overlay' }} />
        {fr >= kT && (
          <>
            <div style={{ position: 'absolute', left: cor[0] / 1080 * vw - 60 - 70 * pT, top: cor[1] / 1350 * vh - 60 - 70 * pT, width: 120 + 140 * pT, height: 120 + 140 * pT, borderRadius: '50%', border: `4px solid ${B.glow}`, opacity: 1 - pT }} />
            <div style={{ position: 'absolute', left: cor[0] / 1080 * vw - 16, top: cor[1] / 1350 * vh - 16, width: 32, height: 32, borderRadius: '50%', background: B.mint, boxShadow: `0 0 30px ${B.mint}`, transform: `scale(${qT})` }} />
          </>
        )}
      </div>
      {/* ficha do nome, como no site */}
      {fr >= kT && (
        <div style={{ position: 'absolute', left: vx + cor[0] / 1080 * vw + 40, top: vy + cor[1] / 1350 * vh - 200, opacity: Math.min(1, qT * 1.5), transform: `translateX(${(1 - qT) * 40}px) scale(${0.85 + 0.15 * qT})`, transformOrigin: '0 100%' }}>
          <Vidro fr={fr} raio={24}>
            <div style={{ padding: '18px 26px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 20, color: B.rosa, letterSpacing: '0.08em' }}><span style={{ width: 12, height: 12, borderRadius: 3, background: B.rosa }} />SISTEMA CARDIOVASCULAR</div>
              <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 52, color: B.text, letterSpacing: '-0.03em', marginTop: 6 }}>Coração</div>
              <div style={{ fontFamily: BODY, fontSize: 24, color: B.muted }}>Cor · nome em latim</div>
            </div>
          </Vidro>
        </div>
      )}
      {/* títulos e chips */}
      <div style={{ position: 'absolute', left: V ? 0 : 90, right: V ? 0 : 'auto', top: V ? 110 : 150, textAlign: V ? 'center' : 'left' }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 76 : 84, color: B.text, letterSpacing: '-0.035em', lineHeight: 1.02 }}>
          <Letras txt="O corpo inteiro" fr={fr} k={2} passo={0.6} cor={B.text} sobe={40} /><br /><span style={{ ...gradTxt(GRAD) }}><Letras txt="em 3D" fr={fr} k={f(quando(6, '3d') - t0) - 4} passo={1} grad={GRAD} sobe={40} /></span>
        </div>
      </div>
      <div style={{ position: 'absolute', ...lado, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        {chips.map(([t, ic, k]) => <Pilula key={t} fr={fr} k={k} txt={t} icone={ic} />)}
        {fr >= kG && <Pilula fr={fr} k={kG} txt="Gire" icone="rotate" cor={B.blue} />}
        {fr >= kD && <Pilula fr={fr} k={kD} txt={`Disseque · ${nomes[Math.max(0, fase)]}`} icone="layers" cor={B.violet} />}
        {fr >= kT && <Pilula fr={fr} k={kT} txt="Toque e veja o nome" icone="tap" cor={B.mint} />}
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 8 · tomografia (gravada do visor do site)
function Tomo({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const rate = 240 / dur * 0.98;
  const src = fr * rate; // quadro do vídeo de origem
  const janela = src < 90 ? 'Partes moles' : src < 160 ? 'Pulmão' : 'Cores dos órgãos';
  const corte = Math.round(src < 90 ? 390 - src / 89 * 240 : src < 160 ? 230 - (src - 90) / 69 * 90 : 300 + (src - 160) / 79 * 120);
  const kP = f(quando(7, 'tr', I[7] + 2) - t0);
  const q = mola(fr, 0, { damping: 16, stiffness: 110 });
  const vw = V ? 1020 : 940, vh = vw * 800 / 1080;
  const planos = ['Axial', 'Coronal', 'Sagital'];
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      <div style={{ position: 'absolute', left: V ? 0 : 1190, right: V ? 0 : 40, top: V ? 150 : 140, textAlign: V ? 'center' : 'left' }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 100 : 84, letterSpacing: '-0.045em', lineHeight: 1 }}>
          <Letras txt="Tomografia" fr={fr} k={0} passo={0.8} cor={B.text} sobe={50} /> <span><Letras txt="de verdade" fr={fr} k={f(quando(7, 'verdade') - t0) - 4} passo={0.8} grad={GRAD} sobe={50} /></span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: V ? (W - vw) / 2 : 110, top: V ? 400 : 110, width: vw, transform: `perspective(1800px) rotateX(${(1 - q) * 30}deg) translateY(${(1 - q) * 200}px)`, opacity: Math.min(1, q * 1.5) }}>
        <Vidro fr={fr} raio={30}>
          <div style={{ position: 'relative', width: vw - 4, height: vh, background: '#000' }}>
            <OffthreadVideo src={A('tc.mp4')} playbackRate={rate} muted style={{ width: '100%', height: '100%' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', fontFamily: MONO, fontSize: 24, color: B.muted }}>
            <span>corte <span style={{ color: B.mint, fontWeight: 700 }}>{String(corte).padStart(3, '0')}</span> / 538</span>
            <span style={{ padding: '6px 16px', borderRadius: 999, background: janela === 'Cores dos órgãos' ? GRAD_ICON : 'rgba(125,225,196,0.14)', color: janela === 'Cores dos órgãos' ? B.ink : B.mint, fontWeight: 700 }}>{janela}</span>
          </div>
        </Vidro>
      </div>
      <div style={{ position: 'absolute', left: V ? 0 : 1190, right: V ? 0 : 'auto', top: V ? 400 + vh + 120 : 450, display: 'flex', flexDirection: V ? 'row' : 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 16 }}>
        {planos.map((p, i) => <Pilula key={p} fr={fr} k={kP + i * 4} txt={p} icone="check" cor={[B.mint, B.blue, B.violet][i]} u={V ? 0.95 : 0.9} />)}
      </div>
      <div style={{ position: 'absolute', left: V ? 0 : 1190, right: V ? 0 : 'auto', top: V ? 400 + vh + 210 : 350, display: 'flex', justifyContent: 'center' }}>
        <Pilula fr={fr} k={f(quando(7, 'corte') - t0)} txt="538 cortes de 1,5 mm" icone="layers" cor={B.ambar} u={0.9} />
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 9 · casos reais
function Casos({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kA = f(quando(8, 'acha') - t0), kV = f(quando(8, 'veja') - t0);
  const q = mola(fr, 0, { damping: 16, stiffness: 120 });
  const iw = V ? 640 : 560, ih = iw * 1051 / 960;
  const ix = V ? (W - iw) / 2 : 180, iy = V ? 440 : (H - ih) / 2 + 30;
  const lx = ix + 268 / 960 * iw, ly = iy + 264 / 1051 * ih;
  const circ = ramp(fr, kA - 2, kA + 12, 0, 1, OUT2);
  const kTap = kA + 8;
  const pT = ramp(fr, kTap, kTap + 18, 0, 1, EXPO);
  const qOk = mola(fr, kTap + 4, { damping: 10, stiffness: 190 });
  const qL = mola(fr, kV - 4, { damping: 16, stiffness: 130 });
  // cursor que vai até a lesão
  const cx = ramp(fr, kA - 14, kTap, ix + iw * 0.8, lx, EXPO), cy = ramp(fr, kA - 14, kTap, iy + ih * 0.85, ly, EXPO);
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      <div style={{ position: 'absolute', left: V ? 60 : ix + iw + 70, top: V ? 140 : 130, right: 60, opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * -40}px)` }}>
        <Rotulo fr={fr} k={2} txt="CASO REAL · RADIOGRAFIA · 3º" />
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 58 : 60, color: B.text, letterSpacing: '-0.03em', marginTop: 14, lineHeight: 1.05 }}>Tosse há 2 meses e emagrecimento</div>
        {!V && <div style={{ fontFamily: BODY, fontSize: 30, color: B.muted, marginTop: 12 }}>Homem de 27 anos, febre no fim da tarde. <b style={{ color: B.text }}>Toque na alteração.</b></div>}
      </div>
      <div style={{ position: 'absolute', left: ix - 18, top: iy - 18, width: iw + 36, height: ih + 36, borderRadius: 30, background: 'linear-gradient(180deg, #e6f3ff, #b9dbf0)', boxShadow: '0 50px 100px -30px #000, 0 0 80px -10px rgba(180,220,255,0.4)',
        transform: `scale(${0.85 + 0.15 * q})`, opacity: Math.min(1, q * 1.5) }}>
        <Img src={A('p3-tb-cavitaria.webp')} style={{ position: 'absolute', left: 18, top: 18, width: iw, height: ih, borderRadius: 14 }} />
      </div>
      {fr >= kA - 2 && (
        <svg style={{ position: 'absolute', left: lx - 110, top: ly - 110, width: 220, height: 220, overflow: 'visible' }} viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="95" fill="none" stroke={B.ambar} strokeWidth="6" strokeDasharray="16 12" pathLength="600" strokeDashoffset={(1 - circ) * 600} transform={`rotate(${-90 + fr * 1.2} 110 110)`} style={{ filter: `drop-shadow(0 0 10px ${B.ambar})` }} />
        </svg>
      )}
      {fr >= kTap && <div style={{ position: 'absolute', left: lx - 40 - 90 * pT, top: ly - 40 - 90 * pT, width: 80 + 180 * pT, height: 80 + 180 * pT, borderRadius: '50%', border: `4px solid ${B.glow}`, opacity: 1 - pT }} />}
      {fr >= kTap && <div style={{ position: 'absolute', left: lx - 20, top: ly - 20, width: 40, height: 40, borderRadius: '50%', background: B.mint, border: '4px solid #fff', boxShadow: `0 0 30px ${B.mint}`, transform: `scale(${qOk})` }} />}
      {fr >= kA - 14 && fr < kTap + 14 && (
        <div style={{ position: 'absolute', left: cx - 10, top: cy - 6, transform: `scale(${fr >= kTap && fr < kTap + 4 ? 0.85 : 1})`, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))', opacity: ramp(fr, kTap + 8, kTap + 14, 1, 0) }}>
          <Icone nome="tap" size={86} cor="#fff" traco={1.8} />
        </div>
      )}
      {/* "Isso! Você achou." */}
      {fr >= kTap + 4 && (
        <div style={{ position: 'absolute', left: V ? 0 : ix, right: V ? 0 : 'auto', width: V ? 'auto' : iw, top: iy - 90, display: 'flex', justifyContent: 'center', opacity: Math.min(1, qOk * 1.5), transform: `translateY(${(1 - qOk) * 30}px) scale(${0.6 + 0.4 * qOk}) rotate(${(1 - qOk) * -8}deg)` }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, padding: '14px 30px 14px 16px', borderRadius: 999, background: B.ok, color: '#fff', fontFamily: DISP, fontWeight: 800, fontSize: 44, boxShadow: '0 20px 50px -10px rgba(34,197,94,0.7)' }}>
            <div style={{ width: 54, height: 54, borderRadius: 999, background: '#fff', display: 'grid', placeItems: 'center' }}><Icone nome="check" size={34} cor={B.ok} traco={3.4} desenho={ramp(fr, kTap + 6, kTap + 14, 0, 1)} /></div>
            Isso! Você achou.
          </div>
        </div>
      )}
      {/* leitura */}
      {fr >= kV - 4 && (
        <div style={{ position: 'absolute', left: V ? 50 : ix + iw + 70, right: V ? 50 : 70, top: V ? iy + ih - 120 : iy + 300, opacity: Math.min(1, qL * 1.5), transform: `translateY(${(1 - qL) * 200}px)` }}>
          <Vidro fr={fr} raio={28}>
            <div style={{ padding: '24px 30px 26px' }}>
              <div style={{ fontFamily: MONO, fontSize: 22, color: B.mint, letterSpacing: '0.06em' }}>A LEITURA</div>
              <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 44 : 42, color: B.text, letterSpacing: '-0.025em', lineHeight: 1.1, marginTop: 8 }}>Tuberculose pós-primária</div>
              <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: V ? 29 : 28, color: B.muted, lineHeight: 1.35, marginTop: 8 }}>Consolidação com cavidades no lobo superior direito: colher escarro.</div>
            </div>
          </Vidro>
        </div>
      )}
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 10 · pré-check do período
const ITENS_PC = ['Traqueia', 'Brônquio principal direito', 'Lobo médio do pulmão direito', 'Diafragma'];
function Precheck({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const prog = ramp(fr, 6, dur - 6, 0, 1, Easing.inOut(Easing.cubic));
  const q = mola(fr, 0);
  const R = V ? 210 : 200, C = 2 * Math.PI * R;
  const periodo = 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
      <div style={{ textAlign: 'center', marginBottom: V ? 40 : 30, opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - q) * 40}px)` }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 104 : 96, letterSpacing: '-0.045em', lineHeight: 1, ...gradTxt(GRAD) }}>Pré-check</div>
        <div style={{ fontFamily: DISP, fontWeight: 700, fontSize: V ? 48 : 44, color: B.muted, marginTop: 10 }}>o que cai no seu período</div>
      </div>
      <div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: V ? 40 : 80 }}>
        <div style={{ position: 'relative', width: R * 2 + 60, height: R * 2 + 60 }}>
          <svg width={R * 2 + 60} height={R * 2 + 60} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={R + 30} cy={R + 30} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="26" />
            <defs><linearGradient id="anelPc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={B.mint} /><stop offset="1" stopColor={B.blue} /></linearGradient></defs>
            <circle cx={R + 30} cy={R + 30} r={R} fill="none" stroke="url(#anelPc)" strokeWidth="26" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} style={{ filter: `drop-shadow(0 0 16px ${B.mint})` }} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <div>
              <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 120 : 110, color: B.text, letterSpacing: '-0.05em', lineHeight: 1 }}>{Math.round(prog * 100)}%</div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                {[1, 2, 3, 4, 5].map((p, i) => <div key={p} style={{ width: 54, height: 54, borderRadius: 16, display: 'grid', placeItems: 'center', fontFamily: DISP, fontWeight: 800, fontSize: 24,
                  background: i === periodo ? GRAD_ICON : 'rgba(255,255,255,0.08)', color: i === periodo ? B.ink : B.muted, transform: `scale(${i === periodo ? 1.12 : 1})` }}>{p}º</div>)}
              </div>
            </div>
          </div>
        </div>
        <Vidro fr={fr} raio={28} style={{ width: V ? 820 : 760 }}>
          <div style={{ padding: '24px 30px' }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: B.rosa, letterSpacing: '0.06em' }}>AULA 1 · VIAS AÉREAS E PULMÕES</div>
            {ITENS_PC.map((t, i) => {
              const k = 8 + i * 12;
              const feito = ramp(fr, k, k + 8, 0, 1, OUT2);
              return (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 16, padding: '12px 16px', borderRadius: 18, background: feito > 0.5 ? 'rgba(125,225,196,0.1)' : 'transparent', border: `1.5px solid ${feito > 0.5 ? B.mint + '66' : 'rgba(255,255,255,0.08)'}` }}>
                  <div style={{ width: 46, height: 46, borderRadius: 999, flex: 'none', display: 'grid', placeItems: 'center', background: feito > 0.1 ? B.mint : 'transparent', border: `2.5px solid ${feito > 0.1 ? B.mint : 'rgba(255,255,255,0.3)'}`, transform: `scale(${1 + 0.2 * Math.sin(feito * Math.PI)})` }}>
                    <Icone nome="check" size={28} traco={3.2} desenho={feito} />
                  </div>
                  <div style={{ fontFamily: BODY, fontWeight: 650, fontSize: V ? 34 : 32, color: B.text }}>{t}</div>
                  <div style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: 20, color: B.muted, opacity: feito }}>{['3D', 'TC', '3D', 'TC'][i]}</div>
                </div>
              );
            })}
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 11 · questões (fundo azul sólido)
function Questoes({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kS = f(quando(10, 'simulado') - t0) - 4, kR = f(quando(10, 'rel') - t0);
  const qR = mola(fr, kS, { damping: 14, stiffness: 140 });
  const seg = 600 - Math.floor(Math.max(0, fr - kS) / FPS * 7); // relógio correndo (acelerado)
  const mm = String(Math.floor(seg / 60)).padStart(2, '0'), ss = String(seg % 60).padStart(2, '0');
  const giro = (Math.max(0, fr - kS) / FPS) * 7 / 600;
  const R = V ? 150 : 140, C = 2 * Math.PI * R;
  return (
    <AbsoluteFill>
      <Solido cor="azul" fr={fr} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
        <div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: V ? 30 : 90 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 340 : 320, letterSpacing: '-0.065em', lineHeight: 0.95, color: B.ink }}><Rolo txt="810" fr={fr} k={2} cor={B.ink} dur={18} /></div>
            <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 86 : 80, color: B.ink, letterSpacing: '-0.035em' }}><Letras txt="questões" fr={fr} k={f(quando(10, 'quest') - t0) - 2} passo={0.8} cor={B.ink} sobe={40} /></div>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 18 }}>
              {['de treino', 'simulado'].map((t, i) => {
                const q = mola(fr, f(quando(10, i ? 'simulado' : 'treino') - t0) - 2, { damping: 12, stiffness: 170 });
                return <div key={t} style={{ padding: '12px 28px', borderRadius: 999, background: B.ink, color: B.mint, fontFamily: DISP, fontWeight: 800, fontSize: 40, opacity: q, transform: `scale(${0.6 + 0.4 * q})` }}>{t}</div>;
              })}
            </div>
          </div>
          <div style={{ position: 'relative', width: R * 2 + 70, height: R * 2 + 70, opacity: Math.min(1, qR * 1.5), transform: `scale(${0.5 + 0.5 * qR}) rotate(${(1 - qR) * -30}deg)` }}>
            <div style={{ position: 'absolute', left: R + 35 - 30, top: -6, width: 60, height: 34, borderRadius: 10, background: B.ink }} />
            <svg width={R * 2 + 70} height={R * 2 + 70} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={R + 35} cy={R + 35} r={R + 20} fill={B.ink} />
              <circle cx={R + 35} cy={R + 35} r={R} fill="none" stroke="rgba(125,225,196,0.18)" strokeWidth="18" />
              <circle cx={R + 35} cy={R + 35} r={R} fill="none" stroke={B.mint} strokeWidth="18" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * giro} />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: V ? 76 : 70, color: B.text }}>{mm}:{ss}</div>
                <div style={{ fontFamily: DISP, fontWeight: 700, fontSize: 28, color: B.mint, marginTop: 4, opacity: ramp(fr, kR, kR + 8, 0, 1) }}>com relógio</div>
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 12 · tratados do monitor
const CAPAS = [1, 2, 3, 4, 5].flatMap(p => [1, 2, 3, 4].map(i => `p${p}-capa${i}`));
const VOL3 = [['p3-capa2', 'Imagem', '58 p.', B.ciano], ['p3-capa3', 'Anatomopatologia', '109 p.', B.lilas], ['p3-capa1', 'Tratado Integrado', '118 p.', B.mint], ['p3-capa4', 'Caderno de Prova', '47 p.', B.ambar]];
function Tratados({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kV = f(quando(11, 'volume') - t0) - 4, kM = f(quando(11, 'marca') - t0) - 6;
  const junta = ramp(fr, kV - 6, kV + 10, 0, 1, EXPO);
  const cw = V ? 300 : 270, ch = cw * 522 / 370;
  const cx = W / 2, cy = V ? 780 : H / 2 + 40;
  const sweep = ramp(fr, kM, kM + 26, -0.2, 1.2, OUT2);
  const q = mola(fr, 0);
  const finais = V ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [a * (cw / 2 + 14), b * (ch / 2 + 50)]) : [-1.5, -0.5, 0.5, 1.5].map(a => [a * (cw + 40), 0]);
  return (
    <AbsoluteFill style={saida(fr, dur)}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 130 : 40, textAlign: 'center', opacity: Math.min(1, q * 1.4) }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 92 : 84, letterSpacing: '-0.045em', lineHeight: 1, color: B.text }}>Tratados <span style={gradTxt(GRAD)}>do monitor</span></div>
        <div style={{ fontFamily: DISP, fontWeight: 700, fontSize: V ? 44 : 40, color: B.muted, marginTop: 12 }}>um volume por laboratório · 38 PDFs</div>
      </div>
      {/* leque com as 20 capas, depois os 4 volumes do 3º */}
      {CAPAS.map((c, i) => {
        const vol = VOL3.findIndex(v => v[0] === c);
        const qq = mola(fr, 2 + i * 1.1, { damping: 15, stiffness: 110 });
        const ang = (i - 9.5) * 6.4;
        const leque = { x: Math.sin(ang * Math.PI / 180) * (V ? 400 : 560), y: -Math.cos(ang * Math.PI / 180) * (V ? 400 : 560) + (V ? 400 : 560) + (V ? -60 : -40), r: ang };
        let x = leque.x, y = leque.y, r = leque.r, s = 0.62, op = qq;
        if (vol >= 0) { x += (finais[vol][0] - x) * junta; y += (finais[vol][1] - y) * junta; r *= 1 - junta; s += (1 - s) * junta; }
        else { op *= 1 - junta; y += junta * 300; }
        if (op <= 0.01) return null;
        return (
          <div key={c} style={{ position: 'absolute', left: cx - cw / 2, top: cy - ch / 2, width: cw, height: ch, zIndex: vol >= 0 ? 2 : 1, opacity: Math.min(1, op * 1.4),
            transform: `translate(${x}px, ${y + (1 - qq) * 400}px) rotate(${r}deg) scale(${s})` }}>
            <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden', boxShadow: '0 30px 60px -20px #000, 0 0 0 1px rgba(255,255,255,0.08)' }}>
              <Img src={A(`atlas/${c}.webp`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {vol >= 0 && fr >= kM && (
                <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(0 0, ${sweep * 140}% 0, ${sweep * 140 - 40}% 100%, 0 100%)` }}>
                  <div style={{ position: 'absolute', left: '-30%', top: '-10%', width: '160%', height: '120%', transform: 'rotate(-32deg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', alignItems: 'center' }}>
                    {[0, 1, 2, 3, 4].map(j => <div key={j} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 17, color: 'rgba(9,17,29,0.38)', whiteSpace: 'nowrap', letterSpacing: '0.06em' }}>SEU NOME · seu@email · SEU NOME</div>)}
                  </div>
                </div>
              )}
            </div>
            {vol >= 0 && junta > 0.6 && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: -46, textAlign: 'center', fontFamily: DISP, fontWeight: 800, fontSize: 22, whiteSpace: 'nowrap', color: VOL3[vol][3], opacity: ramp(junta, 0.6, 1, 0, 1, Easing.linear) }}>
                {VOL3[vol][1]} <span style={{ color: B.muted, fontWeight: 600 }}>· {VOL3[vol][2]}</span>
              </div>
            )}
          </div>
        );
      })}
      {fr >= kM && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: V ? 1330 : 860, display: 'flex', justifyContent: 'center', zIndex: 3 }}>
          <Pilula fr={fr} k={kM + 4} txt="com a sua marca d'água" icone="drop" cor={B.mint} />
        </div>
      )}
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 13 · preço (fundo menta sólido)
function Preco({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kP = f(quando(12, '11') - t0) - 3;
  const onda = ramp(fr, kP, kP + 26, 0, 1, EXPO);
  const q = mola(fr, 2);
  return (
    <AbsoluteFill>
      <Solido cor="mint" fr={fr} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
        {fr >= kP && <div style={{ position: 'absolute', width: 900, height: 900, borderRadius: '50%', border: `6px solid ${B.ink}`, opacity: (1 - onda) * 0.5, transform: `scale(${0.2 + 1.3 * onda})` }} />}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 92 : 84, color: B.ink, letterSpacing: '-0.04em', opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 40}px)` }}>Tudo isso por</div>
          <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 300 : 300, color: B.ink, letterSpacing: '-0.06em', lineHeight: 1, marginTop: 10, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '0.36em', verticalAlign: '0.9em', marginRight: 14, opacity: fr >= kP ? 1 : 0 }}>R$</span>
            {fr >= kP && <Rolo txt="11,90" fr={fr} k={kP} cor={B.ink} dur={14} direto />}
          </div>
          <div style={{ display: 'inline-block', marginTop: 24, padding: '14px 34px', borderRadius: 999, background: B.ink, color: B.mint, fontFamily: DISP, fontWeight: 800, fontSize: V ? 44 : 40, opacity: ramp(fr, kP + 10, kP + 18, 0, 1) }}>por período · pagamento único</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 14 · com o pacote
function Combo({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const kM = f(quando(13, 'mais') - t0) - 6;
  const caixa = (k, cima, valor, cor, destaque) => {
    const q = mola(fr, k, { damping: 13, stiffness: 150 });
    return (
      <div style={{ opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 60}px) scale(${0.8 + 0.2 * q})` }}>
        <Vidro fr={fr} raio={30} borda={destaque}>
          <div style={{ padding: V ? '24px 40px' : '26px 40px', textAlign: 'center', minWidth: V ? 620 : 420, background: destaque ? 'linear-gradient(160deg, rgba(125,225,196,0.18), transparent)' : 'none' }}>
            <div style={{ fontFamily: DISP, fontWeight: 700, fontSize: 34, color: B.muted }}>{cima}</div>
            <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: destaque ? 110 : 74, letterSpacing: '-0.045em', lineHeight: 1.05, ...(destaque ? gradTxt(GRAD) : { color: cor }) }}>{valor}</div>
          </div>
        </Vidro>
      </div>
    );
  };
  const sinal = (txt, k) => { const q = mola(fr, k, { damping: 12, stiffness: 180 }); return <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: 80, color: B.mint, opacity: q, transform: `scale(${q})` }}>{txt}</div>; };
  const qSelo = mola(fr, kM + 6, { damping: 9, stiffness: 200, mass: 0.6 });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', ...AREA(fmt), ...saida(fr, dur) }}>
      <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 84 : 78, color: B.text, letterSpacing: '-0.04em', marginBottom: V ? 40 : 50, textAlign: 'center', lineHeight: 1.05 }}>
        <Letras txt="Junto com o pacote," fr={fr} k={0} passo={0.6} cor={B.text} sobe={40} /><br /><span><Letras txt="sai mais em conta" fr={fr} k={f(quando(13, 'sai') - t0) - 2} passo={0.6} grad={GRAD} sobe={40} /></span>
      </div>
      <div style={{ display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: V ? 10 : 30 }}>
        {caixa(8, 'Pacote Fabriq Quest', 'R$ 23,99', B.text)}
        {sinal('+', 14)}
        {caixa(18, 'Multiestações', <span>R$ 9,90 <span style={{ fontSize: '0.5em', color: B.muted, textDecoration: 'line-through', fontWeight: 700 }}>11,90</span></span>, B.text)}
        {sinal('=', kM - 4)}
        <div style={{ position: 'relative' }}>
          {caixa(kM, 'Os dois juntos', 'R$ 33,89', B.mint, true)}
          <div style={{ position: 'absolute', right: -30, top: -34, padding: '12px 24px', borderRadius: 999, background: B.ambar, color: B.ink, fontFamily: DISP, fontWeight: 800, fontSize: 34,
            transform: `rotate(${8 + (1 - qSelo) * 30}deg) scale(${qSelo})`, boxShadow: '0 14px 30px -8px rgba(246,185,59,0.7)' }}>R$ 2 a menos</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- 15 · fim
function Final({ fmt, W, H, t0, dur }) {
  const fr = useCurrentFrame();
  const V = fmt === 'v';
  const q = ramp(fr, 2, 22, 0, 1, EXPO);
  const q2 = mola(fr, 10);
  const kC = f(quando(14, 'no') - t0) + 6;
  const qc = mola(fr, kC, { damping: 11, stiffness: 160 });
  const anel = ramp(fr, 0, 34, 0, 1, EXPO);
  const pulso = fr > kC + 14 ? 1 + 0.03 * Math.sin((fr - kC - 14) / FPS * Math.PI * 2 * 0.9) : 1;
  const ciclo = (fr - kC - 14) % 45;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', border: `2px solid ${B.mint}`, opacity: (1 - anel) * 0.6, transform: `scale(${0.4 + 0.8 * anel})` }} />
      <div style={{ textAlign: 'center', transform: `translateY(${V ? -40 : 0}px)` }}>
        <div style={{ fontFamily: DISP, fontWeight: 800, fontSize: V ? 150 : 150, letterSpacing: '-0.055em', lineHeight: 1, clipPath: `inset(-10% ${(1 - q) * 100}% -10% 0)`, ...gradTxt(GRAD), filter: `drop-shadow(0 0 30px ${B.mint}44)` }}>Multiestações</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 30 }}>
          {[1, 2, 3, 4, 5].map((p, i) => { const qq = mola(fr, 12 + i * 3, { damping: 11, stiffness: 180 }); return <div key={p} style={{ width: 92, height: 92, borderRadius: 26, display: 'grid', placeItems: 'center', background: 'rgba(125,225,196,0.12)', border: `2px solid ${B.mint}66`, fontFamily: DISP, fontWeight: 800, fontSize: 40, color: B.text, transform: `scale(${qq})` }}>{p}º</div>; })}
        </div>
        <div style={{ marginTop: 50, opacity: Math.min(1, q2 * 1.5), transform: `translateY(${(1 - q2) * 30}px)` }}>
          <Img src={staticFile('brand/logo-dark.svg')} style={{ width: V ? 560 : 520, height: 'auto' }} />
        </div>
        <div style={{ marginTop: 50, display: 'flex', justifyContent: 'center', opacity: Math.min(1, qc * 1.5), transform: `scale(${(0.8 + 0.2 * qc) * pulso})` }}>
          <div style={{ position: 'relative', overflow: 'hidden', background: GRAD_ICON, color: B.ink, fontFamily: DISP, fontWeight: 800, fontSize: V ? 54 : 50, padding: '24px 56px', borderRadius: 999, boxShadow: `0 24px 80px -14px ${B.mint}cc`, letterSpacing: '-0.015em' }}>
            fabriqquest.com.br
            {fr > kC + 14 && <Reflexo fr={ciclo} k={0} dur={20} />}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// ---------------------------------------------------------------- legenda (palavra a palavra, em blocos curtos)
const CORRIGE = { 'Giri,': 'Gire,', 'Acha': 'Ache', 'FabryQuest.': 'Fabriq Quest.', 'Quest,': 'Quest:', 'Atlas,': 'atlas,', '700': '700', 'reais.': 'reais:' };
const PALAVRAS = (() => {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    let { w, s, e } = P[i];
    const nx = P[i + 1];
    if (nx && (/^-/.test(nx.w) || /^,\d/.test(nx.w) || /^'/.test(nx.w) || (w === 'Multi' && nx.w.startsWith('esta')) || (w === 'd' && nx.w.startsWith("'")))) { w = w + nx.w; e = nx.e; i++; }
    w = CORRIGE[w] || w;
    if (w === 'Multiestações,') w = 'Multiestações,';
    out.push({ w, s, e });
  }
  return out;
})();
const BLOCOS = (() => {
  const bl = []; let cur = [];
  const fim = w => /[.,:!?]$/.test(w.w);
  PALAVRAS.forEach((p, i) => {
    cur.push(p);
    const txt = cur.map(x => x.w).join(' ');
    const prox = PALAVRAS[i + 1];
    const pausa = prox ? prox.s - p.e > 0.3 : true;
    if (cur.length >= 4 || txt.length > 22 || pausa || (fim(p) && cur.length >= 2)) { bl.push(cur); cur = []; }
  });
  if (cur.length) bl.push(cur);
  return bl.map(b => ({ pal: b, t: [b[0].s, b[b.length - 1].e + 0.12] }));
})();
function Legenda({ fmt, W, H }) {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const V = fmt === 'v';
  const b = BLOCOS.find(x => t >= x.t[0] - 0.04 && t < x.t[1]);
  if (!b) return null;
  const k0 = f(b.t[0]);
  const entra = mola(fr, k0 - 1, { damping: 16, stiffness: 220 });
  const fs = V ? 54 : 46;
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: V ? 1450 : 968, display: 'flex', justifyContent: 'center', opacity: Math.min(1, entra * 1.5), transform: `translateY(${(1 - entra) * 18}px)` }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 6px', padding: '10px 18px', borderRadius: 24, background: 'rgba(6,12,22,0.72)', border: '1.5px solid rgba(234,242,249,0.1)', boxShadow: '0 18px 50px -16px rgba(0,0,0,0.9)' }}>
        {b.pal.map((p, i) => {
          const on = t >= p.s && t < (b.pal[i + 1] ? b.pal[i + 1].s : b.t[1]);
          const dita = t >= p.s;
          const qa = on ? ramp(fr, f(p.s) - 1, f(p.s) + 3, 0, 1) : 0;
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block', fontFamily: DISP, fontWeight: 800, fontSize: fs, lineHeight: 1.18, padding: '0 10px', letterSpacing: '-0.02em', transform: `scale(${1 + 0.05 * qa})` }}>
              <span style={{ position: 'absolute', inset: '3px 0', borderRadius: 14, background: B.mint, opacity: qa }} />
              <span style={{ position: 'relative', color: on ? B.ink : dita ? B.text : 'rgba(234,242,249,0.45)' }}>{p.w}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- transições: faixa de luz no corte
function Cortes({ W, H }) {
  const fr = useCurrentFrame();
  return CENAS.slice(1).map(([id, t]) => {
    const k = f(t);
    if (fr < k - 5 || fr > k + 7) return null;
    const p = ramp(fr, k - 5, k + 7, 0, 1, Easing.inOut(Easing.cubic));
    const L = Math.hypot(W, H);
    return (
      <div key={id} style={{ position: 'absolute', left: W / 2 - L, top: H / 2 - L * 0.12, width: L * 2, height: L * 0.24, transform: `rotate(-24deg) translateX(${(p - 0.5) * L * 1.6}px)`,
        background: `linear-gradient(90deg, transparent, ${B.mint}00 20%, ${B.mint}88 46%, #ffffffcc 50%, ${B.blue}88 54%, transparent 80%)`, filter: 'blur(18px)', mixBlendMode: 'screen', pointerEvents: 'none' }} />
    );
  });
}
function Progresso({ W, V }) {
  const fr = useCurrentFrame();
  const p = fr / f(TOTAL_S);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: V ? 8 : 6, background: 'rgba(255,255,255,0.06)' }}>
      <div style={{ width: W * p, height: '100%', background: GRAD, boxShadow: `0 0 18px ${B.mint}aa` }} />
    </div>
  );
}

const COMP = { gancho: Gancho, marca: Marca, labs: Labs, atlas: Atlas, estacao: Estacao, bancada: Bancada, corpo: Corpo, tc: Tomo, casos: Casos, precheck: Precheck, questoes: Questoes, tratados: Tratados, preco: Preco, combo: Combo, final: Final };

export const MultiAd = ({ fmt = 'v', legenda = true }) => {
  const V = fmt === 'v';
  const W = V ? 1080 : 1920, H = V ? 1920 : 1080;
  return (
    <AbsoluteFill style={{ background: B.ink, fontFamily: BODY }}>
      <Fundo W={W} H={H} />
      {CENAS.map(([id, a, b]) => {
        const C = COMP[id];
        const dur = f(b) - f(a);
        return (
          <Sequence key={id} from={f(a)} durationInFrames={dur} name={id}>
            <C fmt={fmt} W={W} H={H} t0={a} dur={dur} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 62%, rgba(4,8,15,0.45) 100%)', pointerEvents: 'none' }} />
      <Cortes W={W} H={H} />
      {legenda && <Legenda fmt={fmt} W={W} H={H} />}
      <Grao />
      <Progresso W={W} V={V} />
    </AbsoluteFill>
  );
};
export const multiFrames = () => f(TOTAL_S);
