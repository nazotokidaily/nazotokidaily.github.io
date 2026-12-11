// 問題データ。ここに問題を追加すると、サイト用・ショート動画・まとめ動画すべてに使えます。
//   genre: ジャンル(論理/合体漢字/法則/暗号/図形/熟語/ひらめき など)
//   hints: ヒント3つ(動画では1つ目を使用)
//   ok:    正解として受け付ける表記(サイト用)
//   exp:   短い解説(ショート動画・答え表示用)
//   steps: まとめ動画の解説(キャラクターが1つずつ話します)
//   svg:   イラスト(viewBox 340x200。色は currentColor / var(--card) / #f2c14e)
window.SETTINGS = {
  brand: "毎日ナゾ解き",
  site: "毎日1問、サイトで挑戦中",
  siteUrl: "https://0021ohfuchi.github.io/nazotoki_daily/",        // サイトを公開したアドレス(例: "https://example.com/")。シェア文に問題のURLが入る。空なら今開いているアドレスを使う
  xUrl: "https://x.com/nazotoki_daily",                    // XアカウントのURL。「サイトについて」のお問い合わせに表示
  youtubeUrl: "https://www.youtube.com/@nazotoki_daily",   // YouTubeチャンネルのURL
  tiktokUrl: "https://www.tiktok.com/@mainichinazotoki",   // TikTokアカウントのURL
  email: "mainichinazotoki@gmail.com",   // お問い合わせ用のメールアドレス
  character: "ロボットのモカ",
  showAnswer: true,   // false にするとショート動画は答えを出さず「答えはサイトで」で終わる
  longThink: 15,      // まとめ動画の考える時間(秒)
  launchDate: "2027-01-01", // サイトの公開日。この日より前は問題が表示されない
  showAll: false,           // true のあいだは公開日に関係なく全問を表示(確認用)。本番前に false にもどす
  previewHash: "8bb4619b3f654227c04f6944ae5d79d800b08d28b020d6279674c71c3a115a13", // 運営者用プレビューの合言葉のハッシュ。?preview=合言葉 で開くと、その端末だけ未公開の問題も見られる
  launchCount: 21,          // 公開日に出ている問題数。入門1〜入門20(20問)は初期解放、21問目(毎日の問題の第1問)が1月1日の「今日の問題」。翌日から1日1問ずつ増える
  // 追加問題(有料パック)。いまは使わない。再開する時は { file: "premium/pack1.enc.json", buyUrl: "..." } を入れる
  packs: [],
  // 過去問の有料化。start が null のあいだは全問無料
  paywall: {
    start: null,        // 有料化を始める日(例 "2027-03-01")。その日より前はページに予告だけ出る
    freeDays: 7,        // 公開から何日間は無料か(今日の問題をふくむ)
    freeIntro: 20,      // 最初の◯問(入門問題)はずっと無料
    price: "月300円",   // 表示用の値段
    buyUrl: "",         // 過去問パスの購入ページ(Stripeの支払いリンクやBOOTHなど)
    codeHash: ""        // 過去問パスのコードのハッシュ(make_pass_code.mjs で作る)
  }
};


// ===== 操作する問題の描画(サイトと動画で共通) =====
window.NAZO = (() => {
  const DIG = {0:"abcdef",1:"bc",2:"abdeg",3:"abcdg",4:"bcfg",5:"acdfg",6:"acdefg",7:"abc",8:"abcdefg",9:"abcdfg"};
  const PAT = Object.fromEntries(Object.entries(DIG).map(([k, v]) => [[...v].sort().join(""), k]));
  // マッチ棒の式 → セル(数字 d / 演算子 o / イコール e)
  const cells = expr => [...expr].map(ch => /\d/.test(ch) ? { k: "d", on: [...DIG[ch]] } : ch === "+" ? { k: "o", on: ["h", "v"] } : ch === "-" ? { k: "o", on: ["h"] } : { k: "e", on: ["u", "l"] });
  const SL = { d: "abcdefg", o: "hv", e: "ul" }, CW = { d: 64, o: 48, e: 48 };
  function geom(cs) {  // 各スロットの線分
    let x = 0; const out = [];
    cs.forEach((c, i) => {
      const L = (id, x1, y1, x2, y2) => out.push({ id: i + id, cell: i, s: id, x1, y1, x2, y2 });
      if (c.k === "d") { L("a", x + 12, 6, x + 52, 6); L("b", x + 56, 10, x + 56, 50); L("c", x + 56, 62, x + 56, 102); L("d", x + 12, 106, x + 52, 106); L("e", x + 8, 62, x + 8, 102); L("f", x + 8, 10, x + 8, 50); L("g", x + 12, 56, x + 52, 56); }
      else if (c.k === "o") { L("h", x + 6, 56, x + 42, 56); L("v", x + 24, 38, x + 24, 74); }
      else { L("u", x + 6, 44, x + 42, 44); L("l", x + 6, 68, x + 42, 68); }
      x += CW[c.k];
    });
    return { segs: out, w: x };
  }
  const stick = (g, cls = "") => {const dx = g.x2 - g.x1, dy = g.y2 - g.y1;
    return `<g class="stk ${cls}"><line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="#7a4a1c" stroke-width="9" stroke-linecap="round"/><line x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}" stroke="#f0c27a" stroke-width="6" stroke-linecap="round"/><circle cx="${g.x2}" cy="${g.y2}" r="5.5" fill="#e0483e" stroke="#7a2a1c" stroke-width="1.5"/></g>`;};
  // 静止画(動画・答え表示用)
  function matchSvg(expr) {
    const cs = cells(expr), G = geom(cs);
    const on = new Set(cs.flatMap((c, i) => c.on.map(id => i + id)));
    const pad = 14;
    return `<svg viewBox="${-pad} ${-pad} ${G.w + pad * 2} ${112 + pad * 2}">${G.segs.filter(g => on.has(g.id)).map(g => stick(g)).join("")}</svg>`;
  }
  function decode(cs) {
    let s = "";
    for (const c of cs) {
      const k = [...c.on].sort().join("");
      if (c.k === "d") { if (!k) continue; if (!(k in PAT)) return null; s += PAT[k]; }
      else if (c.k === "o") { if (k === "hv") s += "+"; else if (k === "h") s += "-"; else return null; }
      else { if (k === "lu") s += "="; else if (k.length === 1) s += "-"; else return null; }
    }
    return s;
  }
  function valid(s) {
    if (!s || (s.match(/=/g) || []).length !== 1) return false;
    const [L, R] = s.split("=");
    const ok = t => /^\d+([+-]\d+)*$/.test(t) && !t.split(/[+-]/).some(n => n.length > 1 && n[0] === "0");
    if (!ok(L) || !ok(R)) return false;
    const ev = t => t.match(/[+-]?\d+/g).reduce((a, n) => a + Number(n), 0);
    return ev(L) === ev(R);
  }
  // 時計:ふちの数字の間(gap g = 数字gとg+1の間)
  const ang = n => (90 - 30 * n) * Math.PI / 180;
  const NUM = n => ({ x: 170 + Math.cos(ang(n)) * 72, y: 100 - Math.sin(ang(n)) * 72 });
  const GAP = g => ({ x: 170 + Math.cos(ang(g + 0.5)) * 92, y: 100 - Math.sin(ang(g + 0.5)) * 92 });
  function clockSvg(lines = [], extra = "") {
    return `<svg viewBox="0 0 340 200"><circle cx="170" cy="100" r="92" fill="var(--card)" stroke="currentColor" stroke-width="5"/>${
      Array.from({ length: 12 }, (_, k) => { const n = k + 1, p = NUM(n); return `<text x="${p.x}" y="${p.y + 8}" text-anchor="middle" font-size="22" font-weight="900" fill="currentColor">${n}</text>`; }).join("")}${
      lines.map(([a, b]) => { const p = GAP(a), q = GAP(b); return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#ff5e3a" stroke-width="5" stroke-linecap="round"/>`; }).join("")}${extra}</svg>`;
  }
  function clockCheck(lines, target) {
    if (lines.length !== 2) return false;
    const side = ([a, b], p) => { const A = GAP(a), B = GAP(b); return (B.x - A.x) * (p.y - A.y) - (B.y - A.y) * (p.x - A.x) > 0; };
    const reg = {};
    for (let n = 1; n <= 12; n++) { const p = NUM(n), k = lines.map(l => side(l, p)).join(); (reg[k] = reg[k] || []).push(n); }
    const r = Object.values(reg);
    return r.length === 3 && r.every(v => v.reduce((a, b) => a + b, 0) === target);
  }
  function cardsSvg(cards, sel = []) {
    const w = 64, gap = 14, x0 = (340 - (cards.length * w + (cards.length - 1) * gap)) / 2;
    return `<svg viewBox="0 0 340 200">${cards.map((c, i) => { const x = x0 + i * (w + gap), on = sel.includes(c);
      return `<rect x="${x}" y="44" width="${w}" height="96" rx="10" fill="${on ? "#f2c14e" : "var(--card)"}" stroke="currentColor" stroke-width="4"/><text x="${x + w / 2}" y="108" text-anchor="middle" font-size="38" font-weight="900" fill="currentColor">${c}</text>`; }).join("")}</svg>`;
  }
  return { cells, geom, stick, matchSvg, decode, valid, GAP, NUM, clockSvg, clockCheck, cardsSvg };
})();

{
const T=(x,y,s,size=20,o={})=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w||900}" text-anchor="${o.a||'middle'}" fill="${o.f||'currentColor'}">${s}</text>`;
const BOX=(x,y,w,h,f='var(--card)',sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="currentColor" stroke-width="${sw}"/>`;
const ARW=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=10;return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-0.5)} ${y2-h*Math.sin(a-0.5)} L${x2-h*Math.cos(a+0.5)} ${y2-h*Math.sin(a+0.5)}Z" fill="currentColor"/>`};
const SVG=s=>`<svg viewBox="0 0 340 200">${s}</svg>`;

window.PUZZLES = [
{no:"入門3",genre:"論理",level:2,title:"ケーキを食べたのは?",
 q:"A・B・Cの3人のうち、1人だけがケーキを食べました。Aは「Bが食べた」、Bは「ぼくは食べてない」、Cは「ぼくは食べてない」と言っています。本当のことを言っているのは1人だけ。食べたのは誰?",
 hints:["1人ずつ「この人が食べた」と仮定してみよう。","Aが食べたとすると、本当のことを言っているのは何人?","本当のことを言う人が1人になるのは、1通りだけです。"],
 ok:["c","cくん","しー"],ans:"C",
 exp:"Cが食べたときだけ、本当のことを言っているのがBの1人になります。",
 steps:["1人ずつ「この人が食べた」と仮定して、本当のことを言っている人数を数えてみよう。","Aが食べたとすると、BとCの「食べてない」が両方本当。本当が2人だからダメ。","Bが食べたとすると、Aの「Bが食べた」とCの「食べてない」が本当。これも2人でダメ。","Cが食べたとすると、本当なのはBだけ。条件にぴったり合うから、食べたのはCだね。"],
 svg:SVG([["A","Bが食べた"],["B","食べてない"],["C","食べてない"]].map(([n,s],i)=>{const x=60+i*110;return`<circle cx="${x}" cy="150" r="30" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(x,161,n,30)}<rect x="${x-50}" y="40" width="100" height="44" rx="14" fill="var(--card)" stroke="currentColor" stroke-width="3"/><path d="M${x-8} 83 L${x} 100 L${x+8} 83Z" fill="var(--card)" stroke="currentColor" stroke-width="3"/><rect x="${x-9}" y="80" width="18" height="5" fill="var(--card)"/>${T(x,69,s,15)}`}).join('')+`<ellipse cx="170" cy="30" rx="34" ry="6" fill="var(--card)" stroke="currentColor" stroke-width="3"/><path d="M152 28 V10 Q170 2 188 10 V28Z" fill="#fff3d6" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M152 12 Q161 18 170 12 Q179 18 188 12" fill="none" stroke="#ff8fa3" stroke-width="4"/><circle cx="170" cy="4" r="5" fill="#ff4d6a" stroke="currentColor" stroke-width="2"/>`)},

{no:"入門4",genre:"法則",level:2,title:"数字の正体",
 q:"ある法則があります。\n8→2、6→1、1→0、9→1\nでは、868→?",
 hints:["計算ではなく、数字の「形」に注目しよう。","8には丸い穴が2つ、6と9には1つあります。","868の穴の数を全部数えると…?"],
 ok:["5","五","5個","5つ"],ans:"5",
 exp:"数字の中にある「穴」の数です。8は2つ、6は1つなので、2+1+2=5。",
 steps:["8→2、1→0…。計算で考えると、なかなかうまくいかないね。","数字の形を見てみよう。8には丸い穴が2つ、6と9には1つ、1には穴がない。","つまり、数字の中の穴の数を答えていたんだ。","868は、8が2つと6が1つ。2+1+2で、答えは5。"],
 svg:SVG([["8","2"],["6","1"],["1","0"],["9","1"]].map(([a,b],i)=>{const x=14+(i%2)*162,y=10+Math.floor(i/2)*58;return BOX(x,y,56,46,'var(--card)',3)+T(x+28,y+35,a,30)+ARW(x+64,y+23,x+92,y+23)+T(x+118,y+35,b,30)}).join('')+`${BOX(80,134,96,52,'var(--card)',3)}${T(128,172,"868",30)}${ARW(186,160,214,160)}${BOX(222,134,52,52,'#f2c14e',3)}${T(248,172,"?",30)}`)},

{no:"入門5",genre:"暗号",level:2,title:"数字の手紙",
 q:"「11・21」は「あか」を表す暗号です。では「33・12・21」は何を表している?",
 hints:["2けたの数字1つが、ひらがな1文字です。","十の位は五十音の「行」、一の位はその行の何番目かを表しています。","3は「さ行」。33は「さ行」の3番目…"],
 ok:["すいか","スイカ","西瓜"],ans:"すいか",
 exp:"十の位が行(あ行=1、か行=2…)、一の位がその行の何番目か。33は「す」、12は「い」、21は「か」で「すいか」。",
 steps:["2けたの数字が2つで「あか」。数字1つがひらがな1文字だね。","「11」が「あ」、「21」が「か」。十の位は行、一の位はその行の何番目かを表している。","33はさ行の3番目で「す」。12はあ行の2番目で「い」。21は「か」。","つなげると「すいか」。夏においしいくだものが答えだよ。"],
 svg:SVG(`<rect x="20" y="16" width="300" height="168" rx="16" fill="var(--card)" stroke="currentColor" stroke-width="4"/><path d="M20 30 L170 110 L320 30" fill="none" stroke="currentColor" stroke-width="3" opacity=".35"/>${T(110,78,"11・21",30)}${ARW(186,68,214,68)}${T(262,80,"あか",30)}${T(110,150,"33・12・21",26)}${ARW(196,140,224,140)}<circle cx="262" cy="140" r="24" fill="#f2c14e" stroke="currentColor" stroke-width="3"/>${T(262,151,"?",28)}`)},

{no:"入門6",genre:"ひらめき",level:2,title:"ふえるスライム",
 q:"1日で量が2倍にふえるスライムがいます。水そうがいっぱいになるのに10日かかりました。水そうの半分までふえたのは何日目?",
 hints:["5日目…ではありません。","1日で2倍になるということは、いっぱいになる前の日は…?","10日目にいっぱいなら、その1日前は半分です。"],
 ok:["9","9日","9日目","九日目","9日め"],ans:"9日目",
 exp:"1日で2倍になるので、いっぱいになった10日目の1日前、9日目にちょうど半分です。",
 steps:["「10日の半分だから5日目」…と考えたくなるけど、ちょっと待って。","スライムは1日で2倍。つまり、前の日は今日の半分の量だったということ。","10日目にいっぱいなら、その前の日の9日目は、ちょうど半分。","答えは9日目。2倍ずつふえると、最後の1日で一気にふえるんだね。"],
 svg:SVG(`<rect x="40" y="40" width="110" height="140" rx="8" fill="var(--card)" stroke="currentColor" stroke-width="4"/><path d="M44 60 q14 -10 26 0 t26 0 t26 0 t24 0 V176 H44Z" fill="#8fe39a" stroke="currentColor" stroke-width="3"/>${T(95,30,"10日目",18)}<rect x="190" y="40" width="110" height="140" rx="8" fill="var(--card)" stroke="currentColor" stroke-width="4"/><path d="M194 118 q14 -10 26 0 t26 0 t26 0 t24 0 V176 H194Z" fill="#8fe39a" stroke="currentColor" stroke-width="3"/><line x1="186" y1="110" x2="304" y2="110" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>${T(245,30,"?日目",18)}<circle cx="80" cy="120" r="4" fill="currentColor"/><circle cx="104" cy="120" r="4" fill="currentColor"/><circle cx="232" cy="150" r="4" fill="currentColor"/><circle cx="256" cy="150" r="4" fill="currentColor"/>`)}
];
}


// ===== 難しめの問題(入門5〜入門10) =====
{
const T=(x,y,s,size=20,o={})=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w||900}" text-anchor="${o.a||'middle'}" fill="${o.f||'currentColor'}">${s}</text>`;
const SVG=s=>`<svg viewBox="0 0 340 200">${s}</svg>`;
const N=window.NAZO;
// ラングレーの角度の図(実際の角度で計算)
const lang=(()=>{const k=Math.tan(80*Math.PI/180)/2,s=64,X=x=>130+s*x*1.25,Y=y=>192-s*y;
  const A=[.5,2*k/2*1],B=[0,0],C=[1,0];A[1]=k;
  const ray=(P,a,Q1,Q2)=>{const dx=Math.cos(a*Math.PI/180),dy=Math.sin(a*Math.PI/180),ex=Q2[0]-Q1[0],ey=Q2[1]-Q1[1],den=dx*ey-dy*ex,t=((Q1[0]-P[0])*ey-(Q1[1]-P[1])*ex)/den;return[P[0]+t*dx,P[1]+t*dy]};
  const D=ray(B,60,C,A),E=ray(C,130,B,A),p=q=>`${X(q[0])} ${Y(q[1])}`;
  return SVG(`<path d="M${p(A)} L${p(B)} L${p(C)}Z" fill="var(--card)" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/><path d="M${p(B)} L${p(D)} M${p(C)} L${p(E)}" stroke="currentColor" stroke-width="2.5"/><path d="M${p(E)} L${p(D)}" stroke="#ff5e3a" stroke-width="3"/>`+
   T(X(A[0]),Y(A[1])-4,"A",15)+T(X(B[0])-10,Y(B[1])+4,"B",15)+T(X(C[0])+10,Y(C[1])+4,"C",15)+T(X(D[0])+11,Y(D[1])+4,"D",15)+T(X(E[0])-11,Y(E[1])+4,"E",15)+
   T(X(A[0])+22,Y(A[1])+30,"20°",12,{a:"start"})+T(X(B[0])+28,Y(B[1])-6,"60°",12,{a:"start"})+T(X(C[0])-30,Y(C[1])-6,"50°",12,{a:"end"})+T(X(D[0])-14,Y(D[1])+6,"x",16,{f:"#ff5e3a"})+
   `<line x1="${X(A[0])}" y1="${Y(A[1])+18}" x2="${X(A[0])+20}" y2="${Y(A[1])+26}" stroke="currentColor" stroke-width="1"/>`)})();
// 誕生日の候補
const BD=[[3,[11,18,20]],[4,[12,17]],[9,[11,12,19]],[10,[19,20]]];
const bdSvg=SVG(BD.map(([m,ds],r)=>`${T(44,38+r*44,m+"月",20)}`+ds.map((d,c)=>{const x=86+c*76,y=16+r*44;return`<rect x="${x}" y="${y}" width="64" height="34" rx="9" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(x+32,y+25,d+"日",18)}`}).join("")).join(""));

window.PUZZLES.push(
{no:"入門7",genre:"マッチ棒",level:2,type:"match",expr:"6-5=9",k:1,sol:"8-5=3",
 title:"1本だけ動かせ",
 q:"マッチ棒を1本だけ動かして、正しい式にしてください。\n(マッチ棒をタップで持ち上げ、置きたい場所をタップ)",
 hints:["どの数字も、1本足したり取ったりすると別の数字に変わります。","右の「9」から1本取ると、別の数字になります。","左の「6」に1本足すと「8」になります。"],
 ok:[],ans:"8−5=3",
 exp:"「9」の左上の1本を「6」の右上に動かすと、8−5=3になります。",
 origin:"マッチ棒パズルは世界中で親しまれている定番パズル。この式は、答えが1通りだけになるものをプログラムで探して作りました。",
 steps:["まずは、1本足す・1本取ると数字がどう変わるかを考えよう。","「9」の左上の1本を取ると「3」になる。","その1本を「6」の右上に置くと「8」になる。","8−5=3。式が正しくなったね。動かせるのは1本だけ、というのがポイント。"],
 svg:N.matchSvg("6-5=9")},

{no:"入門10",genre:"マッチ棒",level:3,type:"match",expr:"8-4=8",k:2,sol:"9-9=0",
 title:"2本で大変身",
 q:"マッチ棒を2本動かして、正しい式にしてください。\n(マッチ棒をタップで持ち上げ、置きたい場所をタップ)",
 hints:["答えの式では、3つの数字がすべて変わります。","右の「8」のまん中の1本を取ると「0」になります。","「4」の上と下に1本ずつ足すと、何になる?"],
 ok:[],ans:"9−9=0",
 exp:"左の8の左下と、右の8のまん中を、4の上と下に動かすと 9−9=0 になります。",
 origin:"答えが1通りだけになる2本動かしの式を、プログラムで全部調べて選んだ問題です。",
 steps:["2本動かすと、数字は最大で4か所変わる。全部の数字を疑ってみよう。","左の「8」の左下を取ると「9」。右の「8」のまん中を取ると「0」。","取った2本を「4」の上と下に置くと、「4」が「9」に変身する。","9−9=0。3つの数字が全部変わる、気づきにくい答えだよ。"],
 svg:N.matchSvg("8-4=8")},

{no:"入門11",genre:"線を引く",level:3,type:"clock",target:26,sol:[[2,10],[4,8]],
 title:"時計を3つに",
 q:"時計の文字盤に、まっすぐな線を2本引いて3つの部分に分けます。それぞれの部分にある数字の合計が、すべて同じになるようにしてください。\n(数字と数字のあいだの点を2つタップすると線が引けます)",
 hints:["1から12までの合計は78。3つに分けると、1つあたりはいくつ?","1つあたり26です。2本の線は交わらなくても大丈夫。","2本の線は平行になります。「11・12・1・2」で26。"],
 ok:[],ans:"11・12・1・2/3・4・9・10/5・6・7・8",
 exp:"2本の平行な線で「11,12,1,2」「3,4,9,10」「5,6,7,8」に分けると、どれも合計26になります。",
 origin:"イギリスのパズル作家ヘンリー・デュードニー(1857〜1930)の時計パズルがもと。",
 steps:["1から12を全部足すと78。3つに同じ合計で分けるなら、1つは26だね。","上のほうで26を作ると、11+12+1+2=26。","下のほうでは、5+6+7+8=26。","残りの3,4,9,10も、足すと26。2本の線は平行になるんだ。"],
 svg:N.clockSvg()},

{no:"入門15",genre:"論理",level:4,type:"select",cards:["E","K","4","7"],sol:["E","7"],
 title:"4枚のカード",
 q:"4枚のカードがあり、どのカードも片面にアルファベット、もう片面に数字が書かれています。「母音(A,E,I,O,U)のカードの裏は、必ず偶数」というルールが守られているかを確かめるには、どのカードをめくればいい?\n(必要なカードをすべて選んでください)",
 hints:["ルールが破られるのは「母音の裏が奇数」のときだけです。","「4」の裏が子音でも、ルールは破られていません。","「7」の裏が母音だったら…?"],
 ok:[],ans:"Eと7",
 exp:"「E」の裏が奇数、または「7」の裏が母音ならルール違反。この2枚だけめくれば確かめられます。「4」はめくらなくてOK。",
 origin:"イギリスの心理学者ピーター・ウェイソンが1966年に考えた「ウェイソン選択課題」。正解できる人は1割ほどと言われる問題です。",
 steps:["ルールが破られるのは「表が母音」なのに「裏が奇数」の場合だけ。","「E」は母音だから、裏が奇数でないか確かめる必要がある。","「7」は奇数。裏が母音だったらルール違反だから、めくる必要がある。","「4」は偶数だから、裏が何でもルールは守られている。答えは「E」と「7」。"],
 svg:N.cardsSvg(["E","K","4","7"])},

{no:"入門16",genre:"論理",level:4,
 title:"モカの誕生日",
 q:"モカの誕生日は、図の10日のうちのどれか。モカはアキには「月」だけ、ハルには「日」だけを教えました。\nアキ「ぼくにはわからない。でも、ハルにもわからないことは知ってるよ」\nハル「最初はわからなかったけど、今わかった」\nアキ「それなら、ぼくもわかった」\nモカの誕生日はいつ?",
 hints:["アキは「ハルにもわからない」と言い切れました。1回しか出てこない日がある月だと、そうは言えません。","18日と17日は1回しか出てこないので、3月と4月は消えます。","9月と10月が残りました。ハルが「今わかった」なら、19日ではありません。"],
 ok:["10月20日","10/20","1020","10がつ20にち"],ans:"10月20日",
 exp:"3月と4月は「1回しか出ない日」をふくむので消える。残りの中でハルにわかるのは19日以外。9月だと2つ残るので、アキにわかるのは10月20日だけ。",
 origin:"2015年にシンガポールの数学コンテストで出され、世界中で話題になった「シェリルの誕生日」問題がもと。日付を変えたオリジナル版で、答えが1つに決まることをプログラムで確かめています。",
 steps:["アキは月だけを知っている。それでも「ハルにもわからない」と言えるのは、その月に「1回しか出てこない日」がないとき。","3月には18日、4月には17日がある。これは1回しか出てこない日だから、3月と4月は消える。","残りは9月11日・12日・19日、10月19日・20日。ハルが「今わかった」なら、2回出てくる19日ではない。","9月なら11日と12日の2つが残ってアキにはわからない。アキにわかったなら10月20日だね。"],
 svg:bdSvg},

{no:"入門19",genre:"図形",level:5,
 title:"見えない角度",
 q:"AB=ACの二等辺三角形ABCで、頂角Aは20°です。辺AC上の点Dは∠DBC=60°、辺AB上の点Eは∠ECB=50°となる位置にあります。∠BDE(図のx)は何度?",
 hints:["見た目よりずっと難しい問題です。補助線を1本引いてみよう。","辺AC上に、∠FBC=20°となる点Fをとってみよう。","BC=BF=BE になります。三角形BEFはどんな形?"],
 ok:["30","30度","30°","30ど"],ans:"30°",
 exp:"AC上に∠FBC=20°の点Fをとると、BE=BF=BCで三角形BEFは正三角形。さらにFD=FE=BFとなり、∠FDE=70°、∠BDF=40°。x=70°−40°=30°です。",
 origin:"1922年にイギリスのエドワード・ラングレーが出した「Langley's Adventitious Angles」。補助線のひらめきが必要な、世界的に有名な難問です。",
 steps:["角度を足し引きするだけでは解けない。補助線として、AC上に∠FBC=20°となる点Fをとる。","三角形BCFは∠BCF=∠BFC=80°だからBF=BC。三角形BCEも∠BEC=∠BCE=50°だからBE=BC。","BE=BFで、∠EBF=60°だから三角形BEFは正三角形。さらに三角形BFDは∠FBD=∠FDB=40°なのでFD=BF=FE。","三角形EFDは∠EFD=40°の二等辺三角形で∠FDE=70°。x=70°−40°=30°!"],
 svg:lang}
);
}

// ===== 追加の問題(入門11〜入門20、第1問〜第8問)。難易度は★1〜★5 =====
{
const T=(x,y,s,size=20,o={})=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w||900}" text-anchor="${o.a||'middle'}" fill="${o.f||'currentColor'}">${s}</text>`;
const BOX=(x,y,w,h,f='var(--card)',sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="currentColor" stroke-width="${sw}"/>`;
const ARW=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=10;return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-0.5)} ${y2-h*Math.sin(a-0.5)} L${x2-h*Math.cos(a+0.5)} ${y2-h*Math.sin(a+0.5)}Z" fill="currentColor"/>`};
const SVG=s=>`<svg viewBox="0 0 340 200">${s}</svg>`;
const N=window.NAZO;
// 数の並び(最後が「?」)
const seq=a=>{const w=Math.min(52,(320-(a.length-1)*8)/a.length),x0=(340-(a.length*w+(a.length-1)*8))/2;
  return SVG(a.map((n,i)=>{const x=x0+i*(w+8),q=n==="?";return BOX(x,72,w,56,q?'#f2c14e':'var(--card)',3)+T(x+w/2,110,n,String(n).length>2?18:24)}).join(""))};
// 熟語クロス
const cross=(t,l,r,b)=>SVG(`${BOX(144,74,52,52,'#f2c14e')}${T(170,111,"?",32)}${BOX(144,4,52,48)}${T(170,40,t,30)}${ARW(170,54,170,70)}${BOX(64,74,52,52)}${T(90,111,l,30)}${ARW(118,100,140,100)}${BOX(224,74,52,52)}${T(250,111,r,30)}${ARW(198,100,220,100)}${BOX(144,148,52,48)}${T(170,183,b,30)}${ARW(170,128,170,144)}`);
// 吹き出しで話す人たち
const talk=(list)=>SVG(list.map(([n,s],i)=>{const x=(340/(list.length))*(i+0.5);return`<circle cx="${x}" cy="160" r="28" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(x,170,n,26)}<rect x="${x-52}" y="30" width="104" height="70" rx="14" fill="var(--card)" stroke="currentColor" stroke-width="3"/><path d="M${x-8} 99 L${x} 116 L${x+8} 99Z" fill="var(--card)" stroke="currentColor" stroke-width="3"/><rect x="${x-9}" y="96" width="18" height="5" fill="var(--card)"/>`+s.split("/").map((t,k,arr)=>T(x,64+k*20-(arr.length-1)*10,t,14)).join("")}).join(""));
const coin=(x,y,r=12,f='#f2c14e')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="currentColor" stroke-width="3"/>`;
const die=(x,y,s,n)=>{const P={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]};
  return`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.18}" fill="var(--card)" stroke="currentColor" stroke-width="3.5"/>`+(P[n]||[]).map(([a,b])=>`<circle cx="${x+a*s}" cy="${y+b*s}" r="${s*.08}" fill="${n==1?'#e0483e':'currentColor'}"/>`).join("")};

window.PUZZLES.push(
{no:"入門8",genre:"ひらめき",level:2,title:"100台の機械",
 q:"5台の機械で、5分かけて5個の部品ができます。100台の機械で100個の部品を作るには、何分かかる?",
 hints:["「100分」…ではありません。","1台の機械が1個の部品を作るのに、何分かかっている?","5台で5分で5個。つまり1台は5分で1個です。"],
 ok:["5","5分","五分"],ans:"5分",exp:"1台の機械は5分で1個作ります。100台が同時に動けば、5分で100個できます。",
 origin:"アメリカの心理学者シェーン・フレデリックが2005年に発表した「認知反射テスト」の問題。直感でパッと答えると間違えやすいことで知られています。",
 steps:["「5・5・5」だから「100・100・100」で100分…と答えたくなるけど、ちょっと待って。","5台で5分かけて5個。つまり、1台の機械は5分で1個作っている。","100台の機械が同時に動けば、5分で1台1個ずつ、合わせて100個。","答えは5分。数字のリズムにつられないのがコツだよ。"],
 svg:SVG(Array.from({length:5},(_,i)=>`<rect x="${30+i*58}" y="60" width="46" height="56" rx="8" fill="var(--card)" stroke="currentColor" stroke-width="3"/><circle cx="${53+i*58}" cy="80" r="9" fill="#f2c14e" stroke="currentColor" stroke-width="2.5"/><rect x="${40+i*58}" y="96" width="26" height="8" rx="3" fill="currentColor"/>`).join("")+T(170,40,"5台 × 5分 = 5個",20)+T(170,160,"100台で100個は?",20)+`<circle cx="300" cy="170" r="16" fill="var(--card)" stroke="currentColor" stroke-width="3"/><path d="M300 170 v-9 M300 170 h7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`)},

{no:"入門12",genre:"法則",level:3,title:"アルファベットの列",
 q:"ある法則で文字が並んでいます。「?」に入るアルファベットは?\nO, T, T, F, F, S, S, E, ?",
 hints:["アルファベットの順番には関係ありません。","英語の言葉の、頭文字かもしれません。","O は One、T は Two…"],
 ok:["n","エヌ"],ans:"N",exp:"One, Two, Three, Four, Five, Six, Seven, Eight の頭文字。次は Nine の「N」です。",
 origin:"英語圏で昔から知られている頭文字パズル。日本語で考えていると、なかなか気づけません。",
 steps:["O, T, T, F…。アルファベット順でもないし、決まった間かくでもない。","英語の数を思い出してみよう。One(1)、Two(2)、Three(3)…。","Four(4)、Five(5)、Six(6)、Seven(7)、Eight(8)。全部頭文字が合っている!","次は9の Nine だから、答えは「N」。"],
 svg:seq(["O","T","T","F","F","S","S","E","?"])},

{no:"入門17",genre:"ひらめき",level:4,title:"直角になる回数",
 q:"時計の長針と短針が、ちょうど直角(90°)になるのは、1日(24時間)に何回?",
 hints:["3時と9時だけ…ではありません。","長針は1時間に1周、短針は12時間に1周。長針が短針を追いこすたびに、何回直角になる?","12時間で長針は短針を11回追いこします。"],
 ok:["44","44回","四十四"],ans:"44回",exp:"長針が短針を1回追いこす間に、直角は2回。12時間で追いこすのは11回なので22回、24時間で44回です。",
 steps:["3時、9時、それから12時半ごろ…。数えていくと大変だから、しくみで考えよう。","長針が短針に追いついてから、次に追いつくまでの間に、直角になるのは2回(手前と、追いこした後)。","12時間の間に、長針が短針を追いこすのは11回。だから直角は11×2=22回。","24時間ならその2倍で44回。「24×2=48回」と答えやすい、ひっかけ問題だよ。"],
 svg:SVG(`<circle cx="170" cy="100" r="88" fill="var(--card)" stroke="currentColor" stroke-width="5"/>`+Array.from({length:12},(_,i)=>{const a=i*30*Math.PI/180;return`<line x1="${170+Math.sin(a)*74}" y1="${100-Math.cos(a)*74}" x2="${170+Math.sin(a)*82}" y2="${100-Math.cos(a)*82}" stroke="currentColor" stroke-width="${i%3?3:6}" stroke-linecap="round"/>`}).join("")+`<line x1="170" y1="100" x2="170" y2="30" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><line x1="170" y1="100" x2="222" y2="100" stroke="#f2c14e" stroke-width="9" stroke-linecap="round"/><path d="M170 86 h14 v14" fill="none" stroke="#ff5e3a" stroke-width="3"/><circle cx="170" cy="100" r="7" fill="currentColor"/>`)},

{no:"入門1",genre:"合体漢字",level:1,title:"三つの口",
 q:"「木」を3つ組み合わせると「森」になります。では、「口」を3つ組み合わせると、何という漢字になる?",
 hints:["「森」は「木」が上に1つ、下に2つ並んでいます。","「口」も同じように、上に1つ、下に2つ並べてみよう。","「上品」「品物」の「ひん」…"],
 ok:["品","ひん","しな"],ans:"品",exp:"「口」を上に1つ、下に2つ並べると「品」になります。",
 steps:["「森」は、「木」が上に1つ、下に2つ並んでいる。","同じように「口」を上に1つ、下に2つ並べてみよう。","できあがるのは「品」。「品物」「上品」の品だね。","ほかにも「日」を3つで「晶」、「車」を3つで「轟」など、同じ形の漢字があるよ。"],
 svg:SVG(`${BOX(30,40,70,70)}${T(65,92,"木",42)}${T(118,92,"×3",22)}${ARW(150,76,180,76)}${BOX(190,40,70,70)}${T(225,92,"森",42)}${BOX(30,120,70,70)}${T(65,172,"口",42)}${T(118,172,"×3",22)}${ARW(150,156,180,156)}${BOX(190,120,70,70,'#f2c14e')}${T(225,172,"?",42)}`.replace('<svg viewBox="0 0 340 200">','<svg viewBox="0 30 340 170">'))},

{no:"入門20",genre:"数",level:5,title:"タクシーの番号",
 q:"ある数学者がお見舞いに乗ったタクシーの番号は、4けたの数でした。それは「2つの数の3乗の和として、2通りに表せる数の中で、いちばん小さい数」でした。その番号は?\n(3乗:同じ数を3回かけること。例 2³=8)",
 hints:["3乗の数を書き出してみよう。1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728…","10³=1000、9³=729、12³=1728 あたりが使えそう。","1³+12³ と 9³+10³ を計算してみよう。"],
 ok:["1729","千七百二十九"],ans:"1729",exp:"1729 = 1³+12³ = 9³+10³。2通りに表せる数のうち、いちばん小さい数です。",
 origin:"イギリスの数学者ハーディが、病気のインドの天才数学者ラマヌジャンを見舞った時の有名なエピソード。「1729は退屈な数だ」と言ったハーディに、ラマヌジャンがすぐこの性質を答えたと言われています。",
 steps:["まず3乗の数を書き出す。1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728。","この中から2つ選んで足し、同じ答えが2回出てくる組み合わせを探す。","1+1728=1729、そして729+1000=1729。同じ数が2通りでできた!","これより小さい数では2通りにならないので、答えは1729。今では「タクシー数」と呼ばれているよ。"],
 svg:SVG(`<rect x="60" y="60" width="220" height="90" rx="26" fill="#f2c14e" stroke="currentColor" stroke-width="4"/><rect x="100" y="34" width="140" height="34" rx="10" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(170,58,"TAXI",20)}<rect x="110" y="86" width="120" height="40" rx="8" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(170,116,"? ? ? ?",24)}<circle cx="100" cy="155" r="18" fill="currentColor"/><circle cx="240" cy="155" r="18" fill="currentColor"/>`)},

{no:"入門9",genre:"ひらめき",level:2,title:"バットとボール",
 q:"バットとボールが合わせて1100円です。バットはボールより1000円高いです。ボールはいくら?",
 hints:["「100円」…ではありません。","ボールが100円だと、バットは1100円。合計はいくら?","ボールを□円とすると、バットは□+1000円です。"],
 ok:["50","50円","五十円"],ans:"50円",exp:"ボールが50円なら、バットは1050円。合計1100円で、差は1000円です。",
 origin:"入門8と同じ、アメリカの「認知反射テスト」の有名な問題。名門大学の学生でも半分以上が間違えたと言われています。",
 steps:["パッと「100円」と答えたくなる。でも確かめてみよう。","ボールが100円なら、バットは1000円高い1100円。合計は1200円になってしまう。","ボールを□円とすると、バットは□+1000円。合わせて□+□+1000=1100。","□+□=100だから、□=50。ボールは50円、バットは1050円だね。"],
 svg:SVG(`<rect x="60" y="70" width="170" height="22" rx="11" fill="#e8b36a" stroke="currentColor" stroke-width="3" transform="rotate(-20 145 81)"/><circle cx="250" cy="120" r="30" fill="var(--card)" stroke="currentColor" stroke-width="4"/><path d="M228 106 q22 14 44 0 M228 134 q22 -14 44 0" fill="none" stroke="#e0483e" stroke-width="2.5"/>${T(170,180,"合わせて1100円",20)}${T(110,40,"ボール+1000円",16)}${T(250,80,"?円",16)}`)},

{no:"入門13",genre:"論理",level:3,type:"select",cards:["A","B"],sol:["B"],title:"正直者はどっち?",
 q:"この島には、いつも本当のことを言う「正直者」と、いつもうそを言う「うそつき」しかいません。Aが言いました。「ぼくたちは2人ともうそつきだ」\n正直者はどっち?\n(正直者だと思う人をすべて選んでください)",
 hints:["Aが正直者だとすると、Aの言葉は本当のはず。それはありえる?","Aが正直者なら「Aはうそつき」になってしまい、おかしい。だからAは…","Aがうそつきなら、「2人ともうそつき」はうそ。つまり…"],
 ok:[],ans:"B",exp:"Aが正直者なら自分をうそつきと言うのはおかしいので、Aはうそつき。するとAの言葉はうそなので「2人ともうそつき」ではなく、Bが正直者です。",
 origin:"アメリカの論理学者レイモンド・スマリヤンが広めた「正直者とうそつき」の島のパズル。",
 steps:["Aが正直者だと仮定してみよう。すると「2人ともうそつき」が本当になり、A自身もうそつき。おかしいね。","だから、Aはうそつき。","うそつきの言葉はうそ。「2人ともうそつき」がうそなら、少なくとも1人は正直者。","Aはうそつきだから、正直者はB。答えはBだよ。"],
 svg:talk([["A","ぼくたちは/2人とも/うそつきだ"],["B","……"]])},

{no:"入門2",genre:"熟語",level:1,title:"まん中の漢字1",
 q:"まん中の□に漢字1文字を入れて、矢印の向きに読むと4つの熟語ができるようにしてください。",
 hints:["「火□」「登□」「□道」「□頂」。","高いところに登ること、何という?","火を吹く□は?"],
 ok:["山","やま","さん"],ans:"山",exp:"火山・登山・山道・山頂。4つとも熟語になるのは「山」です。",
 steps:["矢印の向きに読むから、「火□」「登□」「□道」「□頂」を作るよ。","「火□」なら火山、火事、火力…。「登□」なら登山、登校…。","両方に使えるのは「山」。","「山道」「山頂」もちゃんと熟語。答えは「山」。"],
 svg:cross("火","登","道","頂")},

{no:"入門18",genre:"論理",level:4,title:"3人の子どもの年齢",
 q:"調査員が、ある女性に3人の子どもの年齢をたずねました。\n女性「3人の年齢をかけると36。足すと、となりの家の番地と同じです」\n調査員(番地を見て)「まだわかりません」\n女性「いちばん上の子は、ピアノを習っています」\n調査員「わかりました」\n3人の年齢は?",
 hints:["かけて36になる3つの数を、全部書き出してみよう。","それぞれの合計を計算すると、同じ合計になる組が1つだけあります。","「いちばん上の子」がいる、ということは…?"],
 ok:["229","2歳2歳9歳","2才2才9才","922","9歳2歳2歳","2と2と9"],ans:"2歳・2歳・9歳",
 exp:"かけて36の組のうち、合計が同じになるのは「1,6,6」と「2,2,9」(どちらも13)。「いちばん上の子」がいるので、上の2人がふたごの1,6,6ではなく、2,2,9です。",
 origin:"アメリカで古くから知られる「国勢調査員のパズル」。情報が足りなさそうに見えて、ちゃんと答えが決まる名作です。",
 steps:["かけて36になる組み合わせは、1・1・36、1・2・18、1・3・12、1・4・9、1・6・6、2・2・9、2・3・6、3・3・4の8通り。","それぞれ足すと、38、21、16、14、13、13、11、10。番地を見てもわからないなら、合計が同じ13のどれか。","候補は「1・6・6」か「2・2・9」。","1・6・6だと上の2人が同い年。「いちばん上の子」がいるなら、2・2・9だね。"],
 svg:SVG([0,1,2].map(i=>{const x=80+i*90,h=[60,60,96][i];return`<circle cx="${x}" cy="${168-h}" r="${h/5+8}" fill="var(--card)" stroke="currentColor" stroke-width="3"/><rect x="${x-14}" y="${176-h+h/5}" width="28" height="${h-h/5-8}" rx="10" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(x,190,"?歳",16)}`}).join("")+T(170,30,"かけると36",20))},

{no:"入門14",genre:"数",level:3,title:"9はいくつ?",
 q:"1から100までの整数を、全部書き出しました。数字の「9」は、全部で何回出てくる?",
 hints:["「10回」…ではありません。","一の位の9と、十の位の9を分けて数えよう。","99には、9が2つあります。"],
 ok:["20","20回","二十"],ans:"20回",exp:"一の位の9は9,19,…,99の10回。十の位の9は90〜99の10回。合わせて20回です。",
 steps:["9, 19, 29…と数えると10個。でも、それで終わりじゃない。","一の位に9があるのは、9, 19, 29, 39, 49, 59, 69, 79, 89, 99の10回。","十の位に9があるのは、90, 91, …, 99の10回。","合わせて20回。99は2回数えるのがポイントだよ。"],
 svg:SVG(T(170,70,"1 2 3 … 9 … 19 …",26)+T(170,120,"… 90 91 … 99 100",26)+`<circle cx="270" cy="170" r="22" fill="#f2c14e" stroke="currentColor" stroke-width="3"/>`+T(270,179,"9",26)+T(150,178,"はいくつ?",20))},

{no:"第1問",type:"bridge",people:[1,2,5,10],best:17,genre:"論理",level:3,
 title:"夜のつり橋",
 q:"夜、4人が古いつり橋を渡ります。橋は一度に2人までしか渡れず、1本しかない懐中電灯を持っていないと渡れません。1人で渡るとそれぞれ1分・2分・5分・10分かかり、2人で渡るときは遅い人に合わせます。全員が渡り切るのに、最短で何分?\n(人をタップして選び、「渡る」で橋を渡ってみよう)",
 hints:["いちばん速い人が毎回懐中電灯を戻す方法だと19分。もっと速くできます。","遅い2人(5分と10分)を、いっしょに渡らせてみよう。","はじめに1分と2分の人が渡り、1分の人が戻ります。"],
 ok:["17","17分","十七分"],ans:"17分",
 exp:"1分と2分が渡る(2)→1分が戻る(1)→5分と10分が渡る(10)→2分が戻る(2)→1分と2分が渡る(2)。合計17分です。",
 origin:"英語圏で「Bridge and torch problem(橋と懐中電灯の問題)」として知られるパズル。",
 steps:["思いつきやすいのは、1分の人が毎回付きそう方法。10+1+5+1+2で19分かかる。","ポイントは、遅い5分と10分の人をいっしょに渡らせること。そうすれば10分の時間が1回ですむ。","まず1分と2分が渡り(2分)、1分が戻る(1分)。次に5分と10分が渡る(10分)。","向こうにいた2分の人が戻り(2分)、最後に1分と2分が渡る(2分)。合計17分!"],
 svg:SVG(`<path d="M20 150 Q170 110 320 150" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 120 Q170 80 320 120" fill="none" stroke="currentColor" stroke-width="2.5"/>`+[40,80,120,160,200,240,280].map(x=>`<line x1="${x}" y1="${118-(x-170)*(x-170)*-0.0005+ (Math.abs(x-170)*0)}" x2="${x}" y2="${148-0}" stroke="currentColor" stroke-width="2"/>`).join("")+[["1分",34],["2分",76],["5分",118],["10分",160]].map(([t,x])=>`<circle cx="${x-14}" cy="176" r="15" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(x-14,182,t.replace("分",""),14)}`).join("")+`<path d="M262 40 l26 -10 v24 z" fill="#f2c14e" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><rect x="244" y="36" width="20" height="12" rx="3" fill="currentColor"/>${T(300,72,"1本だけ",13,{a:"end",w:700})}`)},

{no:"第2問",genre:"論理",level:5,title:"たまご落とし",
 q:"100階建てのビルで、たまごが割れずにすむ一番高い階を調べます。たまごは2個だけ。割れたたまごは使えませんが、割れなければ何度でも使えます。どの階が答えでも必ずわかるようにするには、最低何回落とせばいい?",
 hints:["1個目を10階ずつ落とすと、最大で19回。もっと減らせます。","1個目が割れたら、2個目は1階ずつ調べるしかありません。","1個目を落とす間かくを、14階、13階、12階…と少しずつ短くしてみよう。"],
 ok:["14","14回","十四"],ans:"14回",exp:"1個目を14階、27階、39階…と間かくを1つずつ減らして落とすと、どこで割れても合計14回以内でわかります。",
 origin:"アメリカのIT企業の面接で出されることで有名になった「2つの卵の問題」。",
 steps:["1個目が割れたら、2個目はその下の階を1階ずつ調べるしかない。","1個目をx階から落として割れたら、2個目で最大x−1回。合計x回。割れなかったら、次は間かくをx−1にすれば、また合計x回におさまる。","間かくをx、x−1、x−2…と減らすと、調べられる階は x+(x−1)+…+1。これが100以上になればいい。","14+13+…+1=105で100以上、13だと91で足りない。だから答えは14回!"],
 svg:SVG(`<rect x="120" y="10" width="100" height="186" fill="var(--card)" stroke="currentColor" stroke-width="4"/>`+Array.from({length:8},(_,i)=>`<rect x="${134+(i%2)*40}" y="${20+Math.floor(i/2)*42}" width="30" height="26" fill="#cfefff" stroke="currentColor" stroke-width="2"/>`).join("")+`<ellipse cx="260" cy="60" rx="14" ry="18" fill="#fff8e6" stroke="currentColor" stroke-width="3"/><ellipse cx="290" cy="60" rx="14" ry="18" fill="#fff8e6" stroke="currentColor" stroke-width="3"/>${T(275,110,"2個だけ",15)}${T(70,60,"100階",22)}`)},

{no:"第3問",genre:"図形",level:3,title:"積んだサイコロ",
 q:"サイコロを3個、まっすぐ縦に積みました。いちばん上の面は「5」です。重なって見えない面と、いちばん下の面(全部で5つの面)の目の合計は?\n(サイコロは、向かい合う面の目を足すと7)",
 hints:["見えない面は、上のサイコロの底、まん中の上と下、下のサイコロの上と底です。","まん中のサイコロの上と下は、向かい合う面。","上のサイコロの底は、5の反対側です。"],
 ok:["16","十六"],ans:"16",exp:"上のサイコロの底は7−5=2。まん中と下のサイコロは、上と下が向かい合う面なので7ずつ。2+7+7=16です。",
 steps:["見えない面は5つ。上のサイコロの底、まん中のサイコロの上と下、下のサイコロの上と底。","上のサイコロの上が5なら、底はその反対で7−5=2。","まん中のサイコロの上と下は向かい合う面だから、合わせて7。下のサイコロも同じく7。","2+7+7=16。サイコロの向きがどうでも、答えは同じになるよ。"],
 svg:SVG(die(140,8,60,5)+die(140,72,60,3)+die(140,136,60,1)+T(250,40,"上は5",16)+T(250,110,"見えない面の",14)+T(250,130,"合計は?",14))},

{no:"第4問",genre:"図形",level:1,title:"正方形はいくつ?",
 q:"図の中に、正方形はいくつありますか?",
 hints:["小さい正方形を数えよう。","大きい正方形もあります。","小さいのが4つ、大きいのが…"],
 ok:["5","5個","5つ","いつつ","五","五個"],ans:"5個",exp:"小さい正方形が4個、全体の大きな正方形が1個で、合わせて5個です。",
 steps:["まずは一番小さい正方形。上に2つ、下に2つで4個。","次に、全体を囲む大きな正方形が1個。","2×2の大きさの正方形は、ほかにはない。","4+1で答えは5個。大きいものも忘れずにね。"],
 svg:SVG(`<rect x="100" y="20" width="160" height="160" fill="var(--card)" stroke="currentColor" stroke-width="5"/><line x1="180" y1="20" x2="180" y2="180" stroke="currentColor" stroke-width="4"/><line x1="100" y1="100" x2="260" y2="100" stroke="currentColor" stroke-width="4"/>`)},

{no:"第5問",genre:"暗号",level:3,title:"ずらした英語",
 q:"「DPEF」は「CODE」を暗号にしたものです。同じルールで暗号にした「IBQQZ」は、元はどんな言葉?",
 hints:["「C」と「D」、「O」と「P」を見比べてみよう。","アルファベットで1つ後ろにずれています。","「IBQQZ」を1つ前にもどすと…?"],
 ok:["happy","ハッピー"],ans:"HAPPY",exp:"アルファベットを1つずつ後ろにずらす暗号です。元にもどすと I→H、B→A、Q→P、Q→P、Z→Y で「HAPPY」。",
 origin:"古代ローマのユリウス・カエサルが使ったと言われる「シーザー暗号」。文字を決まった数だけずらす、世界で最も有名な暗号の1つです。",
 steps:["C→D、O→P、D→E、E→F。どれもアルファベットで1つ後ろの文字になっている。","だから、元にもどすには1つ前にずらせばいい。","I→H、B→A、Q→P、Q→P、Z→Y。","答えは「HAPPY」。古代ローマのカエサルも使った暗号だよ。"],
 svg:SVG([["CODE","DPEF"],["?","IBQQZ"]].map(([a,b],i)=>{const y=34+i*80;return BOX(30,y,120,54,i?'#f2c14e':'var(--card)',3)+T(90,y+38,a,26)+`<path d="M${200} ${y+27} L${160} ${y+27}" stroke="currentColor" stroke-width="4"/><path d="M160 ${y+27} l10 -7 v14z" fill="currentColor"/>`+BOX(190,y,130,54,'var(--card)',3)+T(255,y+38,b,26)}).join(""))},

{no:"第6問",genre:"論理",level:4,type:"select",cards:["A","B","C"],sol:["B"],title:"3人のうそつき",
 q:"正直者(いつも本当のことを言う)とうそつき(いつもうそを言う)が3人います。\nA「Bはうそつきだ」\nB「Cはうそつきだ」\nC「AとBは2人ともうそつきだ」\n正直者は誰?\n(正直者だと思う人をすべて選んでください)",
 hints:["Cが正直者だと仮定してみよう。AとBは2人ともうそつき…それで矛盾しない?","Cはうそつき。するとBの言葉「Cはうそつき」は…?","Bは正直者。するとAの言葉「Bはうそつき」は…?"],
 ok:[],ans:"Bだけ",exp:"Cが正直者だとAとBが両方うそつきになり、Aの「Bはうそつき」が本当になって矛盾。Cはうそつきなので、Bは正直者、Aはうそつき。",
 origin:"アメリカの論理学者レイモンド・スマリヤンの「正直者とうそつき」パズルの形式で作ったオリジナル問題です。",
 steps:["Cが正直者だとすると、AとBは2人ともうそつき。でもAがうそつきなら「Bはうそつき」はうそで、Bは正直者。矛盾だね。","だからCはうそつき。","Bは「Cはうそつき」と言っている。これは本当だから、Bは正直者。","Aは「Bはうそつき」と言っている。これはうそだから、Aはうそつき。正直者はBだけ!"],
 svg:talk([["A","Bは/うそつきだ"],["B","Cは/うそつきだ"],["C","AとBは/2人とも/うそつき"]])},

{no:"第7問",genre:"マッチ棒",level:4,type:"match",expr:"8+3=7",k:2,sol:"6-3=3",title:"3つの変身",
 q:"マッチ棒を2本動かして、正しい式にしてください。\n(マッチ棒をタップで持ち上げ、置きたい場所をタップ)",
 hints:["数字が2つ、記号が1つ変わります。","「+」を「−」にすると、1本あまります。","右の「7」に足すと「3」になる場所があります。"],
 ok:[],ans:"6−3=3",exp:"「8」の右上の1本と「+」の縦の1本を、「7」のまん中と下に動かすと、6−3=3になります。",
 origin:"答えが1通りだけになる2本動かしの式を、プログラムで全部調べて選んだ問題です。",
 steps:["2本で、数字2つと記号1つを変える。どこから取るかが大事。","「+」の縦を取ると「−」。「8」の右上を取ると「6」。これで2本取れた。","右の「7」は、まん中と下に1本ずつ足すと「3」になる。","6−3=3。3か所が同時に変わる、気づきにくい答えだよ。"],
 svg:N.matchSvg("8+3=7")},

{no:"第8問",genre:"論理",level:4,title:"3つの扉",
 q:"3つの扉のうち1つの後ろに賞品があります。あなたが1つ選ぶと、答えを知っている司会者が、残り2つのうちハズレの扉を1つ開けて見せ、「選び直してもいいですよ」と言いました。選び直したとき、賞品が当たる確率は?",
 hints:["「どちらも1/2」…ではありません。","最初に選んだ扉が当たりの確率は1/3。それは司会者が扉を開けても変わりません。","選び直して当たるのは、最初にハズレを選んでいたときです。"],
 ok:["2/3","3分の2","さんぶんのに","66%","67%","66.7%"],ans:"2/3",exp:"最初の扉が当たりの確率は1/3。最初にハズレ(2/3)を選んでいれば、司会者が残りのハズレを開けるので、選び直すと必ず当たります。",
 origin:"アメリカのテレビ番組がもとの「モンティ・ホール問題」。1990年に雑誌で答えが紹介された時、数学者を含む多くの読者から「まちがっている」という手紙が届いたことで有名です。",
 steps:["残りは2つの扉だから1/2…と思いがち。でも司会者は答えを知っていて、必ずハズレを開ける。","最初に当たりを選ぶ確率は1/3。このとき選び直すとハズレ。","最初にハズレを選ぶ確率は2/3。このとき司会者はもう1つのハズレを開けるから、選び直すと必ず当たり。","だから、選び直したときに当たる確率は2/3。選び直したほうが2倍得なんだ。"],
 svg:SVG([0,1,2].map(i=>{const x=40+i*95;return`<rect x="${x}" y="40" width="70" height="120" rx="8" fill="${i==2?'#cfefff':'var(--card)'}" stroke="currentColor" stroke-width="4"/>${i==2?T(x+35,110,"ハズレ",14):`<circle cx="${x+56}" cy="104" r="5" fill="currentColor"/>`+T(x+35,105,String(i+1),28)}`}).join("")+T(170,186,"選び直すと…?",18))}
);

}

// ===== 毎日の問題 第9問〜第30問 =====
{
const T=(x,y,s,size=20,o={})=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.w||900}" text-anchor="${o.a||'middle'}" fill="${o.f||'currentColor'}">${s}</text>`;
const BOX=(x,y,w,h,f='var(--card)',sw=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${f}" stroke="currentColor" stroke-width="${sw}"/>`;
const ARW=(x1,y1,x2,y2)=>{const a=Math.atan2(y2-y1,x2-x1),h=10;return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M${x2} ${y2} L${x2-h*Math.cos(a-0.5)} ${y2-h*Math.sin(a-0.5)} L${x2-h*Math.cos(a+0.5)} ${y2-h*Math.sin(a+0.5)}Z" fill="currentColor"/>`};
const SVG=s=>`<svg viewBox="0 0 340 200">${s}</svg>`;
const N=window.NAZO;
const seq=a=>{const w=Math.min(52,(320-(a.length-1)*8)/a.length),x0=(340-(a.length*w+(a.length-1)*8))/2;
  return SVG(a.map((n,i)=>{const x=x0+i*(w+8),q=n==="?";return BOX(x,72,w,56,q?'#f2c14e':'var(--card)',3)+T(x+w/2,110,n,String(n).length>4?13:String(n).length>2?18:24)}).join(""))};
const cross=(t,l,r,b)=>SVG(`${BOX(144,74,52,52,'#f2c14e')}${T(170,111,"?",32)}${BOX(144,4,52,48)}${T(170,40,t,30)}${ARW(170,54,170,70)}${BOX(64,74,52,52)}${T(90,111,l,30)}${ARW(118,100,140,100)}${BOX(224,74,52,52)}${T(250,111,r,30)}${ARW(198,100,220,100)}${BOX(144,148,52,48)}${T(170,183,b,30)}${ARW(170,128,170,144)}`);
const talk=list=>SVG(list.map(([n,s],i)=>{const x=(340/list.length)*(i+0.5);return`<circle cx="${x}" cy="160" r="28" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(x,170,n,26)}<rect x="${x-52}" y="30" width="104" height="70" rx="14" fill="var(--card)" stroke="currentColor" stroke-width="3"/><path d="M${x-8} 99 L${x} 116 L${x+8} 99Z" fill="var(--card)" stroke="currentColor" stroke-width="3"/><rect x="${x-9}" y="96" width="18" height="5" fill="var(--card)"/>`+s.split("/").map((t,k,arr)=>T(x,64+k*20-(arr.length-1)*10,t,14)).join("")}).join(""));
const combo=(a,b,ans="?")=>SVG(`${BOX(30,64,72,72)}${T(66,116,a,44)}${T(124,114,"+",36)}${BOX(146,64,72,72)}${T(182,116,b,44)}${ARW(230,100,256,100)}${BOX(264,64,64,72,'#f2c14e')}${T(296,116,ans,40)}`);
const words=rows=>SVG(rows.map(([a,b],i)=>{const y=14+i*62;return BOX(30,y,120,50,'var(--card)',3)+T(90,y+35,a,a.length>4?20:24)+ARW(158,y+25,192,y+25)+BOX(200,y,110,50,b==="?"?'#f2c14e':'var(--card)',3)+T(255,y+35,b,24)}).join(""));
const die=(x,y,s,n)=>{const P={1:[[.5,.5]],2:[[.28,.28],[.72,.72]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.28,.22],[.72,.22],[.28,.5],[.72,.5],[.28,.78],[.72,.78]]};
  return`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.18}" fill="var(--card)" stroke="currentColor" stroke-width="3.5"/>`+(P[n]||[]).map(([a,b])=>`<circle cx="${x+a*s}" cy="${y+b*s}" r="${s*.08}" fill="${n==1?'#e0483e':'currentColor'}"/>`).join("")};
const person=(x,y,h,lab)=>`<circle cx="${x}" cy="${y-h}" r="${h/4.5+6}" fill="var(--card)" stroke="currentColor" stroke-width="3"/><rect x="${x-14}" y="${y-h+h/4.5+8}" width="28" height="${h-h/4.5-8}" rx="10" fill="var(--card)" stroke="currentColor" stroke-width="3"/>${T(x,y+20,lab,16)}`;

window.PUZZLES.push(
{no:"第9問",genre:"法則",level:4,title:"見たままを読む",
 q:"ある法則で数が並んでいます。「?」に入る数は?\n1\n11\n21\n1211\n111221\n?",
 hints:["計算ではありません。声に出して読んでみよう。","「11」は「1が1つ」、「21」は「1が2つ」…?","「111221」は「1が3つ、2が2つ、1が1つ」。"],
 ok:["312211"],ans:"312211",exp:"前の数を「何が何個」と読んで書いた数です。111221は「1が3つ、2が2つ、1が1つ」なので312211。",
 origin:"英語圏で「Look-and-say sequence(見て言う数列)」として知られる、数学者コンウェイも研究した数列です。",
 steps:["足し算やかけ算では説明できない。数字の「見た目」に注目しよう。","1は「1が1つ」→11。11は「1が2つ」→21。21は「2が1つ、1が1つ」→1211。","1211は「1が1つ、2が1つ、1が2つ」→111221。","111221は「1が3つ、2が2つ、1が1つ」→312211!"],
 svg:SVG(["1","11","21","1211","111221","?"].map((n,i)=>T(170,26+i*30,n,24,{f:n=="?"?"#d98c00":"currentColor"})).join(""))},

{no:"第10問",genre:"ひらめき",level:1,title:"3匹めの子ども",
 q:"モカのお母さんには、子どもが3匹います。1匹目はミケ、2匹目はタマ。3匹目の名前は?",
 hints:["問題文をよく読もう。","「モカのお母さん」の子どもです。","モカはお母さんの…?"],
 ok:["モカ","もか"],ans:"モカ",exp:"「モカのお母さん」の子どもなので、3匹目はモカ自身です。",
 steps:["ミケ、タマと来たら、次は何だろう…と考えたくなる。","でも、問題文は「モカのお母さん」の子どもの話。","モカのお母さんの子どもの中には、モカがいるはず。","だから3匹目はモカ!答えは最初から書いてあったんだ。"],
 svg:SVG(`<circle cx="170" cy="70" r="40" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(170,80,"母",30)}`+[["ミケ",70],["タマ",170],["?",270]].map(([n,x])=>`<circle cx="${x}" cy="160" r="26" fill="${n=="?"?'#f2c14e':'var(--card)'}" stroke="currentColor" stroke-width="3"/>${T(x,168,n,n=="?"?26:16)}`).join("")+`<path d="M150 104 L80 136 M170 110 V134 M190 104 L260 136" stroke="currentColor" stroke-width="3"/>`)},

{no:"第11問",genre:"図形",level:3,title:"3時15分の角度",
 q:"時計がちょうど3時15分をさしています。長針と短針の間の角度は何度?(小さいほうの角度)",
 hints:["「0度」…ではありません。","短針は1時間で30度動きます。15分ではどれだけ?","長針は3のところ。短針は3から少し進んでいます。"],
 ok:["7.5","7.5度","7.5°","7度半"],ans:"7.5度",exp:"長針は3の位置(90度)。短針は3時から15分ぶん、30度の4分の1=7.5度だけ進んでいます。だから差は7.5度。",
 steps:["長針は15分で、ちょうど3の位置をさしている。","短針は1時間(60分)で30度動く。15分では、その4分の1の7.5度。","3時15分の短針は、3の位置から7.5度進んだところ。","だから2本の針の間は7.5度。ぴったり重なってはいないんだ。"],
 svg:SVG(`<circle cx="170" cy="100" r="86" fill="var(--card)" stroke="currentColor" stroke-width="5"/>`+Array.from({length:12},(_,i)=>{const a=i*30*Math.PI/180;return`<line x1="${170+Math.sin(a)*72}" y1="${100-Math.cos(a)*72}" x2="${170+Math.sin(a)*80}" y2="${100-Math.cos(a)*80}" stroke="currentColor" stroke-width="${i%3?3:6}" stroke-linecap="round"/>`}).join("")+`<line x1="170" y1="100" x2="${170+Math.sin(97.5*Math.PI/180)*50}" y2="${100-Math.cos(97.5*Math.PI/180)*50}" stroke="#f2c14e" stroke-width="10" stroke-linecap="round"/><line x1="170" y1="100" x2="240" y2="100" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="170" cy="100" r="7" fill="currentColor"/>`)},

{no:"第12問",genre:"合体漢字",level:2,title:"4つのパーツ",
 q:"4つのパーツ「日」「寺」「言」「十」を2つずつ組み合わせて、漢字2文字の熟語を作ってください。",
 hints:["「日」と組み合わせられるのは?","「日」+「寺」で、時間を表す漢字に。","「言」+「十」で…?"],
 ok:["時計","とけい"],ans:"時計",exp:"「日」+「寺」で「時」、「言」+「十」で「計」。合わせて「時計」です。",
 steps:["4つのパーツを2つずつ組み合わせて、漢字を2つ作るよ。","「日」+「寺」で「時」。","「言」+「十」で「計」。","2つを並べて「時計」。「日」+「十」で「早」も作れるけど、そうすると残りで熟語ができないんだ。"],
 svg:SVG(["日","寺","言","十"].map((k,i)=>{const x=22+i*80;return BOX(x,30,66,66)+T(x+33,79,k,42)}).join("")+`${BOX(100,120,64,64,'#f2c14e')}${T(132,165,"?",38)}${BOX(176,120,64,64,'#f2c14e')}${T(208,165,"?",38)}`)},

{no:"第13問",genre:"ひらめき",level:5,title:"ハノイの塔",
 q:"3本の棒のうち1本に、大きさのちがう円盤が7枚、大きい順に積んであります。1回に1枚ずつ動かし、小さい円盤の上に大きい円盤をのせてはいけません。7枚すべてを別の棒に移すには、最低何回動かせばいい?",
 hints:["1枚なら1回、2枚なら3回、3枚なら7回です。","n枚を移すには「上のn−1枚をよける→一番下を動かす→n−1枚をもどす」。","回数は 1, 3, 7, 15…と増えます。"],
 ok:["127","127回","百二十七"],ans:"127回",exp:"n枚の最少回数は「(n−1枚の回数)×2+1」。1, 3, 7, 15, 31, 63, 127 と増え、7枚では127回(2の7乗−1)です。",
 origin:"1883年にフランスの数学者リュカが発表したパズル。「64枚を移し終えると世界が終わる」という伝説付きで紹介されました。",
 steps:["小さい数で考えよう。1枚なら1回。2枚なら、小をよけて、大を動かし、小をのせる3回。","n枚なら、上のn−1枚を別の棒によけて、一番下の1枚を動かし、n−1枚をその上にもどす。","だから回数は「前の回数×2+1」。1, 3, 7, 15, 31, 63, 127。","7枚なら127回。2を7回かけて1を引いた数と同じだよ。"],
 svg:SVG(`<rect x="20" y="176" width="300" height="10" rx="4" fill="currentColor"/>`+[70,170,270].map(x=>`<rect x="${x-4}" y="60" width="8" height="118" fill="currentColor"/>`).join("")+Array.from({length:7},(_,i)=>{const w=90-i*11;return`<rect x="${70-w/2}" y="${162-i*15}" width="${w}" height="13" rx="6" fill="${i%2?'#f2c14e':'#ffb3a7'}" stroke="currentColor" stroke-width="2.5"/>`}).join(""))},

{no:"第14問",genre:"暗号",level:1,title:"たぬきの手紙",
 q:"たぬきから手紙が届きました。「りたんたご」。たぬきの絵が描いてあります。何と書いてある?",
 hints:["たぬき=「た」を「ぬく」。","「た」の文字を全部消してみよう。","り・ん・ご…"],
 ok:["りんご","リンゴ","林檎"],ans:"りんご",exp:"たぬき=「た」抜き。「りたんたご」から「た」を全部消すと「りんご」です。",
 steps:["たぬきの絵がヒント。「たぬき」は「た」を「ぬく」と読める。","「りたんたご」から「た」の文字を全部消してみよう。","残るのは「り・ん・ご」。","答えは「りんご」。日本で昔から親しまれている「たぬき暗号」だよ。"],
 svg:SVG(`<rect x="40" y="40" width="260" height="120" rx="14" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(170,112,"りたんたご",40)}<circle cx="290" cy="40" r="26" fill="#a5714a" stroke="currentColor" stroke-width="3"/><ellipse cx="282" cy="40" rx="7" ry="5" fill="#3a2418"/><ellipse cx="298" cy="40" rx="7" ry="5" fill="#3a2418"/><circle cx="290" cy="50" r="3" fill="currentColor"/>`)},

{no:"第15問",genre:"論理",level:3,type:"select",cards:["りんご","みかん","まぜ"],sol:["まぜ"],title:"まちがいラベル",
 q:"3つの箱に「りんご」「みかん」「まぜ(りんごとみかん)」のラベルが貼ってありますが、どのラベルもまちがっています。1つの箱から果物を1つだけ取り出して、全部のラベルを正しく直したい。どの箱から取り出せばいい?\n(取り出す箱を選んでください)",
 hints:["どのラベルも必ずまちがっています。","「まぜ」の箱の中身は、まぜではありません。","「まぜ」の箱から1つ取り出すと、その箱の本当の中身がわかります。"],
 ok:[],ans:"「まぜ」の箱",exp:"「まぜ」の箱は、本当はりんごだけかみかんだけ。取り出した1つでその箱の中身が決まり、残り2箱も「ラベルは全部まちがい」から決まります。",
 origin:"英語圏で古くから知られる「まちがったラベルの箱」のパズルです。",
 steps:["どのラベルもまちがい、というのが大事なヒント。","「まぜ」の箱は、本当はまぜではない。だから中身は、りんごだけか、みかんだけ。","そこから1つ取り出してりんごが出たら、その箱は「りんご」。すると「みかん」のラベルの箱は、まちがいなので「まぜ」。","残りの「りんご」のラベルの箱が「みかん」。1回で全部わかるのは「まぜ」の箱から取り出した時だけ!"],
 svg:SVG(["りんご","みかん","まぜ"].map((l,i)=>{const x=30+i*100;return`<rect x="${x}" y="70" width="80" height="80" rx="8" fill="#e8c48a" stroke="currentColor" stroke-width="3"/><rect x="${x+8}" y="96" width="64" height="28" rx="4" fill="var(--card)" stroke="currentColor" stroke-width="2"/>${T(x+40,116,l,15)}<line x1="${x+4}" y1="94" x2="${x+76}" y2="128" stroke="#e0483e" stroke-width="3"/>`}).join("")+T(170,46,"ラベルは全部まちがい",18))},

{no:"第16問",genre:"図形",level:3,title:"赤くぬった立方体",
 q:"たて・よこ・高さが3つずつの、27個の小さな立方体でできた大きな立方体があります。外側をすべて赤くぬってから、27個にばらしました。赤い面がちょうど2つある小さな立方体は何個?",
 hints:["赤い面の数は、その小さな立方体がどこにあったかで決まります。","かど(角)にあったものは3面が赤。","辺のまん中にあったものは2面が赤。辺はいくつある?"],
 ok:["12","12個","十二"],ans:"12個",exp:"2面が赤いのは、大きな立方体の辺のまん中にあったもの。立方体の辺は12本あり、それぞれに1個ずつなので12個です。",
 steps:["赤い面の数は場所で決まる。かどは3面、辺のまん中は2面、面のまん中は1面、中心は0面。","2面が赤いのは、辺のまん中にあった立方体。","立方体の辺は12本。3つずつの辺では、まん中は1個。","だから12個。ちなみに3面は8個、1面は6個、0面は1個で、合計27個になるよ。"],
 svg:SVG((()=>{let s="";const o=[170,30],a=[50,25],b=[-50,25],c=[0,50];const P=(i,j,k)=>`${o[0]+a[0]*i/3+b[0]*j/3+c[0]*k/3} ${o[1]+a[1]*i/3+b[1]*j/3+c[1]*k/3}`;
   const quad=(p1,p2,p3,p4,f)=>`<path d="M${p1} L${p2} L${p3} L${p4}Z" fill="${f}" stroke="currentColor" stroke-width="2"/>`;
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)s+=quad(P(i,j,0),P(i+1,j,0),P(i+1,j+1,0),P(i,j+1,0),"#ff8a8a");
   for(let i=0;i<3;i++)for(let k=0;k<3;k++)s+=quad(P(i,3,k),P(i+1,3,k),P(i+1,3,k+1),P(i,3,k+1),"#e85d5d");
   for(let j=0;j<3;j++)for(let k=0;k<3;k++)s+=quad(P(3,j,k),P(3,j+1,k),P(3,j+1,k+1),P(3,j,k+1),"#d14a4a");
   return s})().replace(/viewBox/,"viewBox"))},

{no:"第17問",genre:"論理",level:4,title:"金庫の番号",
 q:"金庫の番号は3けたで、同じ数字は使われていません。次のヒントから番号を当ててください。\n682:1つの数字が正しく、位置も正しい\n614:1つの数字が正しいが、位置がちがう\n206:2つの数字が正しいが、位置がちがう\n738:どの数字も正しくない\n780:1つの数字が正しいが、位置がちがう",
 hints:["まず「738:どの数字も正しくない」から、7・3・8を消そう。","780から7と8が消えるので、0が入っていて、3けた目ではない。","206の2つは0と、2か6のどちらか。682で「位置も正しい」のは…?"],
 ok:["042","０４２"],ans:"042",exp:"738から7・3・8は使われない。780より0が入り、3けた目以外。682の正しい数字は6か2。614と206も合わせると、2が3けた目、4が2けた目、0が1けた目で042。",
 origin:"インターネットで世界中に広まった「金庫の暗証番号」パズル。条件を1つずつ消していく、論理パズルの良い練習です。",
 steps:["738:どれも正しくない → 7・3・8は使われていない。780も見ると、7と8が消えるので0が正しく、位置がちがうので0は3けた目ではない。","206:2つが正しく、位置がちがう。0は2けた目ではないので、0は1けた目に決まる。","682:1つが正しく、位置も正しい。1けた目は0なので6はちがう、8は使われない。だから2が3けた目。","614:1つが正しく、位置ちがい。6は使われないので1か4。2けた目に1だと位置が合ってしまうので、2けた目は4。答えは042!"],
 svg:SVG(`<rect x="90" y="20" width="160" height="160" rx="16" fill="var(--card)" stroke="currentColor" stroke-width="5"/><circle cx="170" cy="86" r="36" fill="#cfefff" stroke="currentColor" stroke-width="4"/><path d="M170 58 v12" stroke="currentColor" stroke-width="4"/><rect x="120" y="138" width="100" height="30" rx="6" fill="#f2c14e" stroke="currentColor" stroke-width="3"/>${T(170,160,"? ? ?",20)}`)},

{no:"第18問",genre:"論理",level:5,title:"金と銀の箱",
 q:"3つの箱があります。1つには金貨2枚、1つには銀貨2枚、1つには金貨と銀貨が1枚ずつ入っています。箱を1つ選んで中を見ずに1枚取り出すと、金貨でした。同じ箱に残っているもう1枚も金貨である確率は?",
 hints:["「1/2」…ではありません。","金貨は全部で3枚。取り出した金貨は、そのどれかです。","3枚の金貨のうち、同じ箱にもう1枚の金貨があるのは何枚?"],
 ok:["2/3","3分の2","さんぶんのに","66%","67%"],ans:"2/3",exp:"取り出した金貨は、3枚の金貨のどれかで、どれも同じくらいありえます。そのうち2枚は「金貨2枚の箱」の金貨なので、残りも金貨である確率は2/3です。",
 origin:"フランスの数学者ベルトランが1889年に紹介した「ベルトランの箱のパラドックス」。直感と答えがずれる、確率の名問です。",
 steps:["金貨が出たから、銀貨2枚の箱ではない。残りは2箱だから1/2…と考えたくなる。","でも、注目するのは「箱」ではなく「取り出した金貨」。金貨は全部で3枚ある。","金貨2枚の箱の金貨が2枚、金銀の箱の金貨が1枚。取り出した金貨はこの3枚のどれかで、どれも同じくらいありえる。","3枚のうち2枚なら、同じ箱のもう1枚も金貨。だから確率は2/3!"],
 svg:SVG([["#f2c14e","#f2c14e"],["#d9d9d9","#d9d9d9"],["#f2c14e","#d9d9d9"]].map((cs,i)=>{const x=30+i*100;return`<rect x="${x}" y="70" width="80" height="80" rx="8" fill="var(--card)" stroke="currentColor" stroke-width="3"/>`+cs.map((c,k)=>`<circle cx="${x+24+k*32}" cy="110" r="14" fill="${c}" stroke="currentColor" stroke-width="2.5"/>`).join("")}).join("")+T(170,44,"金が出た!もう1枚も金?",18))},

{no:"第19問",genre:"数",level:4,title:"99%の左利き",
 q:"100人の部屋で、99%(99人)が左利きです。左利きの人に何人か出て行ってもらって、左利きの割合をちょうど98%にしたい。何人に出て行ってもらえばいい?",
 hints:["「1人」…ではありません。","右利きの1人は、部屋に残ります。","右利き1人が、全体の2%になればいい。"],
 ok:["50","50人","五十人"],ans:"50人",exp:"右利きは1人のまま。その1人が2%になるのは、全体が50人の時。だから100−50=50人の左利きに出てもらいます。",
 origin:"「ジャガイモのパラドックス」の仲間として知られる問題。割合が少し変わるだけで、数は大きく変わります。",
 steps:["1人出れば99人中98人で98%…と思いがち。でも98÷99は約98.99%で、まだ足りない。","右利きの人は1人のまま、部屋に残る。","98%が左利きなら、右利きは2%。1人が2%になるのは、全体が50人の時。","100人から50人になるので、50人に出てもらえばいい!"],
 svg:SVG(Array.from({length:50},(_,i)=>`<circle cx="${26+(i%10)*32}" cy="${30+Math.floor(i/10)*32}" r="11" fill="${i==49?'#f2c14e':'var(--card)'}" stroke="currentColor" stroke-width="2.5"/>`).join("")+T(170,196,"100人中99人が左利き",14))},

{no:"第20問",genre:"暗号",level:3,title:"ひとつ飛ばし",
 q:"「なつぞやとすきい」という暗号文があります。ある読み方をすると、意味のある言葉が出てきます。何という言葉?",
 hints:["8文字のうち、半分だけ使います。","1文字目、3文字目、5文字目…","奇数番目の文字だけを読もう。"],
 ok:["なぞとき","謎解き","ナゾトキ"],ans:"なぞとき",exp:"1つ飛ばしで(奇数番目の文字だけ)読むと「な・ぞ・と・き」になります。",
 steps:["8文字をそのまま読んでも、意味はわからない。","1文字目「な」、3文字目「ぞ」、5文字目「と」、7文字目「き」を拾ってみよう。","つなげると「なぞとき」!","残った偶数番目は「つ・や・す・い」。答えをかくすための、ダミーの文字なんだ。"],
 svg:SVG([..."なつぞやとすきい"].map((c,i)=>`<rect x="${14+i*40}" y="70" width="34" height="50" rx="6" fill="${i%2?'var(--card)':'#fff3c4'}" stroke="currentColor" stroke-width="2.5"/>${T(31+i*40,104,c,22)}`).join(""))},

{no:"第21問",genre:"図形",level:4,title:"内と外の正方形",
 q:"円の外側にぴったり接する大きな正方形と、円の内側にぴったり接する小さな正方形があります。大きな正方形の面積は、小さな正方形の面積の何倍?",
 hints:["円の直径を2とすると、大きな正方形の1辺は2。","小さな正方形の対角線が、円の直径と同じ長さです。","小さな正方形を回して、対角線で4つの三角形に分けてみよう。"],
 ok:["2","2倍","二倍"],ans:"2倍",exp:"小さな正方形を45度回すと、その頂点が大きな正方形の辺のまん中にきます。大きな正方形は8つの三角形、小さな正方形は4つの三角形でできるので、ちょうど2倍。",
 steps:["円の直径を2とする。大きな正方形の1辺は直径と同じ2で、面積は4。","小さな正方形の対角線は、円の直径と同じ2。","対角線が2の正方形の面積は、2×2÷2=2。","4÷2で、大きな正方形は小さな正方形の2倍!"],
 svg:SVG(`<rect x="90" y="20" width="160" height="160" fill="var(--card)" stroke="currentColor" stroke-width="4"/><circle cx="170" cy="100" r="80" fill="#cfefff" stroke="currentColor" stroke-width="3"/><rect x="113.4" y="43.4" width="113.2" height="113.2" fill="#f2c14e" stroke="currentColor" stroke-width="3"/>`)},

{no:"第22問",genre:"熟語",level:2,title:"まん中の漢字2",
 q:"まん中の□に漢字1文字を入れて、矢印の向きに読むと4つの熟語ができるようにしてください。",
 hints:["「発□」「停□」「□話」「□車」。","電気が止まることを「停□」と言います。","スマホでかけるのは「□話」。"],
 ok:["電","でん"],ans:"電",exp:"発電・停電・電話・電車。4つとも熟語になるのは「電」です。",
 steps:["「発□」「停□」「□話」「□車」を作るよ。","「停□」なら、停電、停車…。","「停車」の「車」だと「車話」ができない。「電」なら発電・停電・電話・電車!","答えは「電」。"],
 svg:cross("発","停","話","車")},

{no:"第23問",genre:"ひらめき",level:3,title:"暗やみのくつ下",
 q:"引き出しに、白いくつ下が10枚と黒いくつ下が10枚、ばらばらに入っています。真っ暗で色が見えません。同じ色のくつ下を必ず2枚そろえるには、最低何枚取り出せばいい?",
 hints:["「11枚」…ではありません。","色は2種類しかありません。","2枚取って色がちがったら、3枚目は…?"],
 ok:["3","3枚","三枚"],ans:"3枚",exp:"色は白と黒の2種類。3枚取れば、必ずどちらかの色が2枚以上になります。",
 origin:"「鳩の巣原理(ひきだし論法)」と呼ばれる考え方の、いちばん有名な例です。",
 steps:["2枚だと、白と黒が1枚ずつになることがある。","でも色は2種類しかない。","3枚目は白か黒のどちらか。だから、すでに持っているどちらかと同じ色になる。","3枚で必ずそろう!「鳩の巣原理」という考え方だよ。"],
 svg:SVG(`<rect x="40" y="60" width="260" height="110" rx="10" fill="#3a2f2a" stroke="currentColor" stroke-width="4"/><rect x="150" y="40" width="40" height="20" rx="4" fill="currentColor"/>${T(170,125,"?  ?  ?",34,{f:"#fff"})}`)},

{no:"第24問",genre:"ひらめき",level:1,title:"穴の中の土",
 q:"たて2m、よこ2m、深さ1mの穴があります。この穴の中に、土は何㎥ある?",
 hints:["2×2×1を計算…する前に、よく考えて。","「穴」とは何でしょう?","穴の中は、からっぽです。"],
 ok:["0","0㎥","0立方メートル","ゼロ","なし","ない"],ans:"0",exp:"穴は土をほったあとの、からっぽの空間。中に土はないので0です。",
 steps:["2×2×1で4㎥…と計算したくなる。","でも「穴」は、土をほり出したあとのすき間のこと。","穴の中には、土は入っていない。","答えは0。計算する前に、何を聞かれているかを考えよう。"],
 svg:SVG(`<path d="M20 80 H110 V160 H230 V80 H320 V190 H20Z" fill="#a5714a" stroke="currentColor" stroke-width="4"/><path d="M110 80 V160 H230 V80" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 6"/>${T(170,130,"?",36)}`)},

{no:"第25問",genre:"マッチ棒",level:4,type:"match",expr:"6+0=1",k:2,sol:"9-8=1",title:"ぜんぶ変わる",
 q:"マッチ棒を2本動かして、正しい式にしてください。\n(マッチ棒をタップで持ち上げ、置きたい場所をタップ)",
 hints:["記号も変わります。","「+」から1本取ると「−」。","「6」と「0」は、1本ずつ動かすと別の数字になります。"],
 ok:[],ans:"9−8=1",exp:"「+」の縦の1本を「0」のまん中に置いて「8」に。「6」の左下の1本を右上に動かして「9」に。9−8=1です。",
 origin:"答えが1通りだけになる2本動かしの式を、プログラムで全部調べて選んだ問題です。",
 steps:["2本で、数字2つと記号1つを変える必要がある。","「+」の縦を取ると「−」。その1本を「0」のまん中に置くと「8」。","「6」の左下の1本を右上に動かすと「9」。","9−8=1。3か所が全部変わる、気づきにくい答えだよ。"],
 svg:N.matchSvg("6+0=1")},

{no:"第26問",genre:"図形",level:4,type:"select",cards:["できる","できない"],sol:["できない"],title:"7つの橋",
 q:"川に2つの島があり、7本の橋で陸地とつながっています(図)。どこから出発してもいいので、7本の橋を1回ずつ、すべて渡ることはできる?\n(答えを選んでください)",
 hints:["陸地(両岸と2つの島)ごとに、つながっている橋の数を数えよう。","1回通りすぎるたびに、その陸地の橋は2本(入る・出る)使います。","橋の数が奇数の陸地は、出発点か到着点にしかなれません。"],
 ok:[],ans:"できない",exp:"4つの陸地につながる橋の数は5・3・3・3で、すべて奇数。奇数の陸地は出発点か到着点(2か所まで)にしかなれないので、1回ずつ全部渡ることはできません。",
 origin:"18世紀のドイツ(当時プロイセン)の町ケーニヒスベルクの実話。数学者オイラーがこの問題を解いたことが「グラフ理論」の始まりになりました。",
 steps:["陸地ごとに橋の数を数えると、大きい島が5本、ほかの3つの陸地が3本ずつ。","陸地を通りすぎる時は、入る橋と出る橋の2本を使う。だから途中で通る陸地の橋の数は偶数のはず。","橋の数が奇数でいいのは、出発点と到着点の2か所だけ。","でも奇数の陸地は4つもある。だから、1回ずつ全部渡ることはできない!"],
 svg:SVG(`<rect x="0" y="0" width="340" height="200" fill="#cfefff"/><path d="M0 0 H340 V40 Q170 60 0 40Z" fill="#b5e3a1" stroke="currentColor" stroke-width="3"/><path d="M0 200 H340 V160 Q170 140 0 160Z" fill="#b5e3a1" stroke="currentColor" stroke-width="3"/><ellipse cx="120" cy="100" rx="60" ry="28" fill="#b5e3a1" stroke="currentColor" stroke-width="3"/><ellipse cx="270" cy="100" rx="36" ry="26" fill="#b5e3a1" stroke="currentColor" stroke-width="3"/>`+[[90,44,90,72],[150,47,150,72],[90,128,90,155],[150,128,150,152],[180,100,234,100],[270,48,270,74],[270,126,270,154]].map(([x1,y1,x2,y2])=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a5714a" stroke-width="9" stroke-linecap="round"/>`).join(""))},

{no:"第27問",genre:"ひらめき",level:4,title:"毒入りワイン",
 q:"1000本のワインのうち、1本だけに毒が入っています。毒を飲んだネズミは、ちょうど1日後に具合が悪くなります(少しでも飲めば必ず)。1日後に毒入りの1本を確実に見つけるには、ネズミは最低何匹いれば足りる?",
 hints:["1匹のネズミが調べられるのは「具合が悪くなる/ならない」の2通り。","ネズミ1匹に何本も飲ませてもいい。いくつかのワインを混ぜて飲ませよう。","ネズミがn匹いると、結果の組み合わせは2をn回かけた数だけある。"],
 ok:["10","10匹","じゅう","十","十匹"],ans:"10匹",
 exp:"ワインに0〜999の番号をつけて2進数(0と1の10けた)で表し、1のけたのネズミに飲ませます。具合が悪くなったネズミの組み合わせが、そのまま毒入りの番号になります。2を10回かけると1024なので10匹で足ります(9匹だと512通りしかなく足りません)。",
 origin:"プログラマーの採用面接でもよく出される、世界的に有名なパズル。コンピューターが使う「2進数」の考え方がそのまま答えになります。",
 steps:["ネズミ1匹の結果は「具合が悪い」か「元気」かの2通り。ネズミの結果の組み合わせで、1000本を見分けたい。","ネズミが10匹なら、結果の組み合わせは2を10回かけた1024通り。1000本より多いから見分けられる!","やり方は、ワインの番号を0と1だけの10けたの数(2進数)にして、1になっているけたのネズミにそのワインを飲ませる。","1日後、具合が悪いネズミを1、元気なネズミを0として並べると、毒入りワインの番号になる。9匹だと512通りで足りないから、答えは10匹。"],
 svg:SVG([0,1,2,3,4,5].map(i=>{const x=22+i*48;return`<path d="M${x+10} 18 h10 v24 q10 6 10 18 v58 q0 6 -6 6 h-28 q-6 0 -6 -6 v-58 q0 -12 10 -18z" fill="${i==3?'#c9a3e6':'#8e1f3a'}" stroke="currentColor" stroke-width="3"/>`}).join("")+T(320,100,"…",28)+T(170,160,"1000本のうち毒は1本",18)+T(170,190,"ネズミは何匹?",18))},

{no:"第28問",genre:"論理",level:4,title:"3人のぼうし",
 q:"赤いぼうし2つと白いぼうし3つから、3人に1つずつかぶせました。3人は縦一列に並び、いちばん後ろのAは前の2人のぼうしが、まん中のBは前のCのぼうしが見えます。先頭のCには誰のぼうしも見えません。Aが「自分の色はわからない」と言い、続けてBも「わからない」と言いました。Cのぼうしは何色?",
 hints:["Aが「わからない」と言えたのはなぜ?もしBとCが2人とも赤だったら…?","Aの言葉から「BとCは2人とも赤ではない」とわかる。Bもそれを聞いている。","Bの立場で考えよう。もしCが赤だったら、Bは自分の色がわかるはず。"],
 ok:["白","しろ","シロ","白色","白いぼうし","白い帽子"],ans:"白",
 exp:"BとCが2人とも赤なら、Aは自分が白だとわかります。Aがわからないので「BとCの少なくとも1人は白」。Bは、もしCが赤なら自分が白だとわかるはずですが、わからないと言いました。だからCは白です。",
 origin:"「ぼうしのパズル」は、相手の発言から情報を読み取る論理パズルの定番として、世界中で昔から親しまれています。",
 steps:["赤いぼうしは2つだけ。Aから見てBとCが2人とも赤なら、Aは「自分は白」とすぐにわかるはず。","でもAは「わからない」と言った。つまり、BとCが2人とも赤ということはない。Bもこれを聞いているよ。","Bの気持ちになってみよう。もしCが赤なら、「2人とも赤ではない」から自分は白だとわかる。","でもBも「わからない」と言った。ということは、Cは赤じゃない。Cは自分の色が見えなくても、白だとわかるんだ!"],
 svg:SVG(["A","B","C"].map((n,i)=>{const x=280-i*110;return`<circle cx="${x}" cy="128" r="26" fill="var(--card)" stroke="currentColor" stroke-width="4"/>${T(x,137,n,24)}<path d="M${x-26} 102 L${x} 56 L${x+26} 102Z" fill="#e8e8e8" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>${T(x,95,"?",22)}`}).join("")+ARW(320,30,24,30)+T(34,22,"前",14,{a:"start"})+T(170,186,"ぼうしは 赤2つ・白3つ",15))},

{no:"第29問",genre:"数",level:4,title:"100個のロッカー",
 q:"廊下に1〜100番のロッカーがあり、全部閉まっています。1人目は全部のロッカーを開けます。2人目は2の倍数の番号のロッカーを、3人目は3の倍数の番号のロッカーを、開いていれば閉め、閉まっていれば開けます。これを100人目まで続けると、最後に開いているロッカーはいくつ?",
 hints:["たとえば12番のロッカーをさわるのは、何人目と何人目…?","n番のロッカーをさわる回数は、nの約数の個数と同じ。","約数の個数が奇数になるのはどんな数?1,4,9…を調べてみよう。"],
 ok:["10","10個","じゅう","十","十個","10こ"],ans:"10個",
 exp:"n番のロッカーをさわるのは、nの約数の番号の人だけ。約数は「1と12」「2と6」のようにペアになるので個数はふつう偶数ですが、4×4=16のような平方数だけはペアの片方が同じ数になり、奇数個になります。1〜100の平方数は1,4,9,…,100の10個です。",
 origin:"アメリカの数学コンテストやプログラミングの練習問題として、とても有名な「ロッカー問題」です。",
 steps:["12番のロッカーをさわるのは、1・2・3・4・6・12人目。つまり12の「約数」の人だけ。","約数は「1と12」「2と6」「3と4」のようにペアになる。ペアなら回数は偶数で、最後は閉まった状態にもどる。","でも16なら「4と4」のようにペアの相手が自分自身になる約数がある。こういう数は約数が奇数個で、最後は開いたまま。","そういう数は「同じ数を2回かけた数」。1,4,9,16,25,36,49,64,81,100の10個!"],
 svg:SVG(Array.from({length:7},(_,i)=>{const x=14+i*38;return`<rect x="${x}" y="40" width="30" height="110" rx="4" fill="${[0,3].includes(i)?'#f2c14e':'var(--card)'}" stroke="currentColor" stroke-width="3"/><circle cx="${x+22}" cy="96" r="3" fill="currentColor"/>${T(x+15,66,String(i+1),15)}`}).join("")+T(310,100,"…100",16)+T(170,185,"最後に開いているのは?",17))},

{no:"第30問",genre:"数",level:5,title:"同じ誕生日",
 q:"何人以上集まると、「同じ誕生日の2人がいる確率」が50%をこえるでしょう?(1年は365日、うるう年は考えず、どの日に生まれるのも同じくらいとします)",
 hints:["「同じ誕生日の人がいる確率」より「全員ちがう確率」のほうが計算しやすい。","2人目が1人目とちがう確率は364/365。3人目は363/365…とかけていく。","全員ちがう確率が50%を下回るのは、思っているよりずっと早いよ。"],
 ok:["23","23人","にじゅうさん","二十三","二十三人"],ans:"23人",
 exp:"全員の誕生日がちがう確率は、365/365×364/365×363/365×…と小さくなり、23人で約49.3%になります。だから同じ誕生日の2人がいる確率は約50.7%で、23人で50%をこえます。",
 origin:"「誕生日のパラドックス」と呼ばれる有名な問題。直感とのずれが大きいので、確率のふしぎさを示す例としてよく紹介されます。",
 steps:["365日あるから、180人くらい必要…と思いがち。でも、比べる「2人の組」の数がポイントなんだ。","「全員ちがう誕生日」になる確率を考える。2人目が1人目とちがう確率は364/365、3人目が2人とちがう確率は363/365。","これをかけていくと、22人で約52.4%、23人で約49.3%まで下がる。","23人だと全員ちがう確率が50%を切るから、同じ誕生日の2人がいる確率は50%をこえる。答えは23人!"],
 svg:SVG(`<rect x="110" y="30" width="120" height="110" rx="14" fill="var(--card)" stroke="currentColor" stroke-width="4"/><rect x="110" y="30" width="120" height="30" rx="14" fill="#ff8a65" stroke="currentColor" stroke-width="4"/><line x1="140" y1="20" x2="140" y2="40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><line x1="200" y1="20" x2="200" y2="40" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`+T(170,112,"同じ日?",24)+T(170,180,"何人いれば50%をこえる?",17))},

);

}

// ===== 入門問題(初期解放の問題)を「入門◯」の番号順(やさしい→むずかしい)に並べる =====
{
  const P = window.PUZZLES, n = Math.max(0, (window.SETTINGS.launchCount || 1) - 1);
  const num = q => +String(q.no).replace(/\D/g, "");
  P.splice(0, n, ...P.slice(0, n).sort((a, b) => num(a) - num(b)));
}
