// 動画用の演出(水色の背景と上がっていく泡・紙吹雪)。時間 t から毎回同じ絵が描けるよう乱数は固定。
window.FX = (() => {
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const cl = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - Math.pow(1 - cl(x), 3);
  const back = x => { x = cl(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // 少し行き過ぎて戻る
  const r1 = rnd(11), BUB = Array.from({ length: 46 }, () => ({ x: r1(), y: r1(), r: 3 + Math.pow(r1(), 2.2) * 26, sp: 0, w: r1() * 6.28, a: 0.35 + r1() * 0.45 }));
  BUB.forEach(b => b.sp = 14 + b.r * 1.6 + r1() * 10);   // 大きい泡ほど少し速く、全体にゆっくり
  const r2 = rnd(29), CONF = Array.from({ length: 160 }, () => ({ a: r2() * 6.28, v: 0.55 + r2() * 0.9, up: 0.4 + r2() * 0.8, rot: r2() * 6.28, vr: (r2() - 0.5) * 18, w: 6 + r2() * 8, h: 10 + r2() * 10, c: ["#f2c14e", "#ff6b8b", "#6be3ff", "#9dff7a", "#ffffff", "#c58bff"][Math.floor(r2() * 6)] }));
  const COL = { top: "#d6f6ff", mid: "#9be3fb", bot: "#4fbde8" };

  function prep(cv, W, H) {
    if (cv.width !== W * 2) { cv.width = W * 2; cv.height = H * 2; }
    const c = cv.getContext("2d"); c.setTransform(2, 0, 0, 2, 0, 0); return c;
  }
  // 背景:水色のグラデーション+ゆっくり上がっていく泡
  function bg(cv, W, H, t) {
    const c = prep(cv, W, H);
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, COL.top); g.addColorStop(0.5, COL.mid); g.addColorStop(1, COL.bot);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 上から差し込むやわらかい光
    const lg = c.createRadialGradient(W * 0.3, -H * 0.1, 10, W * 0.3, -H * 0.1, Math.max(W, H) * 0.9);
    lg.addColorStop(0, "rgba(255,255,255,0.55)"); lg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = lg; c.fillRect(0, 0, W, H);
    for (const b of BUB) {
      const span = H + b.r * 4;
      const y = H + b.r * 2 - (((b.y * span + t * b.sp) % span) + span) % span;
      const x = b.x * W + Math.sin(t * (0.8 + b.r * 0.02) + b.w) * (6 + b.r * 0.5);
      const sq = 1 + 0.06 * Math.sin(t * 3 + b.w);           // ぷるぷる揺れる
      c.save(); c.translate(x, y); c.scale(sq, 2 - sq); c.globalAlpha = b.a;
      const f = c.createRadialGradient(-b.r * 0.3, -b.r * 0.3, 0, 0, 0, b.r);
      f.addColorStop(0, "rgba(255,255,255,0.10)"); f.addColorStop(0.8, "rgba(255,255,255,0.18)"); f.addColorStop(1, "rgba(255,255,255,0.55)");
      c.fillStyle = f; c.beginPath(); c.arc(0, 0, b.r, 0, 6.283); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = Math.max(1, b.r * 0.08); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.95)"; c.beginPath(); c.ellipse(-b.r * 0.38, -b.r * 0.4, b.r * 0.22, b.r * 0.13, -0.7, 0, 6.283); c.fill();
      c.restore();
    }
  }
  // 紙吹雪:dt はバーストからの経過秒
  function confetti(cv, W, H, dt, cx = W / 2, cy = H * 0.45) {
    const c = prep(cv, W, H); c.clearRect(0, 0, W, H);
    if (dt < 0 || dt > 4) return;
    const S = Math.max(W, H);
    for (const p of CONF) {
      const vx = Math.cos(p.a) * p.v * S * 0.9, vy = Math.sin(p.a) * p.v * S * 0.6 - p.up * S * 0.9;
      const drag = (1 - Math.exp(-dt * 2.2)) / 2.2;
      const x = cx + vx * drag + Math.sin(dt * 4 + p.rot) * 10, y = cy + vy * drag + 0.5 * S * 0.55 * dt * dt * 0.6;
      c.save(); c.globalAlpha = 1 - cl((dt - 2.8) / 1.2); c.translate(x, y); c.rotate(p.rot + p.vr * dt);
      c.scale(1, Math.abs(Math.cos(dt * 6 + p.rot)) + 0.15); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
    }
  }

  // キャラクターは chara.js の CHARA を使う(モカ:丸っこいロボット)
  const otter = (mood, t) => window.CHARA(mood, t);
  return { bg, confetti, otter, ease, back, cl };
})();
