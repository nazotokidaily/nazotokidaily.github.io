"""毎日ナゾ解き:複数の問題をまとめた横型動画(1920x1080 MP4)を作る。1問ごとに キャラクターの解説つき。

使い方:
  python make_long.py 1 10     # 第1問〜第10問をまとめる(問題の並び順で1から数える)
  python make_long.py          # 全問をまとめる
出力: out/ に nazo_matome_01-10.mp4 と、YouTube概要欄に貼るチャプター一覧 nazo_matome_01-10_chapters.txt
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import audio as A
from render import render_long
from make_videos import ANSWER_VOL

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


def make_audio(path, tl):
    m = A.Mix(tl["total"])
    m.add(A.jingle(), 0.1, 0.7)
    m.add(A.bgm_soft(tl["open"] - 0.5), 0.5, 0.8)
    for it in tl["items"]:
        s = it["start"]
        m.add(A.whoosh(0.4), s - 0.2, 0.4); m.add(A.jingle(), s + 0.05, 0.5)   # 問題タイトル
        m.add(A.whoosh(0.5), s + 1.9, 0.3)                                      # 問題登場
        cd = s + tl["cd"]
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
        tl = page.evaluate(f"setRange({a - 1},{bb - 1})")
        b.close()
    name = f"nazo_matome_{a:02d}-{bb:02d}"
    # YouTubeのチャプターは「0:00 から始まる・1つ10秒以上」が条件なので、短いオープニングとエンディングは独立させない
    lines = [f"{ts(it['start']) if k else '0:00'} {it['no']}【{it['genre']}】{it['title']}" for k, it in enumerate(tl["items"])]
    (OUT / f"{name}_chapters.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"長さ {ts(tl['total'])}。書き出し開始…", flush=True)
    wav = OUT / f"_audio_{name}.wav"
    make_audio(wav, tl)
    mp4 = OUT / f"{name}.mp4"
    render_long("long.html", 960, 540, f"setRange({a - 1},{bb - 1})", tl["total"], wav, mp4)
    wav.unlink()
    print(f"書き出し完了: {mp4.name}({ts(tl['total'])})")
    print(f"チャプター: {name}_chapters.txt")


if __name__ == "__main__":
    main()
