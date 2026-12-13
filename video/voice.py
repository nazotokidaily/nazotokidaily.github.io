"""モカの声(Open JTalk で読み上げ。インターネット不要・クレジット表記不要)。

say(text) で、Mix にそのまま足せるステレオの音(44.1kHz)を返します。
声の高さ・速さは PITCH / SPEED で調整できます。
読み方がおかしい言葉は、問題データに yomi(読み上げ用のひらがな)を書くか、FIX に追加してください。
"""
import re
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt
import pyopenjtalk

SR = 44100
PITCH = 2.5      # 声の高さ(半音。大きいほど高い声)
SPEED = 1.08     # 話す速さ
ROBOT = 0.18     # ロボットっぽさ(0で普通の声)

# 読み間違えやすい記号・言葉の読み方
FIX = {"°": "度", "×": "かける", "÷": "わる", "+": "たす", "=": "は", "→": "", "…": "、", "〜": "から",
       "?": "?", "!": "!", "「": "", "」": "", "『": "", "』": "", "(": "、", ")": "、"}


def clean(text):
    s = str(text)
    for a, b in FIX.items():
        s = s.replace(a, b)
    s = re.sub(r"[<>\[\]{}\"'`*#_|]", "", s)
    return s.strip(" 、")


def say(text, speed=None, pitch=None):
    s = clean(text)
    if not s:
        return np.zeros((2, 1))
    x, sr = pyopenjtalk.tts(s, speed=speed or SPEED, half_tone=PITCH if pitch is None else pitch)
    x = resample_poly(x / 32768.0, SR, sr)
    # 前後の無音を詰める
    nz = np.where(np.abs(x) > 0.01)[0]
    if len(nz):
        x = x[max(0, nz[0] - 400): nz[-1] + 2000]
    t = np.arange(len(x)) / SR
    # ロボットっぽさ:ごく短いエコー(金属っぽい響き)と、わずかな揺れ
    d = int(0.006 * SR)
    y = x.copy()
    y[d:] += ROBOT * x[:-d]
    y *= 1 + ROBOT * 0.25 * np.sin(2 * np.pi * 30 * t)
    # 声を聞き取りやすく(低すぎる音を切り、少し明るく)
    y = sosfilt(butter(2, 140, "high", fs=SR, output="sos"), y)
    y = y / (np.abs(y).max() + 1e-9) * 0.9
    f = min(len(y), 300)
    y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return np.vstack([y, y])


def length(sig):
    return sig.shape[1] / SR
