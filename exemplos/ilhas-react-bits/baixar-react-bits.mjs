// Baixa os componentes do React Bits (variante JavaScript + CSS) do registro oficial reactbits.dev para ui/react-bits/.
// O React Bits não é um pacote npm ("react-bits" no npm é outro projeto, de outro autor): os componentes são arquivos copiados.
// Uso: node baixar-react-bits.mjs            (todos)
//      node baixar-react-bits.mjs SplitText  (só os citados)
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://reactbits.dev/r/';
const DESTINO = path.join(import.meta.dirname, 'react-bits');
// vgpu 0.3.1 traz dependências com falhas altas conhecidas (npm audit); quem precisa dele fica de fora.
const FORA = ['vgpu'];
const pegar = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r;
};
const pedidos = process.argv.slice(2);
const registro = await (await pegar(BASE + 'registry.json')).json();
const fila = registro.items.filter((i) => /^[A-Za-z0-9]+-JS-CSS$/.test(i.name) && (!pedidos.length || pedidos.includes(i.title)));
const pulados = fila.filter((i) => (i.dependencies || []).some((d) => FORA.includes(d.replace(/@[^@]*$/, ''))));
const itens = fila.filter((i) => !pulados.includes(i));
const baixados = [];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let item; (item = itens.shift());) {
    const dado = await (await pegar(BASE + item.name + '.json')).json();
    // parte do registro traz o arquivo solto: cada componente fica na própria pasta
    for (const f of dado.files || []) {
      if (!f.path.includes('/')) f.path = dado.title + '/' + f.path;
      const alvo = path.resolve(DESTINO, f.path);
      if (!alvo.startsWith(DESTINO + path.sep)) throw new Error('caminho fora da pasta: ' + f.path);
      if (!/\.(jsx?|css)$/.test(alvo)) throw new Error('tipo de arquivo inesperado: ' + f.path);
      if (typeof f.content !== 'string') throw new Error('sem conteúdo: ' + f.path);
      fs.mkdirSync(path.dirname(alvo), { recursive: true });
      fs.writeFileSync(alvo, f.content.replace(/\r\n/g, '\n'));
    }
    baixados.push({ nome: dado.title, dependencias: dado.dependencies || [], arquivos: (dado.files || []).map((f) => f.path) });
  }
}));
baixados.sort((a, b) => a.nome.localeCompare(b.nome));
if (!pedidos.length) {
  const licenca = await (await pegar('https://raw.githubusercontent.com/DavidHDev/react-bits/main/LICENSE.md')).text();
  fs.writeFileSync(path.join(DESTINO, 'LICENSE.md'), licenca);
  fs.writeFileSync(path.join(DESTINO, 'indice.json'), JSON.stringify(baixados, null, 1) + '\n');
}
console.log(`${baixados.length} componentes em ${DESTINO}`);
if (pulados.length) console.log('pulados (dependência insegura):', pulados.map((i) => i.title).join(', '));
