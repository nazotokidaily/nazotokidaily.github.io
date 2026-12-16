"""毎日朝8時に、その日の問題を投稿する(GitHub Actions から実行)。
  X・Threads は「問題の画像」(答えなし。make_post_image.py)、Instagram・TikTok は動画(make_videos.py)。
  夜(20時)は --answer で、昼の X・Threads の投稿に「答え」を返信する(昼の投稿の番号は、ブランチ post-log に記録)。
使い方:
  python daily_post.py                 今日(日本時間)の問題を投稿
  python daily_post.py --number 21     番号(1から数えた順番。Q.1 は 21)を指定
  python daily_post.py --dry-run       投稿せず、画像・動画と文章だけ作って表示
  python daily_post.py --only x        X だけ(instagram / threads / tiktok も指定できる)
  python daily_post.py --answer        昼の投稿に、答えを返信する(X・Threads)
必要な鍵は環境変数(GitHub の Secrets)で渡す。入っていない SNS は、飛ばす。
  X:         X_CLIENT_ID X_CLIENT_SECRET X_REFRESH_TOKEN(OAuth 2.0。使うたびに新しくなるので、GH_PAT が必要)
  Instagram: IG_ACCESS_TOKEN(「Instagram ログイン」方式。IGAA… で始まる。IG_USER_ID は要りません)
             (Facebook ページ方式のときだけ、IG_USER_ID も必要)
  Threads:   THREADS_ACCESS_TOKEN(画像は GitHub のリリース「media」に置いて、そのURLを渡す。GITHUB_TOKEN を使う)
             GH_PAT があれば、更新されたトークンを Secrets に自動で書き戻す(なくても動く)
  TikTok:    TIKTOK_CLIENT_KEY TIKTOK_CLIENT_SECRET TIKTOK_REFRESH_TOKEN(審査前のアプリなので「自分だけ」に公開で投稿)
"""
import argparse, datetime as dt, json, os, re, subprocess, sys, time
from pathlib import Path
import requests

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
PUZ = HERE.parent / "puzzles.js"
JST = dt.timezone(dt.timedelta(hours=9))
SITE = "https://nazotokidaily.github.io/"
GRAPH = "https://graph.facebook.com/v21.0"
RUPLOAD = "https://rupload.facebook.com/ig-api-upload/v21.0"
THREADS = "https://graph.threads.net/v1.0"
MEDIA_TAG = "media"   # Threads 用の画像を置く GitHub のリリース名
LOG_BRANCH = "post-log"   # 昼の投稿の番号を記録するブランチ(夜の答えの返信で使う)
TIKTOK = "https://open.tiktokapis.com/v2"

VOICE_CREDIT = "音声:VOICEVOX:ずんだもん"   # 動画の声のクレジット(voice.py の CREDIT と合わせる)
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
        data = pg.evaluate("PUZZLES.map(q=>({no:q.no,genre:q.genre,level:q.level||1,title:q.title,q:q.q,ans:q.ans,exp:q.exp||''}))")
        b.close()
    return data


def question(q):
    return re.sub(r"\n[((][^\n]*(タップ|選んで)[^\n]*[))]$", "", q["q"]).strip()


def answer_block(q):
    """説明文に書く答え。開いてすぐ目に入らないように、矢印の行で間をあける(空の行だけだと、SNSによっては詰められるため)"""
    return f"(この下に答えがあります)\n↓\n↓\n↓\n↓\n↓\n答えは…「{q['ans']}」"


def weight(s):
    """X の文字数の数え方(日本語は1文字=2、URL は 23)"""
    return sum(2 if ord(c) > 0x10FF else 1 for c in s)


def x_text(q):
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    head = f"【{q['no']}】{q['title']} {stars}\n"
    tail = f"\n\n正解・ヒント・解説は、プロフィールのリンクのサイトで!\n{' '.join(BASE[:2])}"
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
            f"⏱ 20秒、考えてみてね!\n答えは、この説明文の下のほうにあるよ。\n\n"
            f"毎日朝8時に新しい問題を投稿しています。\nヒントや解説つきで遊べるサイトは、プロフィールのリンクからどうぞ。\n\n{answer_block(q)}\n\n{tags}\n\n{VOICE_CREDIT}")


def threads_text(q):
    """Threads は500文字まで"""
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    head = f"【{q['no']}】{q['title']}  {stars}\n\n"
    tail = f"\n\n正解・ヒント・解説は、サイトでチェック!\n{SITE}"
    body = question(q)
    room = 500 - len(head) - len(tail)
    if len(body) > room:
        body = body[:room - 1].rstrip("、。 ") + "…"
    return head + body + tail


def host_file(path):
    """画像を GitHub のリリース「media」に置き、Threads が取りに行ける直接のURLを返す(古いものは7つだけ残す)"""
    repo = os.environ["GITHUB_REPOSITORY"]
    env = {**os.environ, "GH_TOKEN": os.environ["GITHUB_TOKEN"]}
    gh = lambda *a, **k: subprocess.run(["gh", *a, "-R", repo], env=env, text=True, capture_output=True, **k)
    if gh("release", "view", MEDIA_TAG).returncode != 0:
        gh("release", "create", MEDIA_TAG, "--prerelease", "--title", "投稿用の動画(自動)",
           "--notes", "毎日の自動投稿(Threads)で使う画像の置き場所です。消さないでください。", check=True)
    gh("release", "upload", MEDIA_TAG, str(path), "--clobber", check=True)
    names = sorted(json.loads(gh("release", "view", MEDIA_TAG, "--json", "assets").stdout)["assets"], key=lambda a: a["createdAt"])
    for old in names[:-7]:
        gh("release", "delete-asset", MEDIA_TAG, old["name"], "-y")
    url = f"https://github.com/{repo}/releases/download/{MEDIA_TAG}/{Path(path).name}"
    r = requests.get(url, allow_redirects=False, timeout=60)   # 実体の場所(署名つきURL)を先に求めておく
    return r.headers.get("Location", url)


def refresh_threads_token(tok):
    """長期トークンの期限(60日)を延ばす。新しい値になったら、GH_PAT があれば Secrets に書き戻す"""
    try:
        r = requests.get("https://graph.threads.net/refresh_access_token",
                         params={"grant_type": "th_refresh_token", "access_token": tok}, timeout=60)
        new = r.json().get("access_token")
    except Exception:
        return tok
    if not new or new == tok:
        return tok
    if os.environ.get("GH_PAT"):
        env = {**os.environ, "GH_TOKEN": os.environ["GH_PAT"]}
        ok = subprocess.run(["gh", "secret", "set", "THREADS_ACCESS_TOKEN", "-R", os.environ["GITHUB_REPOSITORY"], "--body", new],
                            env=env, capture_output=True).returncode == 0
        print("[threads] トークンを更新して、Secrets に書き戻しました" if ok else "[threads] トークンの書き戻しに失敗しました(GH_PAT の権限を確認)")
    else:
        print("[threads] トークンが新しくなりました。GH_PAT を登録すると、自動で書き戻せます")
    return new


def post_threads(image, text):
    tok = refresh_threads_token(os.environ["THREADS_ACCESS_TOKEN"])
    url = host_file(image)
    # 1) 入れ物を作る(画像はURLから Threads が取りこむ)
    r = requests.post(f"{THREADS}/me/threads", data={"media_type": "IMAGE", "image_url": url, "text": text, "access_token": tok}, timeout=60)
    if r.status_code >= 400:
        sys.exit(f"Threads の入れ物づくりに失敗しました: {r.text}")
    cid = r.json()["id"]
    # 2) 処理が終わるまで待つ
    for _ in range(60):
        s = requests.get(f"{THREADS}/{cid}", params={"fields": "status,error_message", "access_token": tok}, timeout=60).json()
        if s.get("status") == "FINISHED":
            break
        if s.get("status") in ("ERROR", "EXPIRED"):
            sys.exit(f"Threads の画像の処理に失敗しました: {s}")
        time.sleep(10)
    else:
        sys.exit("Threads の画像の処理が終わりません(10分)")
    # 3) 公開する
    r = requests.post(f"{THREADS}/me/threads_publish", data={"creation_id": cid, "access_token": tok}, timeout=60)
    if r.status_code >= 400:
        sys.exit(f"Threads の公開に失敗しました: {r.text}")
    mid = r.json()["id"]
    print("Threads に投稿しました: media id", mid)
    return mid


X_API = "https://api.x.com/2"


def x_access_token():
    """X(OAuth 2.0)。リフレッシュトークンから、投稿用のアクセストークン(2時間有効)をもらう。
    X のリフレッシュトークンは「1回しか使えない」ので、新しい方を、すぐ Secrets に書き戻す(GH_PAT が必要)"""
    cid, csec, rt = os.environ["X_CLIENT_ID"], os.environ["X_CLIENT_SECRET"], os.environ["X_REFRESH_TOKEN"].strip()
    r = requests.post(f"{X_API}/oauth2/token", auth=(cid, csec), timeout=60,
                      data={"grant_type": "refresh_token", "refresh_token": rt, "client_id": cid})
    if not r.ok:
        sys.exit(f"X のトークン更新に失敗しました: {r.status_code} {r.text[:300]}")
    j = r.json()
    if j.get("refresh_token") and j["refresh_token"] != rt:
        if set_secret("X_REFRESH_TOKEN", j["refresh_token"]):
            print("[x] リフレッシュトークンを更新して、Secrets に書き戻しました")
        else:
            print("[x] !!! リフレッシュトークンが新しくなりましたが、書き戻せませんでした。次回から X の投稿が止まります。"
                  "GH_PAT を登録し、x_authorize.py でトークンを取り直してください")
    return j["access_token"]


def post_x(image, text):
    tok = x_access_token()
    h = {"Authorization": f"Bearer {tok}"}
    ext = Path(image).suffix.lower().lstrip(".")
    mime = "image/png" if ext == "png" else "image/jpeg"
    r = requests.post(f"{X_API}/media/upload", headers=h, timeout=120,
                      data={"media_category": "tweet_image", "media_type": mime},
                      files={"media": (Path(image).name, Path(image).read_bytes(), mime)})
    if not r.ok:
        sys.exit(f"X への画像の送信に失敗しました: {r.status_code} {r.text[:300]}")
    j = r.json(); mid = str((j.get("data") or j)["id"])
    r = requests.post(f"{X_API}/tweets", headers=h, timeout=60, json={"text": text, "media": {"media_ids": [mid]}})
    if not r.ok:
        sys.exit(f"X への投稿に失敗しました: {r.status_code} {r.text[:300]}")
    tid = r.json()["data"]["id"]
    print("X に投稿しました: https://x.com/i/status/" + tid)
    return tid


IG_LOGIN = "https://graph.instagram.com/v21.0"   # 「Instagram ログイン」方式(Facebook ページ不要。トークンは IGAA… で始まる)


def refresh_instagram_token(tok):
    """Instagram ログイン方式の長期トークン(60日)の期限を延ばす。新しい値になったら Secrets に書き戻す"""
    try:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token", "access_token": tok}, timeout=60)
        new = r.json().get("access_token")
    except Exception:
        return tok
    if new and new != tok:
        print("[instagram] トークンを更新して、Secrets に書き戻しました" if set_secret("IG_ACCESS_TOKEN", new)
              else "[instagram] トークンが新しくなりました。GH_PAT を登録すると、自動で書き戻せます")
        return new
    return tok


def post_instagram(video, caption):
    tok = os.environ["IG_ACCESS_TOKEN"].strip()
    if tok.startswith("IG"):                       # Instagram ログイン方式(おすすめ。Facebook ページ不要)
        base, uid = IG_LOGIN, os.environ.get("IG_USER_ID") or "me"
        tok = refresh_instagram_token(tok)
    else:                                          # Facebook ログイン方式(ページのトークン)
        base, uid = GRAPH, os.environ.get("IG_USER_ID", "").strip()   # 統合ログイン / Facebook ログイン方式
        if not uid:
            sys.exit("Instagram: IG_USER_ID(Instagram アカウントの数字のID)が Secrets に登録されていません")

    def check(r, what):
        if not r.ok:
            sys.exit(f"Instagram: {what}に失敗しました: {r.status_code} {r.text[:400]}")
        return r.json()
    # 1) 入れ物を作る(動画はこちらから直接送る方式。公開URLは不要)
    cid = check(requests.post(f"{base}/{uid}/media", data={"media_type": "REELS", "upload_type": "resumable", "caption": caption,
                                                           "share_to_feed": "true", "access_token": tok}, timeout=60), "投稿の準備")["id"]
    # 2) 動画を送る
    data = Path(video).read_bytes()
    check(requests.post(f"{RUPLOAD}/{cid}", headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(len(data))},
                        data=data, timeout=600), "動画の送信")
    # 3) 処理が終わるまで待つ
    for _ in range(60):
        st = requests.get(f"{base}/{cid}", params={"fields": "status_code,status", "access_token": tok}, timeout=60).json()
        if st.get("status_code") == "FINISHED":
            break
        if st.get("status_code") in ("ERROR", "EXPIRED"):
            sys.exit(f"Instagram の動画処理に失敗しました: {st}")
        time.sleep(10)
    else:
        sys.exit("Instagram の動画処理が終わりません(10分)")
    # 4) 公開する
    mid = check(requests.post(f"{base}/{uid}/media_publish", data={"creation_id": cid, "access_token": tok}, timeout=60), "公開")["id"]
    print("Instagram に投稿しました: media id", mid)
    return mid


# ---------- TikTok(動画。審査前のアプリなので「自分だけ」公開) ----------
def youtube_title(q):
    return f"【謎解き】{q['title']}|毎日ナゾ解き {q['no']} #Shorts"[:100]


def youtube_description(q):
    tags = " ".join(BASE + BY_GENRE.get(q["genre"], []))
    return (f"{question(q)}\n\n⏱ 20秒、考えてみてね!答えは、この説明欄の下のほうにあります。\n\n▼ヒント・解説はサイトで(毎日1問・無料)\n{SITE}\n\n{answer_block(q)}\n\n"
            f"▼X\nhttps://x.com/nazotoki_daily\n\n毎日朝8時に新しい問題を投稿しています。\n\n{VOICE_CREDIT}\n\n{tags}")


def post_youtube(video, q):
    """動画を「公開」で上げ、そのあと処理が終わるのを待ってサムネイルを付ける(上げた直後に付けると上書きされるため。それまでは自動の場面が表示される)"""
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    cred = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri="https://oauth2.googleapis.com/token",
                       client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                       scopes=["https://www.googleapis.com/auth/youtube.upload"])
    cred.refresh(Request())
    n = int(video.stem.split("_")[-1])
    subprocess.run([sys.executable, str(HERE / "make_thumbs.py"), str(n)], check=True, cwd=HERE)
    thumb = OUT / f"thumb_{n:02d}.jpg"
    yt = build("youtube", "v3", credentials=cred)
    res = yt.videos().insert(part="snippet,status", notifySubscribers=True, body={
        "snippet": {"title": youtube_title(q), "description": youtube_description(q),
                    "tags": [t.lstrip("#") for t in BASE + BY_GENRE.get(q["genre"], [])],
                    "categoryId": "24", "defaultLanguage": "ja", "defaultAudioLanguage": "ja"},
        "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False},
    }, media_body=MediaFileUpload(str(video), mimetype="video/mp4", resumable=True)).execute()
    vid = res["id"]
    print(f"[youtube] 上げて公開しました {vid}。処理を待ってサムネイルを付けます")
    for wait in (180, 180):   # 処理中に付けると消えることがあるので、間をあけて2回付ける
        time.sleep(wait)
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(thumb), mimetype="image/jpeg")).execute()
            print("[youtube] サムネイルを設定しました")
        except Exception as e:
            print(f"[youtube] サムネイル設定に失敗(続けます): {e!r}")
    return vid


def set_secret(name, value):
    """GH_PAT があれば、GitHub の Secrets を書きかえる"""
    if not os.environ.get("GH_PAT"):
        return False
    env = {**os.environ, "GH_TOKEN": os.environ["GH_PAT"]}
    return subprocess.run(["gh", "secret", "set", name, "-R", os.environ["GITHUB_REPOSITORY"], "--body", value],
                          env=env, capture_output=True).returncode == 0


def tiktok_token():
    """リフレッシュトークンから、その場で使うアクセストークンを作る(リフレッシュトークンが変わったら書き戻す)"""
    r = requests.post(f"{TIKTOK}/oauth/token/", headers={"Content-Type": "application/x-www-form-urlencoded"},
                      data={"client_key": os.environ["TIKTOK_CLIENT_KEY"], "client_secret": os.environ["TIKTOK_CLIENT_SECRET"],
                            "grant_type": "refresh_token", "refresh_token": os.environ["TIKTOK_REFRESH_TOKEN"]}, timeout=60)
    j = r.json()
    if "access_token" not in j:
        sys.exit(f"TikTok のトークン更新に失敗しました: {j}")
    if j.get("refresh_token") and j["refresh_token"] != os.environ["TIKTOK_REFRESH_TOKEN"]:
        print("[tiktok] リフレッシュトークンを更新して書き戻しました" if set_secret("TIKTOK_REFRESH_TOKEN", j["refresh_token"])
              else "[tiktok] リフレッシュトークンが新しくなりました。GH_PAT を登録すると、自動で書き戻せます")
    return j["access_token"]


def tiktok_caption(q):
    stars = "★" * q["level"] + "☆" * (5 - q["level"])
    tags = " ".join(BASE + BY_GENRE.get(q["genre"], []))
    return f"【{q['no']}】{q['title']} {stars}\n20秒で解けるかな?ヒント・解説はプロフィールのサイトで!\n\n{answer_block(q)}\n\n{tags}\n{VOICE_CREDIT}"


def post_tiktok(video, caption):
    tok = tiktok_token()
    H = {"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}
    info = requests.post(f"{TIKTOK}/post/publish/creator_info/query/", headers=H, timeout=60).json()
    opts = info.get("data", {}).get("privacy_level_options", [])
    privacy = os.environ.get("TIKTOK_PRIVACY") or "SELF_ONLY"   # 審査に通ったら、Variables に PUBLIC_TO_EVERYONE を入れる
    if privacy not in opts:
        sys.exit(f"TikTok で {privacy} に公開できません(選べるのは {opts}): {info}")
    size = Path(video).stat().st_size
    if size > 64 * 1024 * 1024:
        sys.exit("TikTok に送る動画が大きすぎます(64MB まで)")
    body = {"post_info": {"title": caption[:2200], "privacy_level": privacy, "disable_comment": False,
                          "disable_duet": False, "disable_stitch": False, "video_cover_timestamp_ms": 1000},
            "source_info": {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": size, "total_chunk_count": 1}}
    r = requests.post(f"{TIKTOK}/post/publish/video/init/", headers=H, json=body, timeout=60).json()
    if r.get("error", {}).get("code") not in (None, "ok"):
        sys.exit(f"TikTok の投稿の準備に失敗しました: {r}")
    pid, url = r["data"]["publish_id"], r["data"]["upload_url"]
    up = requests.put(url, data=Path(video).read_bytes(), timeout=600,
                      headers={"Content-Type": "video/mp4", "Content-Length": str(size), "Content-Range": f"bytes 0-{size - 1}/{size}"})
    if up.status_code not in (200, 201):
        sys.exit(f"TikTok への動画の送信に失敗しました: {up.status_code} {up.text[:300]}")
    for _ in range(60):
        st = requests.post(f"{TIKTOK}/post/publish/status/fetch/", headers=H, json={"publish_id": pid}, timeout=60).json()
        s = st.get("data", {}).get("status")
        if s == "PUBLISH_COMPLETE":
            break
        if s == "FAILED":
            sys.exit(f"TikTok の投稿に失敗しました: {st}")
        time.sleep(10)
    else:
        print("[tiktok] まだ処理中です(TikTok 側で、このあと投稿されます)")
    print(f"TikTok に投稿しました(公開範囲 {privacy}): publish id", pid)
    return pid


# ---------- 昼の投稿の記録と、夜の答えの返信 ----------
def _git(*a, cwd=None, check=True):
    return subprocess.run(["git", *a], cwd=cwd, text=True, capture_output=True, check=check)


def log_dir():
    """ブランチ post-log を、out/post-log に用意する"""
    d = OUT / "post-log"
    if not (d / ".git").exists():
        OUT.mkdir(exist_ok=True)
        repo = os.environ.get("GITHUB_REPOSITORY")
        tok = os.environ.get("GITHUB_TOKEN")
        url = f"https://x-access-token:{tok}@github.com/{repo}.git" if repo and tok else _git("remote", "get-url", "origin", cwd=HERE).stdout.strip()
        if _git("clone", "--depth", "1", "--branch", LOG_BRANCH, url, str(d), check=False).returncode != 0:
            d.mkdir(parents=True, exist_ok=True)
            _git("init", "-q", "-b", LOG_BRANCH, cwd=d); _git("remote", "add", "origin", url, cwd=d)
    return d


def save_log(day, rec):
    d = log_dir(); f = d / "posts.json"
    data = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    data[day] = {**data.get(day, {}), **rec}
    f.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    _git("add", "posts.json", cwd=d)
    _git("-c", "user.name=github-actions", "-c", "user.email=github-actions@users.noreply.github.com",
         "commit", "-q", "-m", f"投稿の記録 {day}", cwd=d, check=False)
    r = _git("push", "-q", "origin", f"HEAD:{LOG_BRANCH}", cwd=d, check=False)
    print("投稿の記録を残しました" if r.returncode == 0 else f"投稿の記録を残せませんでした: {r.stderr[:200]}")


def read_log(day):
    f = log_dir() / "posts.json"
    return json.loads(f.read_text(encoding="utf-8")).get(day) if f.exists() else None


def answer_text(q, limit, weigh, url=True):
    """答えだけを出す(解説はサイトで読んでもらう)。url=False(X)は、リンクを入れずに、プロフィールのリンクへ案内する"""
    guide = f"なぜそうなるのか、くわしい解説はサイトで👇\n{SITE}" if url else "なぜそうなるのか、くわしい解説は、プロフィールのリンクのサイトで!"
    return f"⏰ 答え合わせ!【{q['no']}】{q['title']}\n\n正解は「{q['ans']}」でした!\n\n{guide}"


def reply_x(post_id, text):
    tok = x_access_token()
    r = requests.post(f"{X_API}/tweets", headers={"Authorization": f"Bearer {tok}"}, timeout=60,
                      json={"text": text, "reply": {"in_reply_to_tweet_id": str(post_id)}})
    if not r.ok:
        sys.exit(f"X への返信に失敗しました: {r.status_code} {r.text[:300]}")
    print("X に答えを返信しました: https://x.com/i/status/" + r.json()["data"]["id"])


def reply_threads(post_id, text):
    tok = os.environ["THREADS_ACCESS_TOKEN"]
    r = requests.post(f"{THREADS}/me/threads", data={"media_type": "TEXT", "text": text, "reply_to_id": post_id, "access_token": tok}, timeout=60)
    if r.status_code >= 400:
        sys.exit(f"Threads の返信の準備に失敗しました: {r.text}")
    cid = r.json()["id"]
    time.sleep(5)
    r = requests.post(f"{THREADS}/me/threads_publish", data={"creation_id": cid, "access_token": tok}, timeout=60)
    if r.status_code >= 400:
        sys.exit(f"Threads の返信に失敗しました: {r.text}")
    print("Threads に答えを返信しました: media id", r.json()["id"])


def run_answer(a, data):
    day = dt.datetime.now(JST).date().isoformat()
    rec = read_log(day)
    if not rec:
        print(f"今日({day})の昼の投稿の記録がないので、答えの返信はしません"); return
    q = data[rec["n"] - 1]
    xt = answer_text(q, 280, weight, url=False); tt = answer_text(q, 500, len)
    print("\n--- X の答えの返信 ---\n" + xt); print("\n--- Threads の答えの返信 ---\n" + tt)
    if a.dry_run:
        print("\n(dry-run: 返信はしていません)"); return
    failed = []
    for name, fn, text in (("x", reply_x, xt), ("threads", reply_threads, tt)):
        if a.only and a.only != name:
            continue
        if not rec.get(name):
            print(f"[{name}] 昼の投稿がないので、飛ばします"); continue
        if rec.get(name + "_answered"):
            print(f"[{name}] もう返信してあるので、飛ばします"); continue
        try:
            fn(rec[name], text); save_log(day, {name + "_answered": True})
        except BaseException as e:
            print(f"[{name}] 失敗: {e!r}"); failed.append(name)
    if failed:
        sys.exit("返信に失敗: " + ", ".join(failed))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--number", type=int); ap.add_argument("--dry-run", action="store_true"); ap.add_argument("--only", choices=["x", "instagram", "threads", "tiktok", "youtube"]); ap.add_argument("--answer", action="store_true")
    a = ap.parse_args()
    data = load_puzzles()
    if a.answer:
        return run_answer(a, data)
    n = a.number or today_number()
    if not n or n > len(data):
        print("今日は投稿する問題がありません(公開日前、または問題が足りません)"); return
    q = data[n - 1]
    if not q["no"].startswith("Q."):
        sys.exit(f"{n}番目は毎日の問題ではありません({q['no']})")
    targets = [t for t in ("x", "instagram", "threads", "tiktok", "youtube") if not a.only or a.only == t]
    image = video = None
    if a.dry_run or "x" in targets or "threads" in targets:
        from make_post_image import make
        image = make([n])[0]
        print(f"■ {q['no']} {q['title']} / 画像 {image.name} ({image.stat().st_size // 1024} KB)")
    if a.dry_run or "instagram" in targets or "tiktok" in targets or "youtube" in targets:
        video = OUT / f"nazo_{n:02d}.mp4"
        if not video.exists():
            subprocess.run([sys.executable, str(HERE / "make_videos.py"), str(n)], check=True, cwd=HERE)
        print(f"■ {q['no']} {q['title']} / 動画 {video.name} ({video.stat().st_size // 1024} KB)")
    xt, ic, tt = x_text(q), ig_caption(q), threads_text(q)
    print("\n--- X の文章・画像(幅", weight(xt.replace(SITE, "x" * 23)), "/ 280) ---\n" + xt)
    print("\n--- Instagram の説明文・動画(", len(ic), "文字) ---\n" + ic)
    print("\n--- Threads の文章・画像(", len(tt), "/ 500文字) ---\n" + tt)
    kt = tiktok_caption(q)
    print("\n--- YouTube のタイトル・説明文・動画 ---\n" + youtube_title(q) + "\n\n" + youtube_description(q))
    print("\n--- TikTok の説明文・動画(自分だけに公開) ---\n" + kt)
    if a.dry_run:
        print("\n(dry-run: 投稿はしていません)"); return
    failed, posted = [], {}
    for name, keys, fn, media, text in (("x", ("X_CLIENT_ID", "X_CLIENT_SECRET", "X_REFRESH_TOKEN"), post_x, image, xt),
                                        ("instagram", ("IG_ACCESS_TOKEN",), post_instagram, video, ic),
                                        ("threads", ("THREADS_ACCESS_TOKEN", "GITHUB_TOKEN"), post_threads, image, tt),
                                        ("tiktok", ("TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET", "TIKTOK_REFRESH_TOKEN"), post_tiktok, video, kt),
                                        ("youtube", ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"), post_youtube, video, q)):
        if name not in targets:
            continue
        if not all(os.environ.get(k) for k in keys):
            print(f"[{name}] 鍵が設定されていないので、飛ばします"); continue
        try:
            posted[name] = fn(media, text)
        except BaseException as e:
            print(f"[{name}] 失敗: {e!r}"); failed.append(name)
    if failed:
        sys.exit("投稿に失敗: " + ", ".join(failed))


if __name__ == "__main__":
    main()
