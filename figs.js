// 毎日ナゾ解き:解説に出す図(問題のタイトルをキーにして、puzzles.js の問題に expFig として付ける)
// 図は SVG の文字列。1問に複数の図を並べたいときは配列に入れる。文字だけで伝わる問題には図をつけない。
(() => {
const F = {};
const RED = "#d9534f", BLU = "#2f80ed", GRN = "#27ae60", YEL = "#f2c14e", ORG = "#f39c12", GRY = "#9aa5b1", PNK = "#f48fb1";
const V = (h, b) => `<svg viewBox="0 0 340 ${h}">${b}</svg>`;
const t = (x, y, s, z = 16, o = {}) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="${o.w || 800}" text-anchor="${o.a || "middle"}" fill="${o.f || "currentColor"}"${o.r ? ` transform="rotate(${o.r} ${x} ${y})"` : ""}>${s}</text>`;
const r = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 4}" fill="${o.f || "none"}" stroke="${o.s ?? "currentColor"}" stroke-width="${o.w ?? 2.5}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const l = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.s || "currentColor"}" stroke-width="${o.w ?? 2.5}" stroke-linecap="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const c = (x, y, rad, o = {}) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${o.f || "none"}" stroke="${o.s ?? "currentColor"}" stroke-width="${o.w ?? 2.5}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const pg = (pts, o = {}) => `<polygon points="${pts.map(p => p.map(v => +v.toFixed(1)).join(",")).join(" ")}" fill="${o.f || "none"}" stroke="${o.s ?? "currentColor"}" stroke-width="${o.w ?? 2.5}" stroke-linejoin="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}${o.op ? ` opacity="${o.op}"` : ""}/>`;
const pl = (pts, o = {}) => `<polyline points="${pts.map(p => p.map(v => +v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${o.s ?? "currentColor"}" stroke-width="${o.w ?? 2.5}" stroke-linejoin="round" stroke-linecap="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
const pa = (d, o = {}) => `<path d="${d}" fill="${o.f || "none"}" stroke="${o.s ?? "currentColor"}" stroke-width="${o.w ?? 2.5}" stroke-linecap="round" stroke-linejoin="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
const arr = (x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), h = o.h || 9, s = o.s || "currentColor";
  return l(x1, y1, x2 - Math.cos(a) * h * 0.6, y2 - Math.sin(a) * h * 0.6, { s, w: o.w ?? 2.5, d: o.d }) +
    pg([[x2, y2], [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)], [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)]], { f: s, s, w: 1 }); };
const D2R = Math.PI / 180;
// 時計(h時m分)。短針=赤、長針=青
const clk = (cx, cy, R, h, m, o = {}) => {
  let s = c(cx, cy, R, { f: "var(--card)", w: 3 });
  for (let k = 0; k < 12; k++) { const a = k * 30 * D2R; s += l(cx + Math.sin(a) * R * 0.86, cy - Math.cos(a) * R * 0.86, cx + Math.sin(a) * R * 0.97, cy - Math.cos(a) * R * 0.97, { w: k % 3 ? 1.5 : 3 }); }
  [[12, 0], [3, 90], [6, 180], [9, 270]].forEach(([n, d]) => { s += t(cx + Math.sin(d * D2R) * R * 0.7, cy - Math.cos(d * D2R) * R * 0.7 + 6, n, R * 0.26, { f: GRY }); });
  const ha = (h % 12) * 30 + m * 0.5, ma = m * 6;
  s += l(cx, cy, cx + Math.sin(ha * D2R) * R * 0.5, cy - Math.cos(ha * D2R) * R * 0.5, { s: RED, w: 5 });
  s += l(cx, cy, cx + Math.sin(ma * D2R) * R * 0.78, cy - Math.cos(ma * D2R) * R * 0.78, { s: BLU, w: 3.5 });
  return s + c(cx, cy, 3, { f: "currentColor" });
};
const isect = (p, d, q, e) => { const k = (d[0] * e[1] - d[1] * e[0]); const s = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k; return [p[0] + d[0] * s, p[1] + d[1] * s]; };

// ===== 図形 =====
// 見えない角度(補助線)
F["見えない角度"] = [(() => {
  const s = 100, ox = 28, oy = 292, X = x => ox + s * x, Y = y => oy - s * y, P = (x, y) => [X(x), Y(y)];
  const B = [0, 0], C = [1, 0], A = [0.5, 0.5 * Math.tan(80 * D2R)];
  const dir = a => [Math.cos(a * D2R), Math.sin(a * D2R)];
  const Dp = isect(B, dir(60), C, [A[0] - C[0], A[1] - C[1]]), Fp = isect(B, dir(20), C, [A[0] - C[0], A[1] - C[1]]), Ep = isect(C, dir(130), B, [A[0] - B[0], A[1] - B[1]]);
  const q = z => P(...z);
  let b = pg([q(B), q(Ep), q(Fp)], { f: YEL, op: 0.45, s: "none" });
  b += pg([q(A), q(B), q(C)], { w: 3 });
  b += l(...q(B), ...q(Dp), { s: BLU, w: 2.5 }) + l(...q(C), ...q(Ep), { s: BLU, w: 2.5 });
  b += l(...q(Ep), ...q(Fp), { s: RED, w: 3 }) + l(...q(Ep), ...q(Dp), { w: 3 }) + l(...q(B), ...q(Fp), { s: RED, w: 3 });
  const lab = (p, s, dx, dy) => t(q(p)[0] + dx, q(p)[1] + dy, s, 15, { w: 900 });
  b += lab(A, "A", 0, -8) + lab(B, "B", -12, 6) + lab(C, "C", 12, 6) + lab(Dp, "D", 14, 4) + lab(Ep, "E", -13, 4) + lab(Fp, "F", 13, 4);
  const L = 140;
  b += t(L, 30, "補助線 BF を引く(∠FBC=20°)", 12, { a: "start", f: BLU });
  b += t(L, 60, "① BE = BC = BF", 13, { a: "start" });
  b += t(L, 88, "② ∠EBF=60° なので", 13, { a: "start" }) + t(L, 106, "　△BEF は正三角形(赤)", 13, { a: "start", f: RED });
  b += t(L, 136, "③ △BFD は FD = BF = FE", 13, { a: "start" });
  b += t(L, 164, "④ △EFD は頂角40°の", 13, { a: "start" }) + t(L, 182, "　二等辺三角形", 13, { a: "start" }) + t(L, 200, "　→ ∠FDE = 70°", 13, { a: "start" });
  b += t(L, 238, "x = 70° − 40°", 15, { a: "start" }) + t(L, 262, "　= 30°", 20, { a: "start", f: GRN });
  return V(310, b);
})()];

// 6本のマッチ → 正四面体
F["6本のマッチで三角形4つ"] = [(() => {
  const A = [150, 28], B = [64, 138], Cc = [264, 132], Dd = [196, 196];
  let b = pg([A, B, Dd], { f: YEL, op: 0.45, s: "none" }) + pg([A, Dd, Cc], { f: PNK, op: 0.35, s: "none" });
  [[A, B], [A, Cc], [A, Dd], [B, Dd], [Cc, Dd]].forEach(([p, q]) => { b += l(...p, ...q, { s: "#c0392b", w: 7 }); }); b += l(...B, ...Cc, { s: "#c0392b", w: 5, d: "9 8" });
  [A, B, Cc, Dd].forEach(p => { b += c(...p, 7, { f: "#e8c27a", s: "#a9792f", w: 2 }); });
  b += t(170, 232, "立体にすると、辺6本で", 15) + t(170, 254, "正三角形の面が4つ(正四面体)", 15, { f: RED });
  return V(266, b);
})()];

// 積んだサイコロ
F["積んだサイコロ"] = [(() => {
  let b = "";
  const cubes = [["上のサイコロ", "5", "2", "見える", "7−5"], ["まん中", "?", "?", "", ""], ["下のサイコロ", "?", "?", "", ""]];
  cubes.forEach((cu, i) => {
    const y = 14 + i * 84;
    b += r(110, y, 120, 76, { f: "var(--card)", w: 3, rx: 8 });
    b += r(118, y + 6, 40, 22, { f: i === 0 ? "#d6f5d6" : "#fde2e2", s: i === 0 ? GRN : RED, w: 2 }) + t(138, y + 23, i === 0 ? "上=5" : "上", 14);
    b += r(118, y + 48, 40, 22, { f: "#fde2e2", s: RED, w: 2 }) + t(138, y + 65, "下", 14);
    b += t(14, y + 44, cu[0], 13, { a: "start", f: GRY });
  });
  b += pa("M236 71 Q258 71 258 55", { s: RED, w: 2 }) + t(262, 52, "下=7−5=2", 13, { a: "start", f: RED });
  b += `<path d="M236 96 Q262 126 236 156" fill="none" stroke="${RED}" stroke-width="2.5"/>` + t(266, 130, "上+下", 13, { a: "start", f: RED }) + t(266, 148, "=7", 15, { a: "start", f: RED });
  b += `<path d="M236 180 Q262 210 236 240" fill="none" stroke="${RED}" stroke-width="2.5"/>` + t(266, 214, "上+下", 13, { a: "start", f: RED }) + t(266, 232, "=7", 15, { a: "start", f: RED });
  b += t(170, 286, "2 + 7 + 7 = 16", 20, { f: GRN });
  return V(298, b);
})()];

// 正方形はいくつ?
F["正方形はいくつ?"] = [(() => {
  const g = (x, y, s, fills) => { let o = ""; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) o += r(x + i * s, y + j * s, s, s, { f: fills ? fills[j * 2 + i] : "none", w: 2 }); return o; };
  let b = g(20, 30, 40, [YEL, "#ffd0d0", "#c8e6ff", "#d6f5d6"]) + t(60, 140, "小さい正方形", 13) + t(60, 160, "4個", 18, { f: BLU });
  b += t(110, 90, "+", 26) + r(130, 30, 80, 80, { f: YEL, op: 0.5, w: 4 }) + t(170, 140, "大きい正方形", 13) + t(170, 160, "1個", 18, { f: BLU });
  b += t(235, 90, "=", 26) + t(290, 100, "5個", 30, { f: GRN });
  return V(180, b);
})()];

// 時計(3時15分 / 4時20分)
F["3時15分の角度"] = [(() => V(210, clk(95, 100, 80, 3, 15) +
  t(190, 40, "長針:ちょうど3の位置", 14, { a: "start", f: BLU }) + t(190, 74, "短針:3から少し進む", 14, { a: "start", f: RED }) +
  t(190, 104, "30° × 15/60 = 7.5°", 16, { a: "start" }) + t(190, 150, "針の間は 7.5°", 20, { a: "start", f: GRN })))()];
F["4時20分の角度"] = [(() => V(210, clk(95, 100, 80, 4, 20) +
  t(184, 36, "長針:4の位置 = 120°", 13, { a: "start", f: BLU }) + t(184, 66, "短針:4の位置から", 13, { a: "start", f: RED }) + t(184, 86, "20分で 30°×20/60=10°", 13, { a: "start", f: RED }) + t(184, 106, "進んで 130°", 13, { a: "start", f: RED }) +
  t(184, 134, "130° − 120°", 15, { a: "start" }) + t(184, 170, "針の間は 10°", 20, { a: "start", f: GRN })))()];

// 赤くぬった立方体
F["赤くぬった立方体"] = [(() => {
  const col = n => [ "#ffffff", YEL, ORG, RED ][n];
  const layers = [[[3, 2, 3], [2, 1, 2], [3, 2, 3]].map(r2 => r2.slice()), null, null];
  const top = [[3, 2, 3], [2, 1, 2], [3, 2, 3]], mid = [[2, 1, 2], [1, 0, 1], [2, 1, 2]];
  const L = [["上の段", top], ["まん中の段", mid], ["下の段", top]];
  let b = "";
  L.forEach(([nm, g], k) => { const x0 = 24 + k * 104; b += t(x0 + 42, 22, nm, 13, { f: GRY });
    g.forEach((row, j) => row.forEach((v, i) => { b += r(x0 + i * 28, 32 + j * 28, 28, 28, { f: col(v), w: 2 }) + t(x0 + i * 28 + 14, 32 + j * 28 + 20, v, 14, { f: v === 3 ? "#fff" : "currentColor" }); })); });
  b += t(170, 134, "数字 = 赤くぬられた面の数", 12, { f: GRY });
  [[3, "かど", 8], [2, "辺のまん中", 12], [1, "面のまん中", 6], [0, "中心", 1]].forEach(([v, nm, n], k) => { const x = 70, y = 148 + k * 26;
    b += r(x, y, 20, 20, { f: col(v), w: 2 }) + t(x + 30, y + 16, `${v}面が赤い:${nm}`, 13, { a: "start" }) + t(x + 190, y + 16, n + "個", 14, { a: "start", f: v === 2 ? RED : "currentColor" }); });
  b += t(170, 268, "2面が赤いのは 12個", 17, { f: RED });
  return V(282, b);
})()];

// 内と外の正方形
F["内と外の正方形"] = [(() => {
  const cx = 100, cy = 100, R = 70;
  let b = r(cx - R, cy - R, 2 * R, 2 * R, { f: BLU, op: 0.12, s: BLU, w: 3 }) + c(cx, cy, R, { f: "var(--card)" });
  b += pg([[cx, cy - R], [cx + R, cy], [cx, cy + R], [cx - R, cy]], { f: RED, op: 0.3, s: RED, w: 3 });
  b += l(cx - R, cy, cx + R, cy, { d: "5 4", w: 2 }) + t(cx, cy - 6, "直径 2", 12, { f: GRY });
  b += t(190, 40, "大きい正方形", 14, { a: "start", f: BLU }) + t(190, 62, "1辺=2 → 面積 4", 14, { a: "start" });
  b += t(190, 100, "小さい正方形", 14, { a: "start", f: RED }) + t(190, 122, "対角線=2", 14, { a: "start" }) + t(190, 142, "→ 2×2÷2 = 2", 14, { a: "start" });
  b += t(190, 184, "4 ÷ 2 = 2倍", 20, { a: "start", f: GRN });
  return V(200, b);
})()];

// 7つの橋
F["7つの橋"] = [(() => {
  const N = { A: [64, 128], B: [170, 62], C: [170, 194], D: [276, 128] }, deg = { A: 5, B: 3, C: 3, D: 3 };
  const bow = (p, q, k) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], n = Math.hypot(dx, dy); return pa(`M${p} Q${mx - dy / n * k},${my + dx / n * k} ${q}`, { s: BLU, w: 3 }); };
  let b = bow(N.A, N.B, 16) + bow(N.A, N.B, -16) + bow(N.A, N.C, 16) + bow(N.A, N.C, -16) + l(...N.A, ...N.D, { s: BLU, w: 3 }) + l(...N.B, ...N.D, { s: BLU, w: 3 }) + l(...N.C, ...N.D, { s: BLU, w: 3 });
  Object.entries(N).forEach(([k, p]) => { b += c(...p, 21, { f: "#ffe3e3", s: RED, w: 3 }) + t(p[0], p[1] + 6, deg[k], 18, { f: RED }) + t(p[0], p[1] - 28, ["大きい島", "陸地", "陸地", "陸地"][["A", "B", "C", "D"].indexOf(k)], 11, { f: GRY }); });
  b += t(170, 250, "橋の数が奇数の場所が 4つ → できない", 14, { f: RED });
  b += t(170, 270, "(奇数でいいのは出発点と到着点の 2つだけ)", 12, { f: GRY });
  return V(280, b);
})()];

// 蓮の花
F["風にゆれる蓮の花"] = [(() => {
  const root = [80, 190], wt = 70;
  let b = r(10, wt, 320, 130, { f: "#cfe9ff", op: 0.5, s: "none" }) + l(10, wt, 330, wt, { s: BLU, w: 2.5 });
  b += l(...root, 80, 40, { d: "5 4", w: 2 }) + c(80, 38, 6, { f: PNK, s: RED, w: 2 });
  b += l(...root, 210, wt, { s: GRN, w: 4 }) + c(210, wt, 7, { f: PNK, s: RED, w: 2 });
  b += l(80, wt, 210, wt, { s: RED, w: 3 }) + l(80, wt, 80, 190, { s: RED, w: 3 });
  b += t(74, 130, "深さ x", 13, { a: "end", f: RED }) + t(145, wt - 8, "2m", 14, { f: RED }) + t(165, 150, "茎 x+0.5", 13, { a: "start", f: GRN });
  b += t(86, 32, "0.5m", 12, { a: "start", f: GRY });
  b += t(170, 226, "x² + 2² = (x+0.5)²  →  x = 3.75", 15, { f: GRN });
  return V(240, b);
})()];

// 折れた竹
F["折れた竹"] = [(() => {
  let b = l(20, 190, 320, 190, { w: 3 });
  b += l(100, 190, 100, 70, { s: GRN, w: 6 }) + l(100, 70, 235, 190, { s: GRN, w: 6 }) + l(100, 70, 100, 20, { s: GRY, w: 3, d: "4 4" });
  b += l(100, 190, 235, 190, { s: RED, w: 3 }) + c(100, 70, 5, { f: RED, s: RED });
  b += t(92, 135, "x", 16, { a: "end", f: GRN }) + t(168, 210, "3尺", 15, { f: RED }) + t(184, 118, "10−x", 15, { a: "start", f: GRN });
  b += t(230, 60, "折れた所", 12, { a: "start", f: GRY }) + l(226, 56, 106, 68, { w: 1.5, s: GRY });
  b += t(170, 244, "x² + 3² = (10−x)²  →  x = 4.55", 15, { f: GRN });
  return V(256, b);
})()];

// クモとハエ
F["クモとハエ"] = [(() => {
  let b = pg([[40, 170], [280, 170], [280, 20]], { f: YEL, op: 0.3, s: "none" });
  b += l(40, 170, 280, 170, { s: BLU, w: 3 }) + l(280, 170, 280, 20, { s: BLU, w: 3 }) + l(40, 170, 280, 20, { s: RED, w: 5 });
  b += c(40, 170, 6, { f: RED, s: RED }) + c(280, 20, 6, { f: RED, s: RED });
  b += t(160, 192, "32", 16, { f: BLU }) + t(298, 100, "24", 16, { f: BLU, a: "start" }) + t(150, 86, "40", 20, { f: RED });
  b += t(40, 156, "クモ", 12, { a: "start", f: GRY }) + t(272, 14, "ハエ", 12, { a: "end", f: GRY });
  b += t(170, 222, "展開図の最短は √(32²+24²) = 40", 15, { f: GRN });
  b += t(170, 244, "(壁・床・壁をたどる道は 1+30+11 = 42)", 12, { f: GRY });
  return V(254, b);
})()];

// 地球をまくロープ
F["地球をまくロープ"] = [(() => {
  let b = c(70, 96, 40, { f: "#cfe9ff" }) + c(70, 96, 52, { s: RED, w: 3 }) + l(70, 96, 70, 44, { w: 1.5, d: "3 3" }) + t(70, 100, "ボール", 12, { f: GRY });
  b += t(70, 160, "ボール", 13, { f: GRY }) + t(70, 178, "すき間 約16cm", 13, { f: RED });
  const earth = `<g clip-path="url(#ek)">${c(300, 372, 280, { f: "#cfe9ff" }) + c(300, 372, 294, { s: RED, w: 3 })}</g>`;
  b += earth + t(250, 112, "地球", 14, { f: GRY }) + t(250, 160, "すき間 約16cm", 13, { f: RED }) + t(250, 178, "(同じ!)", 12, { f: GRY });
  b += t(170, 214, "円周が1m長いと、半径は 1÷(2×3.14) ≒ 0.16m 大きい", 13, { f: GRN });
  return `<svg viewBox="0 0 340 226"><clipPath id="ek"><rect x="150" y="0" width="190" height="140"/></clipPath>${b}</svg>`;
})()];

// 立方体の展開図(11種類)
{
  const nets = [[[0,0],[0,1],[0,2],[1,1],[2,1],[3,1]],[[0,0],[0,1],[1,1],[1,2],[2,1],[3,1]],[[0,0],[0,1],[1,1],[2,1],[2,2],[3,1]],[[0,0],[0,1],[1,1],[2,1],[3,1],[3,2]],[[0,0],[0,1],[1,1],[1,2],[1,3],[2,1]],[[0,0],[0,1],[1,1],[1,2],[1,3],[2,2]],[[0,0],[0,1],[1,1],[1,2],[1,3],[2,3]],[[0,0],[0,1],[1,1],[1,2],[2,2],[2,3]],[[0,1],[1,0],[1,1],[1,2],[1,3],[2,1]],[[0,1],[1,0],[1,1],[1,2],[1,3],[2,2]],[[0,0],[0,1],[0,2],[1,2],[1,3],[1,4]]];
  F["立方体の展開図"] = [(() => {
    const cs = 12; let b = "";
    nets.forEach((n, k) => { const col = k % 6, row = Math.floor(k / 6), sx = 56, sy = 86;
      const w = Math.max(...n.map(p => p[0])) + 1, h = Math.max(...n.map(p => p[1])) + 1;
      const ox = col * sx + (sx - w * cs) / 2 + (row ? 28 : 0), oy = 8 + row * sy + (74 - h * cs) / 2;
      n.forEach(([x, y]) => { b += r(ox + x * cs, oy + y * cs, cs, cs, { f: YEL, op: 1, w: 1.6, rx: 1 }); });
      b += t(ox + w * cs / 2, oy + h * cs + 15, k + 1, 12, { f: GRY }); });
    return V(180, b);
  })()];
}

// アリの近道
F["アリの近道"] = [(() => {
  let b = r(50, 40, 120, 120, { f: YEL, op: 0.5 }) + r(170, 40, 120, 120, { f: "#cfe9ff", op: 0.6 }) + l(50, 160, 290, 40, { s: RED, w: 5 });
  b += pl([[50, 160], [290, 160], [290, 40]], { s: BLU, w: 3, d: "6 5" });
  b += c(50, 160, 6, { f: RED, s: RED }) + c(290, 40, 6, { f: RED, s: RED });
  b += t(110, 100, "1", 14, { f: GRY }) + t(170, 180, "", 1) + t(170, 186, "2", 15, { f: BLU }) + t(304, 104, "1", 15, { f: BLU, a: "start" });
  b += t(160, 90, "√5", 20, { f: RED, a: "start" });
  b += t(170, 214, "2つの面を広げると 1×2 の長方形", 14) + t(170, 236, "辺を通ると 3cm / 対角線なら √5 ≒ 2.24cm", 14, { f: GRN });
  return V(248, b);
})()];

// ピザを4本の線で
F["4本の線でピザを切る"] = [(() => {
  const ang = [20, 65, 110, 155], off = [170, 176, 164, 172];
  let b = "";
  [1, 2, 3, 4].forEach((n, k) => { const cx = 44 + k * 84, cy = 74, R = 34; b += c(cx, cy, R, { f: YEL, op: 0.35, w: 2.5 });
    for (let i = 0; i < n; i++) { const a1 = ang[i] * D2R, a2 = (ang[i] + off[i]) * D2R; b += l(cx + R * Math.cos(a1), cy + R * Math.sin(a1), cx + R * Math.cos(a2), cy + R * Math.sin(a2), { s: RED, w: 2.5 }); }
    b += t(cx, 130, n + "本", 13, { f: GRY }) + t(cx, 156, [2, 4, 7, 11][k] + "ピース", 15, { f: k == 3 ? RED : "currentColor" }); });
  b += t(170, 190, "増え方: +1, +2, +3, +4", 14, { f: BLU }) + t(170, 214, "2 → 4 → 7 → 11 ピース", 16, { f: GRN });
  return V(226, b);
})()];

// 円を点で分ける
F["円を点で分ける"] = [(() => {
  const ang = [10, 75, 140, 200, 255, 320].map(a => a * D2R), cx = 100, cy = 100, R = 80;
  const P = ang.map(a => [cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  let b = c(cx, cy, R, { f: YEL, op: 0.3, w: 3 });
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) b += l(...P[i], ...P[j], { s: RED, w: 1.8, op: 0.85 });
  P.forEach(p => { b += c(...p, 4.5, { f: "currentColor" }); });
  b += t(200, 50, "点の数 → 部分の数", 13, { a: "start", f: GRY });
  [["2点", 2], ["3点", 4], ["4点", 8], ["5点", 16], ["6点", 31]].forEach(([a, v], k) => { b += t(200, 80 + k * 24, a, 14, { a: "start" }) + t(262, 80 + k * 24, v + "部分", 15, { a: "start", f: k == 4 ? RED : "currentColor" }); });
  b += t(170, 222, "32ではなく 31!", 17, { f: GRN });
  return V(234, b);
})()];

// ケーキを3回で
F["ケーキを3回で"] = [(() => {
  let b = c(80, 90, 52, { f: YEL, op: 0.5 }) + l(80, 38, 80, 142, { s: RED, w: 3 }) + l(28, 90, 132, 90, { s: RED, w: 3 }) + t(80, 168, "上から2回 → 4ピース", 13);
  b += t(166, 96, "→", 24);
  const x = 200;
  b += pa(`M${x} 60 L${x} 130 A50 16 0 0 0 ${x + 100} 130 L${x + 100} 60`, { f: "#f6d78a" }) + `<ellipse cx="${x + 50}" cy="60" rx="50" ry="16" fill="#fbe7b0" stroke="currentColor" stroke-width="2.5"/>`;
  b += pa(`M${x} 95 A50 16 0 0 0 ${x + 100} 95`, { s: RED, w: 3.5 }) + t(x + 50, 168, "横から1回 → 上下に分かれる", 13);
  b += t(170, 210, "4ピース × 2段 = 8ピース", 18, { f: GRN });
  return V(224, b);
})()];

// ピザの大きさ
F["ピザの大きさ"] = [(() => {
  let b = c(86, 100, 70, { f: YEL, op: 0.55 }) + t(86, 106, "30cm", 16) + t(86, 190, "1枚", 15, { f: GRY });
  [[0, 0, 0], [1, 0, 0], [0, 1, 1], [1, 1, 1]].forEach(([i, j, gh]) => { const x = 210 + i * 70, y = 60 + j * 70; b += c(x, y, 33, { f: gh ? "none" : "#ffd0a0", op: gh ? 0.8 : 1, d: gh ? "5 4" : "", s: gh ? GRY : "currentColor" }) ; });
  b += t(245, 190, "15cmが4枚分(2枚は点線)", 13, { f: GRY });
  b += t(170, 222, "直径2倍 → 面積は 2×2 = 4倍", 16, { f: GRN });
  return V(236, b);
})()];

// 一筆書きできる漢字
F["一筆書きできる漢字"] = [(() => {
  const box = (x, kind) => {
    const w = 64, h = 90, y = 24; let b = r(x, y, w, h, { w: 4, rx: 2 }), odd = [];
    if (kind === 0) { b += l(x, y + h / 2, x + w, y + h / 2, { w: 4 }); odd = [[x, y + h / 2], [x + w, y + h / 2]]; }
    if (kind === 1) { b += l(x, y + h / 2, x + w, y + h / 2, { w: 4 }) + l(x + w / 2, y, x + w / 2, y + h, { w: 4 }); odd = [[x, y + h / 2], [x + w, y + h / 2], [x + w / 2, y], [x + w / 2, y + h]]; }
    if (kind === 2) { b += l(x, y + h / 3, x + w, y + h / 3, { w: 4 }) + l(x, y + 2 * h / 3, x + w, y + 2 * h / 3, { w: 4 }); odd = [[x, y + h / 3], [x + w, y + h / 3], [x, y + 2 * h / 3], [x + w, y + 2 * h / 3]]; }
    odd.forEach(p => { b += c(...p, 6, { f: RED, s: "#fff", w: 1.5 }); });
    return [b, odd.length];
  };
  let b = "";
  [["日", 0, 36], ["田", 1, 138], ["目", 2, 240]].forEach(([nm, k, x]) => { const [g, n] = box(x, k); b += g + t(x + 32, 146, nm, 18) + t(x + 32, 170, `奇数の点 ${n}個`, 12, { f: RED }) + t(x + 32, 194, n <= 2 ? "○ できる" : "× できない", 15, { f: n <= 2 ? GRN : GRY }); });
  b += t(170, 224, "赤い点=線が奇数本あつまる点。0個か2個ならできる", 12, { f: GRY });
  return V(236, b);
})()];

// 正五角形の角
F["正五角形の角"] = [(() => {
  const cx = 105, cy = 108, R = 82, P = [0, 1, 2, 3, 4].map(k => [cx + R * Math.sin(k * 72 * D2R), cy - R * Math.cos(k * 72 * D2R)]);
  let b = pg([P[0], P[1], P[2]], { f: YEL, op: 0.5, s: "none" }) + pg([P[0], P[2], P[3]], { f: PNK, op: 0.45, s: "none" }) + pg([P[0], P[3], P[4]], { f: "#c8e6ff", op: 0.7, s: "none" });
  b += pg(P, { w: 3.5 }) + l(...P[0], ...P[2], { s: RED, w: 2.5 }) + l(...P[0], ...P[3], { s: RED, w: 2.5 });
  b += t(P[1][0] - 34, P[1][1] + 16, "108°", 13, { f: RED });
  b += t(212, 56, "三角形が 3つ", 15, { a: "start" }) + t(212, 90, "180° × 3 = 540°", 15, { a: "start" }) + t(212, 124, "540° ÷ 5", 15, { a: "start" }) + t(212, 160, "= 108°", 22, { a: "start", f: GRN });
  return V(206, b);
})()];

// 欠けたチェス盤
F["欠けたチェス盤"] = [(() => {
  const cs = 19, x0 = 14, y0 = 14; let b = "";
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const gone = (i === 0 && j === 0) || (i === 7 && j === 7), dark = (i + j) % 2;
    b += r(x0 + i * cs, y0 + j * cs, cs, cs, { f: gone ? "none" : dark ? "#6b7a8c" : "#fff", w: gone ? 1.5 : 1, d: gone ? "3 3" : "", rx: 0 }); }
  b += l(x0 + 2, y0 + 2, x0 + cs - 2, y0 + cs - 2, { s: RED, w: 3 }) + l(x0 + cs - 2, y0 + 2, x0 + 2, y0 + cs - 2, { s: RED, w: 3 });
  b += l(x0 + 7 * cs + 2, y0 + 7 * cs + 2, x0 + 8 * cs - 2, y0 + 8 * cs - 2, { s: RED, w: 3 }) + l(x0 + 8 * cs - 2, y0 + 7 * cs + 2, x0 + 7 * cs + 2, y0 + 8 * cs - 2, { s: RED, w: 3 });
  b += r(x0 + 2 * cs, y0 + 3 * cs, 2 * cs, cs, { s: ORG, w: 4, rx: 2 });
  b += t(190, 40, "切り取った2マスは", 13, { a: "start", f: RED }) + t(190, 58, "同じ色(白)", 13, { a: "start", f: RED });
  b += r(190, 72, 20, 20, { f: "#fff", w: 2 }) + t(216, 88, "白 30マス", 15, { a: "start" });
  b += r(190, 100, 20, 20, { f: "#6b7a8c", w: 2 }) + t(216, 116, "黒 32マス", 15, { a: "start" });
  b += t(190, 142, "タイル1枚は 白1+黒1", 13, { a: "start", f: ORG }) + t(190, 166, "→ 数が合わない!", 16, { a: "start", f: GRN });
  return V(176, b);
})()];

// 3軒の家と水道
F["3軒の家と水道"] = [(() => {
  const cx = 170, cy = 100, R = 64, P = [0, 1, 2, 3, 4, 5].map(k => [cx + R * Math.cos((-90 + 60 * k) * D2R), cy + R * Math.sin((-90 + 60 * k) * D2R)]);
  const at = (rad, a) => [cx + rad * Math.cos(a * D2R), cy + rad * Math.sin(a * D2R)];
  let b = "";
  for (let k = 0; k < 6; k++) b += l(...P[k], ...P[(k + 1) % 6], { s: BLU, w: 3 });
  b += l(...P[0], ...P[3], { s: BLU, w: 3 });
  const s1 = at(100, -30), s2 = at(100, 90), s3 = at(100, 150);
  b += pa(`M${P[1]} L${s1} A100 100 0 0 1 ${s2} A100 100 0 0 1 ${s3} L${P[4]}`, { s: BLU, w: 3 });
  b += l(...P[2], ...P[5], { s: RED, w: 3, d: "6 5" }) + t(cx - 22, cy + 12, "×", 24, { f: RED });
  P.forEach((p, k) => { if (k % 2 === 0) b += pg([[p[0] - 15, p[1] + 13], [p[0] - 15, p[1] - 3], [p[0], p[1] - 17], [p[0] + 15, p[1] - 3], [p[0] + 15, p[1] + 13]], { f: "#ffe9b0", w: 2.5 }) + t(p[0], p[1] + 9, "家", 12);
    else b += c(p[0], p[1], 16, { f: "#cfe9ff", s: BLU, w: 2.5 }) + t(p[0], p[1] + 4, ["水", "ガス", "電気"][(k - 1) / 2], 11); });
  b += t(170, 232, "8本までは交わらずにつなげるが、", 14) + t(170, 252, "最後の1本(赤)がどうしても交わる", 14, { f: RED });
  return V(262, b);
})()];

// 立方体の切り口
F["立方体の切り口"] = [(() => {
  const proj = (ox, oy, s) => ([x, y, z]) => [ox + s * x + s * 0.5 * y, oy - s * z - s * 0.4 * y];
  const vs = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
  const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const cube = (ox, oy, s, poly, label, sub, ok) => { const P = proj(ox, oy, s); let b = "";
    edges.forEach(([a, c2]) => { const back = [2, 3, 6].includes(a) && [3, 6, 7].includes(c2) && !(a === 3 && c2 === 7) ? 0 : 0; b += l(...P(vs[a]), ...P(vs[c2]), { w: 2, op: 0.9 }); });
    const pts = poly.map(P); const cen = [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
    pts.sort((p, q) => Math.atan2(p[1] - cen[1], p[0] - cen[0]) - Math.atan2(q[1] - cen[1], q[0] - cen[0]));
    b += pg(pts, { f: ok ? YEL : "#fdd", op: 0.75, s: RED, w: 3 }) + t(ox + s * 0.7, oy + 24, label, 14) + t(ox + s * 0.7, oy + 44, sub, 12, { f: ok ? GRN : RED }); return b; };
  let b = cube(14, 108, 62, [[.5,0,1],[1,.5,1],[1,0,.5]], "三角形", "できる", 1);
  b += cube(122, 108, 62, [[0,0,.5],[1,0,.5],[0,1,.5],[1,1,.5]], "正方形", "できる", 1);
  b += cube(230, 108, 62, [[.5,0,0],[1,.5,0],[1,1,.5],[.5,1,1],[0,.5,1],[0,0,.5]].map(p => p), "正六角形", "できる", 1);
  b += t(170, 176, "正五角形は…向かい合う面の切り口は平行。", 13) + t(170, 196, "正五角形には平行な辺がないので、できない!", 14, { f: RED });
  return V(208, b);
})()];

// 正多面体
F["正多面体"] = [(() => {
  const rows = [[3, 3, "正四面体", 1], [3, 4, "正八面体", 1], [3, 5, "正二十面体", 1], [4, 3, "正六面体", 1], [5, 3, "正十二面体", 1], [6, 3, "", 0]];
  const nm = { 3: "正三角形", 4: "正方形", 5: "正五角形", 6: "正六角形" };
  let b = t(170, 18, "1つの頂点に集まる角の合計が 360°より小さいと立体になる", 12, { f: GRY });
  rows.forEach(([n, k, name, ok], i) => { const y = 44 + i * 34, ang = (n - 2) * 180 / n;
    const pts = Array.from({ length: n }, (_, j) => [30 + 11 * Math.sin(j * 2 * Math.PI / n), y - 4 - 11 * Math.cos(j * 2 * Math.PI / n)]);
    b += pg(pts, { f: ok ? YEL : "#fdd", w: 2 });
    b += t(48, y + 1, `${nm[n]}×${k}`, 12, { a: "start" }) + t(140, y + 1, `${ang}°×${k}=${ang * k}°`, 13, { a: "start", f: ok ? "currentColor" : RED });
    b += ok ? t(248, y + 1, "○ " + name, 13, { a: "start", f: GRN }) : t(248, y + 1, "× 360°でダメ", 13, { a: "start", f: RED }); });
  b += t(170, 262, "できるのは 5種類", 17, { f: GRN });
  return V(274, b);
})()];

// 鏡に映しても同じ
F["鏡に映しても同じ"] = [(() => {
  let b = "";
  ["A", "B", "C", "D"].forEach((ch, k) => { const cx = 44 + k * 84;
    b += t(cx - 22, 80, ch, 44) + l(cx, 30, cx, 100, { s: BLU, w: 2, d: "4 4" }) + `<text x="${cx + 22}" y="80" font-size="44" font-weight="800" text-anchor="middle" fill="currentColor" transform="translate(${2 * (cx + 22)},0) scale(-1,1)">${ch}</text>`;
    b += t(cx, 140, ch === "A" ? "同じ!" : "ちがう", 15, { f: ch === "A" ? GRN : RED }); });
  b += t(170, 14, "青い線(鏡)に映すと…", 12, { f: GRY });
  return V(156, b);
})()];

// コインの回転
F["コインの回転"] = [(() => {
  const cx = 170, cy = 104, R = 28, O = 2 * R;
  let b = c(cx, cy, R, { f: "#ddd", w: 3 }) + t(cx, cy + 5, "固定", 12, { f: GRY });
  [[0, "スタート"], [90, "4分の1周"], [180, "半周"]].forEach(([th, nm]) => { const x = cx + O * Math.cos(th * D2R), y = cy + O * Math.sin(th * D2R), a = (180 + 2 * th) * D2R;
    b += c(x, y, R, { f: YEL, op: 0.6, w: 3 }) + arr(x, y, x + R * 0.9 * Math.cos(a), y + R * 0.9 * Math.sin(a), { s: RED, w: 3, h: 9 }); });
  b += t(cx + O + R + 6, cy + 5, "スタート", 12, { f: GRY, a: "start" }) + t(cx, cy + O + R + 18, "4分の1周", 12, { f: GRY }) + t(cx - O - R - 6, cy + 5, "半周", 12, { f: GRY, a: "end" });
  b += t(170, 248, "半周しただけで、矢印はもう元の向き(1回転)", 14) + t(170, 272, "1周すると 2回転!", 18, { f: GRN });
  return V(284, b);
})()];

// 長方形の対角線
F["長方形の対角線"] = [(() => {
  const cs = 44, x0 = 20, y0 = 16; let b = "", n = 0;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const lo = 0.6 * i, hi = 0.6 * (i + 1); const hit = Math.max(lo, j) < Math.min(hi, j + 1) - 1e-9; if (hit) n++;
    b += r(x0 + i * cs, y0 + j * cs, cs, cs, { f: hit ? YEL : "none", w: 2, rx: 0, op: 1 }); }
  b += l(x0, y0, x0 + 5 * cs, y0 + 3 * cs, { s: RED, w: 4 });
  b += t(x0 + 110, y0 + 3 * cs + 26, n + "マス通る", 17, { f: GRN }) + t(x0 + 110, y0 + 3 * cs + 48, "5 + 3 − 1 = 7", 14, { f: GRY });
  return V(222, b);
})()];

// ===== 論理・ひらめき =====
// 汎用:丸・四角の記号
const OK = (x, y) => c(x, y, 9, { s: GRN, w: 3 }), NG = (x, y) => l(x - 7, y - 7, x + 7, y + 7, { s: RED, w: 3 }) + l(x + 7, y - 7, x - 7, y + 7, { s: RED, w: 3 });
const chip = (x, y, w, s, o = {}) => r(x - w / 2, y - 12, w, 24, { f: o.f || "var(--card)", s: o.s ?? "currentColor", w: o.w ?? 2, rx: 12 }) + t(x, y + 5, s, o.z || 13, { f: o.tf });

F["ケーキを食べたのは?"] = [(() => {
  let b = t(170, 20, "A「Bが食べた」  B「食べてない」  C「食べてない」", 12, { f: GRY }) + t(170, 38, "本当を言っているのは ちょうど1人", 12, { f: GRY });
  const cols = [60, 122, 184, 246, 306];
  ["食べた人", "Aの言葉", "Bの言葉", "Cの言葉", "本当の数"].forEach((h, i) => { b += t(cols[i], 64, h, 11, { f: GRY }); });
  const rows = [["A", [0, 1, 1]], ["B", [1, 0, 1]], ["C", [0, 1, 0]]];
  rows.forEach(([nm, tv], k) => { const y = 88 + k * 38, n = tv.reduce((a, v) => a + v, 0), good = n === 1;
    b += r(10, y - 18, 320, 36, { f: good ? "#e1f7e1" : "none", s: good ? GRN : GRY, w: good ? 3 : 1.5, rx: 8 }) + t(cols[0], y + 6, nm, 18);
    tv.forEach((v, i) => { b += v ? OK(cols[i + 1], y) : NG(cols[i + 1], y); });
    b += t(cols[4], y + 6, n + "人", 16, { f: good ? GRN : RED }); });
  b += t(170, 214, "○=本当  ×=うそ → 本当が1人になるのは Cが食べたとき", 12, { f: GRY });
  return V(226, b);
})()];

F["4枚のカード"] = [(() => {
  let b = t(170, 20, "ルール:表が母音なら、裏は偶数", 13, { f: GRY });
  [["E", "めくる!", "母音だから裏を確認", 1], ["K", "めくらない", "", 0], ["4", "めくらない", "偶数はOK", 0], ["7", "めくる!", "裏が母音ならダメ", 1]].forEach(([s, a, n, ok], i) => { const x = 14 + i * 82;
    b += r(x, 34, 66, 92, { f: ok ? "#fff3c4" : "var(--card)", s: ok ? ORG : GRY, w: ok ? 4 : 2.5, rx: 10 }) + t(x + 33, 92, s, 38) + t(x + 33, 148, a, 13, { f: ok ? GRN : GRY }); });
  b += t(170, 184, "ルールを破れるのは「表が母音 かつ 裏が奇数」だけ", 12, { f: GRY });
  return V(196, b);
})()];

F["3人の子どもの年齢"] = [(() => {
  const L = [["1・1・36", 38], ["1・2・18", 21], ["1・3・12", 16], ["1・4・9", 14], ["1・6・6", 13], ["2・2・9", 13], ["2・3・6", 11], ["3・3・4", 10]];
  let b = t(100, 18, "かけて36", 12, { f: GRY }) + t(220, 18, "足すと", 12, { f: GRY });
  L.forEach(([s, v], k) => { const y = 30 + k * 24, hit = v === 13;
    b += r(40, y, 260, 22, { f: hit ? "#fff3c4" : "none", s: hit ? ORG : GRY, w: hit ? 3 : 1, rx: 6 }) + t(100, y + 16, s, 14) + t(220, y + 16, v, 15, { f: hit ? RED : "currentColor" }); });
  b += t(170, 240, "合計が同じで迷うのは 13 だけ → 1・6・6 か 2・2・9", 12, { f: ORG });
  b += t(170, 260, "上の子が1人だけ → 2・2・9", 14, { f: GRN });
  return V(272, b);
})()];

F["モカの誕生日"] = [(() => {
  const M = [["3月", [["11", 0], ["18", 1], ["20", 0]]], ["4月", [["12", 0], ["17", 1]]], ["9月", [["11", 0], ["12", 0], ["19", 0]]], ["10月", [["19", 0], ["20", 0]]]];
  // 消える段階: 1=月ごと消える(3月・4月) 2=19日(2回出る) 3=9月(2つ残る)
  const st = { "3月": 1, "4月": 1, "9月11": 3, "9月12": 3, "9月19": 2, "10月19": 2 };
  let b = "";
  M.forEach(([m, ds], k) => { const y = 24 + k * 44; b += t(30, y + 22, m, 15);
    ds.forEach(([d, u], j) => { const key = m + d, s = st[m] || st[key] || 0, x = 76 + j * 62;
      b += r(x, y + 2, 54, 32, { f: s ? "#e5e9ee" : "#fff3c4", s: s ? GRY : ORG, w: s ? 1.5 : 4, rx: 8 }) + t(x + 27, y + 24, d + "日", 15, { f: s ? GRY : "currentColor" });
      if (s) b += t(x + 46, y + 14, ["", "①", "②", "③"][s], 11, { f: RED }); }); });
  b += t(14, 212, "① ハルにもわからない → 1回しか出ない日(18・17)の月は消える", 11, { a: "start", f: RED });
  b += t(14, 230, "② ハルが今わかった → 2回出る 19日は消える", 11, { a: "start", f: RED });
  b += t(14, 248, "③ アキもわかった → 2つ残る9月は消える", 11, { a: "start", f: RED });
  b += t(170, 276, "10月20日", 20, { f: GRN });
  return V(290, b);
})()];

F["夜のつり橋"] = [(() => {
  const S = [["1と2が渡る", "→", "2分", [1, 2]], ["1が戻る", "←", "1分", [1]], ["5と10が渡る", "→", "10分", [5, 10]], ["2が戻る", "←", "2分", [2]], ["1と2が渡る", "→", "2分", [1, 2]]];
  let b = "";
  S.forEach(([nm, d, tm, ps], k) => { const y = 28 + k * 38, right = d === "→";
    b += t(14, y + 5, k + 1, 14, { a: "start", f: GRY });
    ps.forEach((p, j) => { b += c(50 + j * 28, y, 12, { f: p >= 5 ? "#ffd0d0" : "#d6ecff", s: p >= 5 ? RED : BLU, w: 2 }) + t(50 + j * 28, y + 5, p, 12); });
    b += right ? arr(112, y, 204, y, { s: BLU, w: 3 }) : arr(204, y, 112, y, { s: RED, w: 3 });
    b += t(160, y - 8, nm, 11, { f: GRY }) + t(236, y + 6, tm, 16, { a: "start", f: right ? BLU : RED }); });
  b += t(170, 236, "2 + 1 + 10 + 2 + 2 = 17分", 19, { f: GRN });
  b += t(170, 258, "遅い 5分と10分を いっしょに渡らせるのがコツ", 12, { f: GRY });
  return V(268, b);
})()];

F["にせ札と靴屋"] = [(() => {
  let b = t(170, 22, "お店が失ったもの", 13, { f: GRY });
  [["靴(品物)", "3000円", BLU], ["おつり(お金)", "7000円", BLU], ["となりの店から借りた1万円", "±0円(返した)", GRY]].forEach(([n, v, col], k) => { const y = 36 + k * 40;
    b += r(20, y, 300, 32, { f: "var(--card)", s: col, w: 2.5, rx: 8 }) + t(34, y + 21, n, 13, { a: "start" }) + t(306, y + 22, v, 15, { a: "end", f: col }); });
  b += l(30, 160, 310, 160, { w: 2 }) + t(34, 190, "合計の損", 15, { a: "start" }) + t(306, 192, "3000 + 7000 = 1万円", 17, { a: "end", f: RED });
  b += t(170, 222, "2万円ではない!", 15, { f: GRN });
  return V(234, b);
})()];

F["たまご落とし"] = [(() => {
  const fl = [14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99, 100], X = v => 20 + v * 3;
  let b = l(20, 90, 320, 90, { w: 3 }) + t(20, 114, "0階", 11, { f: GRY });
  fl.forEach((v, k) => { b += l(X(v), 82, X(v), 98, { w: 2 }) + t(X(v), k === 9 ? 122 : k === 11 ? 138 : k % 2 ? 122 : 74, v, 11, { f: k === 0 ? RED : "currentColor" });
    if (k < 4) b += t((X(v) + X(k ? fl[k - 1] : 0)) / 2, 58 - 0, "", 1); });
  b += t(170, 24, "1個目を落とす階: 14 → 27 → 39 → 50 → …", 13) + t(170, 46, "間かくを 14, 13, 12, … と1ずつ減らす", 13, { f: BLU });
  b += t(170, 160, "14+13+12+…+1 = 105 ≧ 100", 14) + t(170, 190, "最悪でも 14回!", 20, { f: GRN });
  return V(202, b);
})()];

F["3つの扉"] = [(() => {
  let b = t(170, 16, "最初に扉1を選んだとして、車の場所は3通り(各1/3)", 12, { f: GRY });
  const cases = [[0, "ハズレの扉のどちらかを開ける", "変えるとハズレ", false], [1, "司会者は扉3を開ける", "変えると当たり!", true], [2, "司会者は扉2を開ける", "変えると当たり!", true]];
  cases.forEach(([car, note, res, win], k) => { const y = 30 + k * 78;
    for (let d = 0; d < 3; d++) { const x = 16 + d * 50, host = (car === 1 && d === 2) || (car === 2 && d === 1);
      b += r(x, y, 42, 52, { f: d === car ? "#c8f0c8" : host ? "#e5e9ee" : "var(--card)", s: d === 0 ? ORG : "currentColor", w: d === 0 ? 4 : 2, rx: 6, d: host ? "4 3" : "" }) + t(x + 21, y + 22, d === car ? "当" : host ? "開" : "ハ", 17, { f: d === car ? GRN : GRY }) + t(x + 21, y + 44, d + 1, 11, { f: GRY }); }
    b += t(176, y + 20, note, 11.5, { a: "start", f: GRY }) + t(176, y + 44, res, 15, { a: "start", f: win ? GRN : RED }); });
  b += t(170, 270, "変える → 3回のうち2回当たる = 2/3", 16, { f: GRN });
  return V(282, b);
})()];

F["金と銀の箱"] = [(() => {
  const boxes = [["金金", ["G", "G"]], ["金銀", ["G", "S"]], ["銀銀", ["S", "S"]]];
  let b = "";
  boxes.forEach(([n, cs], k) => { const x = 16 + k * 108;
    b += r(x, 30, 92, 70, { f: "var(--card)", w: 3, rx: 10 }) + t(x + 46, 22, n + "の箱", 12, { f: GRY });
    cs.forEach((cc, j) => { const gold = cc === "G"; b += c(x + 26 + j * 40, 66, 16, { f: gold ? YEL : "#cfd8e0", s: gold ? ORG : GRY, w: 2.5 }) + t(x + 26 + j * 40, 71, gold ? "金" : "銀", 12); });
    });
  b += t(70, 124, "金①金②", 12, { f: GRN }) + t(178, 124, "金③", 12, { f: RED });
  b += t(170, 156, "取り出した金貨は ①②③ のどれか(同じ確率)", 13);
  b += t(170, 180, "①②なら 残りも金 / ③なら 銀", 13, { f: GRY }) + t(170, 212, "3枚のうち2枚 → 2/3", 20, { f: GRN });
  return V(226, b);
})()];

F["握手の数"] = [(() => {
  let b = t(170, 20, "ほかの7人の握手は 0・1・2・3・4・5・6回(全員ちがう)", 12, { f: GRY });
  [[6, 0], [5, 1], [4, 2], [3, 3]].forEach(([a, bb], k) => { const x = 16 + k * 80, me = k === 3;
    b += r(x, 40, 70, 84, { f: me ? "#fff3c4" : "var(--card)", s: me ? ORG : "currentColor", w: me ? 4 : 2.5, rx: 10 });
    b += c(x + 19, 88, 14, { f: "#d6ecff", s: BLU }) + t(x + 19, 93, a, 15) + c(x + 51, 88, 14, { f: "#ffd8e8", s: RED }) + t(x + 51, 93, bb, 15) + t(x + 35, 62, me ? "わたしと妻" : "夫婦", 11, { f: GRY }); });
  b += t(170, 160, "6回の人の相手は、握手しなかった0回の人(夫婦)", 12) + t(170, 180, "5回と1回、4回と2回も夫婦", 12);
  b += t(170, 212, "残った 3回 が、わたしの妻", 17, { f: GRN });
  return V(226, b);
})()];

F["9枚の金貨"] = [(() => {
  const bal = (cx, y, n1, n2) => { let o = l(cx - 74, y + 30, cx + 74, y + 30, { w: 4 }) + l(cx, y + 30, cx, y + 86, { w: 4 }) + l(cx - 30, y + 86, cx + 30, y + 86, { w: 4 });
    [[cx - 74, n1], [cx + 74, n2]].forEach(([x, n]) => { o += l(x, y + 30, x - 26, y + 54, { w: 1.5 }) + l(x, y + 30, x + 26, y + 54, { w: 1.5 }) + l(x - 28, y + 54, x + 28, y + 54, { w: 3.5 });
      for (let i = 0; i < n; i++) o += c(x - (n - 1) * 8 + i * 16, y + 46, 7, { f: YEL, s: ORG, w: 2 }); });
    return o; };
  let b = t(170, 18, "1回目:3枚と3枚をのせる(残り3枚)", 13) + bal(170, 26, 3, 3) + t(170, 132, "つり合えば、にせものは残りの3枚の中", 12, { f: GRY });
  b += t(170, 164, "2回目:その3枚から 1枚と1枚をのせる", 13) + bal(170, 172, 1, 1) + t(170, 278, "つり合えば残りの1枚、下がったほうがにせもの", 12, { f: GRY });
  b += t(170, 304, "どちらも3つに分かれるので 2回でOK", 15, { f: GRN });
  return V(316, b);
})()];

F["ラクダの遺産"] = [(() => {
  let b = "";
  const grp = [[9, YEL, ORG, "長男 1/2 = 9頭"], [6, "#c8f0c8", GRN, "次男 1/3 = 6頭"], [2, "#d6ecff", BLU, "三男 1/9 = 2頭"], [1, "#e5e9ee", GRY, "旅人の1頭は返す"]];
  let n = 0;
  grp.forEach(([k, f, s]) => { for (let i = 0; i < k; i++, n++) b += c(26 + (n % 9) * 34, 42 + Math.floor(n / 9) * 36, 13, { f, s, w: 2.5 }); });
  b += t(170, 20, "17頭 + 旅人の1頭 = 18頭 で考える", 13);
  grp.forEach(([k, f, s, nm], i) => { b += c(30, 116 + i * 26, 8, { f, s, w: 2 }) + t(46, 121 + i * 26, nm, 13, { a: "start" }); });
  b += t(170, 240, "9 + 6 + 2 = 17頭。1頭あまる!", 15, { f: GRN });
  return V(252, b);
})()];

F["3Lと5Lの水"] = [(() => {
  const S = [[5, 0, "5Lを満たす"], [2, 3, "3Lへ注ぐ"], [2, 0, "3Lを捨てる"], [0, 2, "2Lを移す"], [5, 2, "5Lを満たす"], [4, 3, "3Lへ注ぐ"]];
  let b = "";
  S.forEach(([a, bb, nm], k) => { const x = 14 + (k % 3) * 108, y = 18 + Math.floor(k / 3) * 120;
    b += t(x + 4, y + 12, k + 1, 13, { a: "start", f: GRY });
    const h5 = 70, h3 = 42; b += r(x + 14, y + 20 + (h5 - a * 14), 34, a * 14, { f: "#8fd0ff", s: "none", rx: 0 }) + r(x + 14, y + 20, 34, h5, { w: 2.5, rx: 3 });
    b += r(x + 58, y + 48 + (h3 - bb * 14), 28, bb * 14, { f: "#8fd0ff", s: "none", rx: 0 }) + r(x + 58, y + 48, 28, h3, { w: 2.5, rx: 3 });
    b += t(x + 31, y + 104, a + "L", 12) + t(x + 72, y + 104, bb + "L", 12) + t(x + 46, y + 118, nm, 11, { f: GRY }); });
  b += t(170, 296, "左=5Lの容器 右=3Lの容器  →  6回で 4L!", 14, { f: GRN });
  return V(308, b);
})()];

F["3軒の家"] = [(() => {
  let b = "";
  [["左", "ア", "緑", "ネコ", "#c8f0c8", GRN], ["まん中", "ウ", "赤", "犬", "#ffd0d0", RED], ["右", "イ", "青", "鳥", "#cfe3ff", BLU]].forEach(([pos, who, col, pet, f, s], k) => { const x = 20 + k * 104;
    b += pg([[x, 100], [x, 54], [x + 40, 24], [x + 80, 54], [x + 80, 100]], { f, s, w: 3 }) + t(x + 40, 84, who, 22) + t(x + 40, 20, pos, 12, { f: GRY });
    b += t(x + 40, 124, col + "の家", 13, { f: s }) + t(x + 40, 146, pet, 15); });
  b += t(170, 182, "犬のいるまん中(ウ)が答え", 16, { f: GRN });
  return V(194, b);
})()];

F["100m走のハンデ"] = [(() => {
  const X = m => 40 + (m + 10) * 2.36;
  let b = l(X(0), 28, X(0), 150, { s: GRY, w: 2, d: "4 3" }) + t(X(0) + 6, 168, "B のスタート", 11, { f: GRY, a: "start" }) + l(X(100), 28, X(100), 150, { s: GRN, w: 3 }) + t(X(100), 20, "ゴール", 11, { f: GRN }) + l(X(-10), 28, X(-10), 150, { s: GRY, w: 2, d: "4 3" }) + t(X(-10) - 4, 18, "A のスタート", 11, { f: GRY, a: "start" });
  b += l(X(-10), 60, X(90), 60, { s: BLU, w: 4 }) + c(X(90), 60, 11, { f: "#d6ecff", s: BLU, w: 3 }) + t(X(90), 65, "A", 13) + t(X(-10) + 6, 52, "A:100m 走った", 12, { a: "start", f: BLU });
  b += l(X(0), 108, X(90), 108, { s: RED, w: 4 }) + c(X(90), 108, 11, { f: "#ffd8e8", s: RED, w: 3 }) + t(X(90), 113, "B", 13) + t(X(0) + 6, 100, "B:90m 走った", 12, { a: "start", f: RED });
  b += t(170, 194, "Aが100m走ったとき、2人とも ゴールの10m手前で並ぶ", 12);
  b += t(170, 220, "残り10mは 速いAが先に着く → Aの勝ち", 15, { f: GRN });
  return V(232, b);
})()];

F["海賊の宝"] = [(() => {
  let b = t(170, 20, "5人目から順に考えると…", 12, { f: GRY });
  [["船長", 98, 1], ["2番", 0, 0], ["3番", 1, 1], ["4番", 0, 0], ["5番", 1, 1]].forEach(([n, v, ok], k) => { const x = 36 + k * 66;
    b += c(x, 72, 26, { f: ok ? "#c8f0c8" : "#e5e9ee", s: ok ? GRN : GRY, w: 3 }) + t(x, 66, n, 11) + t(x, 86, v + "枚", 15, { f: v === 98 ? RED : "currentColor" }) + t(x, 118, ok ? "賛成" : "反対", 12, { f: ok ? GRN : GRY }); });
  b += t(170, 152, "船長は、5番と3番に1枚ずつあげれば", 13) + t(170, 172, "自分を入れて3票で通る", 13) + t(170, 204, "自分は 98枚", 18, { f: GRN });
  return V(216, b);
})()];

F["100枚のコイン"] = [(() => {
  let b = r(20, 40, 120, 70, { f: "#fff3c4", s: ORG, w: 3, rx: 10 }) + t(80, 30, "10枚の山", 13) + t(80, 70, "表が k枚", 15) + t(80, 94, "(好きに選ぶ)", 11, { f: GRY });
  b += r(200, 40, 120, 70, { f: "var(--card)", s: BLU, w: 3, rx: 10 }) + t(260, 30, "残り90枚の山", 13) + t(260, 70, "表は 10−k枚", 15) + t(260, 94, "(全体で表は10枚)", 11, { f: GRY });
  b += arr(80, 118, 80, 150, { s: RED, w: 3 }) + t(110, 140, "全部ひっくり返す", 12, { a: "start", f: RED });
  b += r(20, 156, 120, 44, { f: "#fff3c4", s: ORG, w: 3, rx: 10 }) + t(80, 184, "表が 10−k枚", 15);
  b += r(200, 156, 120, 44, { f: "var(--card)", s: BLU, w: 3, rx: 10 }) + t(260, 184, "表は 10−k枚", 15) + t(170, 184, "=", 22, { f: GRN });
  b += t(170, 226, "10枚の山を裏返せば、表の数がそろう!", 14, { f: GRN });
  return V(238, b);
})()];

F["21を言ったら勝ち"] = [(() => {
  let b = t(170, 20, "自分が言えば勝てる数(4ずつ)", 13, { f: GRY });
  [1, 5, 9, 13, 17, 21].forEach((v, k) => { const x = 28 + k * 56; b += c(x, 70, 20, { f: k == 5 ? "#c8f0c8" : "#fff3c4", s: k == 5 ? GRN : ORG, w: 3 }) + t(x, 76, v, 16);
    if (k < 5) b += arr(x + 22, 70, x + 34, 70, { s: BLU, w: 2.5 }) + t(x + 28, 52, "+4", 11, { f: BLU }); });
  b += t(170, 124, "相手が1〜3を足したら、合わせて4になるように足す", 13) + t(170, 156, "最初に 1 を言えば必ず勝てる", 17, { f: GRN });
  return V(170, b);
})()];

F["数字の正体"] = [(() => {
  let b = t(170, 20, "数字の中の「丸い穴」の数", 13, { f: GRY });
  [["8", 2], ["6", 1], ["8", 2]].forEach(([d, h], k) => { const x = 60 + k * 100; b += r(x - 36, 34, 72, 86, { f: "var(--card)", w: 3, rx: 12 }) + t(x, 100, d, 62) + t(x, 146, "穴 " + h + "つ", 15, { f: RED }); });
  b += t(110, 78, "", 1) + t(170, 188, "2 + 1 + 2 = 5", 20, { f: GRN });
  return V(200, b);
})()];

F["アルファベットの列"] = [(() => {
  const W = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
  let b = t(170, 18, "英語の数の「頭文字」", 13, { f: GRY });
  W.forEach((w, k) => { const x = 14 + (k % 3) * 108, y = 34 + Math.floor(k / 3) * 54, last = k === 8;
    b += r(x, y, 98, 44, { f: last ? "#fff3c4" : "var(--card)", s: last ? ORG : "currentColor", w: last ? 4 : 2, rx: 10 }) + t(x + 18, y + 28, k + 1, 13, { f: GRY }) + t(x + 36, y + 28, w[0], 22, { a: "start", f: last ? RED : BLU }) + t(x + 56, y + 28, w.slice(1), 14, { a: "start", f: GRY }); });
  b += t(170, 214, "9 → Nine → N", 18, { f: GRN });
  return V(226, b);
})()];

F["急に変わる数の列"] = [(() => {
  const L = [[16, "10"], [15, "11"], [14, "12"], [13, "13"], [12, "14"], [11, "15"], [10, "16"], [9, "17"], [8, "20"], [7, "22"], [6, "24"], [5, "31"]];
  let b = t(170, 18, "どれも「16」を、いろいろな進法で書いたもの", 13, { f: GRY });
  L.forEach(([k, v], i) => { const x = 20 + (i % 2) * 160, y = 34 + Math.floor(i / 2) * 32, last = i === 11;
    b += r(x, y, 144, 26, { f: last ? "#c8f0c8" : "var(--card)", s: last ? GRN : GRY, w: last ? 3 : 1.5, rx: 8 }) + t(x + 10, y + 19, k + "進法", 13, { a: "start", f: GRY }) + t(x + 134, y + 20, v, 16, { a: "end", f: last ? GRN : "currentColor" }); });
  b += t(170, 244, "5進法の 16 は 3×5+1 = 31", 16, { f: GRN });
  return V(256, b);
})()];

F["見たままを読む"] = [(() => {
  const S = [["1", "1が1つ"], ["11", "1が2つ"], ["21", "2が1つ・1が1つ"], ["1211", "1が1つ・2が1つ・1が2つ"], ["111221", "1が3つ・2が2つ・1が1つ"], ["312211", ""]];
  let b = t(170, 18, "数字を声に出して読んでみる", 13, { f: GRY });
  S.forEach(([n, rd], k) => { const y = 40 + k * 38, last = k === 5;
    b += r(14, y, 96, 28, { f: last ? "#fff3c4" : "var(--card)", s: last ? ORG : "currentColor", w: last ? 3 : 2, rx: 8 }) + t(62, y + 21, n, 16, { f: last ? RED : "currentColor" });
    if (rd) b += arr(114, y + 14, 140, y + 14, { s: BLU, w: 2 }) + t(148, y + 19, rd, 12, { a: "start", f: GRY }); });
  return V(272, b);
})()];

F["ラングフォードの並べ方"] = [(() => {
  const seq = [3, 1, 2, 1, 3, 2], X = i => 36 + i * 50;
  let b = t(170, 18, "1と1の間に1枚、2と2の間に2枚、3と3の間に3枚", 12, { f: GRY });
  seq.forEach((v, i) => { b += r(X(i) - 20, 60, 40, 50, { f: v == 1 ? "#d6ecff" : v == 2 ? "#c8f0c8" : "#ffd8e8", s: "currentColor", w: 2.5, rx: 8 }) + t(X(i), 94, v, 24); });
  const col = { 1: BLU, 2: GRN, 3: RED };
  [[1, 1, 3], [2, 2, 5], [3, 0, 4]].forEach(([v, a, bb]) => { const y = 120 + (v - 1) * 0; b += pa(`M${X(a)} 116 Q${(X(a) + X(bb)) / 2} ${v === 1 ? 150 : v === 2 ? 176 : 204} ${X(bb)} 116`, { s: col[v], w: 3 }); });
  b += t(40, 180, "青:1の間に1枚", 12, { a: "start", f: BLU }) + t(40, 198, "緑:2の間に2枚", 12, { a: "start", f: GRN }) + t(40, 216, "赤:3の間に3枚", 12, { a: "start", f: RED });
  b += t(250, 206, "3 1 2 1 3 2", 22, { f: GRN });
  return V(232, b);
})()];

F["たどり着く数"] = [(() => {
  const S = [["5432", "−", "2345", "3087"], ["8730", "−", "0378", "8352"], ["8532", "−", "2358", "6174"], ["7641", "−", "1467", "6174"]];
  let b = t(170, 18, "大きい順 − 小さい順 をくり返す", 13, { f: GRY });
  S.forEach(([a, op, bb, rs], k) => { const y = 32 + k * 44, last = k === 3;
    b += t(20, y + 24, a + " − " + bb, 16, { a: "start" }) + arr(150, y + 18, 190, y + 18, { s: BLU, w: 2.5 }) + r(200, y + 2, 76, 32, { f: last ? "#c8f0c8" : "var(--card)", s: last ? GRN : "currentColor", w: last ? 4 : 2, rx: 8 }) + t(238, y + 25, rs, 17, { f: last ? GRN : "currentColor" });
    if (k < 3) b += t(300, y + 26, k < 2 ? "↓ 次へ" : "", 11, { f: GRY }); });
  b += t(170, 224, "6174 は 7641−1467 = 6174 で、もう変わらない", 14, { f: GRN });
  return V(236, b);
})()];

F["3倍して1足す"] = [(() => {
  const S = [6, 3, 10, 5, 16, 8, 4, 2, 1];
  let b = t(170, 18, "偶数→2で割る  奇数→3倍して1を足す", 13, { f: GRY });
  S.forEach((v, i) => { const x = 22 + i * 37; b += c(x, 70, 15, { f: i === 8 ? "#c8f0c8" : v % 2 ? "#ffd8e8" : "#d6ecff", s: i === 8 ? GRN : "currentColor", w: 2.5 }) + t(x, 75, v, 13);
    if (i < 8) b += arr(x + 16, 70, x + 21, 70, { w: 2, h: 6 }) + t(x + 18.5, 106, i + 1, 11, { f: RED }); });
  b += t(170, 140, "矢印の数 = 計算の回数", 12, { f: GRY }) + t(170, 170, "8回で 1 になる", 18, { f: GRN });
  return V(184, b);
})()];

// 七段表示の数字
{
  const seg = { 0: "abcdef", 1: "bc", 2: "abdeg", 3: "abcdg", 4: "bcfg", 5: "acdfg", 6: "acdefg", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const digit = (x, y, d, w = 22, h = 40) => { const hw = w, g = (a, b2, c2, d2) => l(x + a, y + b2, x + c2, y + d2, { s: seg[d].includes("") ? "" : "", w: 5 });
    const S = { a: [3, 0, hw - 3, 0], b: [hw, 3, hw, h / 2 - 3], c: [hw, h / 2 + 3, hw, h - 3], d: [3, h, hw - 3, h], e: [0, h / 2 + 3, 0, h - 3], f: [0, 3, 0, h / 2 - 3], g: [3, h / 2, hw - 3, h / 2] };
    const ent = Object.entries(S); return ent.filter(([k]) => !seg[d].includes(k)).map(([k, v]) => l(x + v[0], y + v[1], x + v[2], y + v[3], { s: "#d9dee5", w: 5 })).join("") + ent.filter(([k]) => seg[d].includes(k)).map(([k, v]) => l(x + v[0], y + v[1], x + v[2], y + v[3], { s: RED, w: 5 })).join(""); };
  F["光る数字"] = [(() => {
    let b = t(170, 18, "デジタル数字の 光る線の数", 13, { f: GRY });
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].forEach((d, i) => { const x = 14 + (i % 5) * 64, y = 36 + Math.floor(i / 5) * 92; b += digit(x + 8, y, d) + t(x + 19, y + 64, seg[d].length, 17, { f: i === 9 ? RED : "currentColor" }); });
    b += t(170, 232, "0〜9の線の数 → 9 は 6本", 15, { f: GRN });
    return V(244, b);
  })()];
}

F["さかさまでも同じ"] = [(() => {
  let b = t(170, 18, "紙をさかさま(180°回転)にすると…", 13, { f: GRY });
  [["1", "1"], ["8", "8"], ["11", "11"], ["69", "69"], ["88", "88"], ["96", "96"], ["101", "?"]].forEach(([n], k) => { const x = 30 + (k % 4) * 78, y = 50 + Math.floor(k / 4) * 96, last = k === 6;
    b += r(x - 30, y - 14, 62, 76, { f: last ? "#fff3c4" : "var(--card)", s: last ? ORG : "currentColor", w: last ? 3 : 2, rx: 10 }) + t(x, y + 12, n, 20) + l(x - 24, y + 24, x + 24, y + 24, { s: GRY, w: 1.5, d: "3 3" }) + `<text x="${x}" y="${y + 52}" font-size="20" font-weight="800" text-anchor="middle" fill="currentColor" transform="rotate(180 ${x} ${y + 44})">${n}</text>`; });
  b += t(170, 244, "どれもさかさまにしても 同じ数に読める", 13) + t(170, 266, "答えは 101", 17, { f: GRN });
  return V(278, b);
})()];

// 数列の「差」「ふやし方」を矢印で見せる
const seqFig = (nums, ops, ans, note) => { const n = nums.length + 1, w = 320 / n; let b = "";
  nums.concat([ans]).forEach((v, i) => { const x = 20 + w * i + w / 2, last = i === nums.length;
    b += r(x - w / 2 + 3, 40, w - 6, 40, { f: last ? "#fff3c4" : "var(--card)", s: last ? ORG : "currentColor", w: last ? 3.5 : 2, rx: 8 }) + t(x, 67, v, w > 40 ? 17 : 14, { f: last ? RED : "currentColor" });
    if (i < n - 1) b += pa(`M${x} 38 Q${x + w / 2} 12 ${x + w} 38`, { s: BLU, w: 2 }) + t(x + w / 2, 18, ops[i], 12, { f: BLU }); });
  return V(150, b + t(170, 118, note, 14) + t(170, 142, "= " + ans, 18, { f: GRN })); };
F["かけ算の階段"] = [seqFig([1, 2, 6, 24, 120], ["×2", "×3", "×4", "×5", "×6"], 720, "かける数が 2, 3, 4, 5, 6… と増える")];
F["2倍して1"] = [seqFig([1, 3, 7, 15, 31], ["+2", "+4", "+8", "+16", "+32"], 63, "差が 2, 4, 8, 16, 32…(2倍して1足す)")];
F["増える差"] = [seqFig([1, 2, 4, 7, 11, 16], ["+1", "+2", "+3", "+4", "+5", "+6"], 22, "差が 1, 2, 3, 4, 5, 6…").replace("= 22", "= 22")];
F["2倍して1引く"] = [seqFig([2, 3, 5, 9, 17], ["+1", "+2", "+4", "+8", "+16"], 33, "差が 1, 2, 4, 8, 16…(2倍して1引く)")];

F["英語で書くと"] = [(() => {
  const W = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  let b = t(170, 18, "英語のつづりの 文字の数", 13, { f: GRY });
  W.forEach((w, k) => { const x = 14 + (k % 5) * 64, y = 34 + Math.floor(k / 5) * 74, last = k === 9;
    b += r(x, y, 58, 62, { f: last ? "#fff3c4" : "var(--card)", s: last ? ORG : "currentColor", w: last ? 3.5 : 2, rx: 8 }) + t(x + 29, y + 20, w, 13) + t(x + 29, y + 50, w.length, 22, { f: last ? RED : BLU }); });
  b += t(170, 198, "ten は 3文字 → 3", 16, { f: GRN });
  return V(212, b);
})()];

F["ぐるぐる回る数"] = [(() => {
  const d = "142857", R = 52, cx = 170, cy = 92;
  let b = c(cx, cy, R + 22, { s: GRY, w: 1.5, d: "3 4" });
  [...d].forEach((ch, i) => { const a = (-90 + i * 60) * D2R; b += c(cx + R * Math.cos(a), cy + R * Math.sin(a), 18, { f: i === 3 ? "#fff3c4" : "var(--card)", s: i === 3 ? ORG : "currentColor", w: 2.5 }) + t(cx + R * Math.cos(a), cy + R * Math.sin(a) + 6, ch, 18); });
  b += t(cx, cy + 5, "輪", 14, { f: GRY });
  b += t(170, 196, "142857 を輪にして、読み始める場所を変えるだけ", 12, { f: GRY });
  b += t(170, 218, "×3 → 428571 (4から読む)", 16, { f: GRN });
  return V(232, b);
})()];

// ===== ひらめき・数 =====
const bar = (x, y, w, h, f, s) => r(x, y, w, h, { f, s: s || "currentColor", w: 2.5, rx: 6 });
F["ふえるスライム"] = [(() => {
  let b = t(170, 18, "毎日2倍 → 前の日は「半分」", 13, { f: GRY });
  [[8, "1/4"], [9, "1/2"], [10, "いっぱい"]].forEach(([d, v], k) => { const x = 20 + k * 106, fr = [0.25, 0.5, 1][k];
    b += r(x, 40, 94, 70, { f: "var(--card)", w: 2.5, rx: 8 }) + r(x, 40 + 70 * (1 - fr), 94, 70 * fr, { f: "#bfe8a8", s: GRN, w: 2.5, rx: 8 }) + t(x + 47, 132, d + "日目", 13) + t(x + 47, 152, v, 13, { f: GRY }); });
  b += t(170, 188, "10日目でいっぱい → 半分なのは 9日目", 16, { f: GRN });
  return V(200, b);
})()];
F["バットとボール"] = [(() => {
  let b = t(170, 18, "合計 1100円 / バットはボールより 1000円高い", 12, { f: GRY });
  b += r(20, 42, 40, 34, { f: "#ffd8e8", s: RED, w: 3, rx: 6 }) + t(40, 64, "ボール", 11) + r(60, 42, 240, 34, { f: "#d6ecff", s: BLU, w: 3, rx: 6, }) + t(180, 64, "バット = ボール + 1000", 13);
  b += l(20, 90, 300, 90, { w: 1.5, s: GRY }) + t(170, 118, "ボール × 2 + 1000 = 1100", 15) + t(170, 146, "ボール = 50円", 19, { f: GRN }) + t(170, 170, "(100円ではない!)", 12, { f: GRY });
  return V(184, b);
})()];
F["ハノイの塔"] = [(() => {
  let b = t(170, 18, "n枚に必要な回数: 1, 3, 7, 15", 12, { f: GRY });
  [1, 3, 7, 15].forEach((v, k) => { const x = 40 + k * 70, h = 12 + v * 6; b += r(x, 150 - h, 50, h, { f: k === 3 ? "#fff3c4" : "#d6ecff", s: k === 3 ? ORG : BLU, w: 2.5, rx: 4 }) + t(x + 25, 144 - h, v, 14, { f: k === 3 ? RED : "currentColor" }) + t(x + 25, 168, k + 1 + "枚", 12, { f: GRY }); });
  b += t(170, 200, "1つ増えるごとに 2倍 + 1  → 4枚は 15回", 15, { f: GRN });
  return V(214, b);
})()];
F["本の虫"] = [(() => {
  let b = t(170, 18, "本棚に ふつうに並べると…(背表紙が外向き)", 12, { f: GRY });
  b += l(20, 112, 320, 112, { w: 3 });
  [["1巻", "#d6ecff"], ["2巻", "#fff3c4"], ["3巻", "#d6ecff"]].forEach(([n, f], k) => { b += r(60 + k * 80, 50, 70, 62, { f, s: "currentColor", w: 2.5, rx: 4 }) + t(95 + k * 80, 86, n, 14); });
  b += t(95, 40, "表紙", 11, { f: GRY }) + t(135, 40, "", 1) + t(255, 40, "裏表紙", 11, { f: GRY });
  b += pa("M255 66 L135 66", { s: RED, w: 3 }) + t(190, 60, "本の虫が食べるのは", 11, { f: RED });
  b += t(170, 148, "1巻の表紙 〜 3巻の裏表紙の間 は 2巻だけ!", 13) + t(170, 176, "答え:2巻の分 + 表紙・裏表紙 → 7cm", 15, { f: GRN });
  return V(190, b);
})()];
F["時計の鐘"] = [(() => {
  let b = t(170, 18, "鐘を打つ「間」の数 = 回数 − 1", 13, { f: GRY });
  [[6, 5, "6回"], [12, 11, "12回"]].forEach(([n, g, nm], k) => { const y = 54 + k * 62; b += t(24, y + 5, nm, 13, { a: "start" });
    for (let i = 0; i < n; i++) b += c(86 + i * (n === 6 ? 34 : 17), y, 6, { f: RED, s: RED }) + (i ? "" : "");
    b += t(334, y + 5, "間 " + g + "つ", 13, { a: "end", f: BLU }); });
  b += t(170, 156, "6回で5秒 → 間が5つで5秒 → 1つ 1秒", 13) + t(170, 180, "12回 → 間が11つ → 11秒", 17, { f: GRN });
  return V(194, b);
})()];
F["燃えるロープで45分"] = [(() => {
  let b = t(170, 18, "ロープは1本60分(燃え方はバラバラ)。2本使う", 12, { f: GRY });
  const row = (y, nm, segs) => { let o = t(14, y + 5, nm, 13, { a: "start" }); segs.forEach(([a, bb, f, tx]) => { o += r(60 + a * 4.4, y - 10, (bb - a) * 4.4, 22, { f, s: "currentColor", w: 2, rx: 4 }) + t(60 + (a + bb) * 2.2, y + 6, tx, 11); }); return o; };
  b += row(54, "ロープA", [[0, 30, "#ffd0a0", "両端に火→30分"], [30, 45, "#ffb0b0", "片方→15分"]]) + row(92, "ロープB", [[30, 45, "#ffb0b0", "↑30分で点火"]]);
  b += l(60, 120, 60 + 45 * 4.4, 120, { s: GRY, w: 2 }) + t(60, 138, "0分", 11, { a: "start", f: GRY }) + t(60 + 30 * 4.4, 138, "30分", 11, { f: GRY }) + t(60 + 45 * 4.4, 138, "45分", 11, { f: GRN });
  b += t(170, 170, "A:両端 B:片端 → 30分後にAが消える", 13) + t(170, 194, "Bのもう一方にも火 → さらに15分", 13) + t(170, 220, "合計 45分!", 18, { f: GRN });
  return V(232, b);
})()];
F["鏡の中の時計"] = [(() => {
  let b = t(170, 18, "鏡に映ると左右が逆。見えた 8:45 の本当の時刻は?", 12, { f: GRY });
  b += clk(90, 100, 52, 8, 45) + clk(250, 100, 52, 3, 15) + t(90, 178, "鏡の中:8時45分", 13, { f: GRY }) + t(250, 178, "本当:3時15分", 15, { f: GRN });
  b += t(170, 214, "左右を入れかえると 針の位置も反対になる", 12, { f: GRY });
  return V(226, b);
})()];
F["道に木を植える"] = [(() => {
  let b = t(170, 18, "10m間隔・100mの道の両端にも植える", 12, { f: GRY }) + l(20, 90, 320, 90, { w: 3 });
  for (let i = 0; i <= 10; i++) { const x = 20 + i * 30; b += c(x, 70, 9, { f: "#bfe8a8", s: GRN, w: 2.5 }) + l(x, 80, x, 90, { w: 2 }); if (i) b += t(x - 15, 116, "10m", 9, { f: GRY }); }
  b += t(170, 148, "間(すきま) 10か所 + 1 = 11本", 16, { f: GRN });
  return V(162, b);
})()];
F["前から5番目"] = [(() => {
  let b = t(170, 18, "前に4人 + 自分 + 後ろに4人", 13, { f: GRY });
  for (let i = 0; i < 9; i++) b += c(24 + i * 36, 70, 13, { f: i === 4 ? "#fff3c4" : i < 4 ? "#d6ecff" : "#ffd8e8", s: i === 4 ? ORG : "currentColor", w: i === 4 ? 3.5 : 2 }) + t(24 + i * 36, 75, i === 4 ? "私" : "", 11);
  b += t(24 + 36 * 2, 110, "前 4人", 12, { f: BLU }) + t(24 + 36 * 6, 110, "後ろ 4人", 12, { f: RED }) + t(170, 150, "4 + 1 + 4 = 9人", 18, { f: GRN });
  return V(164, b);
})()];
F["5つの歯車"] = [(() => {
  const cx = 170, cy = 100, R = 56; let b = "";
  for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * D2R, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), cw = i % 2 === 0; b += c(x, y, 22, { f: cw ? "#d6ecff" : "#ffd8e8", s: cw ? BLU : RED, w: 3 }) + t(x, y + 6, i === 4 ? "?" : cw ? "↻" : "↺", 18); }
  b += t(170, 188, "となり同士は 逆向きに回る", 13) + t(170, 210, "5つ(奇数)で輪になるとどこかでぶつかる → 回らない", 12, { f: RED });
  return V(222, b);
})()];
F["階段で6階へ"] = [(() => {
  let b = t(170, 18, "1階 → 3階: 2階分 = 12秒 → 1階分は6秒", 12, { f: GRY });
  for (let i = 0; i < 6; i++) b += r(20 + i * 50, 150 - i * 20, 50, 20 + i * 20, { f: i === 5 ? "#fff3c4" : "var(--card)", s: "currentColor", w: 2, rx: 2 }) + t(45 + i * 50, 146 - i * 20, i + 1 + "階", 11);
  b += t(170, 196, "1階 → 6階 = 5階分 × 6秒 = 30秒", 16, { f: GRN });
  return V(210, b);
})()];
F["階段の上り方"] = [(() => {
  let b = t(170, 18, "n段の上り方 = (n−1段)+(n−2段)", 12, { f: GRY });
  [1, 2, 3, 5, 8].forEach((v, k) => { const x = 20 + k * 62, h = v * 14; b += r(x, 130 - h, 50, h, { f: k === 4 ? "#fff3c4" : "#d6ecff", s: k === 4 ? ORG : BLU, w: 2.5, rx: 4 }) + t(x + 25, 124 - h + 14, v, 15, { f: k === 4 ? RED : "currentColor" }) + t(x + 25, 150, k + 1 + "段", 12, { f: GRY }); });
  b += t(170, 188, "3+5 = 8通り(1,2,3,5,8…)", 15, { f: GRN });
  return V(200, b);
})()];
F["ハエと自転車"] = [(() => {
  let b = t(170, 18, "ハエが飛ぶ時間 = 2台が出会うまでの時間", 12, { f: GRY });
  b += l(30, 70, 310, 70, { w: 3 }) + t(30, 56, "A", 14) + t(310, 56, "B", 14) + arr(40, 90, 150, 90, { s: BLU, w: 3 }) + arr(300, 90, 190, 90, { s: RED, w: 3 });
  b += t(170, 126, "2台の近づく速さ 10+10 = 20km/h", 13) + t(170, 148, "20kmを20km/hで → 1時間", 13) + t(170, 176, "ハエ 15km/h × 1時間 = 15km", 17, { f: GRN });
  return V(190, b);
})()];
F["トンネルを通る列車"] = [(() => {
  let b = t(170, 18, "「全部が入って出る」までに進む距離", 12, { f: GRY });
  b += r(70, 40, 200, 36, { f: "#e5e9ee", s: "currentColor", w: 3, rx: 6 }) + t(170, 63, "トンネル 1000m", 13) + r(14, 48, 54, 20, { f: "#ffd8e8", s: RED, w: 2.5, rx: 4 }) + t(41, 63, "列車200m", 10);
  b += arr(70, 100, 270, 100, { s: BLU, w: 3 }) + t(170, 124, "200 + 1000 = 1200m", 14) + t(170, 150, "1200m ÷ 20m/秒 = 60秒", 17, { f: GRN });
  return V(164, b);
})()];
F["3円と5円の切手"] = [(() => {
  let b = t(170, 18, "3円と5円で作れる金額(○) と 作れない金額(×)", 12, { f: GRY });
  const ok = n => { for (let a = 0; a * 3 <= n; a++) if ((n - a * 3) % 5 === 0) return 1; return 0; };
  for (let n = 1; n <= 12; n++) { const x = 20 + ((n - 1) % 6) * 52, y = 34 + Math.floor((n - 1) / 6) * 56, g = ok(n); b += r(x, y, 46, 46, { f: g ? "#c8f0c8" : n === 7 ? "#ffd0d0" : "#e5e9ee", s: n === 7 ? RED : g ? GRN : GRY, w: n === 7 ? 4 : 2, rx: 8 }) + t(x + 23, y + 20, n + "円", 12) + t(x + 23, y + 38, g ? "○" : "×", 13, { f: g ? GRN : RED }); }
  b += t(170, 168, "8円以上はすべて作れる → 作れない最大は 7円", 14, { f: GRN });
  return V(180, b);
})()];
const magic = (g, note, sum) => { let b = "", n = g.length, cs = n === 3 ? 62 : 52, ox = (340 - cs * n) / 2;
  g.forEach((row, i) => row.forEach((v, j) => { b += r(ox + j * cs, 14 + i * cs, cs - 4, cs - 4, { f: v === "?" ? "#fff3c4" : "var(--card)", s: v === "?" ? ORG : "currentColor", w: v === "?" ? 3.5 : 2, rx: 8 }) + t(ox + j * cs + cs / 2 - 2, 14 + i * cs + cs / 2 + 8, v, 22, { f: v === "?" ? RED : "currentColor" }); }));
  return V(14 + n * cs + 56, b + t(170, 14 + n * cs + 22, note, 13) + t(170, 14 + n * cs + 46, sum, 16, { f: GRN })); };
F["魔方陣のまん中"] = [magic([[4, 9, 2], [3, 5, 7], [8, 1, 6]], "たて・よこ・ななめ、どれも 15", "まん中は 5(15÷3)")];
F["デューラーの魔方陣"] = [magic([[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]], "どの列も、ななめも、4すみも…", "合計は 34")];
F["SEND+MORE"] = [(() => {
  let b = t(170, 20, "S E N D  +  M O R E  =  M O N E Y", 14, { f: GRY });
  [["", "9", "5", "6", "7"], ["+", "1", "0", "8", "5"]].forEach((row, k) => row.forEach((ch, i) => { b += t(150 + i * 36, 70 + k * 40, ch, 28, { f: k ? BLU : "currentColor" }); }));
  b += l(120, 124, 330, 124, { w: 3 }); ["1", "0", "6", "5", "2"].forEach((ch, i) => { b += t(114 + i * 36, 160, ch, 28, { f: GRN }); });
  b += t(170, 200, "M=1, S=9, O=0, E=5, N=6, D=7, R=8, Y=2", 12, { f: GRY });
  return V(212, b);
})()];
F["2回の値引き"] = [(() => {
  let b = t(170, 18, "20%引きを2回 ≠ 40%引き", 13, { f: GRY });
  [[100, "もとの値段", "#e5e9ee", GRY], [80, "1回目:20%引き", "#d6ecff", BLU], [64, "2回目:さらに20%引き", "#fff3c4", ORG]].forEach(([v, n, f, s], k) => { const y = 40 + k * 42; b += r(20, y, v * 2.6, 32, { f, s, w: 2.5, rx: 6 }) + t(28, y + 21, n, 12, { a: "start" }) + t(20 + v * 2.6 + 8, y + 21, v + "円", 15, { a: "start", f: s }); });
  b += t(170, 188, "100 × 0.8 × 0.8 = 64円 → 36%引き", 16, { f: GRN });
  return V(200, b);
})()];
F["上がって下がって"] = [(() => {
  let b = t(170, 18, "10%上がって、10%下がる", 13, { f: GRY });
  [[1000, "もとの株価"], [1100, "10%上がる(+100)"], [990, "10%下がる(−110)"]].forEach(([v, n], k) => { const y = 38 + k * 42, f = k === 2 ? "#ffd8e8" : "#d6ecff"; b += r(20, y, v * 0.24, 32, { f, s: k === 2 ? RED : BLU, w: 2.5, rx: 6 }) + t(28, y + 21, n, 12, { a: "start" }) + t(20 + v * 0.24 + 8, y + 21, v + "円", 14, { a: "start" }); });
  b += t(170, 184, "下がる10%は 1100円の10% = 110円", 13) + t(170, 208, "答えは 990円(もとにもどらない)", 16, { f: GRN });
  return V(220, b);
})()];
F["2つのサイコロ"] = [(() => {
  let b = t(170, 16, "2つの目の和(6×6=36通り)", 12, { f: GRY });
  for (let i = 1; i <= 6; i++) { b += t(60 + i * 36, 40, i, 12, { f: GRY }) + t(30, 42 + i * 30, i, 12, { f: GRY }); for (let j = 1; j <= 6; j++) b += r(44 + j * 36, 44 + i * 30 - 20, 34, 26, { f: i + j === 7 ? "#ffd0d0" : "var(--card)", s: i + j === 7 ? RED : GRY, w: i + j === 7 ? 3 : 1, rx: 4 }) + t(61 + j * 36, 44 + i * 30 - 2, i + j, 12, { f: i + j === 7 ? RED : "currentColor" }); }
  b += t(170, 244, "和が7 は 6通り(赤) → いちばん出やすい", 14, { f: GRN });
  return V(256, b);
})()];
F["コイン3回"] = [(() => {
  let b = t(170, 16, "3回投げた 全8通り(表=○ 裏=×)", 12, { f: GRY });
  const L = ["○○○", "○○×", "○×○", "×○○", "○××", "×○×", "××○", "×××"], cnt = L.map(s => [...s].filter(x => x === "○").length);
  L.forEach((s, k) => { const x = 18 + (k % 4) * 80, y = 34 + Math.floor(k / 4) * 54, hit = cnt[k] === 2; b += r(x, y, 70, 44, { f: hit ? "#fff3c4" : "var(--card)", s: hit ? ORG : GRY, w: hit ? 3.5 : 1.5, rx: 8 }) + t(x + 35, y + 20, s, 15) + t(x + 35, y + 38, "表" + cnt[k], 11, { f: GRY }); });
  b += t(170, 160, "表が2回 は 3通り → 3/8", 16, { f: GRN });
  return V(172, b);
})()];
F["金の延べ棒で給料"] = [(() => {
  let b = t(170, 18, "7つに分けた棒を、切るのは2か所だけ(1・2・4)", 12, { f: GRY });
  [[1, "#ffe08a"], [2, "#ffd060"], [4, "#ffc030"]].forEach(([v, f], k) => { const x = [20, 20 + 1 * 40, 20 + 3 * 40][k]; b += r(x, 40, v * 40 - 2, 34, { f, s: ORG, w: 3, rx: 4 }) + t(x + v * 20, 63, v, 16); });
  b += l(58, 34, 58, 80, { s: RED, w: 3, d: "4 3" }) + l(138, 34, 138, 80, { s: RED, w: 3, d: "4 3" });
  b += t(170, 110, "1日目:1 / 2日目:2をわたして1を返す / 3日目:1+2…", 12) + t(170, 130, "組み合わせで 1〜7日 すべて払える", 13) + t(170, 158, "切る回数は 2回", 17, { f: GRN });
  return V(172, b);
})()];
F["総当たりの試合数"] = [(() => {
  const cx = 110, cy = 100, R = 76, P = [...Array(8)].map((_, i) => [cx + R * Math.cos((-90 + i * 45) * D2R), cy + R * Math.sin((-90 + i * 45) * D2R)]);
  let b = ""; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) b += l(P[i][0], P[i][1], P[j][0], P[j][1], { s: "#f48fb1", w: 1.5 });
  P.forEach(([x, y]) => { b += c(x, y, 6, { f: BLU, s: BLU }); });
  b += t(260, 70, "1チームあたり 7試合", 13) + t(260, 96, "8 × 7 ÷ 2", 17) + t(260, 126, "= 28試合", 20, { f: GRN }) + t(260, 150, "(2回数えるので÷2)", 11, { f: GRY });
  return V(200, b);
})()];
F["十角形の対角線"] = [(() => {
  const cx = 110, cy = 96, R = 78, P = [...Array(10)].map((_, i) => [cx + R * Math.cos((-90 + i * 36) * D2R), cy + R * Math.sin((-90 + i * 36) * D2R)]);
  let b = pg(P, { f: "#fff3c4", s: "currentColor", w: 2.5 });
  for (let j = 2; j <= 8; j++) b += l(P[0][0], P[0][1], P[j][0], P[j][1], { s: RED, w: 2 });
  P.forEach(([x, y], i) => { b += c(x, y, 5, { f: i ? BLU : RED, s: "none" }); });
  b += t(262, 60, "1つの頂点から", 13) + t(262, 84, "対角線は 7本", 15, { f: RED }) + t(262, 114, "10 × 7 ÷ 2", 16) + t(262, 140, "= 35本", 20, { f: GRN });
  return V(196, b);
})()];
F["碁盤の目の道"] = [(() => {
  const G = [[1, 1, 1, 1], [1, 2, 3, 4], [1, 3, 6, 10], [1, 4, 10, 20]];
  let b = t(170, 16, "各交差点までの行き方の数(上+左)", 12, { f: GRY });
  G.forEach((row, i) => row.forEach((v, j) => { const last = i === 3 && j === 3; b += r(50 + j * 60, 28 + i * 44, 52, 36, { f: last ? "#c8f0c8" : "var(--card)", s: last ? GRN : "currentColor", w: last ? 4 : 2, rx: 8 }) + t(76 + j * 60, 53 + i * 44, v, 18, { f: last ? GRN : "currentColor" }); }));
  b += t(26, 52, "スタート", 9, { f: GRY }) + t(170, 224, "ゴールまで 20通り", 18, { f: GRN });
  return V(236, b);
})()];
F["ぞろ目の確率"] = [(() => {
  let b = t(170, 16, "2つのサイコロ 36通りのうち ぞろ目は 6通り", 12, { f: GRY });
  for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) b += r(70 + j * 36 - 36, 28 + i * 28 - 28, 33, 25, { f: i === j ? "#ffd0d0" : "var(--card)", s: i === j ? RED : GRY, w: i === j ? 3 : 1, rx: 4 });
  b += t(170, 222, "6 ÷ 36 = 1/6", 18, { f: GRN });
  return V(234, b);
})()];
F["誕生月が同じ2人"] = [(() => {
  let b = t(170, 16, "月は12個の「箱」。13人いれば…", 12, { f: GRY });
  for (let i = 0; i < 12; i++) b += r(16 + (i % 6) * 52, 30 + Math.floor(i / 6) * 50, 46, 40, { f: "var(--card)", w: 2, rx: 6 }) + t(39 + (i % 6) * 52, 55 + Math.floor(i / 6) * 50, i + 1 + "月", 13);
  b += t(170, 148, "12人が別々の月でも、13人目は どこかの月とかぶる", 12) + t(170, 176, "13人いれば 必ず同じ月の2人がいる", 15, { f: GRN });
  return V(188, b);
})()];
F["男の子はいる?"] = [(() => {
  let b = t(170, 16, "2人の子どもの組み合わせ 4通り(上の子・下の子)", 12, { f: GRY });
  [["男男", 0], ["男女", 0], ["女男", 0], ["女女", 1]].forEach(([s, x], k) => { const xx = 18 + k * 80; b += r(xx, 34, 70, 54, { f: x ? "#e5e9ee" : "#d6ecff", s: x ? GRY : BLU, w: 2.5, rx: 8 }) + t(xx + 35, 68, s, 18, { f: x ? GRY : "currentColor" }); if (x) b += l(xx + 10, 42, xx + 60, 82, { s: RED, w: 3 }) + t(xx + 35, 108, "男の子なし", 11, { f: RED }); });
  b += t(170, 150, "残り3通りのうち 2人とも男の子は「男男」の1通り", 13) + t(170, 176, "2人とも男の子の確率 = 1/3", 17, { f: GRN });
  return V(188, b);
})()];

// ===== 動く図(t = 0〜1 の進み具合から SVG を返す) =====
window.FIGANIM = window.FIGANIM || {};
FIGANIM["3Lと5Lの水"] = (() => {
  const OPS = [[0, 0, 5, 0, "① 5Lの容器を水道でいっぱいにする", "fill"], [5, 0, 2, 3, "② 5Lから3Lへ、3Lがいっぱいになるまで注ぐ", "pour"], [2, 3, 2, 0, "③ 3Lの水を全部捨てる", "drop"],
    [2, 0, 0, 2, "④ 5Lに残った2Lを3Lへ注ぐ", "pour"], [0, 2, 5, 2, "⑤ 5Lの容器を水道でいっぱいにする", "fill"], [5, 2, 4, 3, "⑥ 5Lから3Lへ、3Lがいっぱいになるまで注ぐ", "pour"]];
  const N = OPS.length, SEG = 1 / (N + 1), U = 26, BOT = 196, W = "#8fd0ff";
  const cl = x => Math.max(0, Math.min(1, x)), ez = x => x * x * (3 - 2 * x);
  const svg = tt => {
    tt = cl(tt); const done = tt >= N * SEG - 1e-9, idx = done ? N - 1 : Math.floor(tt / SEG);
    const op = OPS[idx], p = done ? 1 : (tt - idx * SEG) / SEG, q = done ? 1 : cl((p - 0.12) / 0.76), e = ez(q);
    const a = op[0] + (op[2] - op[0]) * e, b = op[1] + (op[3] - op[1]) * e, act = !done && q > 0 && q < 1;
    const X5 = 50, W5 = 90, X3 = 210, W3 = 64;
    let s = "";
    // 水
    s += r(X5 + 1.5, BOT - a * U, W5 - 3, a * U, { f: W, s: "none", rx: 0 }) + r(X3 + 1.5, BOT - b * U, W3 - 3, b * U, { f: W, s: "none", rx: 0 });
    // 容器(目もりなし)
    s += pa(`M${X5} ${BOT - 5 * U} V${BOT} H${X5 + W5} V${BOT - 5 * U}`, { w: 3.5, s: done ? GRN : "currentColor" }) + pa(`M${X3} ${BOT - 3 * U} V${BOT} H${X3 + W3} V${BOT - 3 * U}`, { w: 3.5 });
    // 水道
    s += pa(`M14 26 H${X5 + W5 / 2} V44`, { s: GRY, w: 7 }) + t(14, 14, "水道", 11, { a: "start", f: GRY });
    if (act && op[5] === "fill") { const top = BOT - a * U; s += l(X5 + W5 / 2, 46, X5 + W5 / 2, top, { s: W, w: 5 }); for (let i = 0; i < 3; i++) s += c(X5 + W5 / 2, 46 + ((q * 5 + i / 3) % 1) * (top - 46), 3, { f: W, s: "none" }); }
    if (act && op[5] === "pour") { const top = BOT - b * U; s += pa(`M${X5 + W5} ${BOT - 5 * U - 6} Q ${X3 - 4} ${BOT - 5 * U - 40} ${X3 + W3 / 2} ${Math.min(top, BOT - 3 * U)}`, { s: W, w: 5 }); }
    if (act && op[5] === "drop") { s += pa(`M${X3 + W3} ${BOT - 3 * U + 4} Q ${X3 + W3 + 30} ${BOT - 3 * U} ${X3 + W3 + 32} ${BOT - 40}`, { s: W, w: 5 }) + t(X3 + W3 + 18, BOT - 20, "ざばー", 12, { f: BLU }); }
    // 名前と水の量
    s += t(X5 + W5 / 2, 218, "5Lの容器", 12, { f: GRY }) + t(X3 + W3 / 2, 218, "3Lの容器", 12, { f: GRY });
    s += t(X5 + W5 / 2, 244, Math.round(a) + "L", 24, { f: done ? GRN : "currentColor" }) + t(X3 + W3 / 2, 244, Math.round(b) + "L", 24);
    // いま何をしているか
    s += t(170, 262, done ? "5Lの容器にちょうど4L! 6回で完成" : op[4], 13, { f: done ? GRN : BLU });
    s += t(334, 14, `操作 ${done ? N : idx + 1} / ${N}`, 12, { a: "end", f: GRY });
    return `<svg viewBox="0 0 340 272">${s}</svg>`;
  };
  return { svg, dur: 22, frac: N / (N + 1) };
})();

FIGANIM["ハノイの塔"] = (() => {
  const NN = 4, moves = [], hs = (n, a, b, c) => { if (!n) return; hs(n - 1, a, c, b); moves.push([n - 1, a, b]); hs(n - 1, c, b, a); }; hs(NN, 0, 2, 1);
  const M = moves.length, SEG = 1 / (M + 1), PX = [60, 170, 280], BASE = 206, H = 20, YT = 56;
  const w = i => 34 + i * 20, col = ["#ffb3a7", "#f2c14e", "#9fd8a0", "#8fc4ff"];
  const cl = x => Math.max(0, Math.min(1, x)), ez = x => x * x * (3 - 2 * x);
  const disc = (x, y, i) => r(x - w(i) / 2, y, w(i), H - 3, { f: col[i], s: "currentColor", w: 2.5, rx: 7 });
  const svg = tt => {
    tt = cl(tt); const done = tt >= M * SEG - 1e-9, m = done ? M : Math.floor(tt / SEG), p = done ? 0 : (tt - m * SEG) / SEG;
    const pegs = [[3, 2, 1, 0], [], []]; for (let k = 0; k < m; k++) { const [d, f, g] = moves[k]; pegs[f].pop(); pegs[g].push(d); }
    let mv = "";
    if (!done) { const [d, f, g] = moves[m]; pegs[f].pop(); const ya = BASE - (pegs[f].length + 1) * H, yb = BASE - (pegs[g].length + 1) * H, x0 = PX[f], x1 = PX[g];
      let x = x0, y = ya; if (p < 0.25) y = ya + (YT - ya) * ez(p / 0.25); else if (p < 0.75) { y = YT; x = x0 + (x1 - x0) * ez((p - 0.25) / 0.5); } else { x = x1; y = YT + (yb - YT) * ez((p - 0.75) / 0.25); }
      mv = disc(x, y, d); }
    let s = r(14, BASE, 312, 9, { f: "currentColor", s: "none", rx: 4 }) + PX.map(x => r(x - 4, 70, 8, BASE - 70, { f: "currentColor", s: "none", rx: 3 })).join("");
    pegs.forEach((st, k) => st.forEach((d, j) => { s += disc(PX[k], BASE - (j + 1) * H, d); })); s += mv;
    s += t(170, 232, done ? "4枚を移し終えた! 15回で完成" : `${m + 1}回目:${moves[m][0] + 1}番目に小さい円盤を動かす`, 13, { f: done ? GRN : BLU });
    s += t(334, 14, `${done ? M : m + 1} / ${M} 回`, 12, { a: "end", f: GRY }) + t(14, 14, "1回に1枚。小さい円盤の上に大きい円盤は×", 10, { a: "start", f: GRY });
    return `<svg viewBox="0 0 340 244">${s}</svg>`;
  };
  return { svg, dur: 26, frac: M / (M + 1) };
})();

// バラバラ熟語の解説図:各漢字を部品に分けた式
const decomp = (rows, ans) => {
  const n = rows.length, H = 40 + n * 50 + 34; let s = "";
  rows.forEach(([ch, ps], i) => {
    const y = 30 + i * 50, tw = ps.length > 3 ? 38 : 46, pt = tw + 16, w = ps.length * tw + (ps.length - 1) * 16, x0 = 150 - w / 2 - 6;
    ps.forEach((p, k) => { const x = x0 + k * pt; s += r(x, y, tw, 42, { f: "var(--card)", rx: 9 }) + t(x + tw / 2, y + 31, p, ps.length > 3 ? 25 : 28); if (k < ps.length - 1) s += t(x + tw + 8, y + 29, "+", 20, { f: GRY }); });
    s += t(x0 + w + 20, y + 28, "→", 20, { f: GRY }) + r(x0 + w + 40, y - 2, 46, 46, { f: YEL, s: "currentColor", w: 3, rx: 9 }) + t(x0 + w + 63, y + 33, ch, 32);
  });
  s += t(170, H - 10, "ならべて「" + ans + "」", 18, { f: GRN });
  return V(H, s);
};

F["バラバラ熟語2"] = [decomp([["平", ["一", "ハ", "十"]], ["和", ["ノ", "木", "口"]]], "平和")];
F["バラバラ熟語3"] = [decomp([["時", ["日", "十", "一", "寸"]], ["計", ["言", "十"]]], "時計")];
F["バラバラ熟語4"] = [decomp([["全", ["人", "王"]], ["日", ["口", "一"]], ["本", ["木", "一"]]], "全日本")];
F["バラバラ熟語5"] = [decomp([["一", ["一"]], ["日", ["口", "一"]], ["千", ["ノ", "十"]], ["秋", ["ノ", "木", "火"]]], "一日千秋")];
F["バラバラ熟語6"] = [decomp([["四", ["口", "ハ"]], ["六", ["六"]], ["時", ["日", "十", "一", "寸"]], ["中", ["中"]]], "四六時中")];
F["バラバラ熟語1"] = [decomp([["天", ["一", "大"]], ["下", ["一", "ト"]], ["一", ["一"]], ["品", ["口", "口", "口"]]], "天下一品")];
F["バラバラ熟語7"] = [decomp([["日", ["口", "一"]], ["日", ["口", "一"]], ["是", ["是"]], ["好", ["女", "子"]], ["日", ["口", "一"]]], "日日是好日")];

F["バラバラ熟語8"] = [decomp([["協", ["十", "力", "力", "力"]], ["力", ["力"]]], "協力")];
F["バラバラ熟語9"] = [decomp([["好", ["女", "子"]], ["奇", ["大", "可"]], ["心", ["心"]]], "好奇心")];
F["バラバラ熟語10"] = [decomp([["合", ["人", "一", "口"]], ["唱", ["口", "日", "日"]]], "合唱")];
F["バラバラ熟語11"] = [decomp([["炎", ["火", "火"]], ["天", ["一", "大"]], ["下", ["一", "ト"]]], "炎天下")];
F["バラバラ熟語12"] = [decomp([["公", ["ハ", "ム"]], ["明", ["日", "月"]], ["正", ["一", "止"]], ["大", ["大"]]], "公明正大")];
F["平行線とジグザグ"] = [V(200, l(50, 40, 300, 40, { w: 4 }) + l(50, 160, 300, 160, { w: 4 }) + l(50, 100, 300, 100, { s: GRN, w: 3, d: "7 6" }) + pl([[126, 40], [230, 100], [170, 160]], { s: BLU, w: 4 }) + t(184, 60, "30°", 16) + t(216, 150, "45°", 16) + t(180, 94, "30°", 16, { f: RED }) + t(180, 122, "45°", 16, { f: RED }) + t(170, 190, "30°+45°=75°", 16, { f: GRN }))];
F["四分円の中の長方形"] = [V(210, pa("M80 185V25A160 160 0 0 1 240 185Z", { f: "var(--card)", w: 4 }) + r(80, 89, 128, 96, { f: "#f2c14e66", rx: 0 }) + l(80, 89, 208, 185, { s: RED, w: 4 }) + l(80, 185, 208, 89, { s: GRN, w: 5 }) + t(168, 204, "緑の線は半径 = 10cm", 14, { f: GRN }))];
F["3つのスイッチ"] = [V(150, [["光っている", "2つ目", YEL], ["消えていて あたたかい", "1つ目", "#ffb3a7"], ["消えていて 冷たい", "3つ目", "#cfe3f7"]].map(([a, b, col], i) => r(14, 8 + i * 46, 200, 38, { f: col, rx: 9 }) + t(114, 33 + i * 46, a, 15, { f: "#2a1520" }) + t(232, 34 + i * 46, "→", 18, { f: GRY }) + t(288, 34 + i * 46, b, 18, { f: GRN })).join(""))];

/*END*/
// タイトルで問題にひもづける
const P = window.PUZZLES || [];
const miss = Object.keys(F).filter(k => !P.some(p => (p.key || p.title) === k));
if (miss.length) console.warn("figs.js: 見つからない問題:", miss);
P.forEach(p => { const k = p.key || p.title; if (F[k]) p.expFig = F[k]; });
})();
