// node construir.mjs vendor    → copia GSAP e Lenis (prontos para <script src>) para public/vendor/
// node construir.mjs conferir  → compila cada componente do React Bits e mostra o peso (não grava nada)
// node construir.mjs ilha <entrada.jsx> <saida.js> → empacota uma peça React para o site (React incluído; o CSS sai ao lado)
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import * as esbuild from 'esbuild';

const AQUI = import.meta.dirname;
const base = {
  bundle: true, minify: true, format: 'iife', target: ['es2022'], jsx: 'automatic', logLevel: 'silent',
  absWorkingDir: AQUI, nodePaths: [path.join(AQUI, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.glb': 'file', '.png': 'file', '.jpg': 'file', '.svg': 'file', '.woff2': 'file' },
};
const [modo, ...args] = process.argv.slice(2);
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

if (modo === 'vendor') {
  const saida = path.join(AQUI, '..', 'public', 'vendor');
  fs.mkdirSync(saida, { recursive: true });
  for (const [de, para] of [
    ['gsap/dist/gsap.min.js', 'gsap.min.js'],
    ['gsap/dist/ScrollTrigger.min.js', 'gsap-scrolltrigger.min.js'],
    ['lenis/dist/lenis.min.js', 'lenis.min.js'],
    ['lenis/dist/lenis.css', 'lenis.css'],
  ]) {
    // o mapa de código não vai para o site
    const txt = fs.readFileSync(path.join(AQUI, 'node_modules', de), 'utf8').replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '\n');
    fs.writeFileSync(path.join(saida, para), txt);
    console.log(para, kb(txt.length), '· comprimido', kb(gzipSync(txt).length));
  }
} else if (modo === 'conferir') {
  const itens = JSON.parse(fs.readFileSync(path.join(AQUI, 'react-bits', 'indice.json'), 'utf8'));
  const ok = [], ruins = [];
  for (const i of itens) {
    const entrada = i.arquivos.find((f) => /\.jsx?$/.test(f) && path.basename(f).replace(/\.jsx?$/, '') === i.nome) || i.arquivos.find((f) => /\.jsx?$/.test(f));
    try {
      const r = await esbuild.build({ ...base, entryPoints: [path.join('react-bits', entrada)], write: false, outdir: 'x' });
      ok.push([i.nome, r.outputFiles.reduce((s, f) => s + gzipSync(f.contents).length, 0)]);
    } catch (e) {
      ruins.push([i.nome, (e.errors || [{ text: String(e) }]).map((x) => x.text).join('; ').slice(0, 160)]);
    }
  }
  console.log(`compilam ${ok.length} de ${itens.length}`);
  for (const r of ruins) console.log('RUIM', ...r);
  ok.sort((a, b) => a[1] - b[1]);
  console.log('mais leves:', ok.slice(0, 5).map(([n, t]) => n + ' ' + kb(t)).join(', '));
  console.log('mais pesados:', ok.slice(-5).map(([n, t]) => n + ' ' + kb(t)).join(', '));
  if (ruins.length) process.exitCode = 1;
} else if (modo === 'ilha' && args.length === 2) {
  // Preact no lugar do React: mesma API, ~5 KB em vez de ~60 KB
  const alias = { react: 'preact/compat', 'react-dom': 'preact/compat', 'react-dom/client': 'preact/compat/client', 'react/jsx-runtime': 'preact/jsx-runtime' };
  await esbuild.build({ ...base, alias, entryPoints: [path.resolve(args[0])], outfile: path.resolve(args[1]), logLevel: 'info' });
} else {
  console.error('use: vendor | conferir | ilha <entrada.jsx> <saida.js>');
  process.exitCode = 1;
}
