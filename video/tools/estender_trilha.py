"""Estende uma trilha repetindo um trecho de compassos no meio (emenda no ponto de maior semelhança, sem cortes audíveis).

Uso: python -I tools/estender_trilha.py <entrada> <saída.wav> <duração alvo em s> [--corte 20]
Procura o deslocamento L (perto de alvo - duração atual) em que o áudio em <corte> se parece com o áudio em <corte> - L,
e monta: início até <corte> + repetição a partir de <corte> - L, com cruzamento de 40 ms. Grava em 48 kHz estéreo.
"""
import subprocess, sys, wave
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")
SR = 48000
ent, sai, alvo = sys.argv[1], sys.argv[2], float(sys.argv[3])
corte = float(sys.argv[sys.argv.index("--corte") + 1]) if "--corte" in sys.argv else 20.0
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", ent, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"])
x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
dur = len(x) / SR
falta = alvo - dur
mono = x.mean(1)
c = int(corte * SR); jan = int(2.0 * SR)
ref = mono[c:c + jan]
melhor = None
for L in range(int((falta - 0.6) * SR), int((falta + 0.6) * SR), 24):
    y = mono[c - L:c - L + jan]
    s = np.dot(ref, y) / (np.linalg.norm(ref) * np.linalg.norm(y) + 1e-9)
    if melhor is None or s > melhor[0]: melhor = (s, L)
s, L = melhor
if "--L" in sys.argv:  # deslocamento fixo (ex.: 4 compassos), medido pelo andamento
    L = int(float(sys.argv[sys.argv.index("--L") + 1]) * SR); y0 = mono[c - L:c - L + jan]; s = np.dot(ref, y0) / (np.linalg.norm(ref) * np.linalg.norm(y0) + 1e-9)
xf = int(0.04 * SR)
a, b = x[:c], x[c - L:]
r = np.linspace(0, 1, xf)[:, None]
meio = a[-xf:] * (1 - r) + b[:xf] * r
y = np.concatenate([a[:-xf], meio, b[xf:]])
y /= max(1.0, np.abs(y).max() / 0.98)
with wave.open(sai, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype("<i2").tobytes())
print(f"repetição de {L/SR:.3f} s a partir de {corte - L/SR:.2f} s · semelhança {s:.3f} · {dur:.2f} s → {len(y)/SR:.2f} s")
