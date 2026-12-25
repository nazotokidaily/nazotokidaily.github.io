/* ミニゲームのランダムステージを作る。ふだんは Web Worker の中で動く(画面が止まらないように)。
   同じ種(seed)からは、いつも同じ面ができる。作った面は、必ず解けることを確かめてから返す */
(function(G){
const RNG=str=>{let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}let a=h>>>0;
  const u=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  const R=n=>Math.floor(u()*n);return{u,R,pick:a=>a[R(a.length)],sh:a=>{for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}}};

// ===== 倉庫番パズル =====
// 仕掛け: A=矢印 P=ワープ I=氷 D=スイッチと扉
const SK=[null,
  {W:[7,8],H:[7,7],K:[2],min:14,max:26,push:5,g:["","","A","P","I","D"],na:[2,3]},
  {W:[8,8],H:[7,8],K:[2],min:28,max:46,push:8,g:["","A","P","I","D"],na:[3,4]},
  {W:[8,9],H:[8,9],K:[2,2,3],min:46,max:95,push:11,g:["A","P","I","D","AP","AI","AD","PI","ID",""],na:[4,6]}];
function soko(level,seed){
  const S=SK[level],r=RNG("soko"+level+seed);let work=0,gim=r.pick(S.g);const LIMIT=[0,2e6,4e6,6e6][level];
  for(let tr=0;;tr++){
    if(work>LIMIT&&gim){gim="";work=0}               // なかなか作れないときは、仕掛けのない面にする
    const min=!gim&&work>LIMIT/2?Math.round(S.min*.7):S.min;
    const L=trySoko(r,S,gim,min,w=>{work+=w});if(L)return L}
}
// 盤面を動かす部分(面づくりと、ヒントの両方で使う)
function engine({W,H,wall,ice,dr,ow,por,sw,fl,K,add}){
  const NC=W*H,D=[-W,W,-1,1],hasA=ow.some(v=>v>=0),hasP=por.some(v=>v>=0);
  const id=new Int16Array(NC).fill(-1);fl.forEach((c,i)=>id[c]=i);
  const occ=new Int8Array(NC),nb=new Int16Array(K+1);
  // 1手すすめる(sokoban.js の turnJS と同じ決まり)。o:仕掛けを切るための設定。st:使った回数を数える
  const turn=(b,p,a,o,st)=>{occ.fill(0);for(let i=0;i<K;i++){occ[b[i]]=i+1;nb[i]=b[i]}
    const open=()=>o.door===1||(sw>=0&&occ[sw]>0&&occ[sw]<=K);
    if(a<4){const d=D[a],op=open();let cur=p,mv=false,n=0;
      for(;;){const x=cur+d;if(wall[x]||(o.iceWall&&ice[x])||(dr[x]&&!op)||(!o.noA&&ow[x]>=0&&ow[x]===(a^1)))break;
        const q=occ[x];if(q){const y=x+d;if(!wall[y]&&!(o.iceWall&&ice[y])&&!dr[y]&&!occ[y]&&!(!o.noA&&ow[y]>=0&&ow[y]===(a^1))){occ[x]=0;occ[y]=q;nb[q-1]=y;cur=x;mv=true;if(st){st.push++;if(dr[x])st.door++}}break}
        cur=x;mv=true;n++;if(st&&dr[x])st.door++;if(!ice[cur]||o.noI)break}
      if(!mv)return false;if(st&&n>1)st.slide++;p=cur}
    occ[p]=K+1;nb[K]=p;
    if(hasA&&!o.noA){let done=0,ch=true;while(ch){ch=false;for(let k=0;k<=K;k++){if(done>>k&1)continue;const c=nb[k],d=ow[c];if(d<0)continue;const t=c+D[d];
        if(wall[t]||occ[t]||(dr[t]&&(k<K||!open()))||(ow[t]>=0&&ow[t]===(d^1)))continue;occ[c]=0;occ[t]=k+1;nb[k]=t;done|=1<<k;ch=true;if(st){st.used[c]=1;if(k<K)st.conv++}}}}
    if(!o.noP&&hasP)for(let A=0;A<NC;A++){const B=por[A];if(B<A)continue;const oa=occ[A],ob=occ[B];if(!oa&&!ob)continue;occ[A]=ob;occ[B]=oa;if(oa)nb[oa-1]=B;if(ob)nb[ob-1]=A;if(st&&((oa&&oa<=K)||(ob&&ob<=K)))st.warp++}
    return true};
  const F=fl.length,F1=F**K,size=F1*F,cfg=()=>{for(let i=1;i<K;i++)for(let j=i;j>0&&nb[j]<nb[j-1];j--){const t=nb[j];nb[j]=nb[j-1];nb[j-1]=t}let c=0;for(let i=0;i<K;i++)c=c*F+id[nb[i]];return c};
  const acts=hasA||hasP?5:4;
  // 幅優先で全部の形を調べる。goal があれば、その形になるまでの最短手数を返す
  const bfs=(o,goal,b0,p0,path,dead)=>{const seen=new Uint8Array(size),Q=[],par=[],act=[],dep=[];nb.set(b0);nb[K]=p0;const c0=cfg();seen[c0*F+id[p0]]=1;Q.push(c0*F+id[p0]);par.push(-1);act.push(-1);dep.push(0);const first=new Map([[c0,0]]),b=new Int16Array(K);
    for(let h=0;h<Q.length;h++){let c=(Q[h]/F)|0;const p=fl[Q[h]%F];for(let i=K-1;i>=0;i--){b[i]=fl[c%F];c=(c/F)|0}
      for(let a=0;a<acts;a++){if(!turn(b,p,a,o))continue;const g=cfg(),k=g*F+id[nb[K]];if(seen[k])continue;seen[k]=1;if(dead){let x=false;for(let i=0;i<K;i++)if(dead[nb[i]]){x=true;break}if(x)continue}Q.push(k);par.push(h);act.push(a);dep.push(dep[h]+1);if(!first.has(g)){first.set(g,Q.length-1);if(g===goal){add(Q.length);if(path){for(let z=Q.length-1;par[z]>=0;z=par[z])path.push(act[z]);path.reverse()}return dep[h]+1}}}}
    add(Q.length);return goal===undefined?{first,par,act,dep}:-1};
  return{turn,bfs,nb,cfg};
}
// いまの盤面からの最短の手順。解けなければ null
function sokoSolve({g,b,p}){
  const H=g.length,W=g[0].length,NC=W*H,K=b.length,wall=new Uint8Array(NC),ice=new Uint8Array(NC),dr=new Uint8Array(NC),ow=new Int8Array(NC).fill(-1),por=new Int16Array(NC).fill(-1),goals=[],pl={},fl=[];let sw=-1;
  for(let i=0;i<NC;i++){const c=g[(i/W)|0][i%W];if(c==="#"){wall[i]=1;continue}fl.push(i);if(".*+gG".includes(c))goals.push(i);if("_gBG".includes(c))ice[i]=1;if(c==="D")dr[i]=1;if(c==="s"||c==="S")sw=i;const a="^v<>".indexOf(c);if(a>=0)ow[i]=a;if(c>="a"&&c<="f"){if(pl[c]===undefined)pl[c]=i;else{por[i]=pl[c];por[pl[c]]=i}}}
  const E=engine({W,H,wall,ice,dr,ow,por,sw,fl,K,add:()=>{}}),dead=new Uint8Array(NC),ax=(a,c)=>wall[a]||wall[c]||(dr[a]&&dr[c]);
  for(const c of fl)if(!goals.includes(c)&&ow[c]<0&&por[c]<0&&ax(c-W,c+W)&&ax(c-1,c+1))dead[c]=1;
  goals.forEach((x,i)=>E.nb[i]=x);const goal=E.cfg(),path=[];return E.bfs({},goal,b.slice().sort((x,y)=>x-y),p,path,dead)<0?null:path;
}
function trySoko(r,S,gim,min,add){
  const {R,sh}=r,W=S.W[0]+R(S.W[1]-S.W[0]+1),H=S.H[0]+R(S.H[1]-S.H[0]+1),NC=W*H,K=/[AP]/.test(gim)?2:r.pick(S.K),D=[-W,W,-1,1];
  const wall=new Uint8Array(NC),ice=new Uint8Array(NC),dr=new Uint8Array(NC),ow=new Int8Array(NC).fill(-1),por=new Int16Array(NC).fill(-1);let sw=-1;
  for(let i=0;i<NC;i++){const x=i%W,y=(i/W)|0;if(!x||!y||x===W-1||y===H-1)wall[i]=1}
  const conn=()=>{let s=-1,t=0;for(let i=0;i<NC;i++)if(!wall[i]){t++;s=i}const v=new Uint8Array(NC),q=[s];v[s]=1;for(let h=0;h<q.length;h++)for(const d of D){const n=q[h]+d;if(!wall[n]&&!v[n]){v[n]=1;q.push(n)}}return q.length===t};
  let fl=[];for(let i=0;i<NC;i++)if(!wall[i])fl.push(i);
  let pill=Math.round(fl.length*(.12+.2*r.u()));for(let i=0;i<pill*3&&pill>0;i++){const c=r.pick(fl);if(wall[c])continue;wall[c]=1;if(conn())pill--;else wall[c]=0}
  fl=fl.filter(c=>!wall[c]);const F=fl.length;if(F<K*3+8)return null;add(500);
  const has=c=>gim.includes(c),arrows=[],free=c=>!wall[c]&&ow[c]<0&&por[c]<0&&!ice[c]&&!dr[c]&&c!==sw;
  if(has("A")){const na=S.na[0]+R(S.na[1]-S.na[0]+1);for(let g=0;g<200&&arrows.length<na;g++){let c=r.pick(fl);const d=R(4),len=1+R(3);for(let j=0;j<len&&arrows.length<na;j++){if(wall[c]||ow[c]>=0||wall[c+D[d]])break;ow[c]=d;arrows.push(c);c+=D[d]}}if(arrows.length<na)return null}
  if(has("P")){let ok=false;for(let g=0;g<60;g++){const a=r.pick(fl),b=r.pick(fl);if(a===b||!free(a)||!free(b)||Math.abs(a%W-b%W)+Math.abs(((a/W)|0)-((b/W)|0))<4)continue;por[a]=b;por[b]=a;ok=true;break}if(!ok)return null}
  if(has("I")){const tg=Math.round(F*(.2+.2*r.u()));let n=0;for(let g=0;g<40&&n<tg;g++){let c=r.pick(fl);const d=R(4),len=2+R(4);for(let j=0;j<len;j++){if(wall[c])break;if(free(c)){ice[c]=1;n++}c+=D[d]}}if(n<4)return null}
  if(has("D")){const cut=fl.filter(c=>{if(!free(c))return false;wall[c]=1;const x=!conn();wall[c]=0;return x});if(!cut.length)return null;dr[r.pick(cut)]=1;const sc=fl.filter(free);if(!sc.length)return null;sw=r.pick(sc)}
  const plain=fl.filter(free);if(plain.length<K+4)return null;sh(plain);
  const b0=plain.slice(0,K).sort((a,b)=>a-b),p0=plain[K];
  const {turn,bfs,nb}=engine({W,H,wall,ice,dr,ow,por,sw,fl,K,add});
  const A=bfs({},undefined,b0,p0),good=new Set(plain),cand=[];
  for(const [g,i] of A.first){const d=A.dep[i];if(d<min||d>S.max)continue;let c=g,ok=true;for(let k=0;k<K;k++){const x=fl[c%F];c=(c/F)|0;if(!good.has(x)||b0.includes(x))ok=false}if(ok)cand.push([d,g,i])}
  if(!cand.length)return null;cand.sort((a,b)=>b[0]-a[0]);
  const tryN=[...cand.slice(0,5),...[0,1,2].map(()=>r.pick(cand))];
  for(const [best,g,i] of tryN){
    const path=[];for(let k=i;A.par[k]>=0;k=A.par[k])path.unshift(A.act[k]);
    const st={push:0,door:0,slide:0,conv:0,warp:0,used:{}};let b=b0.slice(),p=p0;for(const a of path){turn(b,p,a,{},st);b=[...nb.slice(0,K)].sort((x,y)=>x-y);p=nb[K]}
    if(st.push<S.push)continue;
    // 仕掛けを使わないと解けない(または、大きく遠回りになる)面だけを残す
    if(has("A")){if(st.conv<2||arrows.some(c=>!st.used[c]))continue;const x=bfs({noA:1},g,b0,p0);if(x>=0&&Math.abs(x-best)<3)continue}
    if(has("P")){if(st.warp<1)continue;const x=bfs({noP:1},g,b0,p0);if(x>=0&&x<best+6)continue}
    if(has("I")){if(st.slide<3||bfs({iceWall:1},g,b0,p0)>=0)continue;const x=bfs({noI:1},g,b0,p0);if(x>=0&&Math.abs(x-best)<4)continue}
    if(has("D")){if(st.door<2)continue;const x=bfs({door:1},g,b0,p0);if(x>=0&&x>best-4)continue}
    const goal=new Set();let c=g;for(let k=0;k<K;k++){goal.add(fl[c%F]);c=(c/F)|0}
    const rows=[];for(let y=0;y<H;y++){let s="";for(let x=0;x<W;x++){const c=y*W+x;s+=wall[c]?"#":por[c]>=0?"a":ow[c]>=0?"^v<>"[ow[c]]:dr[c]?"D":c===sw?"s":ice[c]?"_":b0.includes(c)?"$":c===p0?(goal.has(c)?"+":"@"):goal.has(c)?".":" "}rows.push(s)}
    return{g:rows,best}}
  return null}

// ===== 光のリングパズル =====
const RG=[null,
  [{R:1,b:[1,2],ne:3,nc:1,m:[5,7],den:.5},{R:1,b:[1,2],ne:4,nc:2,m:[5,8],den:.55},{R:2,b:[1,1],ne:3,nc:1,m:[6,8],den:.55},{R:2,b:[1,1],ne:4,nc:2,m:[7,9],den:.6}],
  [{R:2,b:[2,2],ne:5,nc:3,m:[9,11],den:.65},{R:2,b:[1,2],ne:5,nc:2,m:[9,11],den:.65},{R:3,b:[1,1],ne:4,nc:2,m:[10,13],den:.6,bm:2},{R:3,b:[1,2],ne:4,nc:2,m:[11,13],den:.6,bm:3}],
  [{R:3,b:[1,2],ne:5,nc:3,m:[14,16],den:.65,bm:3},{R:3,b:[2,2],ne:5,nc:3,m:[15,18],den:.65,bm:3},{R:3,b:[2,2],ne:5,nc:2,m:[14,17],den:.65,bm:3}]];
function ring(level,seed){
  const r=RNG("ring"+level+seed),{R}=r,N=10,c=r.pick(RG[level]),NR=c.R,md=x=>((x%N)+N)%N,mv=(t,s)=>md(s+(t===2?1:t===3?-1:0));
  for(;;){
    const rg=[],inv=[];let ok=true;
    for(let q=0;q<NR&&ok;q++){const g=Array.from({length:N},()=>r.u()<c.den?1:0),nb=c.b[0]+R(c.b[1]-c.b[0]+1);
      for(let k=0;k<nb;k++){const i=R(N),d=2+R(2),j=mv(d,i);if(g[i]>=2||g[j]>=2){ok=false;break}g[i]=d;g[j]=0}
      const v=Array(N).fill(-1);for(let i=0;i<N&&ok;i++)if(g[i]){const o=mv(g[i],i);if(v[o]>=0||(g[i]>1&&g[o]))ok=false;v[o]=i}rg.push(g);inv.push(v)}
    if(!ok)continue;
    const in1=(q,rot,s)=>{const x=inv[q][md(s-rot)];return x<0?-1:(x+rot)%N},out1=(q,rot,s)=>{const i=md(s-rot);return rg[q][i]?(mv(rg[q][i],i)+rot)%N:-1};
    const rt=[];for(let s0=0;s0<N;s0++){let s=s0,bend=0;for(let q=NR-1;q>=0&&s>=0;q--){const x=in1(q,0,s);if(x>=0&&x!==s)bend++;s=x}if(s>=0)rt.push([s0,s,bend])}
    if(rt.length<c.ne)continue;r.sh(rt);rt.length=c.ne;if(!rt.some(x=>x[2]))continue;
    const E=rt.map((x,i)=>[x[0],i%c.nc]),tg=Array(N).fill(-1);rt.forEach((x,i)=>tg[x[1]]=i%c.nc);
    if(c.bm){const cnt=(k,out,S)=>{let n=0;const go=(j,S)=>{if(j===k){n++;return}for(let t=0;t<N;t++){const X=S.map(s=>out?in1(NR-1-j,t,s):out1(j,t,s));if(X.every(x=>x>=0))go(j+1,X)}};go(0,S);return n},So=rt.map(x=>x[0]),Si=rt.map(x=>x[1]);
      if(cnt(1,1,So)<c.bm||cnt(1,0,Si)<c.bm||cnt(2,1,So)<3*c.bm||cnt(2,0,Si)<3*c.bm)continue}
    // 正解の向きが1通りだけか(全部の光が通らないといけないので、とちゅうで止まる向きはすぐ捨てられる)
    let sols=0;const go=(q,S)=>{if(sols>1)return;if(q<0){if(S.every((s,i)=>tg[s]===E[i][1]))sols++;return}for(let t=0;t<N;t++){const X=S.map(s=>in1(q,t,s));if(X.every(x=>x>=0))go(q-1,X)}};
    for(let t=0;t<N&&sols<2;t++)go(NR-1,E.map(e=>(e[0]+t)%N));
    if(sols!==1)continue;
    const good=rot=>E.filter(([e,col])=>{let s=(e+rot[NR])%N;for(let q=NR-1;q>=0&&s>=0;q--)s=in1(q,rot[q],s);return s>=0&&tg[s]===col}).length;
    const m=c.m[0]+R(c.m[1]-c.m[0]+1);
    for(let a=0;a<3000;a++){const st=Array.from({length:NR+1},()=>1+R(N-1));if(st.reduce((x,v)=>x+Math.min(v,N-v),0)===m&&good(st)<=1)return{n:N,rings:rg,emit:E.sort((a,b)=>a[0]-b[0]),target:tg.map((v,i)=>[i,v]).filter(x=>x[1]>=0),start:st,best:m}}
  }}
G.MINIGEN={soko,ring,sokoSolve};
if(typeof WorkerGlobalScope!=="undefined"&&G instanceof WorkerGlobalScope)G.onmessage=e=>{const{id,fn,args}=e.data;G.postMessage({id,r:G.MINIGEN[fn](...args)})};
})(typeof self!=="undefined"?self:globalThis);
