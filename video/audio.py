"""BGMと効果音をその場で合成する(音源ファイル不要・著作権フリーのオリジナル)。
イメージ:歩きたくなる、前向きな気分になる音(BPM120)。
ウクレレのようなカッティング、歩くようなベース、手拍子とシェイカー、口笛やグロッケンのメロディ。
BGMは難易度(★1〜★5)ごとに5曲。★が上がるほど、少しずつ力強く・にぎやかになる。全体の音量は小さめ(save の LUFS_TARGET)。"""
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



# ---------- 楽器(どれも、その場で合成) ----------
def _env(x, att, dec, sec, rel=0.03):
    return np.minimum(1.0, x / att) * np.exp(-x * dec) * np.clip((sec - x) / rel, 0, 1)


def uke(n, sec=0.55, bright=1.0, dec=6.0):
    """ウクレレ・ギターのような、はじく弦の音(倍音を足して、高い倍音ほど早く消える)"""
    x = tt(sec); f = hz(n); s = np.zeros_like(x)
    for k in range(1, 9):
        s += (1 / k) * np.sin(2 * np.pi * f * k * x + k * 0.3) * np.exp(-x * dec * (1 + 0.55 * (k - 1) * bright))
    return s * np.minimum(1.0, x / 0.003) * np.clip((sec - x) / 0.04, 0, 1) * 0.6


def strum(notes, sec=0.5, down=True, vol=1.0, gap=0.011):
    """和音をかき鳴らす(下ろす/上げる で、弦の鳴る順番を変える)"""
    ns = notes if down else notes[::-1]
    m = Mix(sec + 0.2)
    for k, n in enumerate(ns):
        m.add(uke(n, sec, 1.0 if down else 1.3), k * gap, vol * (1.0 if down else 0.7) / len(ns) * 2)
    return cut(m, sec + 0.1)


def glock(n, sec=0.9):
    """グロッケン(鉄琴):きらっとした明るい音"""
    x = tt(sec); f = hz(n)
    s = np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * 2.76 * f * x) * np.exp(-x * 9) + 0.2 * np.sin(2 * np.pi * 5.4 * f * x) * np.exp(-x * 18)
    return s * _env(x, 0.002, 4.2, sec) * 0.7


def whistle(n, sec=0.5):
    """口笛のようなメロディ(やわらかい正弦波+ゆれ+息の音)"""
    x = tt(sec); f = hz(n)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * x) * np.minimum(1, x / 0.25)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.06 * np.sin(2 * ph)
    air = filt(filt(noise(sec), 6000), 1800, "high") * 0.05
    env = np.minimum(1.0, x / 0.03) * np.clip((sec - x) / 0.06, 0, 1) * (0.85 + 0.15 * np.exp(-x * 6))
    return (s + air) * env * 0.55


def keys(n, sec=0.6):
    """ピアノのような、明るいキーボード"""
    x = tt(sec); f = hz(n)
    s = sum((0.9 ** k / k) * np.sin(2 * np.pi * f * k * 1.0005 ** k * x) * np.exp(-x * (3 + k * 1.6)) for k in range(1, 7))
    return s * np.minimum(1.0, x / 0.003) * np.clip((sec - x) / 0.05, 0, 1) * 0.6


def brass(notes, sec=0.3):
    """ブラスのような短い「パッ」(★5の力強さ用)"""
    x = tt(sec); out = np.zeros_like(x)
    for n in notes:
        f = hz(n)
        for d in (-0.003, 0.003):
            out += 2 * ((f * (1 + d) * x) % 1.0) - 1
    cutoff = 900 + 2600 * np.exp(-x * 9)
    out = filt(out / len(notes) / 2, 3200) * (0.6 + 0.4 * np.exp(-x * 9))
    return out * np.minimum(1.0, x / 0.012) * np.clip((sec - x) / 0.05, 0, 1) * 0.7


def wbass(n, sec=0.45):
    """歩くようなベース(ウッドベース風:まるい音で、すぐ減衰)"""
    x = tt(sec); f = hz(n)
    s = np.sin(2 * np.pi * f * x) + 0.45 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 9) + 0.15 * np.sin(2 * np.pi * 3 * f * x) * np.exp(-x * 14)
    return s * _env(x, 0.006, 5.5, sec) * 0.9


def kick_soft():
    """やわらかく丸いキック"""
    x = tt(0.2); f = 52 + 80 * np.exp(-x * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 17) * np.minimum(1.0, x / 0.004) * 0.8


def snare_soft():
    x = tt(0.22)
    tone = np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * 0.4
    return (filt(filt(noise(0.22), 7000), 900, "high") * np.exp(-x * 20) * 0.6 + tone) * np.minimum(1.0, x / 0.002) * 0.6


def hat(open_=False):
    l = 0.16 if open_ else 0.05
    x = tt(l)
    return filt(noise(l), 7000, "high") * np.exp(-x * (28 if open_ else 75)) * np.minimum(1.0, x / 0.002) * 0.45


def shaker(acc=False):
    x = tt(0.09)
    return filt(filt(noise(0.09), 9000), 3500, "high") * np.sin(np.pi * np.clip(x / 0.09, 0, 1)) ** 1.5 * (0.5 if acc else 0.3)


def clap():
    """手拍子(少しずらして重ねて、人が叩いているように)"""
    m = Mix(0.3)
    for k, d in enumerate((0, 0.009, 0.017)):
        x = tt(0.2)
        m.add(filt(filt(noise(0.2), 6000), 1100, "high") * np.exp(-x * (32 if k < 2 else 18)) * np.minimum(1.0, x / 0.002), d, 0.45)
    return cut(m, 0.25)


def snap():
    x = tt(0.08)
    return filt(filt(noise(0.08), 9000), 2500, "high") * np.exp(-x * 60) * np.minimum(1.0, x / 0.001) * 0.6


def wood(hi=False):
    """ウッドブロックの「コッ」"""
    x = tt(0.12); f = 1250 if hi else 900
    return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.3 * x)) * np.exp(-x * 45) * np.minimum(1.0, x / 0.001) * 0.6


# ---------- 曲のデータ(5曲。メロディは「音名:長さ(8分音符いくつ分)」、R は休み) ----------
_NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def _parse(mel):
    out = []
    for bar, chunk in enumerate(mel.split("|")):
        pos = 0
        for tok in chunk.split():
            name, ln = tok.split(":"); ln = float(ln)
            if name != "R":
                acc = 1 if "#" in name else (-1 if name[1] == "b" else 0)
                n = 12 * (int(name[-1]) + 1) + _NOTE[name[0]] + acc
                out.append((bar * 8 + pos, n, ln))
            pos += ln
    return out


def _tri(root, q="M"):
    """和音(ルートの音名番号と、M / m / 7 / M7 / m7)"""
    iv = {"M": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "M7": (0, 4, 7, 11), "m7": (0, 3, 7, 10), "sus": (0, 5, 7)}[q]
    return [root + i for i in iv]


# 進行は C メジャー基準で書き、曲ごとに「key」だけ移調する(C=0, D=+2, G=-5 …)
_C, _D, _E, _F, _G, _A = 48, 50, 52, 53, 55, 57
SONGS = {
    1: dict(name="おさんぽ", key=0, swing=0.0, lead="glock",
            prog=[(_C, "M"), (_G, "M"), (_A, "m"), (_F, "M")] * 2,
            mel="E5:2 G5:1 E5:1 C5:2 D5:2 | D5:2 B4:2 G4:3 R:1 | C5:1 E5:1 A5:2 G5:2 E5:2 | F5:2 E5:2 D5:4 | "
                "E5:2 G5:1 A5:1 G5:2 E5:2 | D5:1 E5:1 D5:2 B4:2 D5:2 | C5:2 A4:2 C5:1 D5:1 E5:2 | F5:2 A5:2 G5:4",
            drums="light"),
    2: dict(name="ピクニック", key=-5, swing=0.33, lead="whistle",
            prog=[(_C, "M"), (_F, "M"), (_C, "M"), (_G, "M"), (_C, "M"), (_F, "M"), (_G, "M"), (_C, "M")],
            mel="G5:1 C6:1 E6:2 D6:1 C6:1 D6:2 | F6:2 E6:1 D6:1 C6:2 A5:2 | G5:1 C6:1 E6:2 G6:2 E6:2 | D6:4 R:2 G5:2 | "
                "G5:1 C6:1 E6:2 D6:1 C6:1 D6:2 | F6:2 A6:2 G6:2 F6:2 | E6:2 D6:2 G6:2 B5:2 | C6:6 R:2",
            drums="skip"),
    3: dict(name="まちあるき", key=2, swing=0.25, lead="keys",
            prog=[(_C, "M7"), (_A, "m7"), (_D, "m7"), (_G, "7")] * 2,
            mel="E5:1 G5:2 E5:1 D5:1 C5:2 R:1 | C5:1 E5:2 A5:1 G5:2 E5:2 | F5:1 A5:2 F5:1 E5:1 D5:2 R:1 | D5:1 F5:1 G5:2 B5:2 G5:2 | "
                "E5:1 G5:2 E5:1 D5:1 C5:2 E5:1 | A5:2 G5:1 E5:1 C5:2 A4:2 | D5:1 F5:2 A5:1 G5:2 F5:2 | E5:2 D5:2 C5:4",
            drums="walk"),
    4: dict(name="ちょっと本気", key=-3, swing=0.0, lead="whistle_glock",
            prog=[(_F, "M"), (_G, "M"), (_E, "m"), (_A, "m"), (_F, "M"), (_G, "M"), (_C, "M"), (_C, "M")],
            mel="A5:2 G5:1 F5:1 E5:2 C5:2 | D5:1 E5:1 F5:2 G5:2 D5:2 | E5:2 B4:2 E5:1 G5:1 B5:2 | A5:3 G5:1 E5:2 C5:2 | "
                "A5:2 G5:1 F5:1 E5:2 F5:2 | G5:2 A5:1 B5:1 D6:2 B5:2 | C6:2 B5:1 A5:1 G5:2 E5:2 | A5:6 R:2",
            drums="pop"),
    5: dict(name="がんばれ!", key=-2, swing=0.0, lead="brass_glock",
            prog=[(_A, "m"), (_F, "M"), (_C, "M"), (_G, "M"), (_A, "m"), (_F, "M"), (_G, "sus"), (_G, "M")],
            mel="C6:2 B5:2 A5:2 E5:2 | F5:2 G5:2 A5:2 C6:2 | G5:3 E5:1 C5:2 E5:2 | D5:2 E5:2 G5:2 B5:2 | "
                "C6:2 B5:2 A5:2 E5:2 | F5:2 A5:2 C6:2 D6:2 | E6:2 D6:2 C6:2 B5:2 | C6:4 D6:4",
            drums="march"),
}
_BGM_RMS = -14.8        # BGMだけの音量(効果音との釣り合いのため、曲を変えても同じにそろえる)
_SOFT_RMS = -17.8


def _level(out, target_db):
    rms = 20 * np.log10(np.sqrt((out.mean(0) ** 2).mean()) + 1e-9)
    out = out * 10 ** ((target_db - rms) / 20)
    return np.tanh(out / 1.6) * 1.6


def _walk_line(prog, b, key):
    """1小節(4拍)の、歩くベース:ルート → 3度か5度 → 5度 → 次の和音への近づく音"""
    root, q = prog[b % len(prog)]; nxt = prog[(b + 1) % len(prog)][0]
    ch = _tri(root, q)
    r = root - 12 + key; nx = nxt - 12 + key
    third = ch[1] - 12 + key; fifth = ch[2] - 12 + key
    app = nx - 1 if nx > r else nx + 1
    return [r, third if b % 2 == 0 else fifth, fifth if b % 2 == 0 else r + 12, app]


def bgm(sec, bpm=120, level=1):
    """シンキングタイムのBGM(★1〜★5で曲が変わる)。歩きたくなる、前向きな曲"""
    S = SONGS[max(1, min(5, int(level or 1)))]
    beat = 60 / bpm; e8 = beat / 2; key = S["key"]; sw = S["swing"]
    total = int(sec * SR)
    rhy = Mix(sec + 2); lead = Mix(sec + 2); drums = Mix(sec + 2); low = Mix(sec + 2)
    nbars = int(sec / (beat * 4)) + 1
    t8 = lambda i: (i // 2) * beat + (e8 * (1 + sw) if i % 2 else 0)     # 8分音符 i 個目の時刻(はね具合 swing)
    for bar in range(nbars):
        t0 = bar * beat * 4
        root, q = S["prog"][bar % len(S["prog"])]
        ch = [n + 12 + key for n in _tri(root, q)]
        # --- ウクレレのカッティング(ダウン・ダウンアップ・アップダウンアップ) ---
        pat = [(0, 1, .9), (2, 1, .7), (3, 0, .5), (5, 0, .55), (6, 1, .7), (7, 0, .5)]
        if S["drums"] == "march":
            pat = [(i, 1 if i % 2 == 0 else 0, .8 if i % 2 == 0 else .55) for i in range(8)]
        for i, dn, v in pat:
            rhy.add(strum(ch + [ch[0] + 12], 0.45 if dn else 0.3, bool(dn), v), t0 + t8(i), 0.55, pan=0.15)
        if S["lead"] in ("keys",):
            rhy.add(sum(keys(n, 0.5) for n in ch) / 2, t0 + t8(3), 0.35, pan=-0.2)
            rhy.add(sum(keys(n, 0.5) for n in ch) / 2, t0 + t8(7), 0.3, pan=-0.2)
        if S["lead"] == "brass_glock" and bar % 2 == 0:
            rhy.add(brass(ch, 0.35), t0, 0.5, pan=-0.15); rhy.add(brass(ch, 0.25), t0 + t8(3), 0.35, pan=-0.15)
        # --- 歩くベース ---
        if S["drums"] == "march":
            for i in range(8):
                low.add(wbass(root - 12 + key + (12 if i % 2 else 0), 0.25), t0 + t8(i), 0.55)
        else:
            for k, n in enumerate(_walk_line(S["prog"], bar, key)):
                low.add(wbass(n, 0.45), t0 + k * beat, 0.75)
        # --- リズム ---
        for k in range(4):
            tb = t0 + k * beat
            if k in (1, 3):
                drums.add(reverb(clap(), 0.25), tb, 0.55 if S["drums"] != "light" else 0.45)
            if S["drums"] in ("pop", "march"):
                drums.add(kick_soft(), tb, 0.5)
            elif S["drums"] == "walk" and k in (0, 2):
                drums.add(kick_soft(), tb, 0.35)
            if S["drums"] == "march" and k in (1, 3):
                drums.add(snare_soft(), tb, 0.5)
            if S["drums"] == "walk" and k in (1, 3):
                drums.add(snap(), tb + 0.01, 0.4, pan=-0.3)
        for i in range(8):
            drums.add(shaker(i % 2 == 1), t0 + t8(i), 0.5, pan=0.35)
        if S["drums"] in ("pop", "march"):
            for i in range(8):
                if i % 2: drums.add(hat(), t0 + t8(i), 0.3, pan=-0.3)
    # --- メロディ(8小節をくり返す) ---
    mel = _parse(S["mel"])
    loops = int(sec / (beat * 32)) + 1
    for L in range(loops):
        base = L * beat * 32
        for pos, n, ln in mel:
            st = base + t8(int(pos)) + (pos % 1) * e8
            if st > sec: continue
            n2 = n + key
            dur = ln * e8 * 0.95
            if S["lead"] == "glock":
                lead.add(glock(n2, max(0.5, dur + 0.3)), st, 0.55)
            elif S["lead"] == "whistle":
                lead.add(whistle(n2, dur), st, 0.6)
            elif S["lead"] == "keys":
                lead.add(keys(n2, dur + 0.2), st, 0.65); lead.add(glock(n2 + 12, 0.4), st, 0.08)
            elif S["lead"] == "whistle_glock":
                lead.add(whistle(n2, dur), st, 0.55); lead.add(glock(n2, 0.6), st, 0.18)
            else:
                lead.add(whistle(n2, dur), st, 0.45); lead.add(glock(n2, 0.7), st, 0.3); lead.add(whistle(n2 - 12, dur), st, 0.2)
    mus = reverb(rhy.buf[:, :total] + lead.buf[:, :total], 0.2) + low.buf[:, :total]
    out = _level(mus + drums.buf[:, :total], _BGM_RMS)
    f = int(0.4 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out


def bgm_soft(sec, bpm=120):
    """解説・答えのあいだのBGM:同じ明るさで、ウクレレとベースと手拍子だけの、やさしい版"""
    beat = 60 / bpm; e8 = beat / 2; total = int(sec * SR)
    m = Mix(sec + 2); d = Mix(sec + 2)
    prog = SONGS[1]["prog"]
    for bar in range(int(sec / (beat * 4)) + 1):
        t0 = bar * beat * 4; root, q = prog[bar % len(prog)]; ch = [n + 12 for n in _tri(root, q)]
        for i, dn, v in [(0, 1, .7), (3, 0, .4), (4, 1, .55), (6, 1, .5), (7, 0, .35)]:
            m.add(strum(ch, 0.4, bool(dn), v), t0 + i * e8, 0.45)
        for k, n in enumerate(_walk_line(prog, bar, 0)):
            m.add(wbass(n, 0.4), t0 + k * beat, 0.5)
        for k in (1, 3):
            d.add(clap(), t0 + k * beat, 0.25)
        for i in range(8):
            d.add(shaker(i % 2 == 1), t0 + i * e8, 0.25, pan=0.3)
    out = _level(reverb(m.buf[:, :total], 0.25) + d.buf[:, :total], _SOFT_RMS)
    f = int(0.5 * SR)
    out[:, :f] *= np.linspace(0, 1, f); out[:, -f:] *= np.linspace(1, 0, f)
    return out


# ---------- 効果音(BGMと同じ、明るく前向きな音) ----------
def bell(n, sec=1.0, dec=5.0, att=0.004):
    return glock(n, sec)


def tick(hi=False):
    """カウントの音:ウッドブロックの「コッ」"""
    return wood(hi) * 0.9


def whoosh(sec=0.5):
    """場面が切りかわる、軽い風の音"""
    x = np.linspace(0, 1, int(sec * SR))
    n = filt(filt(noise(sec), 5200), 900, "high") * np.sin(np.pi * x) ** 2 * 0.6
    return reverb(n, 0.2)


def sparkle():
    """ヒントが出る音:「ピロリン♪」と上がるグロッケン(ソ-ド-ミ-ソ)"""
    m = Mix(1.6)
    for k, n in enumerate([79, 84, 88, 91]):
        m.add(glock(n, 1.0), k * 0.07, 0.3, pan=-0.3 + k * 0.2)
    return reverb(cut(m, 1.6), 0.25)


def jingle():
    """オープニング:ウクレレの「ジャカジャン!」+口笛の上がるフレーズ"""
    m = Mix(2.6)
    C = [60, 64, 67, 72]
    for t, dn, v in [(0, 1, .8), (0.25, 0, .6), (0.375, 1, .9)]:
        m.add(strum(C, 0.6, bool(dn), v), t, 0.7)
    for k, n in enumerate([72, 76, 79, 84]):
        m.add(whistle(n, 0.22 if k < 3 else 0.6), 0.5 + k * 0.125, 0.5)
    m.add(glock(96, 1.0), 0.875, 0.25)
    m.add(clap(), 0.375, 0.4)
    return reverb(cut(m, 2.6), 0.25)


def drumroll(sec=1.3):
    """「答えは…」のあいだ:シェイカーとウクレレの刻みが、だんだん速く・大きくなる"""
    m = Mix(sec + 0.3)
    t, k = 0.0, 0
    while t < sec:
        p = t / sec
        m.add(shaker(True), t, 0.3 + 0.6 * p, pan=0.2 if k % 2 else -0.2)
        if k % 2 == 0:
            m.add(uke(67 + int(p * 12), 0.15, 1.2, 14), t, 0.15 + 0.3 * p)
        t += 0.125 - 0.07 * p; k += 1
    return reverb(cut(m, sec), 0.2)


def fanfare():
    """正解:「ジャジャーン!」と明るいウクレレ+グロッケン+手拍子"""
    m = Mix(2.8)
    C = [60, 64, 67, 72, 76]
    m.add(strum(C, 0.25, True, 0.8), 0, 0.7); m.add(strum(C, 1.4, True, 1.0), 0.18, 0.8)
    for k, n in enumerate([84, 88, 91, 96]):
        m.add(glock(n, 1.4), 0.18 + k * 0.05, 0.25, pan=-0.3 + k * 0.2)
    for k in range(3):
        m.add(clap(), 0.18 + k * 0.012, 0.5)
    m.add(whistle(84, 0.9), 0.2, 0.3)
    return reverb(cut(m, 2.8), 0.3)


def page():
    """解説のページ送り:小さなグロッケン"""
    return reverb(glock(88, 0.5) * 0.6, 0.2)
