// モカ(ロボット版・高画質)。viewBox 400x400。mood: normal / happy / think / puzzled / surprise / wink / talk
// t(秒)を渡すと、まばたき・口パク・アンテナの点滅をする(動画用)
window.MOKA_HD = function (mood = "normal", t = 1, opt = {}) {
  const HEAD = !!opt.head; // true なら頭だけ(顔アップ用)
  const INK = "#22324a", GLOW = "#7ff3ff", PINK = "#ff8fb1";
  const id = "r" + Math.random().toString(36).slice(2, 7);
  const blink = (t % 3.4) < 0.12 && mood !== "happy" && mood !== "wink";
  const L = [158, 160], R = [242, 160];

  // 画面の中の顔パーツ(光る線)
  const glow = (d, w = 9) => `<path d="${d}" fill="none" stroke="${GLOW}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}gl)"/>`;
  const eyeLine = (cx, cy) => glow(`M${cx - 18} ${cy + 2} H${cx + 18}`);
  const eyeOpen = (cx, cy) => blink ? eyeLine(cx, cy) : `
    <g filter="url(#${id}gl)"><rect x="${cx - 15}" y="${cy - 24}" width="30" height="46" rx="15" fill="${GLOW}"/></g>
    <ellipse cx="${cx + 5}" cy="${cy - 11}" rx="6" ry="8" fill="#fff"/>`;
  const eyeHappy = (cx, cy) => glow(`M${cx - 19} ${cy + 8} Q${cx} ${cy - 22} ${cx + 19} ${cy + 8}`, 10);
  const eyeWink = (cx, cy) => glow(`M${cx - 19} ${cy + 2} L${cx + 13} ${cy - 6} M${cx - 19} ${cy + 2} L${cx + 13} ${cy + 11}`, 9);
  const eyeWide = (cx, cy) => blink ? eyeLine(cx, cy) : `
    <circle cx="${cx}" cy="${cy}" r="25" fill="none" stroke="${GLOW}" stroke-width="7" filter="url(#${id}gl)"/>
    <circle cx="${cx}" cy="${cy}" r="10" fill="${GLOW}" filter="url(#${id}gl)"/>`;
  const smile = glow(`M180 202 Q200 220 220 202`, 8);
  const cheeks = `<ellipse cx="124" cy="196" rx="15" ry="9" fill="${PINK}" opacity=".7"/><ellipse cx="276" cy="196" rx="15" ry="9" fill="${PINK}" opacity=".7"/>`;
  const spark = (x, y, s) => `<path d="M${x} ${y - s} Q${x + s * .18} ${y - s * .18} ${x + s} ${y} Q${x + s * .18} ${y + s * .18} ${x} ${y + s} Q${x - s * .18} ${y + s * .18} ${x - s} ${y} Q${x - s * .18} ${y - s * .18} ${x} ${y - s}Z" fill="#ffd54a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;

  let eyes, mouth, extra = "", arms = ["down", "down"], bulb = "#ffd54a";
  switch (mood) {
    case "happy":
      eyes = eyeHappy(...L) + eyeHappy(...R);
      mouth = `<path d="M178 198 Q200 200 222 198 Q220 226 200 228 Q180 226 178 198Z" fill="${GLOW}" filter="url(#${id}gl)"/><path d="M188 216 Q200 210 212 216 Q206 225 200 225 Q194 225 188 216Z" fill="${PINK}"/>`;
      extra = spark(334, 70, 18) + spark(66, 92, 13) + spark(350, 136, 9);
      arms = ["up", "up"];
      break;
    case "think":
      eyes = `<g transform="translate(6 -6)">${eyeOpen(...L)}${eyeOpen(...R)}</g>`;
      mouth = glow(`M184 210 Q192 204 200 210 T216 210`, 7);
      arms = ["down", "chin"];
      break;
    case "puzzled": {
      // 考えている顔(🤔):片方のまゆを上げ、目は斜め上を見る、口は少しななめの一文字、あごに手
      const brow = d => glow(d, 7);
      const look = (cx, cy) => blink ? eyeLine(cx, cy) : `<g filter="url(#${id}gl)"><rect x="${cx - 14}" y="${cy - 22}" width="28" height="40" rx="14" fill="${GLOW}"/></g><ellipse cx="${cx + 7}" cy="${cy - 13}" rx="6" ry="7" fill="#fff"/>`;
      eyes = brow("M138 130 Q157 114 178 124") + brow("M226 122 L260 120")
        + look(L[0] + 4, L[1] - 4) + look(R[0] + 4, R[1] - 2);
      mouth = glow(`M186 214 L218 208`, 7);
      arms = ["down", "chin"];
      break;
    }
    case "surprise":
      eyes = eyeWide(...L) + eyeWide(...R);
      mouth = `<ellipse cx="200" cy="212" rx="11" ry="13" fill="none" stroke="${GLOW}" stroke-width="7" filter="url(#${id}gl)"/>`;
      extra = `<path d="M34 120 l-20 -8 M38 96 l-16 -16 M366 120 l20 -8 M362 96 l16 -16" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
      arms = ["up", "up"];
      bulb = "#ff7a7a";
      break;
    case "wink":
      eyes = eyeOpen(...L) + eyeWink(...R);
      mouth = smile;
      extra = spark(330, 96, 13);
      arms = ["down", "wave"];
      break;
    case "talk": {
      const o = 4 + 12 * Math.abs(Math.sin(t * 13));
      eyes = eyeOpen(...L) + eyeOpen(...R);
      mouth = `<rect x="${200 - 16}" y="${206 - o / 2}" width="32" height="${o + 6}" rx="${(o + 6) / 2}" fill="${GLOW}" filter="url(#${id}gl)"/>`;
      break;
    }
    default:
      eyes = eyeOpen(...L) + eyeOpen(...R);
      mouth = smile;
  }

  // 腕(肩から手先まで)
  const ARM = {
    down: s => [s * 70, 50],
    up: s => [s * 78, -58],
    chin: s => [s * -22, -36],
    wave: s => [s * 76, -82],
  };
  const arm = (side, kind) => {
    const s = side === "L" ? -1 : 1, sx = 200 + s * 60, sy = 292;
    const [dx, dy] = ARM[kind](s), ex = sx + dx, ey = sy + dy;
    const mx = sx + dx * .5 + s * (kind === "down" ? 8 : 14), my = sy + dy * .5 + (kind === "down" ? -6 : 10);
    const d = `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`;
    const wv = kind === "wave" ? `<path d="M${ex + 22} ${ey - 26} q10 8 6 20 M${ex + 34} ${ey - 34} q14 12 8 30" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` : "";
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="#c7d6e4" stroke-width="16" stroke-linecap="round"/>
      <circle cx="${ex}" cy="${ey}" r="19" fill="url(#${id}acc)" stroke="${INK}" stroke-width="5"/>
      <circle cx="${ex - 5}" cy="${ey - 6}" r="5" fill="#fff" opacity=".7"/>${wv}`;
  };
  const front = k => k === "chin" || k === "wave";
  const back = arms.map((k, i) => front(k) ? "" : arm(i ? "R" : "L", k)).join("");
  const fore = arms.map((k, i) => front(k) ? arm(i ? "R" : "L", k) : "").join("");
  // アンテナ:ふだんは丸い電球。悩んでいる時は電球を「?」の点に、驚き・うれしい時は「!」の点にする
  const antennaKind = (mood === "think" || mood === "puzzled") ? "q" : (mood === "surprise" || mood === "happy") ? "ex" : "bulb";
  const bulbAt = (cy, r) => `<circle cx="200" cy="${cy}" r="${r + 2}" fill="${bulb}" opacity="${.35 * lit}"/>
    <circle cx="200" cy="${cy}" r="${r}" fill="url(#${id}bulb)" stroke="${INK}" stroke-width="5"/>
    <circle cx="${200 - r * .3}" cy="${cy - r * .3}" r="${r * .3}" fill="#fff"/>`;
  const stroke2 = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="${bulb}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  let antenna;
  const lit = mood === "talk" ? .55 + .45 * Math.abs(Math.sin(t * 5)) : 1;

  // ふだんのアンテナ(棒+電球)はそのまま。上に「?」「!」の記号を浮かべる(電球が記号の点になる)
  antenna = `<path d="M200 72 V36" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` + bulbAt(30, 13);
  if (antennaKind === "q") antenna += stroke2("M181 -28 C181 -52 219 -52 219 -30 C219 -16 200 -14 200 1");
  else if (antennaKind === "ex") antenna += `<path d="M183 -25 Q183 -46 200 -46 Q217 -46 217 -25 L206 3 Q200 11 194 3 Z" fill="url(#${id}bulb)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M192 -31 Q193 -39 200 -40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -60 460 460" role="img" aria-label="ロボットのモカ">
  <defs>
    <linearGradient id="${id}body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef4fa"/><stop offset="1" stop-color="#d3e1ee"/></linearGradient>
    <linearGradient id="${id}scr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4766"/><stop offset="1" stop-color="#16263b"/></linearGradient>
    <radialGradient id="${id}acc" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffc09a"/><stop offset="1" stop-color="#ff8a5c"/></radialGradient>
    <radialGradient id="${id}bulb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="${bulb}"/></radialGradient>
    <filter id="${id}gl" filterUnits="userSpaceOnUse" x="-100" y="-120" width="600" height="600"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  ${HEAD ? "" : `<ellipse cx="200" cy="384" rx="92" ry="11" fill="#0b3954" opacity=".14"/>`}
  ${HEAD ? "" : back}
  ${HEAD ? "" : `  <!-- からだ -->
  <ellipse cx="166" cy="366" rx="26" ry="16" fill="url(#${id}acc)" stroke="${INK}" stroke-width="5"/>
  <ellipse cx="234" cy="366" rx="26" ry="16" fill="url(#${id}acc)" stroke="${INK}" stroke-width="5"/>
  <rect x="134" y="250" width="132" height="116" rx="50" fill="url(#${id}body)" stroke="${INK}" stroke-width="6"/>
  <circle cx="200" cy="314" r="20" fill="#fff" stroke="${INK}" stroke-width="5"/>
  <path d="M200 326 l-11 -11 a7 7 0 0 1 11 -9 a7 7 0 0 1 11 9z" fill="#ff7aa2"/>`}
  <!-- アンテナ -->
  ${antenna}
  <!-- 耳 -->
  <rect x="38" y="132" width="40" height="64" rx="18" fill="url(#${id}acc)" stroke="${INK}" stroke-width="6"/>
  <rect x="322" y="132" width="40" height="64" rx="18" fill="url(#${id}acc)" stroke="${INK}" stroke-width="6"/>
  <!-- 頭 -->
  <rect x="64" y="66" width="272" height="204" rx="78" fill="url(#${id}body)" stroke="${INK}" stroke-width="7"/>
  <path d="M110 92 Q150 76 196 78" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>
  <rect x="96" y="98" width="208" height="146" rx="56" fill="url(#${id}scr)" stroke="${INK}" stroke-width="5"/>
  <path d="M122 114 Q160 104 196 106" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".18"/>
  ${cheeks}
  ${eyes}
  ${mouth}
  ${HEAD && !arms.includes("chin") ? "" : fore}
  ${extra}
</svg>`;
};

window.CHARA = (mood = "normal", t = 1) => window.MOKA_HD(mood, t);
