# Produção de vídeo — Fabriq Quest

Vídeo de apresentação montado com **gravações reais da interface** e dados **sintéticos**
(backend simulado isolado, nenhuma conta ou dado real). Conteúdo protegido real
(ECG, resumos por autoria, tratados) NÃO está neste repositório; aqui a interface é
real e o conteúdo é de demonstração. Um passe final com conta de demonstração do
proprietário pode substituir o conteúdo de exemplo.

## Como reproduzir
```
cd video && npm install          # playwright já disponível no ambiente
node capture/capture.cjs         # grava as cenas reais em clips/
node remotion/render.mjs         # monta o MP4 final (Remotion)
```

- `capture/` — scripts Playwright que gravam a interface real (backend simulado).
- `remotion/` — composição editável (cenas, aproximações, legendas, marca).
- `narracao.txt` — roteiro de narração pt-BR.
- `legendas.srt` — legendas sincronizadas.
