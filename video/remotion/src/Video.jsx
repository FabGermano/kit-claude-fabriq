import React from 'react';
import { AbsoluteFill, Sequence, OffthreadVideo, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import data from '../scenes.json';

const B = data.brand;
const FPS = data.fps;
const sec = s => Math.round(s * FPS);
const FONT = '"Inter","Helvetica Neue",Arial,sans-serif';

// Suaviza entradas/saídas por opacidade.
const fade = (frame, dur) => {
  const inF = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
  const outF = interpolate(frame, [dur - 10, dur], [1, 0], { extrapolateLeft: 'clamp' });
  return Math.min(inF, outF);
};

// Cena: vídeo real com aproximação lenta (Ken Burns) rumo ao ponto de foco.
const SceneClip = ({ scene }) => {
  const frame = useCurrentFrame();
  const dur = sec(scene.durationSec);
  const scale = interpolate(frame, [0, dur], [1, scene.zoom], { extrapolateRight: 'clamp' });
  const [fx, fy] = scene.focus;
  return (
    <AbsoluteFill style={{ backgroundColor: B.ink, opacity: fade(frame, dur) }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>
        <OffthreadVideo src={staticFile(scene.file)} startFrom={sec(scene.trimSec)} muted volume={0} />
      </AbsoluteFill>
      <Caption text={scene.caption} frame={frame} dur={dur} />
    </AbsoluteFill>
  );
};

// Legenda em faixa inferior, longe das questões e dos controles.
const Caption = ({ text, frame, dur }) => {
  const op = Math.min(
    interpolate(frame, [6, 18], [0, 1], { extrapolateRight: 'clamp' }),
    interpolate(frame, [dur - 16, dur - 6], [1, 0], { extrapolateLeft: 'clamp' })
  );
  const y = interpolate(frame, [6, 18], [24, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 70 }}>
      <div style={{
        opacity: op, transform: `translateY(${y}px)`, maxWidth: 1180, margin: '0 60px',
        padding: '20px 34px', borderRadius: 18, background: 'rgba(9,17,29,0.82)',
        border: `1px solid ${B.mint}44`, backdropFilter: 'blur(6px)',
        boxShadow: '0 20px 50px -18px rgba(0,0,0,0.7)',
      }}>
        <span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 650, color: B.text, letterSpacing: '-0.01em', lineHeight: 1.25 }}>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

const GridGlow = () => (
  <AbsoluteFill style={{ background: `radial-gradient(1200px 600px at 50% 18%, ${B.mint}1f, transparent 60%), ${B.ink}` }} />
);

const Intro = ({ cfg }) => {
  const frame = useCurrentFrame();
  const dur = sec(data.intro.durationSec);
  const rise = interpolate(frame, [0, 20], [30, 0], { extrapolateRight: 'clamp' });
  const op = fade(frame, dur);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: op }}>
      <GridGlow />
      <div style={{ transform: `translateY(${rise}px)`, textAlign: 'center' }}>
        <div style={{ fontFamily: FONT, color: B.mint, letterSpacing: '0.28em', fontSize: 24, fontWeight: 700, marginBottom: 26 }}>{data.intro.kicker}</div>
        <Img src={staticFile('brand/logo-dark.svg')} style={{ width: 620, height: 'auto' }} />
        <div style={{ fontFamily: FONT, color: B.text, fontSize: 52, fontWeight: 600, marginTop: 30, letterSpacing: '-0.02em' }}>{data.intro.subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const dur = sec(data.outro.durationSec);
  const op = fade(frame, dur);
  const rise = interpolate(frame, [0, 22], [26, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: op }}>
      <GridGlow />
      <div style={{ transform: `translateY(${rise}px)`, textAlign: 'center' }}>
        <Img src={staticFile('brand/logo-dark.svg')} style={{ width: 460, height: 'auto', marginBottom: 34 }} />
        <div style={{ fontFamily: FONT, color: B.text, fontSize: 64, fontWeight: 700, letterSpacing: '-0.02em' }}>{data.outro.title}</div>
        <div style={{ fontFamily: FONT, color: B.mint, fontSize: 40, fontWeight: 650, marginTop: 22 }}>{data.outro.site}</div>
        <div style={{ fontFamily: FONT, color: B.muted, fontSize: 28, marginTop: 18 }}>{data.outro.offer}</div>
      </div>
    </AbsoluteFill>
  );
};

export const totalFrames = () =>
  sec(data.intro.durationSec) + data.scenes.reduce((a, s) => a + sec(s.durationSec), 0) + sec(data.outro.durationSec);

export const Main = () => {
  const cfg = useVideoConfig();
  let at = 0;
  const seqs = [];
  const push = (node, dur, key) => { seqs.push(<Sequence key={key} from={at} durationInFrames={dur}>{node}</Sequence>); at += dur; };
  push(<Intro cfg={cfg} />, sec(data.intro.durationSec), 'intro');
  data.scenes.forEach((s, i) => push(<SceneClip scene={s} />, sec(s.durationSec), 'sc' + i));
  push(<Outro />, sec(data.outro.durationSec), 'outro');
  return <AbsoluteFill style={{ backgroundColor: B.ink }}>{seqs}</AbsoluteFill>;
};
