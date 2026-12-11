// ===== リワード広告(広告を見ると1ポイント) =====
// 広告サービスの準備ができたら、ここの設定を書きかえるだけで本物の広告に切りかわります。
//
//   mode: "demo" … 広告のかわりに5秒の「デモ表示」。動作確認用(公開前に必ず変更してください)
//   mode: "gpt"  … Google Ad Manager のリワード広告を使う。adUnitPath に広告ユニットのパスを入れる
//   mode: "off"  … 広告ボタンを出さない
//
//   dailyLimit: 1日にもらえる回数の上限
window.ADS_CONFIG = {
  mode: "demo",
  adUnitPath: "/0000000/nazo_rewarded",   // ←Google Ad Manager で作った広告ユニットのパスに変更
  dailyLimit: 5,
  demoSeconds: 5,
  // ページ内のバナー広告(Google AdSense)。2つとも入れると表示される。空のあいだは広告枠ごと非表示
  adsenseClient: "ca-pub-7450960817394711",   // AdSense のサイト運営者ID
  adsenseSlot: ""      // 例 "1234567890"(AdSense で作ったディスプレイ広告ユニットのID)
};

// ===== バナー広告(AdSense)=====
// ページの「広告枠」(class="ad")を見つけるたびに、本物の広告に入れかえる。設定が空なら枠を消す
(() => {
  const C = window.ADS_CONFIG;
  const on = () => !!(C.adsenseClient && C.adsenseSlot);
  let loaded = false;
  const load = () => {
    if (loaded) return; loaded = true;
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;  // index.html で読みこみ済み
    const s = document.createElement("script");
    s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(C.adsenseClient);
    document.head.appendChild(s);
  };
  const fill = () => {
    document.querySelectorAll(".ad:not([data-filled])").forEach(el => {
      if (!on()) { el.remove(); return; }
      el.dataset.filled = "1"; el.classList.add("live"); load();
      el.innerHTML = `<ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${C.adsenseClient}" data-ad-slot="${C.adsenseSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  };
  const start = () => { fill(); const app = document.getElementById("app"); if (app) new MutationObserver(fill).observe(app, { childList: true, subtree: true }); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

// showRewarded() は、最後まで見たら true、途中で閉じたり広告がなかったら false を返す
window.NAZO_ADS = (() => {
  const C = window.ADS_CONFIG;

  // --- デモ表示(本物の広告ではないことをはっきり表示) ---
  function demo() {
    return new Promise(ok => {
      const d = document.createElement("div");
      d.className = "admodal";
      d.innerHTML = `<div class="adbox" role="dialog" aria-modal="true" aria-label="広告(デモ)">
        <p class="adlabel">広告(デモ表示)</p>
        <div class="adarea">ここに広告動画が流れます<br><small>ads.js の設定を変えると本物の広告になります</small></div>
        <p class="adcount" aria-live="polite"></p>
        <div class="adbtns"><button class="sbtn" data-x="close">とじる(ポイントなし)</button></div></div>`;
      document.body.appendChild(d);
      let left = C.demoSeconds, done = false;
      const cnt = d.querySelector(".adcount"), btns = d.querySelector(".adbtns");
      const finish = r => { clearInterval(iv); d.remove(); ok(r); };
      const tick = () => {
        if (left > 0) { cnt.textContent = `あと${left}秒でポイントがもらえます`; left--; return; }
        if (!done) { done = true; cnt.textContent = "見てくれてありがとう!"; btns.innerHTML = `<button class="btn" data-x="get">1ポイントもらう</button>`; }
      };
      const iv = setInterval(tick, 1000); tick();
      d.addEventListener("click", e => { const x = e.target.dataset.x; if (x === "close") finish(false); if (x === "get") finish(true); });
    });
  }

  // --- Google Ad Manager(GPT)のリワード広告 ---
  let gptLoaded = null;
  function loadGpt() {
    if (gptLoaded) return gptLoaded;
    gptLoaded = new Promise((ok, ng) => {
      window.googletag = window.googletag || { cmd: [] };
      const s = document.createElement("script");
      s.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js"; s.async = true;
      s.onload = ok; s.onerror = ng; document.head.appendChild(s);
    });
    return gptLoaded;
  }
  async function gpt() {
    try { await loadGpt(); } catch (e) { return false; }
    return new Promise(ok => {
      const g = window.googletag;
      g.cmd.push(() => {
        const slot = g.defineOutOfPageSlot(C.adUnitPath, g.enums.OutOfPageFormat.REWARDED);
        if (!slot) { ok(false); return; }  // この端末・ページでは使えない
        slot.addService(g.pubads());
        let granted = false, settled = false;
        const end = r => { if (settled) return; settled = true; try { g.destroySlots([slot]); } catch (e) {} ok(r); };
        g.pubads().addEventListener("rewardedSlotReady", ev => ev.makeRewardedVisible());
        g.pubads().addEventListener("rewardedSlotGranted", () => { granted = true; });
        g.pubads().addEventListener("rewardedSlotClosed", () => end(granted));
        g.pubads().addEventListener("slotRenderEnded", ev => { if (ev.slot === slot && ev.isEmpty) end(false); });  // 広告の在庫なし
        g.enableServices(); g.display(slot);
        setTimeout(() => end(granted), 90000);  // 念のため
      });
    });
  }

  return {
    enabled: () => C.mode !== "off",
    limit: () => C.dailyLimit,
    showRewarded: () => C.mode === "gpt" ? gpt() : C.mode === "demo" ? demo() : Promise.resolve(false)
  };
})();
