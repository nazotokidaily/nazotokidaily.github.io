window.SOKO=[
{"g": ["######", "#.   #", "###@ #", "# $  #", "#    #", "######"], "best": 14},
{"g": ["#######", "###.  #", "# $  .#", "# $# ##", "# @  ##", "#######"], "best": 28},
{"g": ["######", "#    #", "# #$+#", "#   .#", "# $* #", "#  ###", "######"], "best": 50},
{"g": ["#########", "#   $.# #", "#  #    #", "##   #  #", "#  #  ###", "##  <<$.#", "#  @    #", "#       #", "#########"], "best": 40},
{"g": ["########", "#  .v  #", "# > v@ #", "#  #v# #", "# $#   #", "# $ .# #", "#  ##  #", "########"], "best": 54},
{"g": ["########", "#   v ##", "#      #", "#>  # ^#", "#. ^  @#", "#^$ #$##", "#^ .   #", "########"], "best": 72},
{"g": ["#########", "#   #.$ #", "#  @  #.#", "#       #", "# a   # #", "##   #  #", "#      ##", "#  # $a #", "#########"], "best": 40},
{"g": ["########", "#      #", "# ## # #", "# a # $#", "#   # a#", "#      #", "#  #  $#", "#.     #", "#. @ # #", "########"], "best": 56},
{"g": ["#########", "#. $.   #", "#  # $  #", "#   #   #", "## @#   #", "# a  #  #", "#    # ##", "#  #$.  #", "#a      #", "#########"], "best": 76},
{"g": ["########", "# ##   #", "#___$# #", "#  _.  #", "# #_  ##", "#_#__B##", "#  g# @#", "########"], "best": 53},
{"g": ["#########", "##_#_# ##", "# _ _ . #", "#@_ ### #", "# _ # $ #", "# _#_  .#", "#_____$ #", "#  #_  _#", "#########"], "best": 61},
{"g": ["#########", "## @#   #", "##  ## ##", "# $$ #_.#", "#__#_ _ #", "#__ #._ #", "#     # #", "#   # __#", "#########"], "best": 66},
{"g": ["#########", "# #     #", "# D     #", "##$ .s  #", "#    #  #", "#  .    #", "# # # $ #", "#@    ###", "#########"], "best": 52},
{"g": ["########", "## D..##", "# #@  ##", "# ##$# #", "# #    #", "#D  s  #", "# $ #  #", "##    ##", "########"], "best": 63},
{"g": ["##########", "## @#    #", "#    .   #", "#  #   #.#", "# $  s$  #", "##   ##$##", "#   .  D #", "##########"], "best": 74},
{"g": ["##########", "#@   ## ##", "# s    D##", "#    $   #", "#   # # ##", "#   $ #. #", "#  ##>>>.#", "##########"], "best": 48},
{"g": ["########", "##  . .#", "#a    ##", "#^ <#$ #", "# #^  ##", "# $    #", "#  @a  #", "#      #", "########"], "best": 49},
{"g": ["##########", "#__   __ #", "#   .    #", "#  g     #", "#  ___   #", "#  _## s #", "#__# # # #", "# B$D    #", "# _#  #@ #", "##########"], "best": 67},
{"g": ["########", "#  _  g#", "#_ _#B_#", "#_#_ @ #", "#_g_####", "#a_    #", "#$_# a #", "# _# __#", "########"], "best": 70},
{"g": ["##########", "#____ v_ #", "#_B___v_ #", "#_   @ _ #", "#__ <# g #", "# #_$  # #", "## g___# #", "#  #    ##", "#        #", "##########"], "best": 81}
];
/* ミニゲーム:倉庫番(index.html の window.NAZO 経由で ST / app / save などを使う) */
(function(){
const NZ=()=>window.NAZO;
const st=document.createElement("style");
st.textContent=`
.sk-pg .sbtn{white-space:nowrap;padding:0 12px}
.sk-top{display:flex;align-items:center;gap:10px;margin:0 0 10px}
.sk-top .ttl{flex:1;text-align:center;line-height:1.1}
.sk-top .ttl small{display:block;font-size:12px;font-weight:800;color:var(--sub);letter-spacing:.1em}
.sk-top .ttl b{font-size:26px;font-weight:900;letter-spacing:.04em}
.sk-nav{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid var(--ink);background:var(--card);color:var(--ink);font-size:24px;font-weight:900;text-decoration:none}
.sk-nav.off{opacity:.25;pointer-events:none}
.sk-stats{display:grid;grid-template-columns:minmax(0,180px);justify-content:center;gap:8px;margin:0 0 12px}
.sk-stat{background:var(--card);border:3px solid var(--line);border-radius:14px;padding:6px 4px;text-align:center;line-height:1.15}
.sk-stat small{display:block;font-size:11px;font-weight:800;color:var(--sub)}
.sk-stat b{font-size:20px;font-weight:900}
.sk-stat.gold{border-color:var(--acc)}
.sk-stat.gold b{color:#d99a00}
.sk-frame{position:relative;max-width:360px;margin:0 auto;padding:12px;border-radius:24px;background:linear-gradient(160deg,#7a4f36,#4a2c1d);box-shadow:inset 0 2px 0 #ffffff33,inset 0 -4px 0 #00000040,0 10px 0 #0b395422,0 18px 34px #0b395433}
.sk-frame:before{content:"";position:absolute;inset:5px;border-radius:19px;border:2px dashed #ffffff22;pointer-events:none}
.sk-stage{position:relative;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:12px;overflow:hidden;box-shadow:inset 0 0 0 2px #00000033}
.sk-stage>svg.bg{position:absolute;inset:0;width:100%;height:100%;display:block}
.sk-portal{transform-box:fill-box;transform-origin:center;animation:skSpin 2.4s linear infinite}
@keyframes skSpin{to{transform:rotate(360deg)}}
.sk-moka.warp .bob{animation:skWarp .35s}
@keyframes skWarp{0%{transform:scale(.1) rotate(-180deg);opacity:0}100%{transform:scale(1);opacity:1}}
.sk-lv .tag{position:absolute;top:6px;left:6px;font-size:10px;font-weight:900;padding:1px 6px;border-radius:999px;color:#fff}
.sk-door{position:absolute;z-index:5;transition:opacity .2s}
.sk-door svg{width:100%;height:100%;display:block}
.sk-door .bars{transition:transform .25s}
.sk-door.open .bars{transform:translateY(-78%)}
.sk-door.open{opacity:.55}
.sk-goal{transform-box:fill-box;transform-origin:center;animation:skPulse 1.6s ease-in-out infinite}
@keyframes skPulse{50%{transform:scale(1.18);opacity:.75}}
.sk-obj{position:absolute;transition:left .13s ease-out,top .13s ease-out}
.sk-obj.snap{transition:none}
.sk-box svg{position:absolute;inset:6%;width:88%;height:88%;filter:drop-shadow(0 3px 0 #00000040);transition:transform .15s}
.sk-box .c1{fill:#e0a050}.sk-box .c2{fill:#b8742e}.sk-box .c3{fill:#f3c27a}
.sk-box .x{stroke:#b8742e}.sk-box.on .x{stroke:#d9a200}
.sk-box.on .c1{fill:#ffd34d}.sk-box.on .c2{fill:#d9a200}.sk-box.on .c3{fill:#fff0a8}
.sk-box .ok{opacity:0;transition:opacity .2s}.sk-box.on .ok{opacity:1}
.sk-box.pop svg{animation:skPop .35s}
@keyframes skPop{40%{transform:scale(1.18) rotate(-4deg)}}
.sk-box .spark{position:absolute;inset:-20%;pointer-events:none;opacity:0}
.sk-box.pop .spark{animation:skSpark .5s}
@keyframes skSpark{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(1.25)}}
.sk-moka .face{position:absolute;left:-28%;top:-62%;width:156%;height:156%;transition:transform .12s}
.sk-moka .face.l{transform:scaleX(-1)}
.sk-moka .bob{width:100%;height:100%;animation:skBob 1.4s ease-in-out infinite}
.sk-moka .bob svg{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 2px #00000045)}
@keyframes skBob{50%{transform:translateY(-4%)}}
.sk-moka.push .bob{animation:skPush .18s}
@keyframes skPush{50%{transform:scale(1.08,.92) translateY(5%)}}
.sk-moka.bump .bob{animation:skBump .3s}
@keyframes skBump{25%{transform:translateX(-6%)}75%{transform:translateX(6%)}}
.sk-moka.win{z-index:120!important}
.sk-moka.win .bob{animation:skJump .6s ease-in-out infinite}
@keyframes skJump{50%{transform:translateY(-18%)}}
.sk-arrow{position:absolute;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:90}
.sk-arrow[hidden]{display:none}
.sk-arrow i{font-style:normal;width:62%;height:62%;border-radius:50%;background:#ff5e3a;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:clamp(14px,4.4vw,20px);box-shadow:0 3px 0 #b8341a,0 0 0 4px #ffffff99;animation:skNudge .8s ease-in-out infinite}
@keyframes skNudge{50%{transform:scale(1.15)}}
.sk-win{position:absolute;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,#0b395488,#0b3954cc);color:#fff;text-align:center;animation:fadein .3s;pointer-events:none}
.sk-win b{font-size:clamp(30px,10vw,44px);font-weight:900;letter-spacing:.08em;text-shadow:0 4px 0 #0b3954}
.sk-win .stars{font-size:clamp(28px,9vw,40px);letter-spacing:4px}
.sk-win .stars span{display:inline-block;color:#ffffff44;transform:scale(0)}
.sk-win .stars span.on{color:#ffd34d;text-shadow:0 0 12px #ffd34d}
.sk-win .stars span{animation:skStar .4s forwards}
.sk-win .stars span:nth-child(2){animation-delay:.25s}.sk-win .stars span:nth-child(3){animation-delay:.5s}
@keyframes skStar{60%{transform:scale(1.4)}100%{transform:scale(1)}}
.sk-cf{position:absolute;top:-8%;width:8px;height:12px;border-radius:2px;z-index:101;animation:skFall linear forwards;pointer-events:none}
@keyframes skFall{to{transform:translateY(560px) rotate(720deg);opacity:.2}}
.sk-say{display:flex;align-items:center;gap:8px;max-width:360px;margin:12px auto 0;min-height:48px}
.sk-say .mini{flex:none;width:46px;height:46px}
.sk-say .mini svg{width:100%;height:100%}
.sk-say p{flex:1;margin:0;position:relative;background:var(--card);border:3px solid var(--ink);border-radius:16px;padding:7px 12px;font-weight:800;font-size:14px;line-height:1.45}
.sk-say p:before{content:"";position:absolute;left:-10px;top:50%;margin-top:-7px;border:7px solid transparent;border-right-color:var(--ink);border-left:0}
.sk-ctl{display:flex;align-items:center;justify-content:center;gap:14px;margin:14px 0 6px}
.sk-pad{display:grid;grid-template-columns:repeat(3,54px);grid-template-rows:repeat(3,50px);gap:4px}
.sk-pad button{border-radius:14px;border:0;background:var(--ink);color:var(--card);font-size:22px;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #0b395466;touch-action:manipulation}
.sk-pad button:active{transform:translateY(3px);box-shadow:0 1px 0 #0b395466}
.sk-pad .wait{font-size:15px;background:var(--acc);color:#0b3954}
.sk-box.wpin svg{animation:skWarp .35s}
.sk-pad .mid{border-radius:50%;background:var(--card);border:3px solid var(--line);box-shadow:none;align-self:center;justify-self:center;width:30px;height:30px}
.sk-side{display:flex;flex-direction:column;gap:8px}
.sk-side button{min-width:104px;min-height:44px;border-radius:14px;border:3px solid var(--ink);background:var(--card);color:var(--ink);font:inherit;font-weight:900;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:5px;touch-action:manipulation}
.sk-side button.hint{border-color:#e0a000;background:#fff5d6;color:#6b4a00}
.sk-side button.arm{background:var(--hot);border-color:var(--hot);color:#fff}
.sk-side button:disabled{opacity:.4}
.sk-clear{background:var(--card);border:4px solid var(--acc);border-radius:18px;padding:14px;margin:14px auto 0;max-width:360px;text-align:center;font-weight:800;animation:fadein .3s}
.sk-clear p{margin:4px 0}
.sk-acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0 0}
.sk-help{max-width:360px;margin:14px auto 0;font-size:13px;color:var(--sub);text-align:center}
.sk-sum{display:flex;gap:8px;justify-content:center;margin:6px 0 12px}
.sk-sum span{background:var(--card);border:3px solid var(--line);border-radius:999px;padding:3px 14px;font-weight:900}
.rnd{border:3px solid var(--acc);border-radius:18px;padding:12px;margin:12px 0;background:var(--card)}
.rnd>b{font-size:17px}.rnd p{margin:2px 0 10px;font-size:13px;color:var(--sub)}
.rnd-b{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rnd-b a{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:56px;border-radius:14px;background:var(--ink);color:var(--card);font-weight:900;font-size:15px;text-decoration:none;box-shadow:0 4px 0 #0b395466}
.rnd-b a small{font-size:11px;font-weight:800;opacity:.85}
@media(max-width:389px){.sk-pg{gap:6px!important}.sk-pg.top{display:flex!important;flex-wrap:nowrap}.sk-pg .sbtn{padding:0 8px;font-size:13px}.sk-pad{grid-template-columns:repeat(3,46px)!important}.sk-ctl{gap:10px!important}.sk-side{min-width:0;flex:1}.sk-side button{min-width:0!important;font-size:13px!important;padding:0 4px;white-space:nowrap}.rnd-b{gap:6px!important}.rnd-b a{font-size:13px!important}}
.rnd-b a:active{transform:translateY(3px);box-shadow:0 1px 0 #0b395466}
.sk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
.sk-lv{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px 6px;border-radius:16px;border:3px solid var(--line);background:var(--card);color:var(--ink);text-decoration:none;font-weight:900}
.sk-lv svg{width:100%;max-width:92px;aspect-ratio:1;border-radius:8px}
.sk-lv .no{font-size:15px}
.sk-lv small{font-size:13px;color:#e0a000;letter-spacing:1px;min-height:16px}
.sk-lv small.none{color:var(--line)}
.sk-lv.done{border-color:var(--ok)}
.sk-lv.done:after{content:"✓";position:absolute;top:-8px;right:-8px;width:24px;height:24px;border-radius:50%;background:var(--ok);color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center}
`;
document.head.appendChild(st);

const LV=window.SOKO,N=LV.length;
// 30問→20問に減らしたときに、残した問題のクリア記録を新しい番号へ移す
const KEPT=[0,1,3,5,7,9,10,12,14,15,16,17,20,22,23,25,26,27,28,29];
const rec=()=>{const S=NZ().ST;delete S.soko;delete S.sk;delete S.sk2;delete S.sk3;if(!S.sk5||typeof S.sk5!=="object"){S.sk5={};const o=S.sk4||{};KEPT.forEach((k,i)=>{if(o[k])S.sk5[i]=o[k]})}delete S.sk4;return S.sk5};
const star3=best=>Math.ceil(best*1.1),star2=best=>Math.ceil(best*1.6);
const starsFor=(m,best)=>m<=star3(best)?3:m<=star2(best)?2:1;
const sk=n=>"★".repeat(n)+"☆".repeat(3-n);
const DX=[0,0,-1,1],DY=[-1,1,0,0],ARW=["↑","↓","←","→"];
const moka=m=>window.CHARA?window.CHARA(m,1):"";
const cleared=()=>Object.keys(rec()).filter(k=>rec()[k]&&rec()[k].s).length;
const starSum=()=>Object.values(rec()).reduce((a,r)=>a+(r&&r.s||0),0);
const parse=L=>{const rows=L.g,H=rows.length,W=rows[0].length,N2=W*H,wall=new Uint8Array(N2),goal=new Uint8Array(N2),ice=new Uint8Array(N2),dr=new Uint8Array(N2),sw=new Uint8Array(N2),ow=new Int8Array(N2).fill(-1),por=new Int16Array(N2).fill(-1),box=[];let p=0;const pl={};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=rows[y][x]||" ",i=y*W+x;
    if(c==="#")wall[i]=1;if(c==="."||c==="*"||c==="+"||c==="g"||c==="G")goal[i]=1;if(c==="$"||c==="*"||c==="B"||c==="G")box.push(i);if(c==="@"||c==="+")p=i;if("_gBG".includes(c))ice[i]=1;if(c==="D")dr[i]=1;if(c==="s"||c==="S")sw[i]=1;if(c==="S")box.push(i);
    const a="^v<>".indexOf(c);if(a>=0)ow[i]=a;
    if(c>="a"&&c<="f"){if(pl[c]===undefined)pl[c]=i;else{por[i]=pl[c];por[pl[c]]=i}}}
  const pc={};let k=0;for(let i=0;i<N2;i++)if(por[i]>=0&&pc[i]===undefined){pc[i]=k;pc[por[i]]=k;k++}
  const sws=[];for(let i=0;i<N2;i++)if(sw[i])sws.push(i);
  return{W,H,wall,goal,ice,dr,sw,sws,hasD:sws.length>0,ow,por,pc,box,p,hasA:ow.some(v=>v>=0),hasP:k>0,hasI:ice.some(v=>v)}};
const NB=(M,c,d)=>{const x=c%M.W+DX[d],y=Math.floor(c/M.W)+DY[d];return x<0||y<0||x>=M.W||y>=M.H?-1:y*M.W+x};
// 1回の入力:c から d へ。氷ではすべる。{t:1 移動 / 2 押す, np, pb, pb2, wf(入ったワープ床), n(進んだマス数)} だめなら null
const isOpen=(M,occ)=>M.sws.some(s=>occ[s]);
// 1ターン:a=0〜3は移動、4は待つ。そのあと、矢印(コンベア)→ワープの順に仕掛けが動く
const turnJS=(M,b0,p0,a)=>{const bx=b0.slice();let p=p0;const N2=M.W*M.H,occ=new Int16Array(N2).fill(-1);bx.forEach((b,i)=>occ[b]=i);occ[p]=100;
  const ord=bx.map((b,i)=>i).sort((x,y)=>b0[x]-b0[y]);
  const open=()=>M.sws.some(s=>occ[s]>=0&&occ[s]<100);
  const frames=[];let pushed=false,n=0;
  if(a<4){const d=a,op=open();let cur=p,moved=false,why="";
    for(;;){const x=NB(M,cur,d);if(x<0||M.wall[x]){why="wall";break}
      if(M.dr[x]&&!op){why="door";break}
      if(M.ow[x]>=0&&M.ow[x]===(d^1)){why="arrow";break}
      const o=occ[x];
      if(o>=0&&o<100){const b2=NB(M,x,d);if(b2>=0&&!M.wall[b2]&&!M.dr[b2]&&occ[b2]===-1&&!(M.ow[b2]>=0&&M.ow[b2]===(d^1))){occ[x]=-1;occ[b2]=o;bx[o]=b2;cur=x;moved=true;pushed=true;n++}
        else why=b2>=0&&M.dr[b2]?"boxdoor":b2>=0&&M.ow[b2]>=0&&M.ow[b2]===(d^1)?"boxarrow":"box";break}
      cur=x;moved=true;n++;if(!M.ice[cur])break}
    if(!moved)return{fail:why};
    occ[p]=-1;p=cur;occ[p]=100;frames.push({bx:bx.slice(),p,n,warp:[]})}
  else frames.push({bx:bx.slice(),p,n:0,warp:[]});
  if(M.hasA){const mv=new Uint8Array(bx.length+1);let ch=true,any=false;const seq=[...ord,-1];
    while(ch){ch=false;for(const o of seq){const k=o<0?bx.length:o;if(mv[k])continue;const isB=o>=0,c=isB?bx[o]:p,d=M.ow[c];if(d<0)continue;const t=NB(M,c,d);
      if(t<0||M.wall[t]||occ[t]!==-1)continue;if(M.dr[t]&&(isB||!open()))continue;if(M.ow[t]>=0&&M.ow[t]===(d^1))continue;
      occ[c]=-1;if(isB){bx[o]=t;occ[t]=o}else{p=t;occ[t]=100}mv[k]=1;ch=true;any=true}}
    if(any)frames.push({bx:bx.slice(),p,n:1,warp:[]})}
  if(M.hasP){const warp=[];for(let A=0;A<N2;A++){const B=M.por[A];if(B<0||B<A)continue;const oa=occ[A],ob=occ[B];if(oa===-1&&ob===-1)continue;
      occ[A]=-1;occ[B]=-1;const put=(o,c)=>{if(o===100)p=c;else bx[o]=c;occ[c]=o;warp.push(o)};if(oa!==-1)put(oa,B);if(ob!==-1)put(ob,A)}
    if(warp.length)frames.push({bx:bx.slice(),p,n:0,warp})}
  return{bx,p,frames,pushed,n}};
const ARW5=["↑","↓","←","→","待"];
const PCOL=[["#a35cff","#e3ccff"],["#14b8a6","#c8f5ee"],["#ff5e9a","#ffd0e2"]];
// 床・かべ・目印(動かないもの)の絵
const C=40;
const bgSVG=(M,thumb)=>{const{W,H,wall,goal}=M;let s=`<svg class="bg" viewBox="0 0 ${W*C} ${H*C}" preserveAspectRatio="none" aria-hidden="true">`;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,X=x*C,Y=y*C;
    if(wall[i]){
      s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="#4a3022"/>`;
      if(thumb)continue;
      const top=y>0&&!wall[i-W];
      s+=`<rect x="${X+1.5}" y="${Y+1.5}" width="${C-3}" height="${C-8}" rx="4" fill="#8c6046"/><rect x="${X+1.5}" y="${Y+1.5}" width="${C-3}" height="5" rx="3" fill="#a87a5c"/>`
        +`<path d="M${X+2} ${Y+17}H${X+C-2}M${X+(y%2?14:26)} ${Y+2}V${Y+17}M${X+(y%2?27:13)} ${Y+17}V${Y+C-7}" stroke="#6e4733" stroke-width="2"/>`
        +(top?`<rect x="${X}" y="${Y}" width="${C}" height="3" fill="#c49a78"/>`:"");
    }else{
      if(M.ice[i]){s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${thumb?"#9fdcf5":(x+y)%2?"#bfeaff":"#aee2fb"}"/>`;
        if(!thumb)s+=`<path d="M${X+6} ${Y+30}L${X+16} ${Y+20}M${X+12} ${Y+34}L${X+30} ${Y+16}M${X+24} ${Y+12}L${X+30} ${Y+6}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect x="${X+.5}" y="${Y+.5}" width="${C-1}" height="${C-1}" fill="none" stroke="#7cc8ea" stroke-width="1"/>`}
      else s+=`<rect x="${X}" y="${Y}" width="${C}" height="${C}" fill="${(x+y)%2?"#f4e3c1":"#ecd7ae"}"/>`;
      if(!thumb&&!M.ice[i]){s+=`<path d="M${X} ${Y+C/2}H${X+C}M${X+((y%2)?10:30)} ${Y}V${Y+C/2}M${X+((y%2)?30:10)} ${Y+C/2}V${Y+C}" stroke="#d9bf8e" stroke-width="1.2"/>`;
        if(y>0&&wall[i-W])s+=`<rect x="${X}" y="${Y}" width="${C}" height="7" fill="#00000022"/>`;
        if(x>0&&wall[i-1])s+=`<rect x="${X}" y="${Y}" width="5" height="${C}" fill="#00000014"/>`}
      if(M.ow[i]>=0){const r=[0,180,270,90][M.ow[i]],cx=X+C/2,cy=Y+C/2;
        s+=thumb?`<path d="M${cx} ${cy-11}L${cx+10} ${cy+7}H${cx-10}Z" fill="#3b82f6" transform="rotate(${r} ${cx} ${cy})"/>`
        :`<rect x="${X+3}" y="${Y+3}" width="${C-6}" height="${C-6}" rx="7" fill="#cfe6ff" stroke="#3b82f6" stroke-width="2.5"/><g transform="rotate(${r} ${cx} ${cy})"><path d="M${cx-9} ${cy+1}L${cx} ${cy-8}L${cx+9} ${cy+1}M${cx-9} ${cy+10}L${cx} ${cy+1}L${cx+9} ${cy+10}" fill="none" stroke="#1d5fd1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`}
      if(M.por[i]>=0){const [c1,c2]=PCOL[M.pc[i]%3],cx=X+C/2,cy=Y+C/2;
        s+=thumb?`<circle cx="${cx}" cy="${cy}" r="12" fill="${c1}"/><circle cx="${cx}" cy="${cy}" r="6" fill="${c2}"/>`
        :`<circle cx="${cx}" cy="${cy}" r="16" fill="${c2}"/><g class="sk-portal"><circle cx="${cx}" cy="${cy}" r="13" fill="none" stroke="${c1}" stroke-width="4" stroke-dasharray="14 6"/><circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${c1}" stroke-width="3" stroke-dasharray="7 4"/></g><circle cx="${cx}" cy="${cy}" r="3" fill="${c1}"/>`}
      if(M.sw[i])s+=thumb?`<circle cx="${X+C/2}" cy="${Y+C/2}" r="11" fill="#ef4444"/>`:`<rect x="${X+5}" y="${Y+5}" width="${C-10}" height="${C-10}" rx="8" fill="#9ca3af" stroke="#4b5563" stroke-width="2.5"/><circle cx="${X+C/2}" cy="${Y+C/2}" r="9" fill="#ef4444" stroke="#991b1b" stroke-width="2.5"/><circle cx="${X+C/2-3}" cy="${Y+C/2-3}" r="2.5" fill="#fff" opacity=".8"/>`;
      if(M.dr[i]&&thumb)s+=`<rect x="${X+4}" y="${Y+2}" width="${C-8}" height="${C-4}" rx="3" fill="#6b7280"/>`;
      if(goal[i])s+=thumb?`<circle cx="${X+C/2}" cy="${Y+C/2}" r="9" fill="#f2c14e"/>`
        :`<g class="sk-goal"><circle cx="${X+C/2}" cy="${Y+C/2}" r="13" fill="#ffd34d55"/><circle cx="${X+C/2}" cy="${Y+C/2}" r="8.5" fill="#ffd34d" stroke="#d99a00" stroke-width="3"/><circle cx="${X+C/2-2}" cy="${Y+C/2-2}" r="2.5" fill="#fff"/></g>`}}
  return s+`</svg>`};
const thumbSVG=M=>{let s=bgSVG(M,true).replace(' class="bg"','');s=s.slice(0,-6);
  for(const b of M.box){const X=(b%M.W)*C,Y=Math.floor(b/M.W)*C;s+=`<rect x="${X+6}" y="${Y+6}" width="${C-12}" height="${C-12}" rx="5" fill="${M.goal[b]?"#ffd34d":"#d9953b"}" stroke="#5a3a1e" stroke-width="3"/>`}
  const X=(M.p%M.W)*C,Y=Math.floor(M.p/M.W)*C;s+=`<circle cx="${X+C/2}" cy="${Y+C/2}" r="12" fill="#fff" stroke="#22324a" stroke-width="3"/><circle cx="${X+C/2}" cy="${Y+C/2}" r="5" fill="#7ff3ff"/>`;
  return s+`</svg>`};
const CRATE=`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="38" height="38" rx="5" class="c2"/><rect x="5" y="5" width="30" height="30" rx="2" class="c1"/><path d="M7 7L33 33M33 7L7 33" stroke-width="6" class="x" fill="none"/><rect x="1" y="1" width="38" height="5" rx="3" class="c3"/><circle cx="5" cy="5" r="1.6" fill="#5a3a1e"/><circle cx="35" cy="5" r="1.6" fill="#5a3a1e"/><circle cx="5" cy="35" r="1.6" fill="#5a3a1e"/><circle cx="35" cy="35" r="1.6" fill="#5a3a1e"/><rect x="1" y="1" width="38" height="38" rx="5" fill="none" stroke="#5a3a1e" stroke-width="2.5"/><g class="ok"><circle cx="20" cy="20" r="9" fill="#fff"/><path d="M15 20l3.5 3.5L25 16.5" fill="none" stroke="#1f9d6a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
const DOOR=`<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="4" fill="#00000022"/><g class="bars"><rect x="3" y="3" width="34" height="34" rx="3" fill="#6b7280" stroke="#374151" stroke-width="2.5"/><path d="M11 5v30M20 5v30M29 5v30" stroke="#d1d5db" stroke-width="3"/><rect x="3" y="17" width="34" height="5" fill="#ef4444"/></g></svg>`;
const SPARK=`<svg class="spark" viewBox="0 0 40 40" aria-hidden="true"><g stroke="#ffd34d" stroke-width="3" stroke-linecap="round"><path d="M20 2v6M20 32v6M2 20h6M32 20h6M7 7l4 4M29 29l4 4M33 7l-4 4M11 29l-4 4"/></g></svg>`;

// ===== ランダムステージ(倉庫番パズル・光のリングパズル共通) =====
const RLV=["","かんたん","ふつう","むずかしい"];
const dayKey=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
// 記録:c=クリアした数(難しさごと) / k=最近クリアした面 / d=最後にポイントをもらった日
const rndRec=game=>{const S=NZ().ST;if(!S.rnd||typeof S.rnd!=="object")S.rnd={};const o=S.rnd[game]=S.rnd[game]||{};o.c=o.c||[0,0,0];o.k=o.k||[];return o};
let wk=null,wid=0;const waits=new Map(),cache=new Map();
const make=(game,lv,seed)=>{const key=game+lv+seed;if(cache.has(key))return Promise.resolve(cache.get(key));
  const keep=L=>{cache.set(key,L);if(cache.size>30)cache.delete(cache.keys().next().value);return L},plain=()=>new Promise(ok=>setTimeout(()=>ok(keep(MINIGEN[game](lv,seed))),60));
  try{if(!wk){wk=new Worker("minigen.js");wk.onmessage=e=>{const w=waits.get(e.data.id);if(w){waits.delete(e.data.id);w.ok(e.data.r)}};wk.onerror=()=>{const a=[...waits.values()];waits.clear();wk=null;a.forEach(w=>w.ng())}}}catch(e){return plain()}
  return new Promise((ok,ng)=>{const id=++wid;waits.set(id,{ok,ng});wk.postMessage({id,fn:game,args:[lv,seed]})}).then(keep,plain)};
window.MINIRND={
  name:lv=>RLV[lv],
  href:(game,lv)=>`#${game}-r${lv}-${Math.random().toString(36).slice(2,8).padEnd(6,"0")}`,
  // 一覧ページに出す入口
  panel:game=>{const o=rndRec(game);return`<div class="rnd"><b>ランダムステージ</b><p>遊ぶたびに、新しい面ができます。1日1回、はじめてのクリアで1ポイント。</p><div class="rnd-b">${[1,2,3].map(lv=>`<a href="#${game}" data-rnd="${game}" data-lv="${lv}">${RLV[lv]}<small>クリア ${o.c[lv-1]}</small></a>`).join("")}</div></div>`},
  done:(game,key)=>rndRec(game).k.includes(key),
  // クリアを記録する。ポイントがもらえたら true
  clear:(game,lv,key)=>{const o=rndRec(game);if(o.k.includes(key))return false;o.k.push(key);if(o.k.length>40)o.k.shift();o.c[lv-1]++;
    const pt=o.d!==dayKey();if(pt){o.d=dayKey();NZ().ST.pts=(NZ().ST.pts||0)+1;NZ().showPts(true)}NZ().save();return pt},
  // #soko-r2-abc123 のような住所から、面を作って始める
  open:(game,h,play)=>{const m=/^r([1-3])-([0-9a-z]{1,12})$/.exec(h);if(!m)return location.replace("#"+game);const lv=+m[1],hash=`#${game}-${h}`;
    NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1">ランダム・${RLV[lv]}</h1><div class="sk-say" style="margin:24px auto"><div class="mini">${moka("think")}</div><p role="status">新しい面を作っているよ…</p></div><p style="text-align:center"><a class="sbtn" href="#${game}">一覧にもどる</a></p></section>`;
    make(game,lv,m[2]).then(L=>{if(location.hash===hash)play({L,lv,key:h})})}
};
document.addEventListener("click",e=>{const a=e.target.closest("[data-rnd]");if(!a)return;e.preventDefault();location.hash=MINIRND.href(a.dataset.rnd,+a.dataset.lv)});

window.GAMES=[{id:"soko",href:"#soko",title:"倉庫番パズル",sub:"荷物を、目印の場所まで押して運ぼう",count:()=>[cleared(),N]}];

window.gamesPage=function(){
  document.title="ミニゲーム | 毎日ナゾ解き";
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1">ミニゲーム</h1>
  <p>パズルとは別に、いつでも遊べるミニゲームです。はじめてクリアした面は、1ポイントもらえます。遊ぶたびに新しい面ができる「ランダムステージ」もあります。</p>
  <nav class="menu" aria-label="ミニゲーム一覧">${GAMES.map(g=>{const c=g.count();return`<a class="mbtn" href="${g.href}"><span class="mic">${NZ().ICON.games}</span><span class="mtx"><b>${g.title}</b><small>${g.sub}</small></span><span class="cnt"><b>${c[0]}</b>/${c[1]}</span><span class="arr" aria-hidden="true">›</span></a>`}).join("")}</nav>
  <p class="sample" style="text-align:center">ミニゲームは、これからも増やしていきます。</p>
  <p style="text-align:center"><a class="sbtn" href="#top">トップにもどる</a></p></section>`;
};

window.sokoListPage=function(){
  document.title="倉庫番パズル | 毎日ナゾ解き";
  const r=rec();
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1 hc">倉庫番パズル<span class="cnt"><b>${cleared()}</b>/${N}</span></h1>
  <p class="pnote">荷物を押して、光る目印の上に全部のせるパズルです。クリアした面にはチェックがつきます。</p>
  ${MINIRND.panel("soko")}
  <div class="sk-grid">${LV.map((l,i)=>{const x=r[i];return`<a class="sk-lv${x&&x.s?" done":""}" href="#soko-${i+1}">${(()=>{const M=parse(l);return thumbSVG(M);void((M.hasA+M.hasP+M.hasI>1)?`<span class="tag" style="background:#ff5e3a">ミックス</span>`:M.hasI?`<span class="tag" style="background:#0ea5e9">氷</span>`:M.hasA?`<span class="tag" style="background:#3b82f6">一方通行</span>`:M.hasP?`<span class="tag" style="background:#a35cff">ワープ</span>`:"")})()}<span class="no">${i+1}</span></a>`}).join("")}</div>
  <h3>あそびかた</h3>
  <ul><li>盤面をスワイプするか、矢印ボタンでモカを動かします。</li><li>荷物は押すだけ。かべの前や、荷物が2つ並んでいると押せません。</li><li>はじめてクリアすると1ポイント。</li><li>ヒントは1ポイント(クリアした面は0ポイント)。</li><li><b>矢印の床</b>(青い矢印):1手ごとに、上にのっているモカや荷物を矢印の向きに1マス運びます。矢印と反対側からは乗れません。</li><li><b>ワープ床</b>(うずまき):1手ごとに、上にのっているモカや荷物を、同じ色のもう片方のワープ床へ移します。荷物もワープできます。</li><li>矢印やワープのある面では「待つ」ボタン(何もしないで1手すすめる)も使えます。</li><li><b>氷の床</b>(水色):のるとすべって、かべや荷物にぶつかるか、氷が終わるまで止まりません。ぶつかった荷物は1マス押せます。</li><li><b>スイッチと扉</b>:赤いスイッチの上に荷物があるあいだだけ、灰色の扉が開いて通れます。荷物は扉を通れません。</li></ul>
  <p style="text-align:center"><a class="sbtn" href="#games">ミニゲーム一覧</a></p></section>`;
};

window.sokoPlay=function(n,Z){   // Z:ランダムステージ({L,lv,key})
  const idx=n-1,HASH="#soko-"+(Z?Z.key:n);if(!Z&&!(idx>=0&&idx<N))return location.replace("#soko");
  document.title=`倉庫番パズル ${Z?"ランダム・"+MINIRND.name(Z.lv):n} | 毎日ナゾ解き`;
  const L=Z?Z.L:LV[idx],M=parse(L),{W,H,wall,goal}=M,K=M.box.length;let showAt=-1;
  let bx,p,hist,moves,won,face,mood,hintDir,say;
  const SAY0=(M.hasA+M.hasP+M.hasI+M.hasD>1)?`${[M.hasA&&"矢印",M.hasP&&"ワープ",M.hasI&&"氷",M.hasD&&"スイッチ扉"].filter(Boolean).join("と")}、両方あるよ。よく考えて進もう!`:M.hasD?"赤いスイッチに荷物をのせている間だけ、扉が開くよ。荷物は扉を通れないよ。":M.hasI?"氷の上ではすべって、かべや荷物にぶつかるか、氷が終わるまで止まらないよ。ぶつかった荷物は1マス押せるよ。":M.hasA?"矢印の床は、1手ごとにのっているものを1マス運ぶよ。矢印と反対側からは乗れないよ。「待つ」も使ってみてね。":M.hasP?"ワープ床は、1手ごとにのっているものを、同じ色のもう片方へ移すよ。荷物もワープできるよ!":"荷物を押して、光る目印の上に全部のせよう!";
  let busy=false,inq=[];
  const reset=()=>{inq=[];busy=false;bx=M.box.slice();p=M.p;hist=[];moves=0;won=false;face="";mood="normal";hintDir=-1;say=SAY0};reset();
  const onCnt=()=>bx.filter(b=>goal[b]).length;
  const r0=()=>Z?(MINIRND.done("soko",Z.key)?{s:1}:null):rec()[idx],free=()=>!!(r0()&&r0().s);
  const pos=(el,c,z)=>{el.style.left=(c%W)*100/W+"%";el.style.top=Math.floor(c/W)*100/H+"%";el.style.width=100/W+"%";el.style.height=100/H+"%";el.style.zIndex=z+Math.floor(c/W)*2};
  const view=()=>{
    const best=r0();
    NZ().app.innerHTML=`<section class="sec doc">
    <nav class="pager top sk-pg">${!Z&&n>1?`<a class="sbtn" href="#soko-${n-1}">← ${n-1}</a>`:"<span></span>"}<a class="sbtn" href="#soko">${Z?"問題一覧":"倉庫番パズル一覧"}</a>${Z?`<a class="sbtn" href="#soko" data-rnd="soko" data-lv="${Z.lv}">別の面 →</a>`:n<N?`<a class="sbtn" href="#soko-${n+1}">${n+1} →</a>`:"<span></span>"}</nav>
    <h1 class="ph1 hc">${Z?"ランダム・"+MINIRND.name(Z.lv):"ステージ "+n}${r0()&&r0().s?`<span class="cnt" style="color:var(--ok);font-size:16px">✓ クリア済み</span>`:""}</h1>
    <div class="sk-stats"><div class="sk-stat"><small>荷物</small><b id="skB">0/${K}</b></div></div>
    <div class="sk-frame"><div class="sk-stage" id="skSt" style="aspect-ratio:${W}/${H}">${bgSVG(M)}
      ${bx.map((b,i)=>`<div class="sk-obj sk-box snap" data-i="${i}">${CRATE}${SPARK}</div>`).join("")}
      ${[...M.dr].map((v,i)=>v?`<div class="sk-door" data-c="${i}" style="left:${(i%W)*100/W}%;top:${Math.floor(i/W)*100/H}%;width:${100/W}%;height:${100/H}%">${DOOR}</div>`:"").join("")}
      <div class="sk-obj sk-moka snap" id="skMk"><div class="face" id="skFace"><div class="bob" id="skBob">${moka("normal")}</div></div></div>
      <div class="sk-obj sk-arrow" id="skAr" hidden><i></i></div>
    </div></div>
    <div class="sk-say"><div class="mini" id="skMini">${moka("talk")}</div><p id="skSay" aria-live="polite"></p></div>
    <div id="skClr"></div>
    <div class="sk-ctl">
      <div class="sk-pad" aria-label="操作ボタン"><span></span><button data-d="0" aria-label="上">↑</button><span></span><button data-d="2" aria-label="左">←</button>${(M.hasA||M.hasP)?`<button data-d="4" class="wait" aria-label="待つ">待つ</button>`:`<span class="mid"></span>`}<button data-d="3" aria-label="右">→</button><span></span><button data-d="1" aria-label="下">↓</button><span></span></div>
      <div class="sk-side"><button id="skUn">↶ 1手もどす</button><button id="skRe">⟲ やりなおし</button><button id="skHint" class="hint">💡 ヒント</button></div>
    </div>
    <p class="sk-help">盤面をスワイプしても動かせます${(M.hasA||M.hasP)?"。盤面をタップすると「待つ」になります":""}</p>
    ${NZ().ST.preview?`<p style="text-align:center"><button class="sbtn" id="skAuto">▶ 最短手数で自動で解く(プレビュー)</button></p>`:""}
    <p style="text-align:center"><a class="sbtn" href="#soko">倉庫番パズル一覧</a></p></section>`;
    bind();upd(true);
    requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll(".sk-obj.snap").forEach(e=>e.classList.remove("snap"))))};
  const setMood=m=>{if(m===mood)return;mood=m;const b=NZ().$("#skBob");if(b)b.innerHTML=moka(m)};
  const flash=(cls,ms)=>{const e=NZ().$("#skMk");if(!e)return;e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls);setTimeout(()=>e.classList.remove(cls),ms)};
  const hintLabel=()=>`💡 ヒント${free()?"":"(1pt)"}`;
  const upd=init=>{
    const $=NZ().$;
    document.querySelectorAll(".sk-box").forEach(el=>{const i=+el.dataset.i,c=bx[i];pos(el,c,10);const on=!!goal[c],was=el.classList.contains("on");el.classList.toggle("on",on);if(on&&!was&&!init){el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")}});
    {const o=new Uint8Array(W*H);for(const b of bx)o[b]=1;const op=isOpen(M,o);document.querySelectorAll(".sk-door").forEach(e=>e.classList.toggle("open",op))}
    pos($("#skMk"),showAt>=0?showAt:p,11);
    $("#skFace").className="face"+(face==="l"?" l":"");
    const ar=$("#skAr");if(hintDir>=0){const c=hintDir===4?p:(()=>{const x=p%W+DX[hintDir],y=Math.floor(p/W)+DY[hintDir];return x<0||y<0||x>=W||y>=H?p:y*W+x})();pos(ar,c,0);ar.style.zIndex=90;ar.querySelector("i").textContent=ARW5[hintDir];ar.hidden=false}else ar.hidden=true;
    $("#skB").textContent=`${onCnt()}/${K}`;
    $("#skSay").textContent=say;
    const hb=$("#skHint");if(hb&&!hb.dataset.arm)hb.textContent=hintLabel();
    $("#skUn").disabled=won||!hist.length;
  };
  const winFx=isNew=>{
    if(location.hash!==HASH)return;
    const $=NZ().$,s=starsFor(moves,L.best),o=r0()||{};
    setMood("happy");$("#skMk").classList.add("win");
    const stg=$("#skSt"),w=document.createElement("div");w.className="sk-win";
    w.innerHTML=`<b>CLEAR!</b>`;stg.appendChild(w);
    const cols=["#ffd34d","#ff5e3a","#7ff3ff","#6ccf9a","#ff8fb1","#fff"];
    for(let k=0;k<36;k++){const c=document.createElement("i");c.className="sk-cf";c.style.left=Math.random()*100+"%";c.style.background=cols[k%cols.length];c.style.animationDuration=(1.4+Math.random()*1.4)+"s";c.style.animationDelay=Math.random()*.5+"s";stg.appendChild(c)}
    const mini=$("#skMini");if(mini)mini.innerHTML=moka("happy");
    say=isNew?(Z?"やったね!今日はじめてのクリアで1ポイントゲット!":"やったね!はじめてのクリアで1ポイントゲット!"):moves<=L.best?"すごい!最短手数でクリアだよ!":"クリア!よくできたね!";
    $("#skSay").textContent=say;
    $("#skClr").innerHTML=`<div class="sk-clear" role="status"><p style="font-size:20px;color:var(--ok)">クリア!</p><p>${moves}手でクリア(最短は${L.best}手)</p>${o.b&&o.b<moves?`<p>ベスト:${o.b}手</p>`:""}
      <div class="sk-acts">${Z?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#soko" data-rnd="soko" data-lv="${Z.lv}">別の面で遊ぶ ›</a>`:n<N?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#soko-${n+1}">つぎの面へ ›</a>`:""}<button class="sbtn" id="skAgain">もう一度</button><a class="sbtn" href="#soko">面の一覧</a></div></div>`;
    $("#skAgain").onclick=()=>{reset();view()};
    $("#skUn").disabled=true;
    setTimeout(()=>{const c=$("#skClr");if(c)c.scrollIntoView({behavior:"smooth",block:"nearest"})},900)};
  const step=a=>{
    if(won)return 0;
    if(busy){if(inq.length<4)inq.push(a);return 0}
    if(a===2)face="l";else if(a===3)face="";
    const bump=msg=>{if(msg){say=msg;setMood("puzzled")}upd();flash("bump",300);return 0};
    const r=turnJS(M,bx,p,a);
    if(r.fail!==undefined)return bump({door:"扉は、スイッチに荷物をのせている間だけ開くよ。",boxdoor:"荷物は扉を通れないよ。",arrow:"矢印の床には、矢印と反対側からは乗れないよ!",boxarrow:"荷物も、矢印と反対側からは矢印の床にのせられないよ。"}[r.fail]||"");
    hist.push({p,bx:bx.slice(),face});moves++;hintDir=-1;say=SAY0;setMood("normal");
    const mk=NZ().$("#skMk");busy=true;let t=0;
    r.frames.forEach((f,i)=>{const run=()=>{if(!mk.isConnected)return;
        const warped=f.warp;
        if(warped.length){warped.forEach(o=>{const el=o===100?mk:document.querySelector(`.sk-box[data-i="${o}"]`);if(el)el.classList.add("snap")})}
        mk.style.transitionDuration=(f.n>1?Math.min(.5,.06+.07*f.n):.13)+"s";
        bx=f.bx;p=f.p;if(i===0&&r.pushed)flash("push",180);upd();
        if(warped.length){warped.forEach(o=>{const el=o===100?mk:document.querySelector(`.sk-box[data-i="${o}"]`);if(!el)return;void el.offsetWidth;el.classList.remove("snap");if(o===100)flash("warp",350);else{el.classList.remove("wpin");void el.offsetWidth;el.classList.add("wpin")}})}};
      if(i===0)run();else setTimeout(run,t);
      t+=i===0?Math.max(150,f.n*70+20):170});
    setTimeout(()=>{busy=false;bx=r.bx;p=r.p;
      if(bx.every(b=>goal[b])){
        const rc=Z?{}:rec(),o=rc[idx];let isNew=false;
        if(Z)isNew=MINIRND.clear("soko",Z.lv,Z.key);
        else if(!o||!o.s){isNew=true;NZ().ST.pts=(NZ().ST.pts||0)+1;NZ().showPts(true)}
        if(!o||!o.s||moves<o.b)rc[idx]={b:moves,s:1};
        NZ().save();won=true;inq=[];upd();setTimeout(()=>winFx(isNew),120)}
      else if(inq.length)step(inq.shift())},Math.max(0,t-150));
    return t};
  const undo=()=>{inq=[];if(won||busy||!hist.length)return;showAt=-1;const h=hist.pop();p=h.p;bx=h.bx;face=h.face;moves--;hintDir=-1;say=SAY0;setMood("normal");upd()};
  let autoT=null;
  const auto=()=>{
    if(autoT){clearTimeout(autoT);autoT=null}
    reset();view();const $=NZ().$;say="最短手数の手順を探しているよ…";setMood("think");upd();
    setTimeout(()=>{const seq=MINIGEN.sokoSolve({g:L.g,b:M.box,p:M.p});if(!seq){say="手順が見つからなかった…";setMood("puzzled");upd();return}
      say=`最短${seq.length}手で解くよ!`;setMood("happy");upd();const b=$("#skAuto");if(b){b.textContent="■ 止める";b.onclick=()=>{clearTimeout(autoT);autoT=null;reset();view()}}
      let i=0;const go=()=>{if(location.hash!==HASH){autoT=null;return}if(won||i>=seq.length){autoT=null;const b2=$("#skAuto");if(b2){b2.textContent="▶ 最短手数で自動で解く(プレビュー)";b2.onclick=auto}return}
        if(busy){autoT=setTimeout(go,40);return}const t=step(seq[i++]);autoT=setTimeout(go,Math.max(170,t+40))};
      autoT=setTimeout(go,500)},30)};
  const hint=()=>{
    if(won)return;if(busy||inq.length){setTimeout(hint,80);return}
    const $=NZ().$,hb=$("#skHint"),f=free();
    if(!f){
      if((NZ().ST.pts||0)<1){NZ().askAd("ヒントを見るには1ポイント必要です");return}
      if(!hb.dataset.arm){hb.dataset.arm="1";hb.textContent="もう一度で1pt使う";hb.classList.add("arm");say="ヒントを見る?1ポイント使うよ。";setMood("think");upd();return}}
    delete hb.dataset.arm;hb.classList.remove("arm");hb.disabled=true;say="考え中…";setMood("think");upd();
    setTimeout(()=>{
      const path=MINIGEN.sokoSolve({g:L.g,b:bx,p});hb.disabled=false;
      if(!path){say="この形からは解けないみたい…。「1手もどす」か「やりなおし」を使ってみよう。";setMood("puzzled");hintDir=-1;upd();return}
      if(!f){NZ().ST.pts--;NZ().save();NZ().showPts(true)}
      hintDir=path[0];say=`つぎは ${path.slice(0,6).map(d=>ARW5[d]).join(" ")}${path.length>6?" …":""}(あと最短${path.length}手)`;setMood("wink");upd()},30)};
  const bind=()=>{
    const $=NZ().$;
    document.querySelectorAll(".sk-pad button").forEach(b=>b.onclick=()=>step(+b.dataset.d));
    $("#skUn").onclick=undo;{const a=$("#skAuto");if(a)a.onclick=auto}$("#skRe").onclick=()=>{reset();view()};$("#skHint").onclick=hint;
    const bd=$("#skSt");let sx,sy,act=false;
    let st0=0;bd.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;act=true;st0=Date.now()});
    bd.addEventListener("pointerup",e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<18){if((M.hasA||M.hasP)&&Date.now()-st0<350)step(4);return}
      step(Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?1:0))});
    bd.addEventListener("pointercancel",()=>{act=false})};
  window.sokoKey=e=>{if(!location.hash.startsWith("#soko-"))return;const d={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3," ":(M.hasA||M.hasP)?4:undefined,".":(M.hasA||M.hasP)?4:undefined}[e.key];if(d!==undefined){e.preventDefault();step(d)}else if(e.key==="z"||e.key==="Z")undo()};
  view();
};
document.addEventListener("keydown",e=>{if(window.sokoKey)window.sokoKey(e)});
})();
