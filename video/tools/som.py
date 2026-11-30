"""Trilha, efeitos e mixagem do anúncio de 30 s, a partir de remotion/plan30.json.

Tudo é gerado por código (sem amostras de terceiros, sem questão de licença):
- trilha eletrônica leve a 120 BPM em lá menor (Am–F–C–G), com a batida entrando no fim do gancho;
- efeitos: whoosh no corte (pico no corte), pop na entrada de cartão, clique no toque,
  tique nos checks, impacto grave só no preço, brilho no final;
- voz na frente, trilha ~18 dB abaixo dela nas falas (ducking), subindo no fim.
Saída: out/som/mix.wav (48 kHz estéreo) e os stems; a normalização final (−16 LUFS,
pico ≤ −1 dBTP) é feita no ffmpeg (tools/finalizar.sh).

Uso: python -I tools/som.py [--voz-dir out/voz/<voz>-alinhada]
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent.parent
SR = 48000
plan = json.loads((ROOT / "remotion" / "plan30.json").read_text(encoding="utf-8"))
TOTAL = plan["total"]
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
OUT = ROOT / "out" / "som"
OUT.mkdir(parents=True, exist_ok=True)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def db(x):
    return 10 ** (x / 20)


def onepole_lp(x, fc):
    """Passa-baixa de 1 polo; fc pode variar no tempo (array)."""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(fr)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(fr, 1)) ** 4)
    if hi: g *= 1 / np.sqrt(1 + (fr / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05):
    t = np.arange(n) / SR; e = np.ones(n)
    e = np.where(t < a, t / max(a, 1e-6), e)
    dd = (t >= a) & (t < a + d)
    e[dd] = 1 - (1 - s) * (t[dd] - a) / d
    e[t >= a + d] = s
    rr = t > (n / SR - r)
    e[rr] *= np.linspace(1, 0, rr.sum()) if rr.any() else 1
    return e


def saw(f, n, harm=10):
    t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, harm + 1):
        if f * k > SR / 2.2: break
        y += np.sin(2 * np.pi * f * k * t) / k
    return y * 0.55


def place(buf, x, at):
    i = int(round(at * SR))
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[: j - i]


midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- trilha
BPM = 120; BEAT = 60 / BPM
DROP = plan["formats"]["v"]["cenas"][0]["t"][1]  # a batida entra no fim do gancho (do plano)
ORIG = DROP - 4 * BEAT         # grade alinhada ao drop
ACORDES = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [52, 55, 60]), (55, [55, 59, 62])]  # Am F C G (raiz, notas)
FIM_MUSICA = TOTAL


def trilha():
    kick = np.zeros(N); hat = np.zeros(N); bass = np.zeros(N); pad = np.zeros(N); pluck = np.zeros(N); clap = np.zeros(N)
    n_beats = int((TOTAL - ORIG) / BEAT) + 1
    # bumbo: senoide com queda de afinação
    tk = t_(0.32); fk = 46 + 110 * np.exp(-tk * 38)
    k1 = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk * 9) + 0.25 * np.exp(-tk * 120) * rng.standard_normal(len(tk)) * 0.3
    th = t_(0.06); h1 = fft_filter(rng.standard_normal(len(th)), lo=7000) * np.exp(-th * 70)
    tc = t_(0.18); c1 = fft_filter(rng.standard_normal(len(tc)), lo=900, hi=6000) * np.exp(-tc * 24)
    for b in range(n_beats):
        tb = ORIG + b * BEAT
        if tb < DROP - 1e-6 or tb > TOTAL - 0.6: continue
        if tb > 29.0: continue
        place(kick, k1, tb)
        place(hat, h1 * (0.9 if b % 2 else 0.6), tb + BEAT / 2)
        if b % 2 == 1 and tb >= DROP + 2 * BEAT: place(clap, c1, tb)
    # baixo em colcheias, acorde por compasso (2 s)
    for b8 in range(n_beats * 2):
        tb = ORIG + b8 * BEAT / 2
        if tb < DROP - 1e-6 or tb > 29.0: continue
        bar = int((tb - ORIG) // (4 * BEAT)) % 4
        root = ACORDES[bar][0] - 24
        n = int(BEAT / 2 * SR * 0.9)
        x = (np.sin(2 * np.pi * midi(root) * np.arange(n) / SR) + 0.35 * saw(midi(root), n, 6)) * env_adsr(n, 0.004, 0.18, 0.5, 0.03)
        place(bass, x * (1.0 if b8 % 2 else 0.8), tb)
    # pad: acordes com dente-de-serra desafinado, entrada suave
    for bar in range(int((TOTAL - ORIG) / (4 * BEAT)) + 2):
        tb = ORIG + bar * 4 * BEAT - 4 * BEAT
        notas = ACORDES[bar % 4][1]
        n = int(4 * BEAT * SR * 1.05)
        x = sum(saw(midi(m), n, 7) + saw(midi(m) * 1.004, n, 7) for m in notas)
        x *= env_adsr(n, 0.25, 0.4, 0.75, 0.3)
        place(pad, x, max(0, tb))
    pad = fft_filter(pad, lo=120, hi=2400)
    # pluck: arpejo em semicolcheias
    for b16 in range(n_beats * 4):
        tb = ORIG + b16 * BEAT / 4
        if tb < 0.3 or tb > 29.2: continue
        bar = int((tb - ORIG) // (4 * BEAT)) % 4
        notas = ACORDES[bar][1]
        m = notas[[0, 1, 2, 1, 0, 2, 1, 2][b16 % 8]] + 12
        n = int(0.22 * SR)
        x = (np.sin(2 * np.pi * midi(m) * np.arange(n) / SR) + 0.3 * np.sin(2 * np.pi * 2 * midi(m) * np.arange(n) / SR)) * np.exp(-np.arange(n) / SR * 18)
        place(pluck, x * (0.8 if b16 % 4 else 1.0), tb)
    tt = np.arange(N) / SR
    # intro mais filtrada; tudo cai no último 0,8 s
    intro = np.clip((tt - 0.0) / 0.6, 0, 1)
    pluck *= np.where(tt < DROP, 0.55, 1.0)
    mus = 0.95 * kick + 0.28 * hat + 0.32 * clap + 0.55 * bass + 0.17 * pad + 0.16 * pluck
    mus *= intro * np.clip((TOTAL - tt) / 0.8, 0, 1)
    return mus


# ---------------------------------------------------------------- efeitos
def whoosh(dur_pre=0.38, dur_pos=0.22, f0=500, f1=4500, peso=1.0):
    n1, n2 = int(dur_pre * SR), int(dur_pos * SR)
    x = rng.standard_normal(n1 + n2)
    fc = np.concatenate([np.geomspace(f0, f1, n1), np.geomspace(f1, f0 * 0.8, n2)])
    y = onepole_lp(x, fc) - onepole_lp(x, fc * 0.18)
    e = np.concatenate([np.linspace(0, 1, n1) ** 2.2, np.exp(-np.arange(n2) / SR * 16)])
    return y * e * peso, dur_pre


def pop(f0=620, f1=300, dur=0.09):
    t = t_(dur); f = f1 + (f0 - f1) * np.exp(-t * 60)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40)
    return y, 0.0


def tick(f=2600, dur=0.035):
    t = t_(dur)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 140) + 0.15 * rng.standard_normal(len(t)) * np.exp(-t * 400), 0.0


def click():
    t = t_(0.05)
    y = fft_filter(rng.standard_normal(len(t)), lo=1500, hi=9000) * np.exp(-t * 300) * 0.8 + np.sin(2 * np.pi * 160 * t) * np.exp(-t * 80) * 0.6
    return y, 0.0


def impact():
    t = t_(1.3); f = 42 + 60 * np.exp(-t * 14)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    n = fft_filter(rng.standard_normal(len(t)), hi=500) * np.exp(-t * 11) * 0.6  # abaixo da faixa da fala (v4)
    return (sub + n) * 1.0, 0.0


def riser(dur=1.5):
    n = int(dur * SR); x = rng.standard_normal(n)
    fc = np.geomspace(300, 7000, n)
    y = onepole_lp(x, fc) - onepole_lp(x, fc * 0.3)
    y *= np.linspace(0, 1, n) ** 2.5
    return y, dur


def shimmer():
    t = t_(1.6); y = np.zeros(len(t))
    for i, m in enumerate([81, 84, 88, 93]):
        tt = np.clip(t - i * 0.06, 0, None)
        y += np.sin(2 * np.pi * midi(m) * tt) * np.exp(-tt * 3.5) * (tt > 0)
    return y * 0.4, 0.0


SONS = {
    "whoosh_a": lambda: whoosh(0.36, 0.2, 400, 4200),
    "whoosh_b": lambda: whoosh(0.30, 0.24, 700, 6000, 0.9),
    "whoosh_c": lambda: whoosh(0.40, 0.18, 300, 3200, 1.1),
    "swish": lambda: whoosh(0.16, 0.12, 1500, 8000, 0.8),
    "pop": lambda: pop(),
    "pop_hi": lambda: pop(950, 480, 0.1),
    "tick": lambda: tick(),
    "click": click,
    "impact": impact,
    "riser": lambda: riser(1.5),
    "shimmer": shimmer,
}
NIVEL = {"whoosh_a": -14, "whoosh_b": -14, "whoosh_c": -14, "swish": -15, "pop": -13, "pop_hi": -12, "tick": -20,
         "click": -15, "impact": -8, "riser": -19, "shimmer": -15}


def efeitos():
    buf = np.zeros(N)
    for k, ev in enumerate(plan["sfx"]):
        y, pre = SONS[ev["s"]]()
        y = y / (np.max(np.abs(y)) + 1e-9)
        if ev["s"] == "tick":  # varia a afinação para não repetir o mesmo som
            y, pre = tick(2300 + 180 * (k % 5))
            y = y / (np.max(np.abs(y)) + 1e-9)
        g = db(NIVEL[ev["s"]]) * ev.get("gain", 1.0)
        place(buf, y * g, ev["at"] - (pre if ev.get("peak") else 0))
    return buf


# ---------------------------------------------------------------- voz
def ler_voz(arq):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(arq), "-af", "highpass=f=80,lowpass=f=11000", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.float32).astype(float)


# --voz-dir <pasta>: usa outra narração (mesmos nomes linha_NN.wav), ex.: a voz trocada e alinhada às legendas
VOZ_DIR = ROOT / sys.argv[sys.argv.index("--voz-dir") + 1] if "--voz-dir" in sys.argv else None


POS = json.loads((VOZ_DIR / "posicoes.json").read_text(encoding="utf-8")) if VOZ_DIR and (VOZ_DIR / "posicoes.json").exists() else {}
TRECHOS = []  # (início, fim) reais de cada fala, para o ducking


def voz():
    buf = np.zeros(N)
    for fl in plan["falas"]:
        x = ler_voz(VOZ_DIR / Path(fl["file"]).name if VOZ_DIR else ROOT / fl["file"])
        x = x / (np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2)) + 1e-9) * db(-20)  # mesmo nível falado em todas as frases
        at = POS.get(str(fl["n"]), fl["at"])  # posição do encaixe (tools/encaixar_voz.py), se houver
        place(buf, x, at)
        fala = np.where(np.abs(x) > 0.01)[0]
        TRECHOS.append((at + (fala[0] / SR if len(fala) else 0), at + (fala[-1] / SR if len(fala) else len(x) / SR)) if POS else (fl["at"], fl["fim"]))
    return buf


def envelope_fala():
    """1 durante as falas (com rampas curtas), 0 fora; base do ducking."""
    tt = np.arange(N) / SR; e = np.zeros(N)
    for a, b in (TRECHOS or [(fl["at"], fl["fim"]) for fl in plan["falas"]]):
        e = np.maximum(e, np.clip(np.minimum((tt - a + 0.08) / 0.08, (b + 0.25 - tt) / 0.25), 0, 1))
    return e


def salvar(nome, x, est=True):
    x = np.clip(x, -1, 1)
    d = np.stack([x, x], 1) if est else x[:, None]
    with wave.open(str(OUT / nome), "wb") as w:
        w.setnchannels(d.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((d * 32767).astype("<i2").tobytes())


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


# --musica <arquivo>: trilha pronta (v7: ElevenLabs Music) no lugar da sintetizada, cortada no TOTAL com fade de 0,8 s
MUSICA = ROOT / sys.argv[sys.argv.index("--musica") + 1] if "--musica" in sys.argv else None


def trilha_arquivo(arq):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(arq), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    x = np.frombuffer(raw, np.float32).astype(float)[:N]
    x = np.pad(x, (0, N - len(x)))
    tt = np.arange(N) / SR
    return x * np.clip((TOTAL - tt) / 0.8, 0, 1)


if __name__ == "__main__":
    v = voz(); m = trilha_arquivo(MUSICA) if MUSICA else trilha(); s = efeitos()
    fala = envelope_fala()
    tt = np.arange(N) / SR
    falando = fala > 0.5
    v_rms = rms_db(v[falando & (np.abs(v) > 1e-4)])
    # trilha: −18 dB da voz nas falas, −11 dB nos respiros, sobe no fim (depois da última fala)
    m = m / (np.sqrt(np.mean(m[tt > DROP] ** 2)) + 1e-9) * db(v_rms)
    duck = db(-18) * fala + db(-11) * (1 - fala)
    ultima = (TRECHOS[-1][1] if TRECHOS else plan["falas"][-1]["fim"]) + 0.2
    duck = np.where(tt > ultima, np.minimum(db(-6), duck + (db(-6) - db(-11)) * np.clip((tt - ultima) / 0.6, 0, 1)), duck)
    # suaviza o ducking (≈ 60 ms)
    k = int(0.06 * SR); duck = np.convolve(duck, np.ones(k) / k, mode="same")
    m *= duck
    mix = v + m + s * db(v_rms + 20)  # efeitos relativos à voz
    pico = np.max(np.abs(mix))
    mix = mix / pico * db(-3)
    for nome, x in [("voz.wav", v / pico * db(-3)), ("trilha.wav", m / pico * db(-3)), ("efeitos.wav", s * db(v_rms + 20) / pico * db(-3)), ("mix.wav", mix)]:
        salvar(nome, x)
    m_f = rms_db(m[falando]); v_f = rms_db(v[falando])
    print(f"voz nas falas {v_f:.1f} dB · trilha nas falas {m_f:.1f} dB (diferença {v_f - m_f:.1f} dB) · {len(plan['sfx'])} efeitos")
