"""モカの声(VOICEVOX で読み上げ)。

say(text) で、Mix にそのまま足せるステレオの音(44.1kHz)を返します。
初回だけ  bash setup_voicevox.sh  で VOICEVOX(エンジン・辞書・声のデータ)を .voicevox/ に入れてください。
(GitHub Actions では自動で入ります)

声:SPEAKER(VOICEVOX のスタイルID)。変えたら CREDIT と、setup_voicevox.sh の VVM(声のデータのファイル番号)も合わせて変えます。
  例:3 ずんだもん(0.vvm) / 8 春日部つむぎ(0.vvm) / 3 ずんだもん(0.vvm) / 2 四国めたん(0.vvm) / 47 ナースロボ＿タイプＴ(11.vvm)
※ VOICEVOX の声を使った動画は、説明文に CREDIT(例「VOICEVOX:ずんだもん」)を書く必要があります(投稿文には自動で入ります)。
読み方がおかしい言葉は、問題データに yomi(答えの読み)・yomiTitle(タイトルの読み)を書くか、FIX に追加してください。
"""
import io
import re
import wave
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly, butter, sosfilt

SR = 44100
SPEAKER = 3                        # ずんだもん(ノーマル)
CREDIT = "VOICEVOX:ずんだもん"
SPEED = 1.1                        # 話す速さ
PITCH = 0.0                        # 声の高さ(-0.15〜0.15 くらい)
INTONATION = 1.1                   # 抑揚(大きいほど元気に聞こえる)
ROBOT = 0                          # ロボット感(0=なし 1=弱 2=中 3=強)

HOME = Path(__file__).resolve().parent / ".voicevox"
FIX = {"°": "度", "×": "かける", "÷": "わる", "+": "たす", "=": "は", "→": "", "…": "、", "〜": "から",
       "「": "", "」": "", "『": "", "』": "", "(": "、", ")": "、"}
_syn = None


def available():
    try:
        _engine()
        return True
    except Exception as e:  # noqa: BLE001
        print(f"(VOICEVOX が見つからないので、声なしで作ります: {e})", flush=True)
        return False


def _engine():
    global _syn
    if _syn is None:
        from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
        ort = Onnxruntime.load_once(filename=str(next((HOME / "onnxruntime").glob("lib/libvoicevox_onnxruntime.so.*.*"))))
        syn = Synthesizer(ort, OpenJtalk(str(next(HOME.glob("open_jtalk_dic_utf_8-*")))))
        for f in sorted((HOME / "vvms").glob("*.vvm")):
            with VoiceModelFile.open(str(f)) as m:
                syn.load_voice_model(m)
        _syn = syn
    return _syn


def clean(text):
    s = str(text)
    s = re.sub(r"(\d+)/(\d+)", r"\2分の\1", s)              # 1/3 → 3分の1
    s = re.sub(r"(?<!\d),\s*|,\s*(?!\d)", "、", s)         # 数のならびのカンマは、間をあけて読む(1,000 はそのまま)
    for a, b in FIX.items():
        s = s.replace(a, b)
    s = re.sub(r"[<>\[\]{}\"'`*#_|]", "", s)
    return s.strip(" 、")


def say(text, speed=None):
    s = clean(text)
    if not s:
        return np.zeros((2, 1))
    syn = _engine()
    q = syn.create_audio_query(s, SPEAKER)
    q.speed_scale = speed or SPEED
    q.pitch_scale = PITCH
    q.intonation_scale = INTONATION
    q.pre_phoneme_length = 0.05
    q.post_phoneme_length = 0.08
    w = wave.open(io.BytesIO(syn.synthesis(q, SPEAKER)))
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768
    if w.getnchannels() == 2:
        x = x.reshape(-1, 2).mean(1)
    x = resample_poly(x, SR, sr)
    x = robotize(x, ROBOT)
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    f = min(len(x), 200)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return np.vstack([x, x])


def robotize(x, level=2):
    """電子っぽい声にする:金属的な響き(短いくり返しエコー)+うなり(リング変調)+ざらつき(ビット落とし)"""
    if not level:
        return x
    a = [0, 0.35, 0.55, 0.75][min(3, int(level))]
    t = np.arange(len(x)) / SR
    # 1) 金属的な響き:5ms のくり返しエコー(コムフィルター)
    d = int(0.005 * SR); fb = 0.35 + 0.25 * a
    y = x.copy()
    for k in range(1, 6):
        y[d * k:] += (fb ** k) * x[:-d * k]
    # 2) リング変調(ロボットのうなり)を少し混ぜる
    ring = x * np.sin(2 * np.pi * 70 * t)
    # 3) ざらつき:サンプルを荒くして(約11kHz・6bit相当)少し混ぜる
    step = 4
    crush = np.repeat(x[::step], step)[:len(x)]
    crush = np.round(crush * 32) / 32
    out = (1 - a) * x + a * 0.55 * y + a * 0.35 * ring + a * 0.3 * crush
    return sosfilt(butter(2, [160, 9000], "band", fs=SR, output="sos"), out)


def length(sig):
    return sig.shape[1] / SR
