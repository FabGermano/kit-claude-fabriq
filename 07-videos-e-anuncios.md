# Vídeos e anúncios

Os anúncios (TikTok, Reels, Status do WhatsApp, YouTube) são feitos **pelo Claude, em código**, com quatro peças:

| Peça | Ferramenta | Pasta |
|---|---|---|
| Gravar a interface real | **Playwright** (grava a tela do site com dados de demonstração, quadro a quadro quando é 3D) | — (scripts de captura são do meu site) |
| Montar o vídeo | **Remotion** 4 (React → MP4): cenas, legendas palavra a palavra, números que contam, transições | `video/remotion/` |
| Narração | **ElevenLabs** (conector ou API): voz feminina e amigável, modelo `eleven_v4`, uma frase por vez | `video/tools/voz_elevenlabs.py`, `voz_multi.py` |
| Trilha | **ElevenLabs Music**, encaixada pelo compasso para o tempo forte cair no corte | `video/tools/som.py`, `som_multi.py`, `estender_trilha.py` |
| Acabamento | **ffmpeg** (vem com `imageio-ffmpeg`): mixagem, volume, capa no 1º quadro (miniatura do WhatsApp) | `video/tools/finalizar_multi.sh`, `capa_no_video.sh` |

## Como rodar

```
cd video
npm ci                      # instala Remotion e React
node remotion/render.mjs    # renderiza o vídeo padrão
```

O anúncio em motion graphics está em `video/remotion/src/MultiAd.jsx` (versões vertical e horizontal registradas em
`Root.jsx`). As cenas ficam **presas às frases da voz** (`voz_multi.json` com o tempo de cada frase): dá para trocar a
voz sem desalinhar nada. As tomadas de voz e de música são geradas pelo **conector do ElevenLabs** (o Claude pede, o
conector devolve os arquivos); os scripts de `video/tools/` só cortam, alinham as palavras e mixam. Nenhuma chave fica no código.

## O que aprendi (resumo de `video/aprendizados.md`)

- **Qualidade máxima**: captura em JPEG 97 + CRF 12; render em PNG + CRF 14 `slow`; áudio AAC 256k.
- **Voz**: a primeira voz sintética ficou "grossa e nada amigável"; a do ElevenLabs resolveu. Gerar **uma frase por vez**
  e não acelerar com corte (fica "falhando"); a duração do vídeo segue a narração.
- O ElevenLabs lê siglas do jeito dele ("OSCE" vira "ósqui"): confira cada frase e ajuste o texto.
- **ElevenLabs Music** ignora a duração pedida: encaixe a trilha pela fase do compasso e abaixe os graves antes da
  chamada final.
- **Legenda** palavra a palavra **acima da zona** que o TikTok/Reels cobre com botões.
- Letras em cascata: anime **palavra inteira**, não letra a letra (senão quebra "ver/dade").
- Sublinhado animado em SVG saiu tracejado: use uma barra com `scaleX`.
- 3D no anúncio: grave quadro a quadro com o WebGL do Playwright no Chrome de verdade.
- **Divulgação**: texto curto, capa que chame atenção e o primeiro quadro bonito (é a miniatura no WhatsApp).

## Como pedir ao Claude

> "Faça um anúncio vertical de 30 a 45 s em motion graphics, no estilo destas referências [links]. Grave a interface
> real com o Playwright, monte no Remotion, narração com a voz [nome] do ElevenLabs, trilha do ElevenLabs Music
> encaixada no ritmo, legendas palavra a palavra fora da zona dos botões do TikTok. Me mande o MP4 na conversa."
