"""TikTok の認証を1回だけ行い、リフレッシュトークンを手元のファイルに保存する(画面には出さない)。
使い方: python tiktok_authorize.py
  1) Client key と Client secret を聞かれます(Secret は入力しても表示されません。本番/Sandbox で別々の値です)
  2) 表示されたURLをブラウザで開き、TikTok で「許可」を押す
  3) 移った先のページ(tiktok-callback.html)に出る「認可コード」をコピーして、ここに貼り付ける
  4) 結果は ~/Downloads/tiktok_secrets_削除してね.txt に保存されます。GitHub の Secrets に登録したら、ファイルを削除してください
"""
import getpass, secrets, urllib.parse
from pathlib import Path
import requests

REDIRECT = "https://nazotokidaily.github.io/tiktok-callback.html"
SCOPE = "user.info.basic,video.publish,video.upload"

key = input("Client key: ").strip()
secret = getpass.getpass("Client secret(表示されません): ").strip()
state = secrets.token_urlsafe(12)
url = "https://www.tiktok.com/v2/auth/authorize/?" + urllib.parse.urlencode(
    {"client_key": key, "scope": SCOPE, "response_type": "code", "redirect_uri": REDIRECT, "state": state})
print("\n次のURLをブラウザで開いて、許可してください:\n" + url + "\n")
code = urllib.parse.unquote(input("ページに出た認可コードを貼り付け: ").strip())
r = requests.post("https://open.tiktokapis.com/v2/oauth/token/", headers={"Content-Type": "application/x-www-form-urlencoded"},
                  data={"client_key": key, "client_secret": secret, "code": code, "grant_type": "authorization_code", "redirect_uri": REDIRECT}, timeout=60).json()
if "refresh_token" not in r:
    raise SystemExit("失敗しました: " + str({k: v for k, v in r.items() if k in ("error", "error_description", "log_id")}))
out = Path.home() / "Downloads" / "tiktok_secrets_削除してね.txt"
out.write_text(f"TIKTOK_CLIENT_KEY\n{key}\n\nTIKTOK_CLIENT_SECRET\n{secret}\n\nTIKTOK_REFRESH_TOKEN\n{r['refresh_token']}\n", encoding="utf-8")
print("成功しました。保存先:", out, "/ 許可された権限:", r.get("scope"))
