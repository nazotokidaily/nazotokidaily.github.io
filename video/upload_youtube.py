"""YouTube に動画を予約投稿する。
使い方: .venv/Scripts/python upload_youtube.py 動画.mp4 説明.json
  説明.json = {"title","description","tags","publishAt","thumbnail"(省略可。画像のパス。make_thumbs.py で作る)}  publishAt は 2027-01-01T00:00:00+09:00 の形
認証情報は %USERPROFILE%/.nazo-youtube/ に置く(公開フォルダには入れない)。
"""
import json, sys
from pathlib import Path
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
KEYS = Path.home() / ".nazo-youtube"
TOKEN = KEYS / "token.json"
LOG = Path(__file__).resolve().parent / "uploaded.json"


def login():
    cred = Credentials.from_authorized_user_file(TOKEN, SCOPES) if TOKEN.exists() else None
    if cred and cred.valid:
        return cred
    if cred and cred.refresh_token:
        cred.refresh(Request())
    else:
        secret = next(Path.home().joinpath("Downloads").glob("client_secret_*.json"))
        cred = InstalledAppFlow.from_client_secrets_file(secret, SCOPES).run_local_server(
            port=0, timeout_seconds=540, prompt="select_account consent")
    KEYS.mkdir(exist_ok=True)
    TOKEN.write_text(cred.to_json(), encoding="utf-8")
    return cred


def main():
    video, meta = Path(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    log = json.loads(LOG.read_text(encoding="utf-8")) if LOG.exists() else {}
    if video.name in log:
        sys.exit(f"{video.name} は投稿済みです: {log[video.name]}")
    yt = build("youtube", "v3", credentials=login())
    print("ログイン完了。アップロードします", flush=True)
    res = yt.videos().insert(part="snippet,status", notifySubscribers=False, body={
        "snippet": {"title": meta["title"], "description": meta["description"], "tags": meta["tags"],
                    "categoryId": "24", "defaultLanguage": "ja", "defaultAudioLanguage": "ja"},
        "status": {"privacyStatus": "private", "publishAt": meta["publishAt"], "selfDeclaredMadeForKids": False},
    }, media_body=MediaFileUpload(str(video), mimetype="video/mp4", resumable=True)).execute()
    thumb = meta.get("thumbnail")
    if thumb and Path(thumb).exists():
        yt.thumbnails().set(videoId=res["id"], media_body=MediaFileUpload(thumb, mimetype="image/jpeg")).execute()
        print("サムネイルを設定しました:", thumb)
    log[video.name] = res["id"]
    LOG.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf-8")
    print("ID:", res["id"], "/ チャンネル:", res["snippet"].get("channelTitle"))
    print("状態:", json.dumps(res["status"], ensure_ascii=False))


if __name__ == "__main__":
    main()
