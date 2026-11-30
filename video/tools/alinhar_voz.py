"""Troca de voz sem refazer a imagem: alinha uma narração nova às legendas já gravadas no vídeo.

Cada frase nova (out/voz/<voz>/linha_NN.wav, com tempo por palavra no voz.json) é cortada no início de
cada bloco de legenda e cada pedaço é esticado ou encurtado (rubberband, sem mudar o tom) para começar
no mesmo instante do bloco correspondente em remotion/plan30.json. O fim da fala cai no mesmo "fim" do plano.
Saída: out/voz/<voz>-alinhada/linha_NN.wav (48 kHz) e um resumo dos ajustes.

Uso: python3 tools/alinhar_voz.py <voz>      (ex.: pf_dora)
"""
import json, subprocess, sys, unicodedata, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
LIMITE = (0.9, 1.6)   # razão de tempo aceita por pedaço (fora disso, o pedaço fica no limite)
MAX_LENTO = 1.08       # a fala nunca fica mais que 8 % mais lenta; o que faltar vira pausa


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    return "".join(c for c in w if not unicodedata.combining(c) and (c.isalnum()))


def ler(arq):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(arq), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32).astype(np.float64)


def esticar(x, fator):
    """fator = duração nova / duração original (rubberband preserva o tom)."""
    if len(x) < SR * 0.03 or abs(fator - 1) < 0.01:
        return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", f"rubberband=tempo={1 / fator:.5f}:pitchq=quality:window=standard:smoothing=on:formant=preserved",
                        "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).astype(np.float64)


def silencio(x, t, raio=0.08, janela=0.012):
    """Instante (s) de menor energia a até ±raio de t."""
    w = int(janela * SR); a = max(0, int((t - raio) * SR)); b = min(len(x) - w, int((t + raio) * SR))
    if b <= a:
        return t
    e = [np.sum(x[i:i + w] ** 2) for i in range(a, b, w // 3)]
    return (a + int(np.argmin(e)) * (w // 3) + w // 2) / SR


def fade(x, ms=6):
    n = min(len(x) // 2, int(SR * ms / 1000))
    if n > 0:
        x = x.copy(); r = np.linspace(0, 1, n); x[:n] *= r; x[-n:] *= r[::-1]
    return x


def main():
    voz = sys.argv[1]
    plan = json.loads((ROOT / "remotion" / "plan30.json").read_text())
    vj = json.loads((ROOT / "out" / "voz" / voz / "voz.json").read_text())
    saida = ROOT / "out" / "voz" / f"{voz}-alinhada"; saida.mkdir(parents=True, exist_ok=True)
    leg = plan["legendas"]
    resumo = []
    for fala, linha in zip(plan["falas"], vj["linhas"]):
        at, fim = fala["at"], fala["fim"]
        blocos = [l for l in leg if at - 0.01 <= l["t"][0] < fim]
        palavras = linha["palavras"]; nw = [norm(p["w"]) for p in palavras]
        # âncoras: início de cada bloco de legenda ↔ início da palavra correspondente na voz nova
        alvo, fonte, j = [], [], 0
        for b in blocos:
            p0 = norm(b["text"].split()[0])
            for k in range(j, len(nw)):
                if nw[k] == p0 or (p0.startswith("fab") and nw[k].startswith("fab")) or (len(p0) >= 4 and nw[k].startswith(p0[:4])):
                    alvo.append(b["t"][0] - at); fonte.append(palavras[k]["s"] if k else 0.0); j = k + 1; break
        if not alvo or alvo[0] > 0.05:
            alvo.insert(0, 0.0); fonte.insert(0, 0.0)
        fim_novo = palavras[-1]["e"]
        alvo.append(fim - at); fonte.append(fim_novo)
        x = ler(ROOT / "out" / "voz" / voz / linha["arquivo"])
        # corta no ponto mais silencioso perto da fronteira entre palavras (evita estalo e sílaba cortada)
        fonte = [fonte[0]] + [silencio(x, f) for f in fonte[1:-1]] + [fonte[-1]]
        pedacos, ajustes = [], []
        for a0, a1, f0, f1 in zip(alvo, alvo[1:], fonte, fonte[1:]):
            seg = x[int(f0 * SR):int(f1 * SR)]
            fator = (a1 - a0) / max(1e-3, f1 - f0)
            fator = min(max(fator, LIMITE[0]), LIMITE[1])
            # Desacelerar a fala soa arrastado: acima de +8 %, o resto vira pausa entre os blocos.
            pausa = max(0.0, (a1 - a0) - (f1 - f0) * MAX_LENTO) if fator > MAX_LENTO else 0.0
            y = fade(esticar(seg, min(fator, MAX_LENTO)))
            pedacos.append(np.concatenate([y, np.zeros(int(pausa * SR))]) if pausa else y)
            ajustes.append(round(min(fator, MAX_LENTO), 3) if not pausa else f"{MAX_LENTO}+{pausa:.2f}s")
        cauda = x[int(fim_novo * SR):]  # respiração/decaimento depois da última palavra, sem mudar
        y = np.concatenate(pedacos + [fade(cauda)])

        with wave.open(str(saida / linha["arquivo"]), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
        desvio = round(sum(len(p) for p in pedacos) / SR - (fim - at), 3)
        resumo.append({"n": linha["n"], "ajustes": ajustes, "ancoras": len(alvo) - 1, "desvio_fim_s": desvio})
        print(f"frase {linha['n']}: {len(alvo) - 1} trechos · velocidade relativa {ajustes} · fim {desvio:+.2f} s")
    (saida / "alinhamento.json").write_text(json.dumps(resumo, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
