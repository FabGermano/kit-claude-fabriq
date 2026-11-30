import React from 'react';
import { AbsoluteFill, Sequence, OffthreadVideo, Img, staticFile, useCurrentFrame, interpolate, Easing, spring } from 'remotion';
import plan from '../plan30.json';

// Anúncio Fabriq Quest. Tudo o que é tempo vem de plan30.json (capture/plan30.cjs);
// o gosto (cores, tipografia, motion) vem de perfil/perfil.md.
// v8 (05/11/2026): camada gráfica moderna — fundo vivo (aurora + grade + grão), tela flutuante com entrada 3D,
// vidro com borda em degradê, legenda karaokê, tipografia cinética, contador segmentado e preço com dígitos rolando.
const FPS = plan.fps;
const B = { ...plan.brand, ink2: '#060c16', glow: '#9ff0d8' };
const f = s => Math.round(s * FPS);
const DISPLAY = '"Inter Display","Inter",Arial,sans-serif';
const MONO = '"DejaVu Sans Mono",monospace';
const GRAD = `linear-gradient(100deg, ${B.mint} 0%, #8fe3ff 55%, ${B.violet} 100%)`;
const GRAD_ICON = `linear-gradient(135deg, ${B.mint} 0%, ${B.mint2} 45%, ${B.blue} 100%)`;

const OUT3 = Easing.bezier(0.215, 0.61, 0.355, 1);   // power3.out
const IN3 = Easing.bezier(0.55, 0.055, 0.675, 0.19);  // power3.in
const OUT2 = Easing.bezier(0.25, 0.46, 0.45, 0.94);   // power2.out
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);          // expo.out
const PUNCH = new Set(['busca', 'alternativa', 'confirmar', 'ecg', 'autoria', 'saudacao', 'lista-provas', 'enunciado', 'enunciado2', 'sugestao', 'alternativa-errada', 'erradas', 'simulado']);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ramp = (fr, a, b, from, to, easing = OUT3) => interpolate(fr, [a, b], [from, to], { ...clamp, easing });
const mola = (fr, k, cfg = {}) => fr < k ? 0 : spring({ frame: fr - k, fps: FPS, config: { damping: 15, stiffness: 140, mass: 0.7, ...cfg } });

// Medidas por formato: vertical (celular) e horizontal. tela = escala da janela flutuante.
const L = {
  v: { pad: 64, top: 168, card: 1, cap: 60, capY: 1440, capW: 980, hook: 148, price: 236, logo: 740, items: 46, tela: 0.935, raio: 46 },
  h: { pad: 72, top: 64, card: 0.86, cap: 54, capY: 880, capW: 1500, hook: 200, price: 220, logo: 800, items: 38, tela: 0.93, raio: 30 },
};

// Entrada com mola e saída (~8 f, power3.in) de um elemento gráfico.
function inOut(fr, start, end) {
  const p = mola(fr, start);
  const out = ramp(fr, end - 8, end, 0, 1, IN3);
  return { p, out, visible: fr >= start && fr <= end };
}

// ---------- fundo vivo: aurora em três cores, grade de pontos e grão
const GRAO = `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>')}")`;
function Fundo({ W, H }) {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const blob = (cor, x, y, r, fx, fy, a) => (
    <div style={{ position: 'absolute', left: x + Math.sin(t * fx) * W * 0.08 - r, top: y + Math.cos(t * fy) * H * 0.06 - r, width: r * 2, height: r * 2,
      borderRadius: '50%', background: `radial-gradient(circle, ${cor} 0%, transparent 68%)`, opacity: a }} />
  );
  const R = Math.max(W, H);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 0%, #0d1b2b 0%, ${B.ink} 55%, ${B.ink2} 100%)`, overflow: 'hidden' }}>
      {blob(B.mint, W * 0.2, H * 0.18, R * 0.42, 0.31, 0.23, 0.30)}
      {blob(B.blue, W * 0.85, H * 0.45, R * 0.40, 0.27, 0.35, 0.24)}
      {blob(B.violet, W * 0.35, H * 0.88, R * 0.38, 0.22, 0.29, 0.22)}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(234,242,249,0.16) 1.2px, transparent 1.6px)', backgroundSize: '34px 34px',
        backgroundPosition: `0 ${(fr * 0.6) % 34}px`, WebkitMaskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)', maskImage: 'radial-gradient(70% 60% at 50% 45%, #000 20%, transparent 85%)' }} />
    </AbsoluteFill>
  );
}
function Grao() {
  const fr = useCurrentFrame();
  const j = Math.floor(fr / 2);
  return <AbsoluteFill style={{ backgroundImage: GRAO, backgroundPosition: `${(j * 73) % 240}px ${(j * 151) % 240}px`, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none' }} />;
}
// Barra de progresso do anúncio (topo), em degradê.
function Progresso({ W, fmt }) {
  const fr = useCurrentFrame();
  const p = fr / f(plan.total);
  const h = fmt === 'v' ? 8 : 6;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: h, background: 'rgba(255,255,255,0.06)' }}>
      <div style={{ width: W * p, height: h, background: GRAD, boxShadow: `0 0 18px ${B.mint}aa` }} />
    </div>
  );
}

// ---------- câmera virtual: aproximação lenta + punch, foco puxado para o centro sem mostrar borda
function Camera({ cena, W, H, children }) {
  const fr = useCurrentFrame();
  const dur = f(cena.t[1] - cena.t[0]);
  const ancora = (cena.cam && cena.eventos.find(e => e.label === cena.cam && e.x != null))
    || cena.eventos.find(e => e.label === cena.anchor[0] && e.x != null)
    || cena.eventos.filter(e => e.x != null).pop();
  const o = cena.camXY || (ancora ? [ancora.x, ancora.y] : [W / 2, H / 2]);
  let s = 1 + 0.05 * ramp(fr, 0, dur, 0, 1, Easing.linear);
  for (const e of cena.eventos) {
    if (e.x == null || cena.blur || !PUNCH.has(e.label)) continue;
    const k = f(e.at - cena.t[0]);
    const amp = cena.id === 'ecg' && e.label === 'ecg' ? 0.2 : 0.1;
    s += amp * ramp(fr, k, k + 12, 0, 1, EXPO);
  }
  s = Math.min(s, 1.32);
  const centro = ramp(fr, 0, 18, 0.35, 1, OUT2);
  const tx = Math.min(0, Math.max(W - W * s, W / 2 - o[0] * s * centro - (1 - centro) * o[0] * (s - 1)));
  const ty = Math.min(0, Math.max(H - H * s, H / 2 - o[1] * s * centro - (1 - centro) * o[1] * (s - 1)));
  return <AbsoluteFill style={{ transform: `translate(${tx}px,${ty}px) scale(${s})`, transformOrigin: '0 0' }}>{children}</AbsoluteFill>;
}

// Toque: dois anéis e um ponto de luz no ponto tocado.
function Toques({ cena }) {
  const fr = useCurrentFrame();
  return cena.eventos.filter(e => e.type === 'tap').map((e, i) => {
    const k = f(e.at - cena.t[0]);
    if (fr < k - 4 || fr > k + 22) return null;
    const pre = ramp(fr, k - 4, k, 0, 1, OUT2);
    const p = ramp(fr, k, k + 18, 0, 1, EXPO);
    const p2 = ramp(fr, k + 4, k + 22, 0, 1, EXPO);
    const anel = (r, a, w) => <div style={{ position: 'absolute', left: e.x - r, top: e.y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${w}px solid ${B.glow}`, opacity: a, boxShadow: `0 0 24px ${B.mint}99, inset 0 0 18px ${B.mint}55` }} />;
    const dot = 30 * (fr < k ? pre : 1 - p * 0.6);
    return (
      <React.Fragment key={i}>
        {anel(28 + 80 * p, (1 - p) * 0.95, 4)}
        {anel(20 + 120 * p2, (1 - p2) * 0.5, 2)}
        <div style={{ position: 'absolute', left: e.x - dot, top: e.y - dot, width: dot * 2, height: dot * 2, borderRadius: '50%',
          background: `radial-gradient(circle, #ffffff 0%, ${B.mint} 45%, transparent 72%)`, opacity: fr < k ? pre : 1 - p }} />
      </React.Fragment>
    );
  });
}

// Tela flutuante: a gravação numa janela arredondada com borda em degradê, sombra e reflexo.
// Entradas: ramp (inclina em 3D e sobe), settle (assenta com leve escala), flash (revela num círculo a partir do centro).
function Tela({ cena, fmt, W, H, children }) {
  const fr = useCurrentFrame();
  const m = L[fmt];
  const s = m.tela, w = W * s, h = H * s, x = (W - w) / 2, y = (H - h) / 2 + (fmt === 'v' ? 8 : 6);
  const p = mola(fr, 0, { damping: 18, stiffness: 120 });
  let tf = '', clip = 'none', blur = 0;
  if (cena.enter === 'ramp') { tf = `translateY(${(1 - p) * 14}%) rotateX(${(1 - p) * 16}deg) scale(${0.94 + 0.06 * p})`; blur = (1 - p) * 10; }
  else if (cena.enter === 'settle') { tf = `scale(${1.05 - 0.05 * p})`; blur = (1 - ramp(fr, 0, 8, 0, 1)) * 6; }
  else if (cena.enter === 'flash') { const r = ramp(fr, 0, 12, 8, 150, EXPO); clip = `circle(${r}% at 50% 50%)`; }
  const brilho = ramp(fr, 3, 22, -0.4, 1.4, OUT2); // reflexo que atravessa a janela na entrada
  const flutua = Math.sin(fr / FPS * 1.4) * (fmt === 'v' ? 4 : 3);
  return (
    <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: '50% 40%' }}>
      <div style={{ position: 'absolute', left: x, top: y + flutua, width: w, height: h, transform: tf, transformOrigin: '50% 100%', filter: blur > 0.2 ? `blur(${blur}px)` : 'none', clipPath: clip }}>
        <div style={{ position: 'absolute', inset: -2, borderRadius: m.raio + 2, background: `linear-gradient(140deg, ${B.mint}cc, ${B.blue}55 40%, ${B.violet}77 75%, ${B.mint}55)`,
          boxShadow: `0 50px 120px -30px rgba(0,0,0,0.85), 0 0 90px -20px ${B.mint}55` }} />
        <div style={{ position: 'absolute', inset: 0, borderRadius: m.raio, overflow: 'hidden', background: B.ink }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${s})`, transformOrigin: '0 0' }}>{children}</div>
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${(brilho - 0.18) * 100}%, rgba(255,255,255,0.16) ${brilho * 100}%, transparent ${(brilho + 0.18) * 100}%)` }} />
          <div style={{ position: 'absolute', inset: 0, borderRadius: m.raio, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 -120px 160px -80px rgba(4,8,15,0.55)' }} />
        </div>
      </div>
      {cena.enter === 'flash' && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${B.glow}66, transparent 60%)`, opacity: ramp(fr, 0, 10, 0.9, 0, OUT2) }} />}
    </AbsoluteFill>
  );
}

// ---------- elementos gráficos: vidro com borda em degradê, ícone em degradê, rótulo digitado
const Icone = ({ nome, size, cor = B.ink, traco = 2.6, desenho = 1 }) => {
  const p = { list: 'M5 7h14M5 12h14M5 17h9', zoom: 'M11 5a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM20 20l-4.5-4.5M11 8v6M8 11h6', book: 'M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-6M19 5v12h-6', check: 'M5 12.5l4.5 4.5L19 7', clock: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 8v4.5l3 2', pulse: 'M3 12h4l2.2-5.5 4.2 11 2.4-5.5H21', bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.4c.8.8 1 1.6 1 2.6h6c0-1 .2-1.8 1-2.6A6 6 0 0 0 12 3z' }[nome];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round">
      <path d={p} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - desenho} />
    </svg>
  );
};

// Caixa de vidro com borda em degradê que gira devagar.
function Vidro({ u, fr, style, children, raio = 26 }) {
  const ang = (fr * 2.2) % 360;
  return (
    <div style={{ position: 'relative', borderRadius: raio * u, padding: 2 * u, background: `conic-gradient(from ${ang}deg, ${B.mint}, ${B.blue}88, ${B.violet}99, ${B.mint}33, ${B.mint})`,
      boxShadow: `0 ${30 * u}px ${70 * u}px -${24 * u}px rgba(0,0,0,0.85), 0 0 ${50 * u}px -${18 * u}px ${B.mint}88`, ...style }}>
      <div style={{ position: 'relative', borderRadius: (raio - 2) * u, background: 'linear-gradient(160deg, rgba(22,38,56,0.92), rgba(10,19,31,0.94))', backdropFilter: 'blur(18px)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.07), transparent 40%)' }} />
        {children}
      </div>
    </div>
  );
}
// Reflexo que passa uma vez sobre um elemento.
const Reflexo = ({ fr, k, dur = 18 }) => {
  const b = ramp(fr, k, k + dur, -0.3, 1.3, OUT2);
  if (b <= -0.3 || b >= 1.3) return null;
  return <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${(b - 0.15) * 100}%, rgba(255,255,255,0.22) ${b * 100}%, transparent ${(b + 0.15) * 100}%)`, pointerEvents: 'none' }} />;
};
// Texto digitado com cursor.
const Digitado = ({ txt, fr, k, cps = 38 }) => {
  const n = Math.max(0, Math.min(txt.length, Math.floor((fr - k) / FPS * cps)));
  const cursor = n < txt.length || Math.floor((fr - k) / 8) % 2 === 0;
  return <>{txt.slice(0, n)}<span style={{ opacity: cursor ? 1 : 0, color: B.mint }}>▍</span></>;
};
const IconeBloco = ({ nome, u, fr, k, size = 92 }) => {
  const q = mola(fr, k + 2, { damping: 11, stiffness: 160 });
  return (
    <div style={{ position: 'relative', width: size * u, height: size * u, borderRadius: 22 * u, background: GRAD_ICON, display: 'grid', placeItems: 'center', flex: 'none',
      boxShadow: `0 10px 30px -8px ${B.mint}aa, inset 0 1px 0 rgba(255,255,255,0.45)`, transform: `scale(${0.5 + 0.5 * q}) rotate(${(1 - q) * -18}deg)` }}>
      <Icone nome={nome} size={size * 0.58 * u} desenho={ramp(fr, k + 4, k + 16, 0, 1, OUT2)} />
    </div>
  );
};

function Cartao({ c, fmt, W, fim }) {
  const fr = useCurrentFrame();
  const m = L[fmt], u = m.card;
  const k = f(c.at);
  const { p, out, visible } = inOut(fr, k, fim);
  if (!visible) return null;
  const x = fmt === 'v' ? m.pad : W - m.pad - 740 * u;
  const top = c.pos === 'bottom' && fmt === 'v' ? 1110 : m.top;
  const tt = ramp(fr, k + 3, k + 14, 0, 1, EXPO);
  return (
    <div style={{ position: 'absolute', left: x, top, width: 740 * u, opacity: Math.min(1, p * 1.6) * (1 - out),
      transform: `translateX(${(1 - p) * -90 + out * -40}px) scale(${0.92 + 0.08 * p})`, filter: `blur(${(1 - Math.min(1, p)) * 10 + out * 6}px)` }}>
      <Vidro u={u} fr={fr}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 * u, padding: `${26 * u}px ${30 * u}px` }}>
          <IconeBloco nome={c.icon} u={u} fr={fr} k={k} />
          <div style={{ minWidth: 0 }}>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 850, fontSize: 50 * u, color: B.text, letterSpacing: '-0.025em', lineHeight: 1.06, transform: `translateY(${(1 - tt) * 105}%)` }}>{c.title}</div>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 24 * u, color: B.mint, marginTop: 10 * u, opacity: 0.95, whiteSpace: 'nowrap' }}><Digitado txt={c.label} fr={fr} k={k + 8} /></div>
          </div>
        </div>
        <Reflexo fr={fr} k={k + 12} />
      </Vidro>
    </div>
  );
}

// Selo em pílula degradê com faíscas na entrada.
function Selo({ c, fmt, W, fim }) {
  const fr = useCurrentFrame();
  const m = L[fmt], u = m.card;
  const k = f(c.at);
  if (fr < k || fr > fim) return null;
  const q = mola(fr, k, { damping: 10, stiffness: 180, mass: 0.6 });
  const out = ramp(fr, fim - 8, fim, 0, 1, IN3);
  const x = W - m.pad - 600 * u;
  const fa = ramp(fr, k + 2, k + 16, 0, 1, EXPO);
  return (
    <div style={{ position: 'absolute', left: x, top: m.top + 6 * u, width: 600 * u, display: 'flex', justifyContent: 'center', transform: `rotate(${-4 + (1 - q) * 10}deg) scale(${q * (1 - out)})`, opacity: 1 - out }}>
      <div style={{ position: 'relative' }}>
        {[...Array(8)].map((_, i) => {
          const a = (i / 8) * Math.PI * 2; const d = 60 + 120 * fa;
          return <div key={i} style={{ position: 'absolute', left: '50%', top: '50%', width: 26 * u, height: 5 * u, borderRadius: 4, background: i % 2 ? B.blue : B.glow,
            transform: `translate(-50%,-50%) translate(${Math.cos(a) * d * 2.2}px, ${Math.sin(a) * d}px) rotate(${a}rad)`, opacity: (1 - fa) * 0.95 }} />;
        })}
        <div style={{ position: 'relative', overflow: 'hidden', background: GRAD_ICON, color: B.ink, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46 * u, padding: `${16 * u}px ${34 * u}px`, borderRadius: 999, whiteSpace: 'nowrap',
          letterSpacing: '-0.015em', boxShadow: `0 20px 60px -10px ${B.mint}aa, inset 0 1px 0 rgba(255,255,255,0.5)`, display: 'flex', alignItems: 'center', gap: 16 * u }}>
          <Icone nome="check" size={46 * u} traco={3} desenho={ramp(fr, k + 3, k + 13, 0, 1, OUT2)} /> {c.text}
          <Reflexo fr={fr} k={k + 8} dur={16} />
        </div>
      </div>
    </div>
  );
}

function Checklist({ c, fmt, W, fim }) {
  const fr = useCurrentFrame();
  const m = L[fmt], u = m.card;
  const k = f(c.at);
  const { p, out, visible } = inOut(fr, k, fim);
  if (!visible) return null;
  const x = fmt === 'v' ? m.pad : W - m.pad - 740 * u;
  const top = fmt !== 'v' ? m.top : c.pos === 'bottom' ? 1020 : c.pos === 'rodape' ? 1590 : m.top;
  const ks = c.items.map((_, i) => c.itemsAt ? f(c.itemsAt[i]) : f(c.at + 0.25 + i * 0.18));
  const feitos = ks.filter(kk => fr >= kk + 6).length;
  return (
    <div style={{ position: 'absolute', left: x, top, width: 740 * u, opacity: Math.min(1, p * 1.6) * (1 - out),
      transform: `translateY(${(1 - p) * 60 + out * 20}px) scale(${0.94 + 0.06 * p})`, filter: `blur(${(1 - Math.min(1, p)) * 8}px)` }}>
      <Vidro u={u} fr={fr}>
        <div style={{ padding: `${26 * u}px ${32 * u}px ${22 * u}px` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: 23 * u, color: B.mint, marginBottom: 14 * u }}>
            <span><Digitado txt={`~/fabriq · ${c.title.toLowerCase()}`} fr={fr} k={k + 2} cps={46} /></span>
            <span style={{ color: B.muted }}>{feitos}/{c.items.length}</span>
          </div>
          <div style={{ height: 4 * u, borderRadius: 4, background: 'rgba(255,255,255,0.08)', marginBottom: 10 * u }}>
            <div style={{ height: '100%', width: `${(feitos / c.items.length) * 100}%`, borderRadius: 4, background: GRAD, boxShadow: `0 0 12px ${B.mint}` }} />
          </div>
          {c.items.map((it, i) => {
            const q = mola(fr, ks[i], { damping: 14, stiffness: 170 });
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20 * u, margin: `${12 * u}px 0`, opacity: Math.min(1, q * 1.5), transform: `translateX(${(1 - q) * 36}px)` }}>
                <div style={{ width: 50 * u, height: 50 * u, borderRadius: 14 * u, background: q > 0.05 ? GRAD_ICON : 'transparent', border: `2px solid ${B.mint}66`, display: 'grid', placeItems: 'center', flex: 'none',
                  transform: `scale(${0.6 + 0.4 * q})`, boxShadow: `0 0 20px -4px ${B.mint}99` }}>
                  <Icone nome="check" size={34 * u} traco={3} desenho={ramp(fr, ks[i] + 3, ks[i] + 12, 0, 1, OUT2)} />
                </div>
                <div style={{ fontFamily: DISPLAY, fontWeight: 760, fontSize: 43 * u, color: B.text, letterSpacing: '-0.015em' }}>{it}</div>
              </div>
            );
          })}
        </div>
      </Vidro>
    </div>
  );
}

// Contador: número grande com troca vertical e barra de 8 segmentos que acendem.
function Contador({ c, fmt, W, fim }) {
  const fr = useCurrentFrame();
  const m = L[fmt], u = m.card;
  const k = f(c.at);
  const { p, out, visible } = inOut(fr, k, fim);
  if (!visible) return null;
  const D = c.dur || 1.05;
  const pos = ramp(fr, k + 4, f(c.at + D), c.from, c.to, Easing.inOut(Easing.cubic));
  const n = Math.min(c.to, Math.floor(pos + 1e-6));
  const frac = pos - n;
  const x = fmt === 'v' ? m.pad : W - m.pad - 740 * u;
  const final = ramp(fr, f(c.at + D), f(c.at + D) + 10, 1.14, 1, OUT2);
  return (
    <div style={{ position: 'absolute', left: x, top: m.top, width: 740 * u, opacity: Math.min(1, p * 1.6) * (1 - out),
      transform: `translateX(${(1 - p) * -90}px) scale(${0.92 + 0.08 * p})`, filter: `blur(${(1 - Math.min(1, p)) * 10}px)` }}>
      <Vidro u={u} fr={fr}>
        <div style={{ padding: `${24 * u}px ${32 * u}px ${28 * u}px` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 * u }}>
            <div style={{ position: 'relative', height: 150 * u, width: (c.wide || 200) * u, overflow: 'hidden', flex: 'none' }}>
              {[n, Math.min(c.to, n + 1)].map((v, i) => (
                <div key={i} style={{ position: 'absolute', left: 0, top: 0, fontFamily: DISPLAY, fontWeight: 900, fontSize: 150 * u, lineHeight: 1, letterSpacing: '-0.05em',
                  background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
                  transform: `translateY(${(i - frac) * 100}%) scale(${n === c.to ? final : 1})`, transformOrigin: '30% 50%' }}>{v}{c.suffix ?? 'º'}</div>
              ))}
            </div>
            <div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 62 * u, color: B.text, letterSpacing: '-0.025em', lineHeight: 1 }}>{c.label}</div>
              <div style={{ fontFamily: MONO, fontSize: 24 * u, color: B.mint, marginTop: 12 * u }}><Digitado txt={c.sub || "acervo do 1º ao 8º"} fr={fr} k={k + 6} /></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 * u, marginTop: 18 * u }}>
            {[...Array(c.segs || 8)].map((_, i) => {
              const sp = c.segs ? (pos - c.from) / (c.to - c.from) * c.segs : pos;
              const on = ramp(sp, i + 0.6, i + 1, 0, 1, Easing.linear);
              return <div key={i} style={{ flex: 1, height: 12 * u, borderRadius: 6, background: on > 0 ? GRAD_ICON : 'rgba(255,255,255,0.08)', opacity: 0.35 + 0.65 * on,
                boxShadow: on > 0.5 ? `0 0 14px ${B.mint}aa` : 'none', transform: `scaleY(${1 + 0.5 * (on > 0 && on < 1 ? 1 - on : 0)})` }} />;
            })}
          </div>
        </div>
      </Vidro>
    </div>
  );
}

// Letras que entram com desfoque, em cascata.
function Letras({ txt, fr, k, passo = 1.4, cor, grad }) {
  return [...txt].map((ch, i) => {
    const q = mola(fr, k + i * passo, { damping: 13, stiffness: 150 });
    return (
      <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 70}px) rotate(${(1 - q) * 8}deg)`, filter: `blur(${Math.max(0, 1 - q) * 12}px)`,
        ...(grad ? { background: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : { color: cor }) }}>{ch === ' ' ? ' ' : ch}</span>
    );
  });
}

// Gancho: tipografia cinética com degradê e sublinhado que se desenha.
function Gancho({ fmt, W, H }) {
  const fr = useCurrentFrame();
  const m = L[fmt];
  const fala = plan.falas[0].at;
  const quando = (w, padrao) => (plan.falas[0].palavras.find(p => p[0] === w) || [w, padrao])[1];
  const HK = plan.hook || { l1: 'Prova', w1: 'prova', l2: 'chegando?', w2: 'chegando', tag: '~/fabriq · medicina' };
  const k1 = f(fala + quando(HK.w1, 0.12)), k2 = f(fala + quando(HK.w2, 0.3)), k3 = 0;
  const fimGancho = plan.formats[fmt].cenas[0].t[1];
  const sai = ramp(fr, f(fimGancho) - 9, f(fimGancho), 0, 1, IN3);
  const traco = ramp(fr, k2 + 10, k2 + 26, 0, 1, EXPO);
  const anel = ramp(fr, k1, k1 + 40, 0, 1, OUT2);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: 1 - sai, transform: `scale(${1 + sai * 0.12})`, filter: `blur(${sai * 10}px)` }}>
      <div style={{ position: 'absolute', width: W * 0.9, height: W * 0.9, borderRadius: '50%', border: `2px solid ${B.mint}`, opacity: (1 - anel) * 0.5, transform: `scale(${0.4 + 0.8 * anel})` }} />
      <div style={{ textAlign: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: m.hook, lineHeight: 0.9, letterSpacing: '-0.04em', textTransform: 'uppercase' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontWeight: 400, fontSize: 30, letterSpacing: '0.04em', textTransform: 'none', color: B.mint,
          marginBottom: 36, padding: '10px 22px', borderRadius: 999, border: `1.5px solid ${B.mint}55`, background: 'rgba(125,225,196,0.08)', opacity: ramp(fr, 0, 10, 0, 1) }}>
          <span style={{ width: 12, height: 12, borderRadius: '50%', background: B.mint, boxShadow: `0 0 12px ${B.mint}`, opacity: 0.5 + 0.5 * Math.sin(fr / 4) }} />
          <Digitado txt={HK.tag} fr={fr} k={2} />
        </div>
        <div style={{ color: B.text }}><Letras txt={HK.l1} fr={fr} k={k1} cor={B.text} /></div>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <Letras txt={HK.l2} fr={fr} k={k2} passo={1.2} grad={GRAD} />
          <svg style={{ position: 'absolute', left: '2%', bottom: -m.hook * 0.16, width: '96%', height: m.hook * 0.22, overflow: 'visible' }} viewBox="0 0 100 20" preserveAspectRatio="none">
            <path d="M2 14 C 30 4, 60 4, 98 10" fill="none" stroke={B.mint} strokeWidth="3.2" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - traco}
              style={{ filter: `drop-shadow(0 0 6px ${B.mint})` }} />
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
}

// Dígitos que rolam até o valor (efeito caça-níquel), um por coluna.
function Rolo({ txt, fr, k, dur = 14, grad }) {
  let col = 0;
  return [...txt].map((ch, i) => {
    if (!/\d/.test(ch)) return <span key={i} style={grad ? { background: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : {}}>{ch}</span>;
    const d = +ch, kk = k + col++ * 3;
    const voltas = 10 + d;
    const pos = ramp(fr, kk, kk + dur, 0, voltas, EXPO);
    const atual = Math.floor(pos) % 10, frac = pos - Math.floor(pos);
    return (
      <span key={i} style={{ position: 'relative', display: 'inline-block', overflow: 'hidden', height: '1em', verticalAlign: 'top', width: '0.62em' }}>
        {[atual, (atual + 1) % 10].map((v, j) => (
          <span key={j} style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${(j - frac) * 100}%)`, filter: `blur(${(fr < kk + dur ? 1 - ramp(fr, kk, kk + dur, 0, 1) : 0) * 6}px)`,
            ...(grad ? { background: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : {}) }}>{v}</span>
        ))}
      </span>
    );
  });
}

// Oferta: "2 MESES DE ACESSO" → preço com dígitos rolando, onda de luz no impacto → itens em pílulas de vidro.
function Oferta({ c, fmt, W, H, t0 }) {
  const fr = useCurrentFrame() + f(t0);
  const m = L[fmt];
  const fala = plan.falas[c.fala ?? 6].at;
  const k1 = f(fala), kp = f(c.at), ki = f(c.itemsAt), ke = f(c.impactAt ?? c.at);
  const q1 = mola(fr, k1);
  const qp = mola(fr, kp - 2, { damping: 12, stiffness: 170 });
  const onda = ramp(fr, ke, ke + 24, 0, 1, EXPO);
  const fim = f(c.fim ?? 25.4);
  const sai = ramp(fr, fim - 8, fim, 0, 1, IN3);
  const u = fmt === 'v' ? 1 : 0.92;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: 1 - sai, filter: `blur(${sai * 8}px)` }}>
      <div style={{ position: 'absolute', width: m.price * 3, height: m.price * 3, borderRadius: '50%', border: `3px solid ${B.glow}`, opacity: fr >= ke ? (1 - onda) * 0.7 : 0,
        transform: `translateY(${fmt === 'v' ? -60 : -20}px) scale(${0.3 + 1.2 * onda})`, boxShadow: `0 0 60px ${B.mint}88, inset 0 0 60px ${B.mint}44` }} />
      <div style={{ textAlign: 'center', transform: `translateY(${fmt === 'v' ? -90 : -40}px)` }}>
        <div style={{ display: 'inline-block', fontFamily: MONO, fontSize: 28 * u, color: B.mint, letterSpacing: '0.16em', opacity: Math.min(1, q1 * 1.5), padding: '8px 22px', borderRadius: 999,
          border: `1.5px solid ${B.mint}55`, background: 'rgba(125,225,196,0.08)' }}>{c.kicker}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 92 * u, letterSpacing: '-0.035em', textTransform: 'uppercase', lineHeight: 1, marginTop: 22, overflow: 'hidden', paddingBottom: 6 }}>
          <div style={{ transform: `translateY(${(1 - q1) * 110}%)` }}>
            <span style={{ background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{(c.head || ['2 meses'])[0]}</span> <span style={{ color: B.text }}>{(c.head || [, 'de acesso'])[1]}</span>
          </div>
        </div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: m.price * u, letterSpacing: '-0.05em', lineHeight: 1, marginTop: 30, opacity: Math.min(1, qp * 2),
          transform: `scale(${0.7 + 0.3 * qp})`, filter: `drop-shadow(0 0 40px ${B.mint}55)` }}>
          <span style={{ color: B.text, fontSize: '0.45em', verticalAlign: '0.7em', marginRight: 16 }}>R$</span>
          <Rolo txt={c.value || "23,99"} fr={fr} k={kp} grad={GRAD} />
        </div>
        <div style={{ display: 'inline-flex', flexDirection: fmt === 'v' ? 'column' : 'row', gap: fmt === 'v' ? 16 : 24, marginTop: 44, alignItems: fmt === 'v' ? 'stretch' : 'center' }}>
          {c.items.map((it, i) => {
            const k = ki + f(i * 0.16);
            const q = mola(fr, k, { damping: 14, stiffness: 170 });
            return (
              <div key={i} style={{ opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 30}px) scale(${0.9 + 0.1 * q})` }}>
                <Vidro u={u} fr={fr} raio={999 / u}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: `${12 * u}px ${26 * u}px ${12 * u}px ${14 * u}px` }}>
                    <div style={{ width: 46 * u, height: 46 * u, borderRadius: 999, background: GRAD_ICON, display: 'grid', placeItems: 'center', flex: 'none' }}>
                      <Icone nome="check" size={30 * u} traco={3} desenho={ramp(fr, k + 3, k + 12, 0, 1, OUT2)} />
                    </div>
                    <div style={{ fontFamily: DISPLAY, fontWeight: 760, fontSize: m.items * u, color: B.text, whiteSpace: 'nowrap' }}>{it}</div>
                  </div>
                </Vidro>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
}

// Fim: logo revelado por máscara com anel de luz, frase da marca, botão com reflexo contínuo e endereço digitado.
function Final({ c, fmt, t0 }) {
  const fr = useCurrentFrame() + f(t0);
  const m = L[fmt];
  const k = f(c.at), kc = f(c.ctaAt);
  const q = ramp(fr, k, k + 18, 0, 1, EXPO);
  const q2 = mola(fr, k + 8);
  const qc = mola(fr, kc, { damping: 11, stiffness: 160 });
  const anel = ramp(fr, k, k + 30, 0, 1, EXPO);
  const pulso = fr > kc + 14 ? 1 + 0.03 * Math.sin((fr - kc - 14) / FPS * Math.PI * 2 * 0.9) : 1;
  const ciclo = (fr - kc - 14) % 45;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'absolute', width: m.logo * 1.25, height: m.logo * 1.25, borderRadius: '50%', border: `2px solid ${B.mint}`, opacity: fr >= k ? (1 - anel) * 0.6 : 0,
        transform: `translateY(${fmt === 'v' ? -170 : -90}px) scale(${0.5 + 0.7 * anel})` }} />
      <div style={{ textAlign: 'center', transform: `translateY(${fmt === 'v' ? -120 : -30}px)` }}>
        <div style={{ clipPath: `inset(0 ${(1 - q) * 100}% 0 0)`, filter: `drop-shadow(0 0 ${30 * (1 - q) + 10}px ${B.mint}55)` }}>
          <Img src={staticFile('brand/logo-dark.svg')} style={{ width: m.logo, height: 'auto', transform: `scale(${0.94 + 0.06 * q})` }} />
        </div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: fmt === 'v' ? 72 : 62, color: B.text, letterSpacing: '-0.03em', marginTop: 40, opacity: Math.min(1, q2 * 1.5), transform: `translateY(${(1 - q2) * 30}px)` }}>
          Seu estudo, <span style={{ background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>em movimento.</span>
        </div>
        <div style={{ marginTop: 56, display: 'flex', justifyContent: 'center', opacity: Math.min(1, qc * 1.5), transform: `scale(${(0.8 + 0.2 * qc) * pulso})` }}>
          <div style={{ position: 'relative', overflow: 'hidden', background: GRAD_ICON, color: B.ink, fontFamily: DISPLAY, fontWeight: 900, fontSize: fmt === 'v' ? 60 : 52, padding: '26px 60px', borderRadius: 999,
            boxShadow: `0 24px 80px -14px ${B.mint}cc, inset 0 1px 0 rgba(255,255,255,0.5)`, letterSpacing: '-0.015em' }}>
            {c.cta} →
            {fr > kc + 14 && <Reflexo fr={ciclo} k={0} dur={20} />}
          </div>
        </div>
        <div style={{ fontFamily: MONO, fontSize: fmt === 'v' ? 34 : 30, color: B.muted, marginTop: 36 }}>{fr >= kc ? <Digitado txt={c.url} fr={fr} k={kc + 6} cps={30} /> : null}</div>
      </div>
    </AbsoluteFill>
  );
}

// Legenda karaokê: palavra falada em pílula verde; palavra-chave em degradê; sem caixa escura.
function Legendas({ fmt, W }) {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  const m = L[fmt];
  const atual = plan.legendas.find(l => t >= l.t[0] && t < l.t[1]);
  if (!atual) return null;
  const k0 = f(atual.t[0]), k1 = f(atual.t[1]);
  const palavras = atual.text.split(' ');
  const chave = atual.key ? atual.key.split(' ') : [];
  const fala = Math.max(0.35, atual.t[1] - atual.t[0] - 0.25);
  const total = palavras.reduce((a, w) => a + w.length + 2, 0);
  const ats = []; let acc = 0;
  for (const w of palavras) { ats.push(atual.t[0] + (acc / total) * fala); acc += w.length + 2; }
  const ativa = ats.reduce((a, at, i) => (t >= at ? i : a), 0);
  const entra = mola(fr, k0, { damping: 16, stiffness: 200 });
  const sai = ramp(fr, k1 - 4, k1, 0, 1, IN3);
  return (
    <div style={{ position: 'absolute', left: (W - m.capW) / 2, width: m.capW, top: m.capY, display: 'flex', justifyContent: 'center', opacity: (1 - sai) * Math.min(1, entra * 1.5),
      transform: `translateY(${(1 - entra) * 24 - sai * 10}px)` }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${m.cap * 0.08}px ${m.cap * 0.1}px`, padding: `${m.cap * 0.2}px ${m.cap * 0.3}px`,
        borderRadius: m.cap * 0.42, background: 'linear-gradient(180deg, rgba(10,19,31,0.78), rgba(6,12,22,0.84))', backdropFilter: 'blur(16px)',
        border: '1.5px solid rgba(234,242,249,0.10)', boxShadow: `0 22px 60px -18px rgba(0,0,0,0.9), 0 0 40px -20px ${B.mint}66` }}>
        {palavras.map((w, i) => {
          const k = f(ats[i]);
          const q = ramp(fr, k - 1, k + 5, 0, 1, OUT3);
          const ehChave = chave.includes(w);
          const on = i === ativa;
          const qa = on ? ramp(fr, k - 1, k + 4, 0, 1, OUT3) : 0;
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-block', fontFamily: DISPLAY, fontWeight: 900, fontSize: m.cap, lineHeight: 1.16, letterSpacing: '-0.02em',
              padding: `0 ${m.cap * 0.16}px`, opacity: 0.35 + 0.65 * q, transform: `translateY(${(1 - q) * 12}px) scale(${1 + 0.06 * qa})` }}>
              <span style={{ position: 'absolute', inset: `${m.cap * 0.04}px 0`, borderRadius: m.cap * 0.24, background: ehChave ? GRAD_ICON : B.mint, opacity: qa,
                transform: `scale(${0.7 + 0.3 * qa})`, boxShadow: `0 8px 30px -6px ${B.mint}aa` }} />
              <span style={{ position: 'relative', ...(on ? { color: B.ink } : ehChave ? { background: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' } : { color: B.text }),
                textShadow: on || ehChave ? 'none' : '0 3px 18px rgba(0,0,0,0.9), 0 1px 3px rgba(0,0,0,0.9)' }}>{w}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Cena({ cena, fmt, W, H }) {
  const dur = f(cena.t[1] - cena.t[0]);
  const fim = dur;
  const rel = o => o && { ...o, at: o.at - cena.t[0], ...(o.itemsAt != null ? { itemsAt: Array.isArray(o.itemsAt) ? o.itemsAt.map(x => x - cena.t[0]) : o.itemsAt - cena.t[0] } : {}), ...(o.ctaAt ? { ctaAt: o.ctaAt - cena.t[0] } : {}) };
  const video = <OffthreadVideo src={staticFile(cena.file)} startFrom={f(cena.inSec)} playbackRate={cena.rate} muted />;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Fundo W={W} H={H} />
      {cena.blur ? (
        <AbsoluteFill style={{ opacity: cena.id === 'hook' ? 0.26 : 0.14, filter: `blur(${cena.id === 'hook' ? 20 : 34}px) saturate(1.2)`, transform: 'scale(1.12)' }}>{video}</AbsoluteFill>
      ) : (
        <Tela cena={cena} fmt={fmt} W={W} H={H}>
          <Camera cena={cena} W={W} H={H}>
            <AbsoluteFill>{video}</AbsoluteFill>
            <Toques cena={cena} />
          </Camera>
        </Tela>
      )}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(4,8,15,0.5) 100%)' }} />
      {cena.card && <Cartao c={rel(cena.card)} fmt={fmt} W={W} fim={fim} />}
      {cena.badge && <Selo c={rel(cena.badge)} fmt={fmt} W={W} fim={fim} />}
      {cena.checklist && <Checklist c={rel(cena.checklist)} fmt={fmt} W={W} fim={fim} />}
      {cena.counter && <Contador c={rel(cena.counter)} fmt={fmt} W={W} fim={fim} />}
      {cena.id === 'hook' && <Gancho fmt={fmt} W={W} H={H} />}
      {cena.price && <Oferta c={cena.price} fmt={fmt} W={W} H={H} t0={cena.t[0]} />}
      {cena.end && <Final c={cena.end} fmt={fmt} t0={cena.t[0]} />}
    </AbsoluteFill>
  );
}

export const totalFrames = () => f(plan.total);

export const Ad30 = ({ fmt }) => {
  const F = plan.formats[fmt];
  return (
    <AbsoluteFill style={{ background: B.ink }}>
      {F.cenas.map(c => (
        <Sequence key={c.id} from={f(c.t[0])} durationInFrames={f(c.t[1] - c.t[0])}>
          <Cena cena={c} fmt={fmt} W={F.w} H={F.h} />
        </Sequence>
      ))}
      <Legendas fmt={fmt} W={F.w} />
      <Grao />
      <Progresso W={F.w} fmt={fmt} />
    </AbsoluteFill>
  );
};
