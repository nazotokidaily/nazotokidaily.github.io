"""BGMと効果音をその場で合成する(音源ファイル不要・著作権フリーのオリジナル)。
落ち着いた雰囲気:ドラムなし、低音を強くしない、鋭い音を使わない。
やわらかいパッド+オルゴールのような小さな音+ごく軽い残響。全体の音量も小さめ(save の LUFS_TARGET)。"""
import wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
_rng = np.random.default_rng(7)
LUFS_TARGET = -21.0   # 全体の音量のめやす(YouTubeの標準 -14 より、かなり小さめ)
PEAK_LIMIT = 0.45     # 一番大きい瞬間でもこの値(約 -7dB)を超えない


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def tt(sec):
    return np.arange(int(sec * SR)) / SR


def noise(sec):
    return _rng.uniform(-1, 1, int(sec * SR))


def filt(sig, f, kind="low", order=2):
    b, a = butter(order, min(f, SR / 2 - 100) / (SR / 2), btype=kind)
    return lfilter(b, a, sig, axis=-1)


def stereo(sig, pan=0.0):
    if sig.ndim == 2:
        return sig
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.vstack([sig * l * 1.414, sig * r * 1.414])


_IR = None


def reverb(sig, mix=0.3, size=1.8):
    """やわらかく広がる空間(高い音を落とした、暗めの残響)"""
    global _IR
    if _IR is None:
        n = int(size * SR)
        dec = np.exp(-tt(size) * 3.0)
        _IR = np.vstack([filt(noise(size), 3500) * dec, filt(noise(size), 3500) * dec]) * 0.06
    s = stereo(sig)
    wet = np.vstack([fftconvolve(s[0], _IR[0])[: s.shape[1]], fftconvolve(s[1], _IR[1])[: s.shape[1]]])
    return s * (1 - mix) + wet * mix * 3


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
        b = self.buf[:, : int(self.sec * SR)].copy()
        # 目標の音量(LUFS)にそろえる。ただし一番大きい瞬間が PEAK_LIMIT を超えない範囲で
        mono = b.mean(0)
        hp = filt(mono, 60, "high")                         # 聞こえない低音は音量の計算から外す
        win = int(0.4 * SR)
        ms = np.array([(hp[i:i + win] ** 2).mean() for i in range(0, max(1, len(hp) - win), win // 2)])
        ms = ms[ms > 1e-9 * ms.max()] if ms.max() > 0 else ms
        loud = -0.691 + 10 * np.log10(max(ms.mean(), 1e-12) * 1.0)   # おおよその LUFS(簡易)
        gain = 10 ** ((LUFS_TARGET - loud) / 20)
        b = b * gain
        pk = np.max(np.abs(b))
        if pk > PEAK_LIMIT:
            b = b * (PEAK_LIMIT / pk)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((b.T * 32767).astype("<i2").tobytes())


def cut(m, sec):
    return m.buf[:, : int(sec * SR)]


# ---------- 音色(どれも、出だしをなだらかにして「ポン」と鋭く鳴らさない) ----------
def soft(n, sec=1.2, dec=3.5, bright=0.22, att=0.012):
    """オルゴールのようなやわらかい音。丸い正弦波が中心で、倍音は少しだけ"""
    x = tt(sec)
    f = hz(n)
    s = (np.sin(2 * np.pi * f * x)
         + bright * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * dec * 1.2)
         + bright * 0.25 * np.sin(2 * np.pi * 3 * f * x) * np.exp(-x * dec * 2.4))
    env = np.minimum(1.0, x / att) ** 2 * np.exp(-x * dec) * np.clip((sec - x) / 0.04, 0, 1)
    return s * env


def pad(notes, sec, cutoff=1100, att=1.1, rel=1.1):
    """ゆっくり立ち上がる、やわらかいパッド(少しずらした正弦波の重ね+高音をカット)"""
    x = tt(sec)
    L = np.zeros_like(x); R = np.zeros_like(x)
    for n in notes:
        f = hz(n)
        for d, side in ((-0.0035, L), (0.0035, R), (0.0, L), (0.0, R)):
            side += np.sin(2 * np.pi * f * (1 + d) * x) + 0.18 * np.sin(2 * np.pi * 2 * f * (1 + d) * x + 0.7)
    s = np.vstack([L, R]) / (len(notes) * 4)
    s = filt(s, cutoff)
    env = np.minimum(1.0, x / att) ** 2 * np.clip((sec - x) / rel, 0, 1) ** 2
    return s * env


def breath(sec, lo=300, hi=2200, peak=0.5):
    """息のような、ごくやわらかい風の音(ゆっくり出て、ゆっくり消える)"""
    x = np.linspace(0, 1, int(sec * SR))
    n = filt(filt(noise(sec), hi), lo, "high")
    return n * np.sin(np.pi * x) ** 2 * peak


# ---------- 効果音 ----------
def tick(hi=False):
    """カウントの音:小さな、まるい「コツ」"""
    return soft(79 if hi else 74, 0.16, 28, 0.1, 0.006)


def whoosh(sec=0.5):
    """場面が切りかわる、やわらかい風の音"""
    return reverb(breath(sec, 350, 1800, 0.9), 0.3)


def sparkle():
    """ヒントが出る音:やさしい3つのベル"""
    m = Mix(2.0)
    for k, n in enumerate([84, 88, 91]):
        m.add(soft(n, 1.6, 3.2, 0.18), k * 0.12, 0.22, pan=-0.3 + k * 0.3)
    return reverb(cut(m, 2.0), 0.4)


def jingle():
    """オープニング:やわらかく上がる3音と、やさしい和音"""
    m = Mix(3.0)
    for k, n in enumerate([72, 76, 79]):
        m.add(soft(n, 1.8, 2.8, 0.2), k * 0.22, 0.3, pan=-0.2 + k * 0.2)
    m.add(pad([60, 64, 67, 71], 2.6, 900, 0.5, 1.4), 0.3, 0.35)
    return reverb(cut(m, 3.0), 0.35)


def drumroll(sec=1.3):
    """「答えは」のあいだ:ゆっくりふくらむ、やさしい響き(ドラムや連打は使わない)"""
    m = Mix(sec)
    m.add(pad([55, 62], sec, 800, sec * 0.8, 0.3), 0, 0.5)
    m.add(breath(sec, 400, 1500, 0.25), 0, 1.0)
    return reverb(cut(m, sec), 0.25)


def fanfare():
    """正解:ふわっとほどける、やさしいベルの和音"""
    m = Mix(3.0)
    for k, n in enumerate([72, 76, 79, 84]):
        m.add(soft(n, 2.4, 2.2, 0.15), k * 0.09, 0.2, pan=-0.3 + k * 0.2)
    m.add(pad([60, 64, 67], 2.4, 800, 0.35, 1.2), 0.0, 0.25)
    return reverb(cut(m, 3.0), 0.4)


def page():
    """解説のページ送り:ごく小さなやわらかい音"""
    return reverb(soft(79, 0.6, 7, 0.1, 0.01) * 0.6, 0.25)


# ---------- BGM ----------
# C - G - Am - F(明るくおだやかな、よく聞く進行)。パッドは「add9」で少しきらっとさせる
_CH = [
    (48, [60, 64, 67, 74], [72, 76, 79, 84]),   # C(add9)
    (43, [59, 62, 67, 69], [71, 74, 79, 83]),   # G(add9)
    (45, [57, 60, 64, 71], [69, 72, 76, 81]),   # Am(add9)
    (41, [57, 60, 65, 67], [72, 77, 81, 84]),   # F(add9)
]
_PAT = [0, 1, 2, 1, 3, 2, 1, 2]                  # 1小節(8分音符8つ)のアルペジオの並び


def bgm(sec, bpm=88):
    """シンキングタイムのBGM。ドラムなし。明るいパッドと、軽やかに転がるオルゴール"""
    beat = 60 / bpm
    total = int(sec * SR)
    m = Mix(sec + 2)
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        root, ch, arp = _CH[(b // 4) % 4]
        if b % 4 == 0:
            m.add(pad(ch, beat * 4 + 1.2, 2200, 0.9, 1.2), tb, 0.5)
            m.add(pad([root], beat * 4 + 1.2, 320, 0.9, 1.2), tb, 0.3)        # 低音はごく控えめ
        for h in range(2):                                                    # 8分音符でオルゴール
            k = _PAT[((b % 4) * 2 + h) % 8]
            m.add(soft(arp[k], 1.3, 3.4, 0.32), tb + h * beat / 2, 0.15 if h == 0 else 0.10,
                  pan=-0.35 if k % 2 else 0.35)
    out = reverb(m.buf[:, :total], 0.3)
    f = int(0.6 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out


def bgm_soft(sec, bpm=70):
    """解説中のBGM。シンキングよりも静かで、やさしい明るさ。パッドと、ゆったりしたオルゴール"""
    beat = 60 / bpm
    m = Mix(sec + 2)
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        root, ch, arp = _CH[(b // 4) % 4]
        if b % 4 == 0:
            m.add(pad(ch, beat * 4 + 1.4, 1800, 1.1, 1.4), tb, 0.5)
        if b % 2 == 0:
            m.add(soft(arp[(b // 2) % 4], 1.8, 3.0, 0.25), tb, 0.09, pan=-0.3 if (b // 2) % 2 else 0.3)
    out = reverb(m.buf[:, : int(sec * SR)], 0.35)
    f = int(0.8 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out
