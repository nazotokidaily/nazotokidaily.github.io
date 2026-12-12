"""毎日12時に、その日の問題の動画を X と Instagram に投稿する(GitHub Actions から実行)。
使い方:
  python daily_post.py                 今日(日本時間)の問題を、動画にして投稿
  python daily_post.py --number 21     番号(1から数えた順番。Q.1 は 21)を指定
  python daily_post.py --dry-run       投稿せず、動画と文章だけ作って表示
  python daily_post.py --only x        X だけ(instagram なら Instagram だけ)
必要な鍵は環境変数(GitHub の Secrets)で渡す。入っていない SNS は、飛ばす。
  X:         X_API_KEY X_API_SECRET X_ACCESS_TOKEN X_ACCESS_SECRET
  Instagram: IG_USER_ID IG_ACCESS_TOKEN
"""
import argparse, datetime as dt, os, re, subprocess, sys, time
from pathlib import Path
import requests

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
PUZ = HERE.parent / "puzzles.js"
JST = dt.timezone(dt.timedelta(hours=9))
SITE = "https://nazotokidaily.github.io/"
GRAPH = "https://graph.facebook.com/v21.0"
RUPLOAD = "https://rupload.facebook.com/ig-api-upload/v21.0"

BASE = ["#毎日ナゾ解き", "#謎解き", "#脳トレ", "#クイズ"]
BY_GENRE = {"論理": ["#論理パズル"], "合体漢字": ["#漢字クイズ"], "熟語": ["#漢字クイズ", "#熟語"], "法則": ["#数列", "#法則"],
            "暗号": ["#暗号解読"], "図形": ["#図形パズル"], "ひらめき": ["#ひらめき", "#頭の体操"], "数": ["#算数", "#数学パズル"],
            "マッチ棒": ["#マッチ棒パズル"], "線を引く": ["#パズル"]}


def today_number():
    """今日の問題が、全体の何番目か(1から数える)。公開日より前や、問題が尽きたときは None"""
    js = PUZ.read_text(encoding="utf-8")
    date = re.search(r'launchDate:\s*"(\d{4})-(\d{2})-(\d{2})"', js)
    first = int(re.search(r"launchCount:\s*(\d+)", js).group(1))
    d0 = dt.date(*map(int, date.groups()))
    days = (dt.datetime.now(JST).date() - d0).days
    return None if days < 0 else first + days


def load_puzzles():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome") if sys.platform == "win32" else p.chromium.launch()
        pg = b.new_page(); pg.goto((HERE / "video.html").as_uri())
        data = pg.evaluate("PUZZLES.map(q=>({no:q.no,genre:q.genre,level:q.level||1,title:q.title,q:q.q}))")
        b.close()
    return data


def question(q):
    return re.sub(r"\n[((][^\n]*(タップ|選んで)[^\n]*[))]$", "", q["q"]).strip()


def weight(s):
    """X の文字数の数え方(日本語は1文字=2、URL は 23)"""
    return sum(2 if ord(c) > 0x10FF else 1 for c in s)


def x_text(q):
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    head = f"【{q['no']}】{q['title']} {stars}\n"
    tail = f"\n\n答えは動画の最後に出るよ👇\n{SITE}\n{' '.join(BASE[:2])}"
    room = 280 - weight(head) - weight(tail.replace(SITE, "x" * 23)) - 4
    body = question(q)
    if weight(body) > room:
        cut = body
        while weight(cut) + 2 > room:
            cut = cut[:-1]
        body = cut.rstrip("、。 ") + "…"
    return head + body + tail


def ig_caption(q):
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    tags = " ".join(BASE + BY_GENRE.get(q["genre"], []))
    return (f"【{q['no']}】{q['title']}  {stars}\n\n{question(q)}\n\n"
            f"⏱ 15秒、考えてみてね!\n答えは動画の最後に出るよ。コメントで予想を教えてね👇\n\n"
            f"毎日12時に新しい問題を投稿しています。\nヒントや解説つきで遊べるサイトは、プロフィールのリンクからどうぞ。\n\n{tags}")


def post_x(video, text):
    import tweepy
    k = {n: os.environ[n] for n in ("X_API_KEY", "X_API_SECRET", "X_ACCESS_TOKEN", "X_ACCESS_SECRET")}
    api = tweepy.API(tweepy.OAuth1UserHandler(k["X_API_KEY"], k["X_API_SECRET"], k["X_ACCESS_TOKEN"], k["X_ACCESS_SECRET"]))
    media = api.media_upload(str(video), media_category="tweet_video", chunked=True, wait_for_async_finalize=True)
    client = tweepy.Client(consumer_key=k["X_API_KEY"], consumer_secret=k["X_API_SECRET"],
                           access_token=k["X_ACCESS_TOKEN"], access_token_secret=k["X_ACCESS_SECRET"])
    res = client.create_tweet(text=text, media_ids=[media.media_id])
    print("X に投稿しました: https://x.com/i/status/" + res.data["id"])


def post_instagram(video, caption):
    uid, tok = os.environ["IG_USER_ID"], os.environ["IG_ACCESS_TOKEN"]
    # 1) 入れ物を作る(動画はこちらから直接送る方式。公開URLは不要)
    r = requests.post(f"{GRAPH}/{uid}/media", data={"media_type": "REELS", "upload_type": "resumable", "caption": caption,
                                                    "share_to_feed": "true", "access_token": tok}, timeout=60)
    r.raise_for_status(); cid = r.json()["id"]
    # 2) 動画を送る
    data = Path(video).read_bytes()
    r = requests.post(f"{RUPLOAD}/{cid}", headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(len(data))},
                      data=data, timeout=600)
    r.raise_for_status()
    # 3) 処理が終わるまで待つ
    for _ in range(60):
        s = requests.get(f"{GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=60).json()
        if s.get("status_code") == "FINISHED":
            break
        if s.get("status_code") in ("ERROR", "EXPIRED"):
            sys.exit(f"Instagram の動画処理に失敗しました: {s}")
        time.sleep(10)
    else:
        sys.exit("Instagram の動画処理が終わりません(10分)")
    # 4) 公開する
    r = requests.post(f"{GRAPH}/{uid}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=60)
    r.raise_for_status()
    print("Instagram に投稿しました: media id", r.json()["id"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--number", type=int); ap.add_argument("--dry-run", action="store_true"); ap.add_argument("--only", choices=["x", "instagram"])
    a = ap.parse_args()
    n = a.number or today_number()
    data = load_puzzles()
    if not n or n > len(data):
        print("今日は投稿する問題がありません(公開日前、または問題が足りません)"); return
    q = data[n - 1]
    if not q["no"].startswith("Q."):
        sys.exit(f"{n}番目は毎日の問題ではありません({q['no']})")
    video = OUT / f"nazo_{n:02d}.mp4"
    if not video.exists():
        subprocess.run([sys.executable, str(HERE / "make_videos.py"), str(n)], check=True, cwd=HERE)
    print(f"■ {q['no']} {q['title']} / 動画 {video.name} ({video.stat().st_size // 1024} KB)")
    xt, ic = x_text(q), ig_caption(q)
    print("\n--- X の文章(幅", weight(xt.replace(SITE, "x" * 23)), "/ 280) ---\n" + xt)
    print("\n--- Instagram の説明文(", len(ic), "文字) ---\n" + ic)
    if a.dry_run:
        print("\n(dry-run: 投稿はしていません)"); return
    failed = []
    for name, keys, fn, arg in (("x", ("X_API_KEY", "X_API_SECRET", "X_ACCESS_TOKEN", "X_ACCESS_SECRET"), post_x, xt),
                                ("instagram", ("IG_USER_ID", "IG_ACCESS_TOKEN"), post_instagram, ic)):
        if a.only and a.only != name:
            continue
        if not all(os.environ.get(k) for k in keys):
            print(f"[{name}] 鍵が設定されていないので、飛ばします"); continue
        try:
            fn(video, arg)
        except Exception as e:
            print(f"[{name}] 失敗: {e!r}"); failed.append(name)
    if failed:
        sys.exit("投稿に失敗: " + ", ".join(failed))


if __name__ == "__main__":
    main()
