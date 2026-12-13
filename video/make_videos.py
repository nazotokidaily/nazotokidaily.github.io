"""毎日ナゾ解き:問題データ(puzzles.js)から縦型ショート動画(1080x1920 MP4)を自動で作る。

使い方:
  pip install playwright numpy scipy && playwright install chromium   (初回のみ)
  ffmpeg を入れておく
  python make_videos.py            # 全問を書き出し
  python make_videos.py 1 3        # 第1問と第3問だけ(1から数える)
出力: out/ フォルダに nazo_01.mp4 などができます。CPUのコア数に合わせて並列で書き出します。
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import audio as A
from render import render_many

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
ANSWER_VOL = 0.5   # 正解の音の大きさ(全体の音量は audio.py の LUFS_TARGET で決まる)


def make_audio(path, tl, show_answer):
    m = A.Mix(tl["total"])
    m.add(A.jingle(), 0.05, 0.7)
    m.add(A.whoosh(0.5), 1.35, 0.4)                       # 問題カード登場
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
        m.add(A.fanfare(), tl["cta"] + 0.3, ANSWER_VOL)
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
            tl["level"] = page.evaluate(f"PUZZLES[{i}].level") or 1
            wav = OUT / f"_audio_{i}.wav"
            make_audio(wav, tl, show_answer)
            jobs.append(("video.html", 540, 960, f"setPuzzle({i})", tl["total"], str(wav), str(OUT / f"nazo_{i + 1:02d}.mp4")))
        b.close()
    render_many(jobs)


if __name__ == "__main__":
    main()
