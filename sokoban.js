window.SOKO=[
{"g": ["######", "#.   #", "###@ #", "# $  #", "#    #", "######"], "best": 14},
{"g": ["#######", "###.  #", "# $  .#", "# $# ##", "# @  ##", "#######"], "best": 28},
{"g": ["#######", "#     #", "# $# .#", "#  *$.#", "#@    #", "#######"], "best": 38},
{"g": ["######", "#    #", "# #$+#", "#   .#", "# $* #", "#  ###", "######"], "best": 50},
{"g": ["##########", "##.##   ##", "## ##* # #", "#        #", "# $# #$  #", "#   .# # #", "###  #@ ##", "#     # ##", "##########"], "best": 50},
{"g": ["########", "#  .   #", "##$#  ##", "#  >   #", "# $  # #", "# #v#  #", "#.     #", "#@   ###", "########"], "best": 61},
{"g": ["########", "# #@  ##", "# #$  ##", "#  v# .#", "#  $ # #", "# #  # #", "#   .  #", "##     #", "########"], "best": 74},
{"g": ["#########", "#   .  ##", "#  # $# #", "## $>   #", "#     v #", "#     + #", "###   # #", "#########"], "best": 65},
{"g": ["#########", "#      ##", "###$#  ##", "# $ #.. #", "#   #   #", "#  $ ^  #", "#.  @   #", "#      ##", "#########"], "best": 53},
{"g": ["##########", "#     .# #", "# .    # #", "##    <  #", "#   #@$  #", "##  ## $ #", "#  .  #  #", "##$    # #", "#    #   #", "##########"], "best": 64},
{"g": ["########", "#@# a###", "#  #   #", "# . #  #", "#    $ #", "#. ##$##", "#   a  #", "########"], "best": 49},
{"g": ["#########", "## @  # #", "# $  #  #", "# #$ .# #", "# #     #", "#  #   .#", "##a ##a #", "#########"], "best": 67},
{"g": ["########", "# a#. ##", "#   $@##", "# #  $ #", "##  #  #", "#    # #", "#.   #a#", "########"], "best": 58},
{"g": ["#########", "#    ## #", "# #$#   #", "#  $@$ a#", "#a ##   #", "# ## #  #", "#  #..  #", "#   #  .#", "#  #    #", "#########"], "best": 55},
{"g": ["#########", "# #    a#", "#  #$## #", "#     ###", "# a $ $ #", "#  #  # #", "# @     #", "#  # .  #", "#. . # ##", "#########"], "best": 56},
{"g": ["########", "# ##   #", "#___$# #", "#  _.  #", "# #_  ##", "#_#__B##", "#  g# @#", "########"], "best": 53},
{"g": ["#########", "##_#_# ##", "# _ _ . #", "#@_ ### #", "# _ # $ #", "# _#_  .#", "#_____$ #", "#  #_  _#", "#########"], "best": 61},
{"g": ["#########", "## @#   #", "##  ## ##", "# $$ #_.#", "#__#_ _ #", "#__ #._ #", "#     # #", "#   # __#", "#########"], "best": 66},
{"g": ["##########", "#  ##   _#", "# #     _#", "# $_# @ _#", "#  B# # _#", "##B_#_# .#", "#___g g__#", "#      # #", "##########"], "best": 78},
{"g": ["##########", "#_ ##    #", "#_ ### # #", "#_B$  $ ##", "#__# ## ##", "#__      #", "#__ .____#", "#___ _ . #", "##  @g ###", "##########"], "best": 66},
{"g": ["#########", "# #     #", "# D     #", "##$ .s  #", "#    #  #", "#  .    #", "# # # $ #", "#@    ###", "#########"], "best": 52},
{"g": ["#########", "#       #", "##$## # #", "#   s@$D#", "# #   # #", "#.  .  ##", "## # #  #", "#       #", "#########"], "best": 76},
{"g": ["########", "## D..##", "# #@  ##", "# ##$# #", "# #    #", "#D  s  #", "# $ #  #", "##    ##", "########"], "best": 63},
{"g": ["##########", "## @#    #", "#    .   #", "#  #   #.#", "# $  s$  #", "##   ##$##", "#   .  D #", "##########"], "best": 74},
{"g": ["#########", "#. .  # #", "#   #$$D#", "# #   # #", "# #     #", "#.   @  #", "#   $ s #", "#   #   #", "#########"], "best": 63},
{"g": ["##########", "#    #  _#", "#  #    _#", "#    __B##", "#@    #  #", "## ###.# #", "#_.__#   #", "##__B  #_#", "#a #   a_#", "##########"], "best": 63},
{"g": ["#########", "###  aD #", "# D$  $##", "##@ ##  #", "#     s #", "# #  ## #", "#a .#   #", "#  .   ##", "#########"], "best": 68},
{"g": ["##########", "#  ### a #", "# ##  #  #", "#   #a $ #", "#  .  #  #", "#  #@  $##", "#     # ##", "#   #    #", "#.     > #", "##########"], "best": 69},
{"g": ["##########", "#__   __ #", "#   .    #", "#  g     #", "#  ___   #", "#  _## s #", "#__# # # #", "# B$D    #", "# _#  #@ #", "##########"], "best": 67},
{"g": ["##########", "#__>  . ##", "#     <  #", "#   .#   #", "##_@#___ #", "#   #$#  #", "# ##__ $##", "#____#   #", "##########"], "best": 61}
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
.sk-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 0 12px}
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
const rec=()=>{const S=NZ().ST;delete S.soko;delete S.sk;delete S.sk2;if(!S.sk3||typeof S.sk3!=="object")S.sk3={};return S.sk3};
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
const act=(M,c,d,occ)=>{let cur=c,n=0,wf=-1;const open=isOpen(M,occ);
  for(;;){const x=NB(M,cur,d);if(x<0||M.wall[x])break;if(M.dr[x]&&!open)break;
    if((M.ow[cur]>=0&&M.ow[cur]!==d)||(M.ow[x]>=0&&M.ow[x]!==d))break;
    if(occ[x]){const b2=NB(M,x,d);if(b2>=0&&!M.wall[b2]&&!M.dr[b2]&&!occ[b2]&&M.por[b2]<0&&!(M.ow[b2]>=0&&M.ow[b2]!==d))return{t:2,np:x,pb:x,pb2:b2,n:n+1,wf};break}
    n++;if(M.por[x]>=0){wf=x;cur=M.por[x];break}
    cur=x;if(!M.ice[cur])break}
  return n?{t:1,np:cur,n,wf}:null};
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

window.GAMES=[{id:"soko",href:"#soko",title:"倉庫番パズル",sub:"荷物を、目印の場所まで押して運ぼう",count:()=>[cleared(),N]}];

window.gamesPage=function(){
  document.title="ミニゲーム | 毎日ナゾ解き";
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1">ミニゲーム</h1>
  <p>パズルとは別に、いつでも遊べるミニゲームです。はじめてクリアした面は、1ポイントもらえます。</p>
  <nav class="menu" aria-label="ミニゲーム一覧">${GAMES.map(g=>{const c=g.count();return`<a class="mbtn" href="${g.href}"><span class="mic">${NZ().ICON.games}</span><span class="mtx"><b>${g.title}</b><small>${g.sub}</small></span><span class="cnt"><b>${c[0]}</b>/${c[1]}</span><span class="arr" aria-hidden="true">›</span></a>`}).join("")}</nav>
  <p class="sample" style="text-align:center">ミニゲームは、これからも増やしていきます。</p>
  <p style="text-align:center"><a class="sbtn" href="#top">トップにもどる</a></p></section>`;
};

window.sokoListPage=function(){
  document.title="倉庫番パズル | 毎日ナゾ解き";
  const r=rec();
  NZ().app.innerHTML=`<section class="sec doc"><h1 class="ph1 hc">倉庫番パズル<span class="cnt"><b>${cleared()}</b>/${N}</span></h1>
  <p class="pnote">荷物を押して、光る目印の上に全部のせるパズルです。クリアした面にはチェックがつきます。</p>
  <div class="sk-grid">${LV.map((l,i)=>{const x=r[i];return`<a class="sk-lv${x&&x.s?" done":""}" href="#soko-${i+1}">${(()=>{const M=parse(l);return thumbSVG(M);void((M.hasA+M.hasP+M.hasI>1)?`<span class="tag" style="background:#ff5e3a">ミックス</span>`:M.hasI?`<span class="tag" style="background:#0ea5e9">氷</span>`:M.hasA?`<span class="tag" style="background:#3b82f6">一方通行</span>`:M.hasP?`<span class="tag" style="background:#a35cff">ワープ</span>`:"")})()}<span class="no">${i+1}</span></a>`}).join("")}</div>
  <h3>あそびかた</h3>
  <ul><li>盤面をスワイプするか、矢印ボタンでモカを動かします。</li><li>荷物は押すだけ。かべの前や、荷物が2つ並んでいると押せません。</li><li>はじめてクリアすると1ポイント。</li><li>ヒントは1ポイント(クリアした面は0ポイント)。</li><li><b>一方通行の床</b>(青い矢印):矢印の向きにしか進めません。荷物も同じです。</li><li><b>ワープ床</b>(うずまき):のると、同じ色のワープ床に飛びます。荷物はワープできません。</li><li><b>氷の床</b>(水色):のるとすべって、かべや荷物にぶつかるか、氷が終わるまで止まりません。ぶつかった荷物は1マス押せます。</li><li><b>スイッチと扉</b>:赤いスイッチの上に荷物があるあいだだけ、灰色の扉が開いて通れます。荷物は扉を通れません。</li></ul>
  <p style="text-align:center"><a class="sbtn" href="#games">ミニゲーム一覧</a></p></section>`;
};

window.sokoPlay=function(n){
  const idx=n-1;if(!(idx>=0&&idx<N))return location.replace("#soko");
  document.title=`倉庫番パズル ${n} | 毎日ナゾ解き`;
  const L=LV[idx],M=parse(L),{W,H,wall,goal}=M,K=M.box.length;let showAt=-1;
  let bx,p,hist,moves,won,face,mood,hintDir,say;
  const SAY0=(M.hasA+M.hasP+M.hasI+M.hasD>1)?`${[M.hasA&&"一方通行",M.hasP&&"ワープ",M.hasI&&"氷",M.hasD&&"スイッチ扉"].filter(Boolean).join("と")}、両方あるよ。よく考えて進もう!`:M.hasD?"赤いスイッチに荷物をのせている間だけ、扉が開くよ。荷物は扉を通れないよ。":M.hasI?"氷の上ではすべって、かべや荷物にぶつかるか、氷が終わるまで止まらないよ。ぶつかった荷物は1マス押せるよ。":M.hasA?"青い矢印の床は、矢印の向きにしか進めないよ。荷物も同じ!":M.hasP?"うずまきのワープ床にのると、同じ色のワープ床に飛ぶよ。荷物はワープできないよ。":"荷物を押して、光る目印の上に全部のせよう!";
  const reset=()=>{bx=M.box.slice();p=M.p;hist=[];moves=0;won=false;face="";mood="normal";hintDir=-1;say=SAY0};reset();
  const onCnt=()=>bx.filter(b=>goal[b]).length;
  const r0=()=>rec()[idx],free=()=>!!(r0()&&r0().s);
  const pos=(el,c,z)=>{el.style.left=(c%W)*100/W+"%";el.style.top=Math.floor(c/W)*100/H+"%";el.style.width=100/W+"%";el.style.height=100/H+"%";el.style.zIndex=z+Math.floor(c/W)*2};
  const view=()=>{
    const best=r0();
    NZ().app.innerHTML=`<section class="sec doc">
    <nav class="pager top sk-pg">${n>1?`<a class="sbtn" href="#soko-${n-1}">← ${n-1}</a>`:"<span></span>"}<a class="sbtn" href="#soko">倉庫番パズル一覧</a>${n<N?`<a class="sbtn" href="#soko-${n+1}">${n+1} →</a>`:"<span></span>"}</nav>
    <h1 class="ph1 hc">ステージ ${n}${r0()&&r0().s?`<span class="cnt" style="color:var(--ok);font-size:16px">✓ クリア済み</span>`:""}</h1>
    <div class="sk-stats"><div class="sk-stat"><small>手数</small><b id="skM">0</b></div><div class="sk-stat"><small>荷物</small><b id="skB">0/${K}</b></div></div>
    <div class="sk-frame"><div class="sk-stage" id="skSt" style="aspect-ratio:${W}/${H}">${bgSVG(M)}
      ${bx.map((b,i)=>`<div class="sk-obj sk-box snap" data-i="${i}">${CRATE}${SPARK}</div>`).join("")}
      ${[...M.dr].map((v,i)=>v?`<div class="sk-door" data-c="${i}" style="left:${(i%W)*100/W}%;top:${Math.floor(i/W)*100/H}%;width:${100/W}%;height:${100/H}%">${DOOR}</div>`:"").join("")}
      <div class="sk-obj sk-moka snap" id="skMk"><div class="face" id="skFace"><div class="bob" id="skBob">${moka("normal")}</div></div></div>
      <div class="sk-obj sk-arrow" id="skAr" hidden><i></i></div>
    </div></div>
    <div class="sk-say"><div class="mini" id="skMini">${moka("talk")}</div><p id="skSay" aria-live="polite"></p></div>
    <div id="skClr"></div>
    <div class="sk-ctl">
      <div class="sk-pad" aria-label="操作ボタン"><span></span><button data-d="0" aria-label="上">↑</button><span></span><button data-d="2" aria-label="左">←</button><span class="mid"></span><button data-d="3" aria-label="右">→</button><span></span><button data-d="1" aria-label="下">↓</button><span></span></div>
      <div class="sk-side"><button id="skUn">↶ 1手もどす</button><button id="skRe">⟲ やりなおし</button><button id="skHint" class="hint">💡 ヒント</button></div>
    </div>
    <p class="sk-help">盤面をスワイプしても動かせます</p>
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
    const ar=$("#skAr");if(hintDir>=0){const x=p%W+DX[hintDir],y=Math.floor(p/W)+DY[hintDir];pos(ar,y*W+x,0);ar.style.zIndex=90;ar.querySelector("i").textContent=ARW[hintDir];ar.hidden=false}else ar.hidden=true;
    $("#skM").textContent=moves;$("#skB").textContent=`${onCnt()}/${K}`;
    $("#skSay").textContent=say;
    const hb=$("#skHint");if(hb&&!hb.dataset.arm)hb.textContent=hintLabel();
    $("#skUn").disabled=won||!hist.length;
  };
  const winFx=isNew=>{
    const $=NZ().$,s=starsFor(moves,L.best),o=r0()||{};
    setMood("happy");$("#skMk").classList.add("win");
    const stg=$("#skSt"),w=document.createElement("div");w.className="sk-win";
    w.innerHTML=`<b>CLEAR!</b>`;stg.appendChild(w);
    const cols=["#ffd34d","#ff5e3a","#7ff3ff","#6ccf9a","#ff8fb1","#fff"];
    for(let k=0;k<36;k++){const c=document.createElement("i");c.className="sk-cf";c.style.left=Math.random()*100+"%";c.style.background=cols[k%cols.length];c.style.animationDuration=(1.4+Math.random()*1.4)+"s";c.style.animationDelay=Math.random()*.5+"s";stg.appendChild(c)}
    const mini=$("#skMini");if(mini)mini.innerHTML=moka("happy");
    say=isNew?"やったね!はじめてのクリアで1ポイントゲット!":moves<=L.best?"すごい!最短手数でクリアだよ!":"クリア!よくできたね!";
    $("#skSay").textContent=say;
    $("#skClr").innerHTML=`<div class="sk-clear" role="status"><p style="font-size:20px;color:var(--ok)">クリア!</p><p>${moves}手でクリア(最短は${L.best}手)</p>${o.b&&o.b<moves?`<p>ベスト:${o.b}手</p>`:""}
      <div class="sk-acts">${n<N?`<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none" href="#soko-${n+1}">つぎの面へ ›</a>`:""}<button class="sbtn" id="skAgain">もう一度</button><a class="sbtn" href="#soko">面の一覧</a></div></div>`;
    $("#skAgain").onclick=()=>{reset();view()};
    $("#skUn").disabled=true;
    setTimeout(()=>{const c=$("#skClr");if(c)c.scrollIntoView({behavior:"smooth",block:"nearest"})},900)};
  const step=d=>{
    if(won)return false;
    if(d===2)face="l";else if(d===3)face="";
    const occ=new Uint8Array(W*H);for(const b of bx)occ[b]=1;
    const bump=msg=>{if(msg){say=msg;setMood("puzzled")}upd();flash("bump",300);return false};
    const r=act(M,p,d,occ);
    if(!r){const n=NB(M,p,d);
      if(n<0||wall[n])return bump();
      if(M.dr[n])return bump("扉は、スイッチに荷物をのせている間だけ開くよ。");
      {const x=NB(M,n,d);if(occ[n]&&x>=0&&M.dr[x])return bump("荷物は扉を通れないよ。")}
      if((M.ow[p]>=0&&M.ow[p]!==d)||(M.ow[n]>=0&&M.ow[n]!==d))return bump("矢印の床は、矢印の向きにしか進めないよ!");
      const x=NB(M,n,d);return bump(occ[n]&&x>=0&&M.por[x]>=0?"荷物はワープ床にはのせられないよ。":occ[n]&&x>=0&&M.ow[x]>=0&&M.ow[x]!==d?"荷物も、矢印の向きにしか進めないよ。":"")}
    hist.push({p,bx:bx.slice(),face});
    let pushed=false;
    if(r.t===2){bx[bx.indexOf(r.pb)]=r.pb2;pushed=true}
    p=r.np;moves++;hintDir=-1;say=SAY0;setMood("normal");
    const mk=NZ().$("#skMk");mk.style.transitionDuration=(r.n>1?Math.min(.5,.06+.07*r.n):.13)+"s";
    if(pushed)flash("push",180);
    const finish=()=>{
      if(bx.every(b=>goal[b])){
        const s=starsFor(moves,L.best),rc=rec(),o=rc[idx];let isNew=false;
        if(!o||!o.s){isNew=true;NZ().ST.pts=(NZ().ST.pts||0)+1;NZ().showPts(true)}
        if(!o||!o.s||moves<o.b)rc[idx]={b:moves,s:Math.max(s,o&&o.s||0)};else if(s>o.s)o.s=s;
        NZ().save();won=true;upd();setTimeout(()=>winFx(isNew),160+r.n*60);return true}
      upd();return true};
    if(r.wf>=0){showAt=r.wf;upd();
      setTimeout(()=>{showAt=-1;if(!mk.isConnected)return;mk.classList.add("snap");upd();void mk.offsetWidth;mk.classList.remove("snap");flash("warp",350)},Math.max(140,r.n*70));
      return finish()}
    return finish()};
  const undo=()=>{if(won||!hist.length)return;showAt=-1;const h=hist.pop();p=h.p;bx=h.bx;face=h.face;moves--;hintDir=-1;say=SAY0;setMood("normal");upd()};
  // ヒント:荷物を押す回数が最短になる手順を探し、つぎの押す場所までの道順と押す向きを教える
  const walkAll=(from,occ)=>{const par=new Int32Array(W*H).fill(-2),pd=new Int8Array(W*H);par[from]=-1;const q=[from];
    for(let h=0;h<q.length;h++){const c=q[h];for(let d=0;d<4;d++){const r=act(M,c,d,occ);if(!r||r.t!==1||par[r.np]!==-2)continue;par[r.np]=c;pd[r.np]=d;q.push(r.np)}}
    return{par,pd,list:q}};
  const isDead=b=>!goal[b]&&(wall[b-W]||wall[b+W])&&(wall[b-1]||wall[b+1]);
  const solve=()=>{
    const s0=bx.slice().sort((a,b)=>a-b);
    const sig=(bs,w)=>bs.join(",")+"|"+w.list.slice().sort((a,b)=>a-b).join(",");
    const o0=new Uint8Array(W*H);for(const x of s0)o0[x]=1;
    const S=[{b:s0,p,par:-1,pu:-1,d:-1}],seen=new Set([sig(s0,walkAll(p,o0))]);
    for(let h=0;h<S.length;h++){
      const c=S[h];
      if(c.b.every(b=>goal[b])){const path=[];for(let k=h;S[k].par>=0;k=S[k].par)path.push(S[k]);return path.reverse()}
      const occ=new Uint8Array(W*H);for(const x of c.b)occ[x]=1;const w=walkAll(c.p,occ);
      for(const u of w.list)for(let d=0;d<4;d++){const r=act(M,u,d,occ);if(!r||r.t!==2||isDead(r.pb2))continue;
        const nb=c.b.slice();nb[nb.indexOf(r.pb)]=r.pb2;nb.sort((x,y)=>x-y);
        const o2=new Uint8Array(W*H);for(const x of nb)o2[x]=1;const k=sig(nb,walkAll(r.np,o2));if(seen.has(k))continue;seen.add(k);
        S.push({b:nb,p:r.np,par:h,pu:u,d});if(S.length>150000)return null}}
    return null};
  const firstMoves=path=>{const f=path[0],occ=new Uint8Array(W*H);for(const x of bx)occ[x]=1;const w=walkAll(p,occ);const ds=[];
    for(let c=f.pu;c!==p;c=w.par[c])ds.push(w.pd[c]);ds.reverse();ds.push(f.d);return ds};
  // 手数が最短になる手順(プレビューの自動プレイ用)。荷物を押す前後の状態でダイクストラ
  const solveOpt=(b0,p0)=>{
    const key=(bs,pp)=>bs.join(",")+"|"+pp;
    const H2=[];const push=e=>{H2.push(e);let i=H2.length-1;while(i){const j=(i-1)>>1;if(H2[j][0]<=H2[i][0])break;[H2[i],H2[j]]=[H2[j],H2[i]];i=j}};
    const pop=()=>{const t=H2[0],e=H2.pop();if(H2.length){H2[0]=e;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;if(l<H2.length&&H2[l][0]<H2[m][0])m=l;if(r<H2.length&&H2[r][0]<H2[m][0])m=r;if(m===i)break;[H2[i],H2[m]]=[H2[m],H2[i]];i=m}}return t};
    const s0=b0.slice().sort((a,b)=>a-b),k0=key(s0,p0),info=new Map([[k0,{c:0,b:s0,p:p0,par:null,seq:null}]]);push([0,k0]);let cnt=0;
    while(H2.length){const [c,k]=pop(),nd=info.get(k);if(nd.c<c)continue;
      if(nd.b.every(b=>goal[b])){const out=[];for(let x=nd;x.par;x=info.get(x.par))out.unshift(...x.seq);return out}
      if(++cnt>300000)return null;
      const occ=new Uint8Array(W*H);for(const x of nd.b)occ[x]=1;const w=walkAll(nd.p,occ);const dist=new Map([[nd.p,0]]);
      for(const u of w.list){if(u!==nd.p)dist.set(u,dist.get(w.par[u])+1);
        for(let d=0;d<4;d++){const r=act(M,u,d,occ);if(!r||r.t!==2||isDead(r.pb2))continue;
          const nb=nd.b.slice();nb[nb.indexOf(r.pb)]=r.pb2;nb.sort((x,y)=>x-y);const nk=key(nb,r.np),nc=c+dist.get(u)+1,o=info.get(nk);
          if(o&&o.c<=nc)continue;const seq=[];for(let x=u;x!==nd.p;x=w.par[x])seq.unshift(w.pd[x]);seq.push(d);
          info.set(nk,{c:nc,b:nb,p:r.np,par:k,seq});push([nc,nk])}}}
    return null};
  let autoT=null;
  const auto=()=>{
    if(autoT){clearTimeout(autoT);autoT=null}
    reset();view();const $=NZ().$;say="最短手数の手順を探しているよ…";setMood("think");upd();
    setTimeout(()=>{const seq=solveOpt(M.box,M.p);if(!seq){say="手順が見つからなかった…";setMood("puzzled");upd();return}
      say=`最短${seq.length}手で解くよ!`;setMood("happy");upd();const b=$("#skAuto");if(b)b.textContent="■ 止める";if(b)b.onclick=()=>{clearTimeout(autoT);autoT=null;reset();view()};
      let i=0;const go=()=>{if(!location.hash.startsWith("#soko-")||won||i>=seq.length){autoT=null;const b2=$("#skAuto");if(b2){b2.textContent="▶ 最短手数で自動で解く(プレビュー)";b2.onclick=auto}return}
        const pp=p;step(seq[i++]);const n=Math.abs(p%W-pp%W)+Math.abs(Math.floor(p/W)-Math.floor(pp/W));autoT=setTimeout(go,Math.max(170,n*75+90))};
      autoT=setTimeout(go,500)},30)};
  const hint=()=>{
    if(won)return;
    const $=NZ().$,hb=$("#skHint"),f=free();
    if(!f){
      if((NZ().ST.pts||0)<1){NZ().askAd("ヒントを見るには1ポイント必要です");return}
      if(!hb.dataset.arm){hb.dataset.arm="1";hb.textContent="もう一度で1pt使う";hb.classList.add("arm");say="ヒントを見る?1ポイント使うよ。";setMood("think");upd();return}}
    delete hb.dataset.arm;hb.classList.remove("arm");hb.disabled=true;say="考え中…";setMood("think");upd();
    setTimeout(()=>{
      const path=solve();hb.disabled=false;
      if(!path){say="この形からは解けないみたい…。「1手もどす」か「やりなおし」を使ってみよう。";setMood("puzzled");hintDir=-1;upd();return}
      if(!f){NZ().ST.pts--;NZ().save();NZ().showPts(true)}
      const ds=firstMoves(path);hintDir=ds[0];say=`つぎは ${ds.slice(0,6).map(d=>ARW[d]).join(" ")}${ds.length>6?" …":""}(あと荷物を${path.length}回押せばクリア)`;setMood("wink");upd()},30)};
  const bind=()=>{
    const $=NZ().$;
    document.querySelectorAll(".sk-pad button").forEach(b=>b.onclick=()=>step(+b.dataset.d));
    $("#skUn").onclick=undo;{const a=$("#skAuto");if(a)a.onclick=auto}$("#skRe").onclick=()=>{reset();view()};$("#skHint").onclick=hint;
    const bd=$("#skSt");let sx,sy,act=false;
    bd.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;act=true});
    bd.addEventListener("pointerup",e=>{if(!act)return;act=false;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
      step(Math.abs(dx)>Math.abs(dy)?(dx>0?3:2):(dy>0?1:0))});
    bd.addEventListener("pointercancel",()=>{act=false})};
  window.sokoKey=e=>{if(!location.hash.startsWith("#soko-"))return;const d={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3}[e.key];if(d!==undefined){e.preventDefault();step(d)}else if(e.key==="z"||e.key==="Z")undo()};
  view();
};
document.addEventListener("keydown",e=>{if(window.sokoKey)window.sokoKey(e)});
})();
