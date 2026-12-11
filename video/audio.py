"""BGMと効果音をその場で合成する(音源ファイル不要・著作権フリーのオリジナル)。
近未来っぽいシンセ(スーパーソウ・FMベル・サブベース)+ディレイ+リバーブ、ステレオ。"""
import wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
_rng = np.random.default_rng(7)


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def adsr(n, a=0.005, d=0.1, s=0.0, r=0.05):
    x = np.arange(n) / SR
    e = np.where(x < a, x / max(a, 1e-6), s + (1 - s) * np.exp(-(x - a) / max(d, 1e-6)))
    return e * np.clip((n / SR - x) / max(r, 1e-6), 0, 1)


def noise(sec):
    return _rng.uniform(-1, 1, int(sec * SR))


def filt(sig, f, kind="low", order=2):
    b, a = butter(order, min(f, SR / 2 - 100) / (SR / 2), btype=kind)
    return lfilter(b, a, sig, axis=-1)


def saw(f, sec, ph=0.0):
    return 2 * ((f * tt(sec) + ph) % 1.0) - 1


def stereo(sig, pan=0.0):
    if sig.ndim == 2:
        return sig
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.vstack([sig * l * 1.414, sig * r * 1.414])


_IR = None


def reverb(sig, mix=0.3, size=1.8):
    """きらっと広がる空間(ステレオのリバーブ)"""
    global _IR
    if _IR is None:
        n = int(size * SR)
        dec = np.exp(-tt(size) * 3.2)
        _IR = np.vstack([filt(noise(size), 6000) * dec, filt(noise(size), 6000) * dec]) * 0.06
    s = stereo(sig)
    wet = np.vstack([fftconvolve(s[0], _IR[0])[: s.shape[1]], fftconvolve(s[1], _IR[1])[: s.shape[1]]])
    return s * (1 - mix) + wet * mix * 3


def pingpong(sig, delay, fb=0.45, n=5):
    """左右に跳ねるディレイ"""
    s = stereo(sig)
    d = int(delay * SR)
    out = np.zeros((2, s.shape[1] + d * n))
    out[:, : s.shape[1]] += s
    mono = s.mean(0)
    for k in range(1, n + 1):
        ch = k % 2
        out[ch, k * d: k * d + len(mono)] += filt(mono, 5000) * (fb ** k)
    return out


class Mix:
    def __init__(self, sec):
        self.sec = sec
        self.buf = np.zeros((2, int(sec * SR) + SR * 3))

    def add(self, sig, start, vol=1.0, pan=0.0):
        s = stereo(sig, pan)
        i = int(start * SR)
        if i >= self.buf.shape[1]:
            return
        e = min(self.buf.shape[1], i + s.shape[1])
        self.buf[:, i:e] += s[:, : e - i] * vol

    def save(self, path):
        b = self.buf[:, : int(self.sec * SR)]
        b = np.tanh(b * 1.2) / np.tanh(1.2)
        b = b / max(1e-9, np.max(np.abs(b))) * 0.9
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((b.T * 32767).astype("<i2").tobytes())


def cut(m, sec):
    return m.buf[:, : int(sec * SR)]


# ---------- 音色 ----------
def supersaw(notes, sec, cutoff=2400):
    """厚みのあるパッド(デチューンした7本のノコギリ波×和音)"""
    L = np.zeros(int(sec * SR)); R = np.zeros_like(L)
    for n in notes:
        for k, dt in enumerate([-0.18, -0.11, -0.05, 0, 0.05, 0.11, 0.18]):
            w = saw(hz(n) * 2 ** (dt / 12), sec, ph=k * 0.137)
            (L if k % 2 else R)[:] += w
            if k == 3:
                L += w
    s = np.vstack([L, R]) / (len(notes) * 4)
    s = filt(s, cutoff)
    return s * adsr(s.shape[1], 0.25, 2.0, 0.75, 0.4)


def fmbell(n, sec=0.6, ratio=3.5, idx=2.5, dec=5.0):
    """近未来っぽいFMベル"""
    x = tt(sec)
    mod = np.sin(2 * np.pi * hz(n) * ratio * x) * idx * np.exp(-x * dec * 1.5)
    return np.sin(2 * np.pi * hz(n) * x + mod) * np.exp(-x * dec) * adsr(len(x), 0.002, 9, 1, 0.03)


def sub(n, sec):
    x = tt(sec)
    return (np.sin(2 * np.pi * hz(n) * x) + 0.25 * np.tanh(3 * np.sin(2 * np.pi * hz(n) * x))) * adsr(len(x), 0.005, 9, 1, 0.03)


def kick():
    x = tt(0.35)
    f = 45 + 120 * np.exp(-x * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 9) * 1.1


def clap():
    s = np.zeros(int(0.25 * SR))
    for k, o in enumerate([0, 0.011, 0.022]):
        i = int(o * SR); n = filt(noise(0.25), 1200, "high")[: len(s) - i]
        s[i:] += n * np.exp(-tt(0.25)[: len(s) - i] * (40 if k < 2 else 14))
    return filt(s, 7000) * 0.7


def hat(open_=False):
    l = 0.18 if open_ else 0.05
    return filt(noise(l), 8000, "high") * np.exp(-tt(l) * (18 if open_ else 80)) * 0.5


def blip(up=True):
    """ピッという電子音(カウント用)"""
    x = tt(0.09)
    f = (1800 if up else 1400) * (1 + 0.3 * np.exp(-x * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 45)


tick = lambda hi=False: blip()


def whoosh(sec=0.5):
    """シュッと通り過ぎるSF風の音"""
    n = noise(sec)
    x = np.linspace(0, 1, len(n))
    out = np.zeros_like(n)
    for k, f in enumerate([600, 1500, 3500, 7000]):  # 帯域をずらして重ね、上昇感を出す
        band = filt(filt(n, f * 1.4), f * 0.7, "high")
        out += band * np.exp(-((x - 0.3 - k * 0.12) ** 2) / 0.02)
    return reverb(out * 2.0, 0.35)


def sparkle():
    """キラリン(ヒント登場)"""
    m = Mix(2.0)
    for k, n in enumerate([88, 91, 95, 100, 103]):
        m.add(fmbell(n, 0.5, 2.0, 1.2, 9), k * 0.045, 0.22, pan=-0.6 + k * 0.3)
    return reverb(cut(m, 2.0), 0.45)


def jingle():
    """オープニングのジングル(上昇するFMアルペジオ→和音)"""
    m = Mix(3.0)
    for k, n in enumerate([69, 76, 81, 83, 88]):
        m.add(pingpong(fmbell(n, 0.4, 3.5, 2.2, 7), 0.12, 0.35, 3), k * 0.07, 0.28)
    m.add(supersaw([57, 64, 69, 71, 76], 1.6, 3500), 0.35, 0.9)
    m.add(sub(45, 1.0), 0.35, 0.35)
    m.add(kick(), 0.35, 0.6)
    m.add(fmbell(93, 1.4, 2.0, 1.0, 2.5), 0.35, 0.15)
    return reverb(cut(m, 3.0), 0.3)


def drumroll(sec=1.3):
    """「答えは…」のライザー(ノイズとシンセがせり上がる)"""
    x = tt(sec); p = x / sec
    n = noise(sec)
    rise = filt(n, 1500, "high") * p ** 2 * 0.5
    f = 200 * 2 ** (p * 3)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 * p
    m = Mix(sec)
    m.add(rise + tone, 0, 1.0)
    t = 0.0
    while t < sec - 0.05:  # 細かくなっていくパルス
        m.add(blip(False) * (0.2 + 0.5 * t / sec), t, 0.6, pan=0.4 if int(t * 20) % 2 else -0.4)
        t += 0.16 - 0.11 * t / sec
    return reverb(cut(m, sec), 0.3)


def fanfare():
    """正解の音(控えめな、やわらかいベルの和音)"""
    m = Mix(2.5)
    for k, n in enumerate([76, 81, 85, 88]):
        m.add(fmbell(n, 1.6, 2.0, 0.8, 2.8), k * 0.06, 0.12, pan=-0.45 + k * 0.3)
    m.add(supersaw([69, 73, 76, 81], 1.6, 1800), 0.05, 0.25)
    return reverb(cut(m, 2.5), 0.4)


def bgm(sec, bpm=118):
    """シンキングタイムのBGM。近未来系のシンセポップ。
    Fmaj7 - G6 - Em7 - Am9 の4小節ループ、サブベースとパッドはキックに合わせてうねる(サイドチェイン)"""
    beat = 60 / bpm
    total = int(sec * SR)
    chords = [(41, [65, 69, 72, 76]), (43, [67, 71, 74, 76]), (40, [64, 67, 71, 74]), (45, [69, 72, 76, 71 + 12])]
    arps = [[77, 81, 84, 88], [79, 83, 86, 88], [76, 79, 83, 86], [81, 84, 88, 83]]
    music = Mix(sec + 2)
    drums = Mix(sec + 2)
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        bar = (b // 4) % 4
        root, ch = chords[bar]
        if b % 4 == 0:
            music.add(supersaw(ch, beat * 4 + 0.3, 2200 + 600 * (bar % 2)), tb, 0.55)
        for h in range(2):  # サブベース(8分)
            music.add(sub(root, beat / 2 * 0.95), tb + h * beat / 2, 0.42)
        drums.add(kick(), tb, 0.75)
        if b % 2 == 1:
            drums.add(reverb(clap(), 0.35), tb, 0.35)
        drums.add(hat(), tb + beat / 2, 0.35, pan=0.3)
        for k in range(4):
            drums.add(hat(), tb + k * beat / 4, 0.12, pan=-0.3)
        for k in range(4):  # FMベルのアルペジオ(16分・ピンポンディレイ)
            n = arps[bar][(k + b) % 4]
            music.add(fmbell(n, 0.35, 3.5, 1.8, 9), tb + k * beat / 4, 0.09, pan=-0.5 if k % 2 else 0.5)
    # サイドチェイン(キックのたびにパッドとベースが少し引っ込む)
    pump = np.ones(music.buf.shape[1])
    x = np.arange(int(beat * SR)) / SR
    shape = 1 - 0.55 * np.exp(-x * 9)
    for b in range(nb):
        i = int(b * beat * SR)
        e = min(len(pump), i + len(shape))
        pump[i:e] = shape[: e - i]
    music.buf *= pump
    m = music.buf[:, :total]
    m = pingpong(m, beat * 0.75, 0.3, 3)[:, :total] * 0.8 + reverb(m, 0.25) * 0.4
    out = m + drums.buf[:, :total]
    fade = int(0.3 * SR)
    out[:, :int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))
    out[:, -fade:] *= np.linspace(1, 0, fade)
    return out


def bgm_soft(sec, bpm=84):
    """解説中のおだやかなBGM(ドラムなし。パッドとベルだけ)"""
    beat = 60 / bpm
    m = Mix(sec + 2)
    chords = [[65, 69, 72, 76], [67, 71, 74, 79], [64, 67, 71, 74], [69, 72, 76, 79]]
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        ch = chords[(b // 4) % 4]
        if b % 4 == 0:
            m.add(supersaw(ch, beat * 4 + 0.6, 1300), tb, 0.35)
            m.add(sub(ch[0] - 24, beat * 4), tb, 0.12)
        if b % 2 == 0:
            m.add(fmbell(ch[(b // 2) % 4] + 12, 1.2, 2.0, 0.9, 3.0), tb, 0.06, pan=-0.4 if b % 4 else 0.4)
    out = m.buf[:, : int(sec * SR)]
    out = pingpong(out, beat * 0.75, 0.3, 3)[:, : int(sec * SR)] * 0.7 + reverb(out, 0.3) * 0.5
    f = int(0.6 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out


def page():
    """解説のページめくり音"""
    return reverb(fmbell(84, 0.25, 1.5, 0.6, 14) * 0.6, 0.3)
