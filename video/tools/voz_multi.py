"""Narração do anúncio da Multiestações (uma tomada inteira do ElevenLabs): reconhece as palavras com tempo
(faster-whisper), mede o erro contra o roteiro e grava out/voz/multi/<tomada>.json.
Uso: python -I tools/voz_multi.py take1 take2
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
import imageio_ffmpeg
import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
FF = imageio_ffmpeg.get_ffmpeg_exe()
ROTEIRO = [
    "A prova de laboratório tem treino agora.",
    "Multiestações do Fábric Cuést: do primeiro ao quinto período.",
    "Cada período dividido nos três laboratórios da prova.",
    "Mais de setecentas imagens do atlas, com setas e leitura passo a passo.",
    "Cento e quarenta e sete estações inéditas, no formato do caderno, com correção comentada.",
    "Lâmina na ocular, exame no negatoscópio e laudo no papel.",
    "O corpo humano inteiro em 3D: gire, disseque e toque para ver o nome.",
    "Tomografia de verdade, corte a corte, nos três planos.",
    "Casos reais: ache a alteração e veja a leitura.",
    "Um pré-check do que cai no seu período.",
    "Oitocentas e dez questões de treino e simulado com relógio.",
    "Tratados feitos pelo monitor, um volume por laboratório, com a sua marca d'água.",
    "Tudo isso por onze e noventa.",
    "Junto com o pacote, sai ainda mais em conta.",
    "Multiestações, no Fábric Cuést.",
]


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", t).split()


def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        prev, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (r != h))
    return d[-1] / max(1, len(ref))


modelo = WhisperModel("small", device="cpu", compute_type="int8")
for nome in sys.argv[1:]:
    mp3 = ROOT / "out/voz/multi" / (nome + ".mp3")
    wav = mp3.with_suffix(".wav")
    subprocess.run([FF, "-v", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(wav)], check=True)
    audio = np.frombuffer(subprocess.check_output([FF, "-v", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]), np.float32)
    segs, info = modelo.transcribe(audio, language="pt", word_timestamps=True, beam_size=5,
                                   initial_prompt="Multiestações do Fabriq Quest. Negatoscópio. Pré-check. Tomografia.")
    pal = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    texto = " ".join(p["w"] for p in pal)
    erro = wer(norm(" ".join(ROTEIRO)), norm(texto))
    # início de cada frase do roteiro: casa a 1ª palavra (normalizada) em ordem
    inicios, k = [], 0
    for f in ROTEIRO:
        alvo = norm(f)[0]
        while k < len(pal) and (norm(pal[k]["w"]) or [""])[0] != alvo:
            k += 1
        inicios.append(pal[k]["s"] if k < len(pal) else None)
        k += 1
    dur = float(info.duration)
    json.dump({"duracao": dur, "erro": erro, "palavras": pal, "inicios": inicios, "texto": texto},
              open(mp3.with_suffix(".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(nome, "duração", round(dur, 2), "erro", round(erro, 3), "inícios", inicios)
    print("   ", texto)
