"""10問まとめ動画(YouTubeの通常動画)を作って、YouTube に予約投稿する(GitHub Actions の post-long.yml から実行)。
きまり:Q.10・Q.20・Q.30…と、10問分が出そろった日の18時(日本時間)に公開する。
使い方:
  python post_long.py --check       今日が10問そろう日かどうかだけ調べる(何もしない日は range が空)
  python post_long.py               今日そろった10問を作って、今日の18時に予約
  python post_long.py --last 10     Q.1〜Q.10 を、Q.10 が出る日の18時に予約(前もって予約するとき)
  --dry-run を付けると、動画・サムネイル・説明文だけ作って、投稿しない
予約した番号はブランチ post-log に記録し、同じ10問は二度投稿しない(やり直すときは --force)。
"""
import argparse, datetime as dt, os, re, subprocess, sys, time
import daily_post as D

PER, HOUR = 10, 18


def settings():
    js = D.PUZ.read_text(encoding="utf-8")
    y = re.search(r'launchDate:\s*"(\d{4}-\d{2}-\d{2})"', js).group(1)
    return dt.date.fromisoformat(y), int(re.search(r"launchCount:\s*(\d+)", js).group(1)) - 1   # 公開日、基礎問題の数


def booked(key):
    """予約済みなら記録を返す。記録を読めないときは、二重投稿を防ぐために止める"""
    r = D._git("ls-remote", "origin", D.LOG_BRANCH, cwd=D.HERE, check=False)
    if r.returncode != 0:
        sys.exit(f"投稿の記録を確認できないので、止めます: {r.stderr[:200]}")
    old = D.read_log(key)
    if r.stdout.strip() and not (D.OUT / "post-log" / "posts.json").exists():
        sys.exit("投稿の記録を読めないので、止めます")
    return old


def title(qs):
    return f"【謎解き{len(qs)}問】何問解ける?論理・ひらめきクイズまとめ|毎日ナゾ解き {qs[0]['no']}〜{qs[-1]['no']}【解説つき】"[:100]


def description(qs, chapters):
    return (f"毎日ナゾ解きの {qs[0]['no']}〜{qs[-1]['no']} を、1本にまとめました。全{len(qs)}問、答えと解説つきです。\n"
            f"考える時間は1問15秒。足りないときは、一時停止してじっくり考えてみてね!\n\n"
            f"何問わかったか、コメントで教えてください。\n\n▼チャプター\n{chapters.strip()}\n\n"
            f"▼ヒントを見ながら遊べるサイト(毎日1問・無料)\n{D.SITE}\n\n▼X\nhttps://x.com/nazotoki_daily\n\n"
            f"毎日朝8時に新しい問題を、10問たまるごとにまとめ動画を投稿しています。\n\n{D.VOICE_CREDIT}\n\n{' '.join(D.BASE)} #論理パズル")


def make_thumb(a, b, path):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={"width": 1280, "height": 720})
        pg.goto((D.HERE / "long_thumb.html").as_uri()); pg.evaluate(f"setup({a - 1},{b - 1})"); pg.wait_for_timeout(500)
        pg.screenshot(path=str(path), type="jpeg", quality=90); br.close()


def upload(video, thumb, ttl, desc, when, done):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    cred = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                       client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                       scopes=["https://www.googleapis.com/auth/youtube.upload"])
    cred.refresh(Request())
    yt = build("youtube", "v3", credentials=cred)
    res = yt.videos().insert(part="snippet,status", notifySubscribers=True, body={
        "snippet": {"title": ttl, "description": desc, "tags": [t.lstrip("#") for t in D.BASE] + ["論理パズル", "なぞなぞ"],
                    "categoryId": "24", "defaultLanguage": "ja", "defaultAudioLanguage": "ja"},
        "status": {"privacyStatus": "private", "publishAt": when.isoformat(), "selfDeclaredMadeForKids": False},
    }, media_body=MediaFileUpload(str(video), mimetype="video/mp4", resumable=True)).execute()
    vid = res["id"]
    print(f"予約しました: https://youtu.be/{vid} / チャンネル: {res['snippet'].get('channelTitle')} / 状態: {res['status']}", flush=True)
    done(vid)   # サムネイルで失敗しても二重投稿にならないよう、先に記録する
    for wait in (120, 180):   # 処理中に付けると消えることがあるので、間をあけて2回付ける
        time.sleep(wait)
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(thumb), mimetype="image/jpeg")).execute()
            print("サムネイルを設定しました", flush=True)
        except Exception as e:
            print(f"サムネイル設定に失敗: {e!r}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--last", type=int, help="まとめの最後の Q 番号(10の倍数)")
    for f in ("--check", "--dry-run", "--force"):
        ap.add_argument(f, action="store_true")
    a = ap.parse_args()
    launch, basic = settings()
    last = a.last or (dt.datetime.now(D.JST).date() - launch).days + 1
    due = last >= PER and last % PER == 0
    key = f"long-Q{last - PER + 1}-Q{last}"
    old = booked(key) if due and not a.dry_run and not a.force else None
    if a.check:
        print(f"range={key if due and not old else ''}"); return
    if not due:
        if a.last: sys.exit("--last は10の倍数にしてください")
        print("今日は10問そろう日ではありません"); return
    if old:
        print(f"{key} は予約済みです: {old}"); return
    when = dt.datetime.combine(launch + dt.timedelta(days=last - 1), dt.time(HOUR), D.JST)
    if not a.dry_run and when <= dt.datetime.now(D.JST) + dt.timedelta(minutes=15):
        sys.exit(f"公開予定の {when} を過ぎている(または直前)ので、予約できません")
    n1, n2 = basic + last - PER + 1, basic + last
    data = D.load_puzzles()
    if n2 > len(data):
        print("問題が足りません"); return
    qs = data[n1 - 1:n2]
    assert qs[0]["no"] == f"Q.{last - PER + 1}" and qs[-1]["no"] == f"Q.{last}", (qs[0]["no"], qs[-1]["no"])
    name = f"nazo_matome_{n1:02d}-{n2:02d}"
    thumb = D.OUT / f"thumb_matome_{n1:02d}-{n2:02d}.jpg"
    D.OUT.mkdir(exist_ok=True)
    make_thumb(n1, n2, thumb)
    subprocess.run([sys.executable, str(D.HERE / "make_long.py"), str(n1), str(n2)], check=True, cwd=D.HERE, env={**os.environ, "NAZO_REQUIRE_VOICE": "1"})
    ttl, desc = title(qs), description(qs, (D.OUT / f"{name}_chapters.txt").read_text(encoding="utf-8"))
    print(f"\n公開予定: {when}\n\n{ttl}\n\n{desc}\n", flush=True)
    if a.dry_run:
        print("(dry-run: 投稿はしていません)"); return
    upload(D.OUT / f"{name}.mp4", thumb, ttl, desc, when,
           lambda vid: D.save_log(key, {"youtube": vid, "publishAt": when.isoformat()}))


if __name__ == "__main__":
    main()
