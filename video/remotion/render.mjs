// Renderiza uma composição. Uso: node remotion/render.mjs <id> [--stills 1.2,5,9.5]
// ids: anuncio30-vertical, anuncio30-horizontal (e as antigas fabriq-horizontal/vertical)
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const id = process.argv[2] || 'anuncio30-vertical';
const si = process.argv.indexOf('--stills');
const stills = si > 0 ? process.argv[si + 1].split(',').map(Number) : null;
const outDir = path.join(__dirname, '..', 'out');
console.log('bundling…');
const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'index.js'), publicDir: path.join(__dirname, 'public') });
const composition = await selectComposition({ serveUrl, id });
if (stills) {
  const dir = path.join(outDir, 'stills', id); fs.mkdirSync(dir, { recursive: true });
  for (const s of stills) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
    const output = path.join(dir, `t${s.toFixed(2)}.png`);
    await renderStill({ composition, serveUrl, frame, output, scale: process.argv.includes('--x1.5') ? 1.5 : process.argv.includes('--full') ? 1 : 0.5 });
    console.log('still', output);
  }
} else {
  const out = path.join(outDir, id + '.silencioso.mp4');
  console.log('rendering', id, composition.durationInFrames, 'frames →', out);
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: 'h264', outputLocation: out, concurrency: 3, imageFormat: 'png', crf: 14, x264Preset: 'slow', pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true,
    onProgress: ({ progress }) => { const p = Math.round(progress * 100); if (p >= last + 10) { last = p; process.stdout.write(p + '% '); } },
  });
  console.log('\nOK', out);
}
