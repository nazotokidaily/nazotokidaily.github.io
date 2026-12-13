"""X に投稿するための「リフレッシュトークン」を、1回だけ手に入れる(自分のパソコンで実行)。
使い方: python x_authorize.py
  1. クライアントID と クライアントシークレットを聞かれます(X の Developer Console「Keys & Tokens」の OAuth 2.0 キー)
  2. ブラウザが開くので、投稿用の X アカウントでログインして「アプリにアクセスを許可」
  3. 最後に表示される「リフレッシュトークン」を、GitHub の Secrets「X_REFRESH_TOKEN」に登録
事前に X の App の「User authentication settings」で、Callback URI に  http://127.0.0.1:8765/callback  を足しておく。
"""
import base64, getpass, hashlib, http.server, secrets, threading, urllib.parse, webbrowser
import requests

PORT = 8765
REDIRECT = f"http://127.0.0.1:{PORT}/callback"
SCOPES = "tweet.read tweet.write users.read media.write offline.access"


def main():
    cid = input("クライアントID: ").strip()
    csec = getpass.getpass("クライアントシークレット(入力は表示されません): ").strip()
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(48)).rstrip(b"=").decode()
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    state = secrets.token_urlsafe(16)
    url = "https://x.com/i/oauth2/authorize?" + urllib.parse.urlencode({
        "response_type": "code", "client_id": cid, "redirect_uri": REDIRECT, "scope": SCOPES,
        "state": state, "code_challenge": challenge, "code_challenge_method": "S256"})
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({k: v[0] for k, v in q.items()})
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers()
            self.wfile.write("<meta charset=utf-8><p>許可を受け取りました。このタブを閉じて、ターミナルに戻ってください。</p>".encode())
        def log_message(self, *a): pass

    srv = http.server.HTTPServer(("127.0.0.1", PORT), H)
    t = threading.Thread(target=srv.handle_request); t.start()
    print("\nブラウザで許可してください。開かない場合は、次のURLを開きます:\n" + url + "\n")
    webbrowser.open(url)
    t.join(timeout=300)
    if got.get("state") != state or "code" not in got:
        raise SystemExit(f"許可が確認できませんでした: {got}")
    r = requests.post("https://api.x.com/2/oauth2/token", auth=(cid, csec), timeout=60, data={
        "grant_type": "authorization_code", "code": got["code"], "redirect_uri": REDIRECT,
        "code_verifier": verifier, "client_id": cid})
    if not r.ok:
        raise SystemExit(f"トークンの取得に失敗: {r.status_code} {r.text}")
    j = r.json()
    print("許可された権限:", j.get("scope"))
    if "offline.access" not in j.get("scope", "") or "tweet.write" not in j.get("scope", ""):
        print("※ 権限が足りません(tweet.write / offline.access)。App の設定を確認してください")
    print("\n=== リフレッシュトークン(GitHub の Secrets「X_REFRESH_TOKEN」に登録。ほかの人には見せない) ===")
    print(j["refresh_token"])


if __name__ == "__main__":
    main()
