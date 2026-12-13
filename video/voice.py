"""モカの声(VOICEVOX で読み上げ)。

say(text) で、Mix にそのまま足せるステレオの音(44.1kHz)を返します。
初回だけ  bash setup_voicevox.sh  で VOICEVOX(エンジン・辞書・声のデータ)を .voicevox/ に入れてください。
(GitHub Actions では自動で入ります)

声:SPEAKER(VOICEVOX のスタイルID)。変えたら CREDIT と、setup_voicevox.sh の VVM(声のデータのファイル番号)も合わせて変えます。
  例:8 春日部つむぎ(0.vvm) / 3 ずんだもん(0.vvm) / 2 四国めたん(0.vvm) / 47 ナースロボ＿タイプＴ(11.vvm)
※ VOICEVOX の声を使った動画は、説明文に CREDIT(例「VOICEVOX:春日部つむぎ」)を書く必要があります(投稿文には自動で入ります)。
読み方がおかしい言葉は、問題データに yomi(答えの読み)・yomiTitle(タイトルの読み)を書くか、FIX に追加してください。
"""
import io
import re
import wave
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly

SR = 44100
SPEAKER = 8                        # 春日部つむぎ(ノーマル)
CREDIT = "VOICEVOX:春日部つむぎ"
SPEED = 1.1                        # 話す速さ
PITCH = 0.0                        # 声の高さ(-0.15〜0.15 くらい)
INTONATION = 1.2                   # 抑揚(大きいほど元気に聞こえる)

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
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    f = min(len(x), 200)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    return np.vstack([x, x])


def length(sig):
    return sig.shape[1] / SR
