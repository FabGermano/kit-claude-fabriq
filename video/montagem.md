# Montagem do fluxo de edição — Fabriq Quest

Fase atual: 7 (concluída; skills escritas após o teste no anúncio de 30 s) · Atualizado em 05/11/2026 (v4: voz e qualidade)
Skill de origem: `fluxo-de-edicao` (Lucas Leite, MIT). Decisões tomadas pelo Claude a pedido do
proprietário ("pode fazer as alterações que você achar melhor"); todas podem ser mudadas.

## Ambiente
- Sistema: Linux (sandbox na nuvem, sem GPU) · Python 3 (venv) · FFmpeg 6.1 · Node.js 22 · Git
- Instalado nesta montagem: Remotion 4.0.198 (render), Piper TTS + vozes pt-BR (CC0),
  faster-whisper (conferência da narração e tempo por palavra). Playwright já existia.
- 05/11/2026 (v4): Kokoro-82M (Apache-2.0) num venv com torch CPU + espeak-ng; Chatterbox multilíngue testado e descartado (lento no CPU).

## Decisões
- Revisão: **vídeo pronto** (sem programa de edição). Ajustes pelo chat, citando tempo ou número do item.
- Tipo e formato: **anúncio narrado** com gravação real da interface; **30 s**, 30 fps.
  Vertical 1080×1920 (Status, Reels, Stories) com a interface de celular, e horizontal 1920×1080.
- Pastas: projeto e ferramentas em `video/` do repositório (fonte versionada); saídas em `video/out/` (fora do Git).
- Transcrição: não há apresentador. A narração é **sintética** (desde a v5: Kokoro pf_dora, feminina e amigável; v4: pm_santa;
  antes Piper faber) e o faster-whisper confere a pronúncia e dá o tempo por palavra para legendas e cortes.
- Notas faladas: não se aplica (sem gravação de voz humana).
- Animação: **sim**, no Remotion (cartões de vidro, tipografia cinética, selos, punch e speed ramp),
  densidade alta no gancho e na oferta, média no corpo.
- Câmera: câmera virtual sobre a gravação da tela (aproximação lenta + punch na palavra-chave).
- Som: efeitos e trilha **gerados por código** (sem licença de terceiros); voz sempre acima.
- Revisões: o proprietário revisa o vídeo pronto; aprendizados vão para `aprendizados.md`.
- Nomes: prefixo `fq-`; skill mestra `/fq-editar`.

## Perfil
- `fabriq-quest`: `video/perfil/` — identidade da marca + estilo medido na referência
  (thumbnail e quadros públicos do vídeo do Lucas Leite; o vídeo em si não pôde ser baixado).

## Fluxo aprovado (adaptado das 8 etapas: sem apresentador nem programa de edição)
1. roteiro — gancho, funções, oferta e chamada; texto da narração conferido com a oferta vigente.
2. captura — planos curtos e reais da interface (Playwright, dados sintéticos isolados).
3. voz — narração sintética, conferida pelo reconhecedor e com tempo por palavra.
4. montagem — motion, câmera virtual, legendas e cortes no ritmo da voz (Remotion).
5. som — efeitos casados com os eventos visíveis + trilha, mix com a voz na frente.
6. render — MP4 vertical e horizontal, conferência quadro a quadro e de loudness.

## Skills escritas (fonte em `video/skills/`, instaladas em `~/.claude/skills/`)
- [x] regras comuns (`fq-editar/regras-comuns.md`) · [x] `/fq-editar` (skill mestra)
- [x] `fq-roteiro` · [x] `fq-captura` · [x] `fq-voz` · [x] `fq-montagem` · [x] `fq-som` · [x] `fq-render`
- Estado do vídeo: `video/projeto.json` via `python3 tools/estado.py`; caderno: `video/aprendizados.md`.

## Para editar um vídeo
Abra o Claude Code no repositório e digite **`/fq-editar`**. Ela mostra em que etapa o vídeo está e abre a próxima.
Num ambiente novo, copie antes as skills: `cp -r video/skills/fq-* ~/.claude/skills/`.
