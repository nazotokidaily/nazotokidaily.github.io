"""Instagram(リール)用の説明文を、全問分まとめて作る。
使い方:  python make_captions.py            → out/instagram_captions.txt に全問分
         python make_captions.py 1 10       → Q.1〜Q.10 だけ(毎日の問題の番号)
Instagramの説明文では、リンクを押せません。サイトへは「プロフィールのリンクから」と案内します。"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
PUZ = next(p for p in (HERE / "puzzles.js", HERE.parent / "puzzles.js") if p.exists())

BASE = ["#毎日ナゾ解き", "#謎解き", "#脳トレ", "#クイズ"]
BY_GENRE = {
    "論理": ["#論理パズル"], "合体漢字": ["#漢字クイズ"], "熟語": ["#漢字クイズ", "#熟語"], "法則": ["#数列", "#法則"],
    "暗号": ["#暗号解読"], "図形": ["#図形パズル"], "ひらめき": ["#ひらめき", "#頭の体操"], "数": ["#算数", "#数学パズル"],
    "マッチ棒": ["#マッチ棒パズル"], "線を引く": ["#パズル"],
}


def load():
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome") if sys.platform == "win32" else p.chromium.launch()
        pg = b.new_page(); pg.goto(PUZ.parent.joinpath("video.html").as_uri() if (PUZ.parent / "video.html").exists() else PUZ.as_uri())
        data = pg.evaluate("PUZZLES.map(q=>({no:q.no,genre:q.genre,level:q.level||1,title:q.title,q:q.q}))")
        b.close()
    return data


def caption(q):
    body = re.sub(r"\n[((][^\n]*(タップ|選んで)[^\n]*[))]$", "", q["q"]).strip()
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    tags = " ".join(BASE + BY_GENRE.get(q["genre"], []))
    return (f"【{q['no']}】{q['title']}  {stars}\n\n{body}\n\n"
            f"⏱ 15秒、考えてみてね!\n答えは動画の最後に出るよ。コメントで予想を教えてね👇\n\n"
            f"毎日12時に新しい問題を投稿しています。\nヒントや解説つきで遊べるサイトは、プロフィールのリンクからどうぞ。\n\n{tags}\n\n音声:VOICEVOX:春日部つむぎ")


def main():
    data = [q for q in load() if q["no"].startswith("Q.")]
    a = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    b = int(sys.argv[2]) if len(sys.argv) > 2 else len(data)
    OUT.mkdir(exist_ok=True)
    text = "\n\n".join(f"{'=' * 20} {q['no']} {'=' * 20}\n{caption(q)}" for q in data[a - 1:b])
    (OUT / "instagram_captions.txt").write_text(text + "\n", encoding="utf-8")
    print(f"{len(data[a - 1:b])}問分を out/instagram_captions.txt に書き出しました")
    print("最大の文字数:", max(len(caption(q)) for q in data[a - 1:b]), "(Instagramの上限は2200)")


if __name__ == "__main__":
    main()
