"""毎日ナゾ解き:問題データ(puzzles.js)から縦型ショート動画(1080x1920 MP4)を自動で作る。

使い方:
  pip install playwright numpy scipy && playwright install chromium   (初回のみ)
  ffmpeg を入れておく
  python make_videos.py            # 全問を書き出し
  python make_videos.py 1 3        # 第1問と第3問だけ(1から数える)
出力: out/ フォルダに nazo_01.mp4 などができます。CPUのコア数に合わせて並列で書き出します。
"""
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import numpy as np
import audio as A
import voice as V
from render import render_many

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
ANSWER_VOL = 0.5   # 正解の音の大きさ(全体の音量は audio.py の LUFS_TARGET で決まる)
VOICE = True       # モカの声(タイトル・ヒント・正解・サイト誘導)を入れるか
VOICE_VOL = 1.0    # 声の大きさ
DUCK = 0.35        # 声が出ているあいだ、音楽をこの割合まで小さくする
HINT_END = 3       # ヒントの声は、カウントダウンのこり何秒までに言い終えるか
CTA_VOICE = "詳しい解説は、サイトで!"
CTA_VOICE_NOANS = "答えは、概要欄で!詳しい解説は、サイトで!"   # 答えを見せないとき(SETTINGS.showAnswer = false)


# 長すぎて時間内に読み切れないヒントの、読み上げ用の短い言い方(ヒントの書き出し → 読み上げる文)
# 問題データに hintVoice:"..." を書いても同じことができます
HINT_VOICE = {
    "44、45、46、47": "44から49までは、全部買えます。",
    "まっすぐ下りて床を通ると": "まっすぐ下りて床を通ると42。もっと短い道があります。",
}


def hint_voice(h):
    for k, v in HINT_VOICE.items():
        if h.startswith(k):
            return v
    return h


def _fit(text, room, start_speed=None, max_speed=1.55):
    """room 秒に収まるように、少しずつ速く読む(速くても max_speed 倍まで)"""
    sp = start_speed or V.SPEED
    sig = V.say(text, speed=sp)
    while V.length(sig) > room and sp < max_speed:
        sp = min(max_speed, sp + 0.07); sig = V.say(text, speed=sp)
    return sig


def _fit_hint(text, room):
    """ヒントを room 秒以内に言い終える。速くしても入らないときは、入るところまでの文(。で区切る)だけ読む"""
    sents = [x for x in re.split(r"(?<=[。!?!?])", text) if x.strip()]
    for n in range(len(sents), 0, -1):
        sig = _fit("".join(sents[:n]), room)
        if V.length(sig) <= room or n == 1:
            return sig


def add_voice(m, tl, show_answer):
    v = A.Mix(tl["total"])
    q = tl["q"]
    v.add(V.say(q.get("yomiTitle") or q["title"]), 0.1, VOICE_VOL)                         # タイトルコール
    if q.get("hint"):
        st = tl["hint"] + 0.15
        v.add(_fit_hint(hint_voice(q["hint"]), tl["pre"] - HINT_END - st), st, VOICE_VOL)   # ヒント(のこり HINT_END 秒までに言い終える)
    if show_answer:
        v.add(V.say("答えは"), tl["pre"] + 0.4, VOICE_VOL)                                   # 「答えは…」
        v.add(V.say(q.get("yomi") or q["ans"]), tl["ans"] + 0.15, VOICE_VOL)                # 正解発表
        v.add(_fit(CTA_VOICE, tl["total"] - tl["cta"] - 0.4), tl["cta"] + 0.25, VOICE_VOL)  # サイト誘導
    else:
        v.add(_fit(CTA_VOICE_NOANS, tl["total"] - tl["cta"] - 0.8), tl["cta"] + 0.5, VOICE_VOL)   # 答えは言わずに、概要欄とサイトへ誘導
    # 声のあいだは音楽を小さく(声が聞き取りやすいように)
    act = (np.abs(v.buf).max(0) > 0.02).astype(float)
    w = int(0.25 * A.SR)
    act = np.convolve(act, np.ones(w), "same") > 0                  # 声のすき間を埋める
    k = int(0.12 * A.SR)
    env = np.convolve(act.astype(float), np.ones(k) / k, "same")    # なめらかに上げ下げ
    m.buf *= 1 - (1 - DUCK) * env
    m.buf += v.buf


def make_audio(path, tl, show_answer):
    m = A.Mix(tl["total"])
    m.add(A.jingle(), 0.05, 0.7)
    m.add(A.whoosh(0.5), 1.85, 0.4)                       # 問題カード登場
    m.add(A.bgm(tl["cdl"], level=tl.get("level", 1)), tl["cd0"], 0.8)   # シンキングタイムBGM(★ごとに曲が変わる)
    for k in range(int(tl["cdl"])):                       # カウント音(BGMの上に軽く)
        m.add(A.tick(), tl["cd0"] + k, 0.12)
    m.add(A.sparkle(), tl["hint"], 0.7)                   # ヒント
    if show_answer:
        m.add(A.drumroll(tl["ans"] - tl["pre"] - 0.05), tl["pre"], 0.7)
        m.add(A.fanfare(), tl["ans"], ANSWER_VOL)
        m.add(A.bgm_soft(tl["cta"] - tl["ans"] + 0.6), tl["ans"] + 0.3, 0.6)       # 答えを読むあいだのやさしい余韻
        m.add(A.whoosh(0.4), tl["cta"] - 0.1, 0.3)
        m.add(A.sparkle(), tl["cta"], 0.5)
    else:
        m.add(A.whoosh(0.4), tl["cta"] + 0.2, 0.3)
        m.add(A.sparkle(), tl["cta"] + 0.3, 0.5)
        m.add(A.bgm_soft(tl["total"] - tl["cta"] - 0.3), tl["cta"] + 0.3, 0.6)
    if VOICE and V.available():
        add_voice(m, tl, show_answer)
    m.save(path)


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 540, "height": 960})
        page.goto((HERE / "video.html").as_uri())
        count = page.evaluate("PUZZLES.length")
        show_answer = page.evaluate("SETTINGS.showAnswer")
        targets = [int(a) - 1 for a in sys.argv[1:]] or list(range(count))
        jobs = []
        for i in targets:
            page.evaluate(f"setPuzzle({i})")
            tl = page.evaluate("timeline()")
            tl["q"] = page.evaluate(f"(p=>({{title:p.title,hint:(p.hints||[])[0]||'',ans:p.ans||'',yomi:p.yomi||'',yomiTitle:p.yomiTitle||'',level:p.level||1}}))(PUZZLES[{i}])")
            tl["level"] = tl["q"]["level"]
            wav = OUT / f"_audio_{i}.wav"
            make_audio(wav, tl, show_answer)
            jobs.append(("video.html", 540, 960, f"setPuzzle({i})", tl["total"], str(wav), str(OUT / f"nazo_{i + 1:02d}.mp4")))
        b.close()
    render_many(jobs)


if __name__ == "__main__":
    main()
