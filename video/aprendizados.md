# Caderno de aprendizados · vídeos Fabriq Quest

`- [ ]` a aplicar · `- [x]` aplicado → onde · `- [-]` só daquele vídeo. Nunca apagar linhas.

- [x] geral · proprietário quer vídeo curto (30 s): "esse tempo todo o pessoal não vai parar para assistir" · 05/11 → fq-roteiro (30 s ≈ 8 frases)
- [x] voz · narração sintética, sem a voz do proprietário · 05/11 → fq-voz
- [x] voz · "Prova…" no início saía "Nova…"; "treino" saía "teino" · 05/11 → fq-roteiro (grafia para a voz)
- [x] montagem · zoom não deve seguir toque que troca de tela · 05/11 → fq-montagem (lista PUNCH)
- [x] roteiro · proprietário sentiu falta de mais funções no anúncio: mostrar mais recursos, em planos mais curtos · 05/11 → fq-roteiro (10 frases, ~2,5 s por função)
- [x] captura · perfil exibido com o nome do dono (saudação e avatar) · 05/11 → capture/backend.cjs (PERFIL)
- [x] voz · "cronômetro" saía "conômetro"; "trechos" saía "teixos" · 05/11 → fq-roteiro (grafia para a voz)
- [x] captura · "descendo no site fica parecendo meio lento": gravação de tela entregava 10–13 quadros/s na rolagem · 05/11 → fq-captura (quadro a quadro, rolagem com easeInOut) e fq-montagem (velocidade 1,0)
- [x] voz · "deixar essa voz mais natural" (Piper soava robótica): trocada por Kokoro pm_santa após teste com 4 motores/vozes (erro de leitura e variação de entonação medidos) · 05/11 → fq-voz, tools/voz.py
- [x] voz · Kokoro lê "Fabriq Quest" como "Abrir Quest"; "Fábric Cuést" sai certo · 05/11 → tools/voz.py (KOKORO_GRAFIA), fq-voz
- [x] roteiro · voz natural é ~20 % mais lenta: 30 s comportam ~9 frases; juntar funções na mesma frase · 05/11 → fq-roteiro
- [x] roteiro · cliente pediu mostrar questão comentada, grifo, dicionário de semiologia e caderno de erros (erros viram simulado); chamar de "Caderno de erros" · 05/11 → fq-roteiro, regras comuns
- [-] roteiro · "ECG" e "Resumos por autoria" mantidos; preço e chamada iguais à v3 (só deste vídeo)
- [x] captura · endpoint não simulado aparecia como erro na tela ("Não foi possível carregar a comparação") · 05/11 → capture/backend.cjs, fq-captura
- [x] render · "deixar o vídeo com a melhor qualidade possível": captura JPEG 97 + CRF 12; render PNG + CRF 14 slow; AAC 256k · 05/11 → fq-captura, fq-render
- [x] montagem · cenas e legendas presas às palavras da voz (W(frase, palavra)) para trocar a voz sem desalinhar · 05/11 → capture/plan30.cjs, fq-montagem
- [x] voz · proprietário: a voz da v4 (pm_santa) estava "horrível, grossa, nada amigável" · 05/11 → fq-voz (pf_dora padrão; troca de voz sem refazer imagem com tools/alinhar_voz.py) e perfil (voz feminina e amigável)
- [x] voz · proprietário: "problemas estáticos", "voz falhando" na v5 → causa: alinhamento por cortes + rubberband · 05/11 → fq-voz (velocidade nativa por frase + encaixe sem cortes)
- [x] voz · proprietário vinculou o ElevenLabs e pediu para trocar a voz por uma que combine e deixar o ElevenLabs melhorar o arquivo · 05/11 → tools/voz_elevenlabs.py, fq-voz (Lari Diniz, eleven_v4) e tools/som.py --musica (ElevenLabs Music)
- [x] montagem · "pode deixar passar dos 30 segundos": a voz natural do ElevenLabs fala ~12 % mais devagar que os espaços da v4; em vez de acelerar ([fast-paced] ou atempo), a duração passou a seguir a narração · 05/11 → capture/plan30.cjs (TOTAL pela última fala + 1,8 s)
- [x] montagem · proprietário: "refinar os elementos de edição… algo mais moderno, igual à referência; o fluxo e a voz estão ótimos" · 05/11 → perfil (Visual moderno v8) e remotion/src/Ad30.jsx (só a camada gráfica; tempos e voz da v7)
- [x] captura · a cena da questão comentada mostrava "Não foi possível carregar a comparação": faltava simular platform_record_question_responses · 05/11 → capture/backend.cjs, fq-captura (conferir cada tela por quadro antes de montar)
- [x] divulgação · proprietário pediu material para os grupos da faculdade: texto curto, capa que chame atenção, foco em clique e conversão · 05/11 → divulgacao.md, remotion/src/Capa.jsx, tools/capa_no_video.sh (no WhatsApp a miniatura do vídeo é o 1º quadro)
- [x] roteiro · vídeo do OSCE Lab + N3 pedido com ~40 s: a primeira versão da narração (10 frases) deu 50 s; frases encurtadas e 5 regeradas no ElevenLabs → 41 s de fala (44,6 s de vídeo) · 14/11 → roteiro-osce-n3.json
- [x] voz · o ElevenLabs lê "OSCE" como "ósqui"; o reconhecedor às vezes escreve "SCI": conferir a frase e corrigir as palavras do plano, não a voz · 14/11 → tools/voz_elevenlabs.py (regra do "R$" só para 23,99; JSON em UTF-8)
- [x] som · trilha da v8 reaproveitada (sem gastar créditos) e estendida 4 compassos (118 BPM) para cobrir a duração nova · 14/11 → tools/estender_trilha.py
- [x] captura · desde a 1.49 o login tem Turnstile: a captura usa o Turnstile simulado do harness; no celular os comandos da sala ficam na folha "Comandos" · 14/11 → capture/lib.cjs, capture/capture-osce.cjs
- [x] montagem · anúncio da Multiestações (1º–5º) em motion graphics no estilo das referências do proprietário (interface recriada, fundo de cor sólida nos momentos-chave, números que contam) · 26/11 → remotion/src/MultiAd.jsx (cenas presas à frase da voz por voz_multi.json; legenda palavra a palavra acima da zona coberta pelo TikTok/Reels)
- [x] captura · corpo 3D e tomografia gravados quadro a quadro do motor do site (corpo-gl.js e tomografia.js) com WebGL no Playwright; dissecção em fases músculo → órgãos → esqueleto; a fase da pele foi descartada (nudez no anúncio) · 26/11 → capture/multi3d.cjs
- [x] montagem · letras em cascata quebravam palavras no meio ("de ver/dade"): cada palavra agora é um bloco inteiro · 26/11 → MultiAd.jsx (Letras)
- [x] montagem · sublinhado em SVG com pathLength + vector-effect saiu tracejado: usar barra com scaleX · 26/11 → MultiAd.jsx (Gancho)
- [x] som · ElevenLabs Music ignora a duração pedida (gerou 84 s) e não segue tempos de queda; a trilha é encaixada pela fase do compasso (graves) para um tempo forte cair no corte, com o gancho abafado e os graves tirados antes do preço · 26/11 → tools/som_multi.py, tools/finalizar_multi.sh
