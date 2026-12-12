"""BGMと効果音をその場で合成する(音源ファイル不要・著作権フリーのオリジナル)。
落ち着いた雰囲気:ドラムなし、低音を強くしない、鋭い音を使わない。
やわらかいパッド+オルゴールのような小さな音+ごく軽い残響。全体の音量も小さめ(save の LUFS_TARGET)。"""
import wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
_rng = np.random.default_rng(7)
LUFS_TARGET = -22.6   # 全体の音量のめやす(YouTubeの標準 -14 より、かなり小さめ)
PEAK_LIMIT = 0.375     # 一番大きい瞬間でもこの値(約 -7dB)を超えない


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


# ---------- 効果音(BGMと同じ C メジャーの明るい音。音量は据え置き) ----------
def bell(n, sec=1.0, dec=5.0, att=0.004):
    """きらっとした、明るいベル(倍音を多めに。ポップなシンセ音)"""
    x = tt(sec); f = hz(n)
    s = (np.sin(2 * np.pi * f * x) + 0.45 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * dec * 0.8)
         + 0.25 * np.sin(2 * np.pi * 3 * f * x) * np.exp(-x * dec * 1.6)
         + 0.12 * np.sin(2 * np.pi * 4.01 * f * x) * np.exp(-x * dec * 2.5))
    return s * np.minimum(1.0, x / att) * np.exp(-x * dec) * np.clip((sec - x) / 0.04, 0, 1) / 1.5


def tick(hi=False):
    """カウントの音:軽い「ぽっ」(BGMの拍に合う、短いプラック)"""
    return pluck(84 if hi else 79, 0.14, 4200, 26) * 0.9


def whoosh(sec=0.5):
    """場面が切りかわる、明るく上がる風の音(高めの息+軽い上昇音)"""
    x = np.linspace(0, 1, int(sec * SR))
    n = filt(filt(noise(sec), 5200), 700, "high") * np.sin(np.pi * x) ** 2 * 0.8
    return reverb(n, 0.25)


def sparkle():
    """ヒントが出る音:上がっていく、きらきらした4つのベル(C-E-G-C)"""
    m = Mix(2.0)
    for k, n in enumerate([84, 88, 91, 96]):
        m.add(bell(n, 1.2, 4.5), k * 0.0625, 0.2, pan=-0.35 + k * 0.23)
    return reverb(cut(m, 2.0), 0.3)


def jingle():
    """オープニング:はずむ上昇アルペジオ(C-E-G-C-E)とやさしい和音"""
    m = Mix(3.0)
    for k, n in enumerate([72, 76, 79, 84, 88]):
        m.add(bell(n, 1.6, 3.6), k * 0.125, 0.26, pan=-0.3 + k * 0.15)
    m.add(pad([60, 64, 67, 71], 2.4, 1800, 0.25, 1.2), 0.4, 0.3)
    return reverb(cut(m, 3.0), 0.3)


def drumroll(sec=1.3):
    """「答えは」のあいだ:軽く駆け上がる16分音符のシンセ(ドラムは使わない)"""
    m = Mix(sec)
    ns = [72, 76, 79, 84, 76, 79, 84, 88, 79, 84, 88, 91]
    step = sec / (len(ns) + 2)
    for k, n in enumerate(ns):
        m.add(pluck(n, 0.25, 3000, 14), k * step, 0.05 + 0.2 * k / len(ns), pan=-0.3 if k % 2 else 0.3)
    m.add(breath(sec, 1500, 6000, 0.3), 0, 0.5)
    return reverb(cut(m, sec), 0.25)


def fanfare():
    """正解:ぱっと明るく広がる、C-E-G-C-Eのベルの和音"""
    m = Mix(3.0)
    for k, n in enumerate([72, 76, 79, 84, 88]):
        m.add(bell(n, 2.2, 2.6), k * 0.07, 0.2, pan=-0.35 + k * 0.17)
    m.add(pad([60, 64, 67, 72], 2.2, 1800, 0.12, 1.1), 0.0, 0.28)
    return reverb(cut(m, 3.0), 0.35)


def page():
    """解説のページ送り:小さな明るいベル"""
    return reverb(bell(88, 0.5, 9.0) * 0.6, 0.2)


# ---------- 軽快な電子ミュージック用の音 ----------
def pluck(n, sec=0.35, cutoff=3400, dec=12.0, det=0.004):
    """シンセのプラック音(2本のノコギリ波+少しの矩形波を、やわらかく削って、すぐ減衰)"""
    x = tt(sec); f = hz(n); w = np.zeros_like(x)
    for d in (-det, det):
        w += 2 * ((f * (1 + d) * x) % 1.0) - 1
    w = w / 2 * 0.8 + 0.25 * np.sign(np.sin(2 * np.pi * f * x))
    env = np.minimum(1.0, x / 0.004) * np.exp(-x * dec) * np.clip((sec - x) / 0.03, 0, 1)
    return filt(w, cutoff) * env


def stab(notes, sec=0.28):
    """裏拍で「ぽん」と鳴る、短いコード"""
    return sum(pluck(n, sec, 2600, 15.0) for n in notes) / len(notes) * 1.4


def bass(n, sec=0.3):
    """軽くはずむ、まるいベース(低い音は強くしすぎない)"""
    x = tt(sec); f = hz(n)
    s = np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * 2 * f * x)
    return s * np.minimum(1.0, x / 0.005) * np.exp(-x * 7.0) * np.clip((sec - x) / 0.03, 0, 1)


def kick_soft():
    """やわらかく丸いキック(ドンと響かせず、「ポッ」と拍を刻むだけ)"""
    x = tt(0.2); f = 52 + 80 * np.exp(-x * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 17) * np.minimum(1.0, x / 0.004) * 0.8


def hat(open_=False):
    l = 0.16 if open_ else 0.05
    x = tt(l)
    return filt(noise(l), 7000, "high") * np.exp(-x * (28 if open_ else 75)) * np.minimum(1.0, x / 0.002) * 0.45


def clap_soft():
    """小さなクラップ(2拍目・4拍目)"""
    x = tt(0.18)
    return filt(filt(noise(0.18), 5500), 1200, "high") * np.exp(-x * 26) * np.minimum(1.0, x / 0.005) * 0.55


# ---------- BGM ----------
# C - G - Am - F(明るい進行はそのまま)。パッドは「add9」で少しきらっとさせる
_CH = [
    (48, [60, 64, 67, 74], [72, 76, 79, 84]),   # C(add9)
    (43, [59, 62, 67, 69], [71, 74, 79, 83]),   # G(add9)
    (45, [57, 60, 64, 71], [69, 72, 76, 81]),   # Am(add9)
    (41, [57, 60, 65, 67], [72, 77, 81, 84]),   # F(add9)
]
_PAT16 = [0, 2, 1, 3, 2, 3, 1, 2, 0, 2, 1, 3, 3, 2, 1, 2]     # 1小節(16分音符16個)のアルペジオ
_BGM_RMS = -14.8        # BGMだけの音量(効果音との釣り合いのため、曲を変えても同じにそろえる)
_SOFT_RMS = -17.8


def _level(out, target_db):
    rms = 20 * np.log10(np.sqrt((out.mean(0) ** 2).mean()) + 1e-9)
    out = out * 10 ** ((target_db - rms) / 20)
    return np.tanh(out / 1.6) * 1.6                     # ごくやわらかい頭打ち(とがった音を作らない)


def bgm(sec, bpm=120):
    """シンキングタイムのBGM。軽快な電子ミュージック(はずむベース・小さなキック・転がるシンセ)。大きな音は使わない"""
    beat = 60 / bpm; six = beat / 4
    total = int(sec * SR)
    bed = Mix(sec + 2); lead = Mix(sec + 2); drums = Mix(sec + 2)
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        root, ch, arp = _CH[(b // 4) % 4]
        if b % 4 == 0:
            bed.add(pad(ch, beat * 4 + 0.6, 2800, 0.12, 0.6), tb, 0.35)
        bed.add(bass(root, beat * 0.55), tb, 0.26)                           # はずむベース(拍と裏拍)
        bed.add(bass(root + 12, beat * 0.4), tb + beat * 0.5, 0.16)
        drums.add(kick_soft(), tb, 0.3)
        drums.add(hat(), tb + beat * 0.5, 0.4, pan=0.25)
        drums.add(hat(), tb + beat * 0.25, 0.12, pan=-0.25); drums.add(hat(), tb + beat * 0.75, 0.12, pan=-0.25)
        if b % 2 == 1:
            drums.add(reverb(clap_soft(), 0.3), tb, 0.35)
        if b % 4 == 3:
            drums.add(hat(True), tb + beat * 0.5, 0.35, pan=0.3)
        for k in range(4):                                                   # 16分音符のシンセ
            n = arp[_PAT16[(b % 4) * 4 + k]]
            lead.add(pluck(n, 0.32, 3400, 13), tb + k * six, 0.32 if k % 2 == 0 else 0.2, pan=-0.4 if k % 2 else 0.4)
        if b % 2 == 1:
            lead.add(stab(ch[:3]), tb + beat * 0.5, 0.2)                       # 裏拍の短いコード
    # キックに合わせて、パッドとベースを少し引っ込める(電子ミュージックらしい、ふくらみ)
    pump = np.ones(bed.buf.shape[1]); x = np.arange(int(beat * SR)) / SR; shape = 1 - 0.35 * np.exp(-x * 10)
    for b in range(nb):
        i = int(b * beat * SR); e = min(len(pump), i + len(shape)); pump[i:e] = shape[: e - i]
    bed.buf *= pump
    mus = reverb(bed.buf[:, :total] + lead.buf[:, :total], 0.22)
    out = _level(mus + drums.buf[:, :total], _BGM_RMS)
    f = int(0.5 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out


def bgm_soft(sec, bpm=120):
    """解説中のBGM。同じ軽快さで、ドラムなし・音数も少なめ(やさしく楽しい)"""
    beat = 60 / bpm
    m = Mix(sec + 2); drums = Mix(sec + 2)
    nb = int(sec / beat) + 1
    for b in range(nb):
        tb = b * beat
        root, ch, arp = _CH[(b // 4) % 4]
        if b % 4 == 0:
            m.add(pad(ch, beat * 4 + 0.8, 2400, 0.3, 0.8), tb, 0.4)
        m.add(bass(root, beat * 0.5), tb, 0.2)
        for k in range(2):                                                   # 8分音符のシンセ
            m.add(pluck(arp[_PAT16[(b % 4) * 4 + k * 2]], 0.32, 3000, 12), tb + k * beat / 2, 0.14 if k == 0 else 0.09, pan=-0.3 if k else 0.3)
        drums.add(hat(), tb + beat * 0.5, 0.2, pan=0.25)
    out = _level(reverb(m.buf[:, : int(sec * SR)], 0.3) + drums.buf[:, : int(sec * SR)], _SOFT_RMS)
    f = int(0.6 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out
