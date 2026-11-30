"""Som do anúncio da Multiestações: voz (take1, Lari Diniz) + trilha (ElevenLabs Music) com ducking + efeitos.

Os efeitos são os sintetizados de tools/som.py (sem amostras de terceiros) e caem nos momentos do vídeo
(MultiAd.jsx), calculados a partir dos tempos das palavras (remotion/voz_multi.json).
Saída: out/som/multi/mix.wav (48 kHz estéreo, pico -3 dBFS); a normalização (-16 LUFS) fica no ffmpeg.
Uso: python -I tools/som_multi.py out/musica/multi_a.mp3
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import som  # funções de efeito (whoosh, pop, tick, click, impact, riser, shimmer)

FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
TOTAL = 59.8
N = int(TOTAL * SR)
V = json.loads((ROOT / "remotion" / "voz_multi.json").read_text(encoding="utf-8"))
I, P = V["inicios"], V["palavras"]
OUT = ROOT / "out" / "som" / "multi"
OUT.mkdir(parents=True, exist_ok=True)


def ler(arq, ch=1):
    raw = subprocess.check_output([FF, "-v", "error", "-i", str(arq), "-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"])
    x = np.frombuffer(raw, np.float32).astype(float)
    return x.reshape(-1, ch) if ch > 1 else x


def quando(n, w):
    import unicodedata, re
    for p in P:
        if p["s"] >= I[n] - 0.01:
            t = re.sub(r"[^\w]", "", p["w"].lower())
            if t.startswith(w):
                return p["s"]
    return I[n]


def place(buf, x, at):
    i = int(round(at * SR))
    if i < 0:
        x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i]


# ---------------------------------------------------------------- efeitos nos momentos do vídeo
fq = 1 / 30
ev = []  # (som, instante, ganho, alinhar_pico)
for k, t in enumerate(I[1:], 1):  # corte de cena: whoosh com pico no corte (variações a/b/c)
    ev.append((["whoosh_a", "whoosh_b", "whoosh_c"][k % 3], t, 0.8, True))
ev += [("riser", I[1], 0.9, True), ("riser", I[12], 1.0, True)]
ev += [("pop", quando(0, "treino"), 0.8, False)]
kD, kL = quando(2, "dividido"), quando(2, "laborat")
ev += [("pop", kD - 2 * fq + i * 4 * fq, 0.7, False) for i in range(3)] + [("pop_hi", kL - 4 * fq + i * 4 * fq, 0.7, False) for i in range(3)]
ev += [("swish", quando(3, "setas") - 8 * fq, 1.0, False)] + [("tick", quando(3, "leitura") + i * 6 * fq, 1.0, False) for i in range(3)]
ev += [("swish", quando(4, "formato") - 6 * fq, 1.0, False), ("tick", quando(4, "corre"), 1.4, False), ("pop", quando(4, "comentada"), 0.7, False)]
ev += [("pop", I[5], 0.8, False), ("click", quando(5, "exame") + 3 * fq, 1.0, False), ("pop_hi", quando(5, "laudo") - 6 * fq, 0.8, False)]
kG = quando(6, "giri")
kCorte = kG - 10 * fq
rateD = 90 / ((I[7] - I[6]) * 30 - (kCorte - I[6]) * 30)
ev += [("swish", kCorte, 0.9, False), ("swish", kCorte + 30 / rateD * fq, 0.9, False), ("swish", kCorte + 60 / rateD * fq, 0.9, False)]
ev += [("click", quando(6, "toque"), 1.2, False), ("pop_hi", quando(6, "toque") + 2 * fq, 0.6, False)]
ev += [("pop", quando(7, "tr") + i * 4 * fq, 0.6, False) for i in range(3)]
kA = quando(8, "acha")
ev += [("click", kA + 8 * fq, 1.2, False), ("shimmer", kA + 12 * fq, 0.6, False), ("swish", quando(8, "veja") - 4 * fq, 0.8, False)]
ev += [("tick", I[9] + (8 + i * 12) * fq, 1.0, False) for i in range(4)]
ev += [("pop", quando(10, "treino") - 2 * fq, 0.7, False), ("pop", quando(10, "simulado") - 2 * fq, 0.7, False)]
ev += [("tick", quando(10, "simulado") + i * 0.5, 0.5, False) for i in range(3)]
ev += [("swish", I[11] + 2 * fq, 0.8, False), ("swish", quando(11, "volume") - 10 * fq, 0.9, False), ("pop", quando(11, "marca") - 2 * fq, 0.8, False)]
ev += [("impact", quando(12, "11") - 3 * fq, 1.0, False)]
kM = quando(13, "mais") - 6 * fq
ev += [("pop", I[13] + 8 * fq, 0.7, False), ("pop", I[13] + 18 * fq, 0.7, False), ("pop_hi", kM, 0.9, False), ("pop_hi", kM + 6 * fq, 0.8, False)]
ev += [("shimmer", I[14] + 2 * fq, 1.0, False), ("click", quando(14, "no") + 6 * fq, 0.8, False)]


def efeitos():
    buf = np.zeros(N)
    for k, (nome, at, g, pico) in enumerate(ev):
        if nome == "tick":
            y, pre = som.tick(2300 + 180 * (k % 5))
        else:
            y, pre = som.SONS[nome]()
        y = y / (np.max(np.abs(y)) + 1e-9)
        place(buf, y * som.db(som.NIVEL[nome]) * g, at - (pre if pico else 0))
    return buf


def envelope_fala(v):
    tt = np.arange(N) / SR
    e = np.zeros(N)
    for p in P:
        a, b = p["s"], p["e"]
        e = np.maximum(e, np.clip(np.minimum((tt - a + 0.08) / 0.08, (b + 0.25 - tt) / 0.25), 0, 1))
    return e


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def salvar(nome, x):
    x = np.clip(x, -1, 1)
    d = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(OUT / nome), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((d * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    musica = ROOT / sys.argv[1]
    voz = ler(ROOT / "out/voz/multi/take1.mp3")
    voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
    # passa-alta 80 Hz leve na voz
    voz = som.fft_filter(voz, lo=80)
    m = ler(musica, 2)
    # grade: acha a fase do compasso (2 s a 120 BPM) pelos graves e encaixa um tempo forte no fim do gancho (I[1])
    g = som.fft_filter(m.mean(1)[: 40 * SR], hi=150)
    env = np.abs(g).reshape(-1, SR // 100).mean(1)
    on = np.maximum(0, np.diff(env, prepend=env[0]))
    dobra = np.zeros(200)
    for i in range(400, len(on)):
        dobra[i % 200] += on[i]
    fase = np.argmax(dobra) / 100
    off = (fase - I[1]) % 2.0
    m = m[int(off * SR):][:N]
    m = np.pad(m, ((0, max(0, N - len(m))), (0, 0)))
    tt = np.arange(N) / SR
    # gancho filtrado (só graves abafados) e queda cheia no corte para a marca; antes do preço, tira os graves e volta no impacto
    lp = np.stack([som.fft_filter(m[:, c], hi=700) for c in range(2)], 1)
    hp = np.stack([som.fft_filter(m[:, c], lo=350) for c in range(2)], 1)
    xf = lambda a, b: np.clip((tt - a) / (b - a), 0, 1)[:, None]
    k_imp = quando(12, "11") - 3 * fq
    a_gancho = xf(I[1] - 0.03, I[1])
    a_preco = xf(I[12] - 1.2, I[12] - 0.9) * (1 - xf(k_imp - 0.02, k_imp))
    m = (lp * 0.75) * (1 - a_gancho) + m * a_gancho
    m = m * (1 - a_preco) + hp * a_preco
    print(f"trilha: fase do compasso {fase:.2f} s, deslocamento {off:.2f} s")
    m *= np.clip((TOTAL - tt) / 0.8, 0, 1)[:, None]
    fala = envelope_fala(voz)
    falando = fala > 0.5
    v_rms = rms_db(voz[falando & (np.abs(voz) > 1e-4)])
    mm = m.mean(1)
    m = m / (np.sqrt(np.mean(mm[tt > 3] ** 2)) + 1e-9) * som.db(v_rms)
    duck = som.db(-17) * fala + som.db(-10) * (1 - fala)
    ultima = P[-1]["e"] + 0.15
    duck = np.where(tt > ultima, np.minimum(som.db(-5), duck + (som.db(-5) - som.db(-10)) * np.clip((tt - ultima) / 0.5, 0, 1)), duck)
    k = int(0.06 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same")
    m *= duck[:, None]
    s = efeitos() * som.db(v_rms + 20)
    mix = voz[:, None] + m + s[:, None]
    pico = np.max(np.abs(mix))
    g = som.db(-3) / pico
    salvar("mix.wav", mix * g); salvar("trilha.wav", m * g); salvar("voz.wav", voz * g); salvar("efeitos.wav", s * g)
    print(f"voz nas falas {rms_db(voz[falando]):.1f} dB · trilha nas falas {rms_db(m.mean(1)[falando]):.1f} dB · {len(ev)} efeitos")
