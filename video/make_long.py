"""毎日ナゾ解き:複数の問題をまとめた横型動画(1920x1080 MP4)を作る。1問ごとに キャラクターの解説つき。

使い方:
  python make_long.py 1 10     # 第1問〜第10問をまとめる(問題の並び順で1から数える)
  python make_long.py          # 全問をまとめる
出力: out/ に nazo_matome_01-10.mp4 と、YouTube概要欄に貼るチャプター一覧 nazo_matome_01-10_chapters.txt
"""
import json
import os
import re
import sys
from pathlib import Path
import numpy as np
import voice as V
from make_videos import _fit, hint_voice
from playwright.sync_api import sync_playwright
import audio as A
from render import render_long
from make_videos import ANSWER_VOL

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


VOICE_VOL = 1.0
READ0 = 2.4          # 問題文を読み始める時間(long.html の READ0 と合わせる)
READ_SPEED = 1.3   # 問題文を読む速さ
DUCK = 0.35        # 声が出ているあいだ、音楽をこの割合まで小さくする
HINT_END = 3       # ヒントの声は、カウントダウンのこり何秒までに言い終えるか
OPEN_VOICE = "毎日ナゾ解き、まとめ動画!いっしょに挑戦しよう!"
THANKS_VOICE = "おつかれさま!何問わかったかな?"
CTA_VOICE = "最後まで見てくれて、ありがとう!ヒントつきで毎日あそべるサイトは、概要欄のリンクからどうぞ!"


def qnum(no):
    return "第" + re.sub(r"\D", "", no) + "問"


def add_voice(m, tl):
    """モカの声:タイトル→問題文→ヒント→「答えは…」→答え→解説(1ステップずつ)。最後にサイトの案内"""
    v = A.Mix(tl["total"])
    add = lambda sig, at: v.add(sig, at, VOICE_VOL)
    add(_fit(OPEN_VOICE, tl["open"] - 1.6), 0.9)
    for it in tl["items"]:
        s, q = it["start"], it["q"]
        cd = s + it["cd"]; e = cd + tl["think"]
        add(_fit(f"{qnum(it['no'])}、{q.get('yomiTitle') or it['title']}", 2.0), s + 0.3)                 # タイトルコール
        add(it["sig"], s + READ0)                                                                       # 問題文(読み終わってから、考える時間が始まる)
        h = cd + tl["think"] / 2 + 0.15                                                                  # ヒント(のこり HINT_END 秒までに言い終える)
        if q.get("hint") and e - HINT_END - h >= 2.5:
            add(_fit(hint_voice(q["hint"]), e - HINT_END - h, max_speed=1.45), h)
        add(V.say("答えは"), e + 0.4)
        add(V.say(q.get("yomi") or q["ans"]), e + tl["pre"] + 0.15)                                      # 正解発表
        x = it["expl"]; acc = 0
        for d, text in zip(it["steps"], q["steps"]):                                                      # 解説:1ステップずつ読む
            add(_fit(text, d - 0.7), x + acc + 0.35); acc += d
    end = tl["total"] - tl["end"]
    add(V.say(THANKS_VOICE), end + 0.5)
    add(_fit(CTA_VOICE, tl["end"] - tl["ea"] - 0.9), end + tl["ea"] + 0.5)
    # 声のあいだは音楽を小さく(声が聞き取りやすいように)
    act = (np.abs(v.buf).max(0) > 0.02).astype(float)
    act = np.convolve(act, np.ones(int(0.25 * A.SR)), "same") > 0
    k = int(0.12 * A.SR)
    env = np.convolve(act.astype(float), np.ones(k) / k, "same")
    m.buf *= 1 - (1 - DUCK) * env
    m.buf += v.buf


def make_audio(path, tl):
    m = A.Mix(tl["total"])
    m.add(A.jingle(), 0.1, 0.7)
    m.add(A.bgm_soft(tl["open"] - 0.5), 0.5, 0.8)
    for it in tl["items"]:
        s = it["start"]
        m.add(A.whoosh(0.4), s - 0.2, 0.4); m.add(A.jingle(), s + 0.05, 0.5)   # 問題タイトル
        m.add(A.whoosh(0.5), s + 1.9, 0.3)                                      # 問題登場
        cd = s + it["cd"]
        m.add(A.bgm(tl["think"], level=it.get("level", 1)), cd, 0.8)          # シンキングタイムBGM(★ごとに曲が変わる)
        for k in range(int(tl["think"])):
            m.add(A.tick(), cd + k, 0.12)
        m.add(A.sparkle(), cd + tl["think"] / 2, 0.7)                           # ヒント
        e = cd + tl["think"]
        m.add(A.drumroll(tl["pre"] - 0.05), e, 0.7)
        m.add(A.fanfare(), e + tl["pre"], ANSWER_VOL)                           # 正解(控えめ)
        x = it["expl"]
        m.add(A.bgm_soft(s + it["dur"] - x), x, 0.8)                            # 解説BGM
        acc = 0
        for d in it["steps"]:
            m.add(A.page(), x + acc, 0.5); acc += d                              # 解説のページめくり
    end = tl["total"] - tl["end"]
    m.add(A.jingle(), end, 0.6); m.add(A.bgm_soft(tl["end"]), end + 0.8, 0.7)
    m.add(A.whoosh(0.4), end + tl["ea"] - 0.1, 0.3); m.add(A.sparkle(), end + tl["ea"] + 0.1, 0.5)   # サイトの案内
    if V.available():
        add_voice(m, tl)
    m.save(path)


def main():
    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 960, "height": 540})
        page.goto((HERE / "long.html").as_uri())
        n = page.evaluate("PUZZLES.length")
        a = int(sys.argv[1]) if len(sys.argv) > 1 else 1
        bb = min(int(sys.argv[2]) if len(sys.argv) > 2 else n, n)
        qs = page.evaluate(f"PUZZLES.slice({a - 1},{bb}).map(p=>({{q:p.q.replace(/\\n[((][^\\n]*(タップ|選んで)[^\\n]*[))]$/,'').replace(/\\n/g,'、'),hint:(p.hints||[])[0]||'',ans:p.ans||'',yomi:p.yomi||'',yomiTitle:p.yomiTitle||'',steps:p.steps||[]}}))")
        # 問題文の声を先に作り、読み終わってから考える時間が始まるようにする
        voice = V.available()
        if not voice and os.environ.get("NAZO_REQUIRE_VOICE"):
            sys.exit("モカの声(VOICEVOX)が使えないので、声なしの動画を出さないために止めます")
        sigs = [V.say(q["q"], speed=READ_SPEED) if voice else None for q in qs]
        durs = [round(V.length(s), 2) if voice else 0 for s in sigs]
        setup = f"setRange({a - 1},{bb - 1},{json.dumps(durs)})"
        tl = page.evaluate(setup)
        for it, q, sg in zip(tl["items"], qs, sigs):
            it["q"], it["sig"] = q, sg
        b.close()
    name = f"nazo_matome_{a:02d}-{bb:02d}"
    # YouTubeのチャプターは「0:00 から始まる・1つ10秒以上」が条件なので、短いオープニングとエンディングは独立させない
    lines = [f"{ts(it['start']) if k else '0:00'} {it['no']}【{it['genre']}】{it['title']}" for k, it in enumerate(tl["items"])]
    (OUT / f"{name}_chapters.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"長さ {ts(tl['total'])}。書き出し開始…", flush=True)
    wav = OUT / f"_audio_{name}.wav"
    make_audio(wav, tl)
    mp4 = OUT / f"{name}.mp4"
    render_long("long.html", 960, 540, setup, tl["total"], wav, mp4)
    wav.unlink()
    print(f"書き出し完了: {mp4.name}({ts(tl['total'])})")
    print(f"チャプター: {name}_chapters.txt")


if __name__ == "__main__":
    main()
