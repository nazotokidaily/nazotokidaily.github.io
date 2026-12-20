window.SOKO=[
{"g": ["######", "#.   #", "###@ #", "# $  #", "#    #", "######"], "best": 14},
{"g": ["######", "#   ##", "# @  #", "# #$ #", "#.#  #", "######"], "best": 14},
{"g": ["######", "##.  #", "#@$ ##", "##   #", "##   #", "######"], "best": 15},
{"g": ["######", "#   .#", "#  # #", "#  $@#", "#  # #", "######"], "best": 17},
{"g": ["######", "#   .#", "# @# #", "#  $ #", "#  # #", "######"], "best": 22},
{"g": ["######", "#  . #", "# $# #", "#@$  #", "#  . #", "######"], "best": 20},
{"g": ["#######", "###.  #", "# $  .#", "# $# ##", "# @  ##", "#######"], "best": 28},
{"g": ["#######", "#    +#", "#    .#", "# $   #", "# $   #", "#    ##", "#######"], "best": 25},
{"g": ["#######", "# #   #", "#  $# #", "#     #", "# +#$ #", "# .#  #", "#######"], "best": 35},
{"g": ["#######", "#.  ###", "# $#  #", "#     #", "#  #$.#", "#@    #", "#######"], "best": 36},
{"g": ["#######", "###  +#", "#  .# #", "#   $ #", "# *#$ #", "#     #", "#######"], "best": 35},
{"g": ["#######", "# .# .#", "#  #$ #", "# $@* #", "#     #", "#######"], "best": 37},
{"g": ["#######", "#     #", "# $# .#", "#  *$.#", "#@    #", "#######"], "best": 38},
{"g": ["#######", "#.##  #", "# # $ #", "#. #@ #", "#*  $ #", "#   # #", "#######"], "best": 35},
{"g": ["######", "#    #", "#.$. #", "#. # #", "# $$@#", "#    #", "######"], "best": 39},
{"g": ["#######", "# #   #", "#  #  #", "#.$#  #", "#@*.$ #", "#     #", "#######"], "best": 43},
{"g": ["#######", "#     #", "#.  $ #", "#. # .#", "##$#$ #", "#@ #  #", "#######"], "best": 41},
{"g": ["#######", "#     #", "# *.$ #", "#+$#  #", "#  #  #", "#######"], "best": 44},
{"g": ["#######", "#+ #  #", "#$# $ #", "#  # .#", "#  $ .#", "#     #", "#######"], "best": 40},
{"g": ["######", "#    #", "# #$+#", "#   .#", "# $* #", "#  ###", "######"], "best": 50},
{"g": ["#######", "#  .#@#", "# $ #$#", "# . . #", "# #$$ #", "#   #.#", "#######"], "best": 40},
{"g": ["#######", "#+$.  #", "# $#  #", "# $.* #", "#     #", "#######"], "best": 42},
{"g": ["#######", "#  @  #", "#$# $ #", "# $ # #", "#.## .#", "#.. $ #", "#######"], "best": 44},
{"g": ["#######", "##+$.##", "# *####", "# .   #", "# $#$ #", "#     #", "#######"], "best": 41},
{"g": ["#######", "#.    #", "# $.$.#", "# $#$.#", "#@    #", "#######"], "best": 41},
{"g": ["#######", "#   #.#", "# $ #.#", "# # $$#", "#   *+#", "#######"], "best": 40},
{"g": ["#######", "##*#  #", "# $ $ #", "#.##. #", "#  $  #", "#.@   #", "#######"], "best": 48},
{"g": ["#######", "#  @  #", "##* $ #", "#. #* #", "#  $ ##", "#.    #", "#######"], "best": 47},
{"g": ["#######", "#     #", "##$ # #", "#    .#", "# $# *#", "#   #+#", "#######"], "best": 49},
{"g": ["#######", "#     #", "#*$ $@#", "#.#   #", "#.##$ #", "#. #  #", "#######"], "best": 47}
];
/* ミニゲーム:倉庫番(index.html の NZ().ST / app / $ / esc / save / showPts / askAd を使う) */
(function(){
const NZ=()=>window.NAZO;
const st=document.createElement("style");
st.textContent=`
.sk-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0}
.sk-lv{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:64px;border-radius:14px;border:3px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-weight:900;font-size:18px;text-decoration:none;line-height:1.1}
.sk-lv small{font-size:11px;color:#e0a000;letter-spacing:-1px;min-height:13px}
.sk-lv.done{border-color:var(--ok)}
.sk-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 10px}
.sk-bar .info{font-weight:900;flex:1;min-width:120px}
.sk-bd{touch-action:none;user-select:none;-webkit-user-select:none;display:block;width:100%;max-width:330px;margin:0 auto;border-radius:14px;background:#e9dcc3}
.sk-pad{display:grid;grid-template-columns:repeat(3,60px);grid-template-rows:repeat(2,48px);gap:6px;justify-content:center;margin:12px 0}
.sk-pad button{border-radius:14px;border:3px solid var(--ink);background:var(--card);color:var(--ink);font-size:24px;font-weight:900;cursor:pointer}
.sk-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0}
.sk-clear{background:var(--card);border:4px solid var(--acc);border-radius:18px;padding:14px;margin:12px 0;text-align:center;font-weight:800}
.sk-clear .big{font-size:28px;color:#e0a000;letter-spacing:2px}
.sk-hint{font-weight:900;text-align:center;min-height:1.6em;margin:4px 0}
`;
document.head.appendChild(st);

const LV=window.SOKO,N=LV.length;
const rec=()=>{if(!NZ().ST.soko||typeof NZ().ST.soko!=="object")NZ().ST.soko={};return NZ().ST.soko};
const starsFor=(m,best)=>m<=Math.ceil(best*1.1)?3:m<=Math.ceil(best*1.6)?2:1;
const sk=n=>"★".repeat(n)+"☆".repeat(3-n);
const DX=[0,0,-1,1],DY=[-1,1,0,0],ARW=["↑","↓","←","→"];

window.GAMES=[{id:"soko",href:"#soko",title:"倉庫番",sub:"荷物を、目印の場所まで押して運ぼう",count:()=>[Object.keys(rec()).filter(k=>rec()[k]&&rec()[k].s).length,N]}];

window.gamesPage=function(){
  document.title="ミニゲーム | 毎日ナゾ解き";
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1">ミニゲーム</h1>
  <p>パズルとは別に、いつでも遊べるミニゲームです。はじめてクリアした面は、1ポイントもらえます。</p>
  <nav class="menu" aria-label="ミニゲーム一覧">${GAMES.map(g=>{const c=g.count();return`<a class="mbtn" href="${g.href}"><span class="mic">${NZ().ICON.games}</span><span class="mtx"><b>${g.title}</b><small>${g.sub}</small></span><span class="cnt"><b>${c[0]}</b>/${c[1]}</span><span class="arr" aria-hidden="true">›</span></a>`}).join("")}</nav>
  <p class="sample" style="text-align:center">ミニゲームは、これからも増やしていきます。</p>
  <p style="text-align:center"><a class="sbtn" href="#top">トップにもどる</a></p></section>`;
};

window.sokoListPage=function(){
  document.title="倉庫番 | 毎日ナゾ解き";
  const r=rec();
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1 hc">倉庫番<span class="cnt"><b>${Object.keys(r).filter(k=>r[k]&&r[k].s).length}</b>/${N}</span></h1>
  <h3>あそびかた</h3>
  <ul><li>モカを動かして、荷物($)を押し、目印(●)の上に全部のせるとクリアです。</li><li>荷物は押すだけ。引っぱることはできません。かべや荷物が2つ並ぶと押せません。</li><li>画面をスワイプするか、下のボタンで動かします。</li><li>はじめてクリアすると1ポイント。手数が少ないほど★が増えます。</li><li>行きづまったら「1手もどす」か「やりなおし」。ヒントは1ポイントで見られます(クリア済みの面は0ポイント)。</li></ul>
  <div class="sk-grid">${LV.map((l,i)=>{const x=r[i];return`<a class="sk-lv${x&&x.s?" done":""}" href="#soko-${i+1}">${i+1}<small>${x&&x.s?sk(x.s):""}</small></a>`}).join("")}</div>
  <p style="text-align:center"><a class="sbtn" href="#games">ミニゲーム一覧</a></p></section>`;
};

window.sokoPlay=function(n){
  const idx=n-1;if(!(idx>=0&&idx<N))return location.replace("#soko");
  document.title=`倉庫番 ${n} | 毎日ナゾ解き`;
  const L=LV[idx],rows=L.g,H=rows.length,W=rows[0].length;
  const wall=new Uint8Array(W*H),goal=new Uint8Array(W*H);let box0=[],p0=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=rows[y][x],i=y*W+x;
    if(c==="#")wall[i]=1;if(c==="."||c==="*"||c==="+")goal[i]=1;if(c==="$"||c==="*")box0.push(i);if(c==="@"||c==="+")p0=i}
  let box,p,hist,moves,won=false,hintMsg="",hintDir=-1;
  const reset=()=>{box=new Set(box0);p=p0;hist=[];moves=0;won=false;hintMsg="";hintDir=-1};reset();
  const done=()=>{for(const b of box)if(!goal[b])return false;return true};
  const r0=()=>rec()[idx];
  const C=40;
  const draw=()=>{
    let s=`<svg class="sk-bd" viewBox="0 0 ${W*C} ${H*C}" role="img" aria-label="倉庫番の盤面">`;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,X=x*C,Y=y*C;
      if(wall[i])s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="#6b4a3a"/><rect x="${X+3}" y="${Y+3}" width="${C-6}" height="${C-6}" rx="4" fill="#8a6350"/>`;
      else{s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${(x+y)%2?"#efe3c8":"#e6d7b6"}"/>`;
        if(goal[i])s+=`<circle cx="${X+C/2}" cy="${Y+C/2}" r="8" fill="#f2c14e" stroke="#c98f00" stroke-width="3"/>`}}
    for(const b of box){const X=(b%W)*C,Y=Math.floor(b/W)*C,on=goal[b];
      s+=`<rect x="${X+4}" y="${Y+4}" width="${C-8}" height="${C-8}" rx="6" fill="${on?"#6ccf9a":"#d9953b"}" stroke="#5a3a1e" stroke-width="3"/><path d="M${X+9} ${Y+9}L${X+C-9} ${Y+C-9}M${X+C-9} ${Y+9}L${X+9} ${Y+C-9}" stroke="#5a3a1e" stroke-width="3" opacity=".55"/>`}
    const px=(p%W)*C,py=Math.floor(p/W)*C;
    s+=`<g><rect x="${px+6}" y="${py+7}" width="${C-12}" height="${C-12}" rx="12" fill="#fff" stroke="#0b3954" stroke-width="3"/><circle cx="${px+14}" cy="${py+19}" r="3" fill="#0b3954"/><circle cx="${px+C-14}" cy="${py+19}" r="3" fill="#0b3954"/><path d="M${px+15} ${py+27}q5 4 10 0" fill="none" stroke="#0b3954" stroke-width="2.5" stroke-linecap="round"/><path d="M${px+C/2} ${py+7}v-5" stroke="#0b3954" stroke-width="3" stroke-linecap="round"/><circle cx="${px+C/2}" cy="${py+3}" r="2.5" fill="#ff5e3a"/></g>`;
    if(hintDir>=0){const cx=px+C/2+DX[hintDir]*C*.62,cy=py+C/2+DY[hintDir]*C*.62;
      s+=`<circle cx="${cx}" cy="${cy}" r="11" fill="#ff5e3a" opacity=".92"/><text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">${ARW[hintDir]}</text>`}
    return s+`</svg>`};
  const first=()=>!(r0()&&r0().s);
  const clearHTML=()=>{if(!won)return"";const x=r0()||{},s=starsFor(moves,L.best);
    return`<div class="sk-clear" role="status"><div class="big">${sk(s)}</div><p style="margin:6px 0">クリア!手数は${moves}手(目安は${L.best}手)</p>${won==="new"?`<p style="margin:6px 0;color:var(--ok)">はじめてのクリア!1ポイントゲット</p>`:""}${x.s&&x.b<moves?`<p style="margin:6px 0">ベスト:${x.b}手</p>`:""}
    <div class="sk-acts">${n<N?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#soko-${n+1}">つぎの面へ</a>`:""}<button class="sbtn" id="skAgain">もう一度</button><a class="sbtn" href="#soko">面の一覧</a></div></div>`};
  const view=()=>{
    NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1">倉庫番 ${n}</h1>
    <div class="sk-bar"><span class="info">手数 <b id="skM">${moves}</b> ・ 目安 ${L.best}</span><a class="sbtn" href="#soko" style="min-height:38px;padding:0 12px">一覧</a></div>
    <div id="skBd">${draw()}</div>
    <p class="sk-hint" id="skH">${NZ().esc(hintMsg)}</p>
    <div id="skClr">${clearHTML()}</div>
    <div class="sk-pad" aria-label="操作ボタン"><span></span><button data-d="0" aria-label="上">↑</button><span></span><button data-d="2" aria-label="左">←</button><button data-d="1" aria-label="下">↓</button><button data-d="3" aria-label="右">→</button></div>
    <div class="sk-acts"><button class="sbtn" id="skUn">1手もどす</button><button class="sbtn" id="skRe">やりなおし</button><button class="sbtn" id="skHint">ヒント${(r0()&&r0().s)?"(0pt)":"(1pt)"}</button></div>
    <p class="msg" id="msg" style="text-align:center"></p>
    <p style="text-align:center"><a class="sbtn" href="#games">ミニゲーム一覧</a></p></section>`;
    bind()};
  const upd=()=>{NZ().$("#skBd").innerHTML=draw();NZ().$("#skM").textContent=moves;NZ().$("#skH").textContent=hintMsg;NZ().$("#skClr").innerHTML=clearHTML();const a=NZ().$("#skAgain");if(a)a.onclick=()=>{reset();view()}};
  const step=d=>{
    if(won)return false;
    const x=p%W+DX[d],y=Math.floor(p/W)+DY[d];if(x<0||y<0||x>=W||y>=H)return false;
    const q=y*W+x;if(wall[q])return false;
    const snap={p,box:new Set(box)};
    if(box.has(q)){const x2=x+DX[d],y2=y+DY[d];if(x2<0||y2<0||x2>=W||y2>=H)return false;const q2=y2*W+x2;if(wall[q2]||box.has(q2))return false;box.delete(q);box.add(q2)}
    hist.push(snap);p=q;moves++;hintMsg="";hintDir=-1;
    if(done()){const s=starsFor(moves,L.best),r=rec(),o=r[idx];let isNew=false;
      if(!o||!o.s){isNew=true;NZ().ST.pts=(NZ().ST.pts||0)+1;NZ().showPts(true)}
      if(!o||!o.s||moves<o.b)r[idx]={b:moves,s:Math.max(s,o&&o.s||0)};else if(s>o.s)o.s=s;
      NZ().save();won=isNew?"new":"again"}
    upd();return true};
  const undo=()=>{if(won||!hist.length)return;const h=hist.pop();p=h.p;box=h.box;moves--;hintMsg="";hintDir=-1;upd()};
  // ヒント:いまの盤面から最短の手順を探して、つぎの手を教える
  const solve=()=>{
    const key=(bs,pp)=>bs.join(",")+"|"+pp;
    const s0=[...box].sort((a,b)=>a-b);
    const S=[{b:s0,p,par:-1,d:-1}],seen=new Map([[key(s0,p),0]]);
    for(let h=0;h<S.length;h++){
      const c=S[h];
      if(c.b.every(b=>goal[b])){const path=[];for(let k=h;S[k].par>=0;k=S[k].par)path.push(S[k].d);return path.reverse()}
      for(let d=0;d<4;d++){const x=c.p%W+DX[d],y=Math.floor(c.p/W)+DY[d];if(x<0||y<0||x>=W||y>=H)continue;const q=y*W+x;if(wall[q])continue;
        let nb=c.b;
        const bi=c.b.indexOf(q);
        if(bi>=0){const x2=x+DX[d],y2=y+DY[d];if(x2<0||y2<0||x2>=W||y2>=H)continue;const q2=y2*W+x2;if(wall[q2]||c.b.includes(q2))continue;nb=c.b.slice();nb[bi]=q2;nb.sort((a,b)=>a-b)}
        const k=key(nb,q);if(seen.has(k))continue;seen.set(k,S.length);S.push({b:nb,p:q,par:h,d});
        if(S.length>900000)return null}}
    return null};
  const hint=()=>{
    if(won)return;
    const free=!!(r0()&&r0().s),hb=NZ().$("#skHint"),m=NZ().$("#msg");
    if(!free){
      if((NZ().ST.pts||0)<1){NZ().askAd("ヒントを見るには1ポイント必要です");return}
      if(!hb.dataset.arm){hb.dataset.arm="1";hb.textContent="もう一度押すと1ポイント使う";hb.classList.add("arm");m.textContent="";return}}
    hb.disabled=true;NZ().$("#skH").textContent="考え中…";
    setTimeout(()=>{
      const path=solve();hb.disabled=false;
      if(!path){hintMsg="この形からは、むずかしそう…。「1手もどす」か「やりなおし」を使ってみよう。";hintDir=-1;upd();hb.textContent=free?"ヒント(0pt)":"ヒント(1pt)";delete hb.dataset.arm;return}
      if(!free){NZ().ST.pts--;NZ().save();NZ().showPts(true)}
      hintDir=path[0];hintMsg=`つぎの手は ${path.slice(0,5).map(d=>ARW[d]).join(" ")} です(あと最短${path.length}手)`;
      upd();const b2=NZ().$("#skHint");if(b2){b2.textContent=free?"ヒント(0pt)":"ヒント(1pt)"}},30)};
  const bind=()=>{
    document.querySelectorAll(".sk-pad button").forEach(b=>b.onclick=()=>step(+b.dataset.d));
    NZ().$("#skUn").onclick=undo;NZ().$("#skRe").onclick=()=>{reset();view()};NZ().$("#skHint").onclick=hint;
    const a=NZ().$("#skAgain");if(a)a.onclick=()=>{reset();view()};
    const bd=NZ().$("#skBd");let sx,sy,act=false;
    bd.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;act=true});
    bd.addEventListener("pointerup",e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
      step(Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?1:0))});
    bd.addEventListener("pointercancel",()=>{act=false})};
  window.sokoKey=e=>{if(!location.hash.startsWith("#soko-"))return;const d={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3}[e.key];if(d!==undefined){e.preventDefault();step(d)}else if(e.key==="z"||e.key==="Z")undo()};
  view();
};
document.addEventListener("keydown",e=>{if(window.sokoKey)window.sokoKey(e)});
})();
