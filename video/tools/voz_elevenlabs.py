"""Monta out/voz/<voz>/ (linha_NN.wav + voz.json) a partir das tomadas do ElevenLabs (v7).

As tomadas (MP3 de 44,1 kHz) ficam em out/voz/<voz>/tomadas/ com indice.json [[n, arquivo, duração, generation_id], ...].
Para cada frase escolhe a tomada natural (sem a marcação [fast-paced]) com menor erro no reconhecedor e,
no empate, a mais curta; tira o silêncio das pontas (30 ms de margem) e grava o tempo por palavra (faster-whisper).
Uso: ~/venv-video/bin/python -I tools/voz_elevenlabs.py el_lari [--rapidas]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
from faster_whisper import WhisperModel
sys.path.insert(0, str(Path(__file__).resolve().parent))
from voz import LINHAS, norm, wer

ROOT = Path(__file__).resolve().parent.parent
SR = 48000


def pcm(arq, sr):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(arq), "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"])
    return np.frombuffer(raw, np.float32).astype(np.float64)


def aparar(x, sr):
    a = np.abs(x); thr = 0.04 * a.max(); i = np.where(a > thr)[0]
    m = int(0.03 * sr)
    return x[max(0, i[0] - m):min(len(x), i[-1] + m)]


def ajustar(pal):
    """O reconhecedor escreve "FabricQuest" e "R$ 23,99": volta às palavras faladas, que ancoram cenas e legendas."""
    out = []
    i = 0
    while i < len(pal):
        p = pal[i]
        if p["w"].lower().startswith("fabricquest"):
            meio = round((p["s"] + p["e"]) / 2, 2)
            out += [{"w": "Fabric", "s": p["s"], "e": meio}, {"w": "Quest" + p["w"][11:], "s": meio, "e": p["e"]}]
        elif p["w"] == "R" and i + 3 < len(pal) and pal[i + 1]["w"] == "$" and pal[i + 2]["w"].startswith("23"):  # só o preço da v7 (R$ 23,99)
            s0, e0 = p["s"], pal[i + 3]["e"]
            ws = ["vinte", "e", "três", "e", "noventa", "e", "nove."]
            peso = [len(w) + 1 for w in ws]; t = s0
            for w, k in zip(ws, peso):
                d = (e0 - s0) * k / sum(peso); out.append({"w": w, "s": round(t, 2), "e": round(t + d, 2)}); t += d
            i += 4; continue
        else:
            out.append(p)
        i += 1
    return out


def main():
    nome = sys.argv[1]; rapidas = "--rapidas" in sys.argv
    if "--ajustar" in sys.argv:
        arq = ROOT / "out" / "voz" / nome / "voz.json"; doc = json.loads(arq.read_text(encoding="utf-8"))
        for l in doc["linhas"]: l["palavras"] = ajustar(l["palavras"])
        arq.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8"); return
    pasta = ROOT / "out" / "voz" / nome
    idx = json.loads((pasta / "tomadas" / "indice.json").read_text())
    modelo = WhisperModel("medium", device="cpu", compute_type="int8")
    linhas = []
    for n, texto in enumerate(LINHAS, 1):
        cands = [t for t in idx if t[0] == n and (rapidas or not t[1].endswith("r.mp3"))]
        melhor = None
        for _, arq, _, gid in cands:
            x = aparar(pcm(ROOT / arq, SR), SR)
            seg, _ = modelo.transcribe(pcm(ROOT / arq, 16000).astype(np.float32), language="pt", beam_size=5)
            ouvido = " ".join(s.text.strip() for s in seg)
            ref = [w for w in norm(texto) if w not in ("fabriq", "quest")]
            hyp = [w for w in norm(ouvido) if w not in ("fabric", "fabriq", "quest", "west")]
            e = wer(ref, hyp)
            chave = (round(e, 3), len(x))
            if melhor is None or chave < melhor[0]: melhor = (chave, arq, gid, x, ouvido, e)
        _, arq, gid, x, ouvido, e = melhor
        out = pasta / f"linha_{n:02d}.wav"
        with wave.open(str(out), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(x / max(1.0, np.abs(x).max() / 0.98), -1, 1) * 32767).astype("<i2").tobytes())
        seg, _ = modelo.transcribe(x.astype(np.float32)[::3], language="pt", beam_size=5, word_timestamps=True)  # 48k→16k
        pal = ajustar([{"w": p.word.strip(), "s": round(p.start, 2), "e": round(p.end, 2)} for s in seg for p in s.words])
        linhas.append({"n": n, "texto": texto, "arquivo": out.name, "dur": round(len(x) / SR, 3), "ouvido": ouvido,
                       "erro": round(e, 3), "palavras": pal, "tomada": arq, "generation_id": gid})
        print(f"{n}: {Path(arq).name} {len(x)/SR:.2f}s erro {e:.2f} | {ouvido}")
    doc = {"voz": nome, "motor": "elevenlabs:eleven_v4", "voice_id": "Yu6uoFniEUcJhbrF7K1D", "voice_name": "Lari Diniz",
           "erro_medio": round(sum(l["erro"] for l in linhas) / len(linhas), 3), "duracao_total": round(sum(l["dur"] for l in linhas), 2), "linhas": linhas}
    (pasta / "voz.json").write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    print("total falado", doc["duracao_total"], "s · erro médio", doc["erro_medio"])


if __name__ == "__main__":
    main()
