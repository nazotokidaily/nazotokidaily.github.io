// 毎日ナゾ解き:オフラインでも遊べるようにするサービスワーカー
// 問題やページを更新したら、VERSION の数字を1つ上げてください(古い保存データが入れかわります)
const VERSION = "nazo-v231";
const CORE = [
  "./", "./index.html", "./puzzles.js", "./figs.js", "./chara.js", "./ads.js", "./minigen.js", "./sokoban.js", "./ring.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./icons/favicon-48.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // サイト内のファイル:まずネットから最新を取り、つながらない時は保存してあるものを使う
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req, { cache: "no-cache" }).then(res => {  // ブラウザの一時保存を使わず、毎回サーバーに最新か確かめる
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
    );
    return;
  }

  // フォント:保存してあればそれを使い、裏で更新
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(VERSION + "-fonts").then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
  // 広告など、ほかのサイトへの通信はそのまま(保存しない)
});
