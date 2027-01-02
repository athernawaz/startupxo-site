/* Pithu Garam: the rules. No drawing and no sound here, so matches can also be simulated without a screen.
   Units are metres and seconds. x runs across the alley, z runs from the far wall (minus) towards the throwing line (plus). */
const PG=(()=>{
const H=Math.hypot,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)],mixv=(a,b,t)=>a+(b-a)*t;

/* ---- Tuning: change these numbers to change how the game feels ---- */
const T={
 LINE:5.4,           // the throwing line
 X:7.3,FAR:-9.5,NEAR:7.6, // where children can run
 CIRCLE:1.25,        // the chalk circle: stack and trace inside it
 KEEP:1.7,           // the hitting team may not stand closer to the stones than this
 STONE:.115,         // thickness of one stone
 THROWS:3,           // tries to break the stack
 RUN:3.9,SLOW:[1,.9,.76], // running speed, and how much 0, 1 or 2 stones slow you
 HOP:.34,HOPCD:1.4,  // the dodge: a low ball passes under you while you are in the air
 PUNCH:.3,PUNCHCD:2.4,
 STACK:1,TRACE:3.6,// seconds to lay one stone, and to draw three rings
 HOLD:3,             // seconds you may keep the ball
 SHOT:11.5,PASS:9.5,    // ball speeds
 KNEE:.8,            // hits above this do not count
 G:9.8};
const LEVEL=[ // the rival bots: easy, normal, hard
 {time:40,speed:.9,think:1.5,range:4.4,err:.14,dodge:.25,shout:1.5,sway:.02,arc:1,catch:.06,aim:.2},
 {time:32,speed:.98,think:1.15,range:4.9,err:.105,dodge:.45,shout:1,sway:.07,arc:.72,catch:.12,aim:.12},
 {time:27,speed:1.05,think:.85,range:5.6,err:.08,dodge:.55,shout:.6,sway:.12,arc:.5,catch:.18,aim:.06}];
const MATE={speed:.98,think:1.15,range:4.9,err:.105,dodge:.45,shout:1,catch:.12,aim:.12}; // your own team
const RAD=n=>.43-.04*n;  // stone 0 is the big one at the bottom

const G={mode:'attract',phase:'aim',level:1,target:5,rules:{sudden:false,catch:true,punch:true,numbered:false},kids:[],stones:[],pile:[],score:[0,0],me:-1,inp:{x:0,z:0,hold:false},t:0,ev:[]};
const emit=(k,o={})=>{o.k=k;G.ev.push(o);if(G.ev.length>60)G.ev.shift()};
const lvl=k=>G.mode==='play'&&k.team===0?MATE:LEVEL[G.level];
const seekers=()=>G.kids.filter(k=>k.team===G.seek),hitters=()=>G.kids.filter(k=>k.team!==G.seek),alive=()=>seekers().filter(k=>!k.out);
const human=k=>G.mode==='play'&&k.i===G.me;
const me=()=>G.kids[G.me];
const top=()=>G.pile.length*T.STONE;
const dist=(a,b)=>H(a.x-b.x,a.z-b.z);

function match(mode,o={}){Object.assign(G,{mode,score:[0,0],round:0,streak:0,t:0,ev:[],stats:{rebuilt:0,outs:0,catches:0,best:0}});
 if(o.level!==undefined)G.level=o.level;if(o.target)G.target=o.target;if(o.rules)Object.assign(G.rules,o.rules);
 G.kids=[...Array(8)].map((_,i)=>({i,team:i<4?0:1,name:(o.names||[])[i]||'',x:0,z:0,vx:0,vz:0}));
 G.seek=o.first??0;startRound()}

function startRound(){G.round++;G.throws=T.THROWS;G.trace=0;G.ready=false;G.work=0;G.clock=LEVEL[G.level].time;G.why=null;G.fell=0;G.wait=0;G.shoutT=0;
 G.stones=[...Array(7)].map((_,n)=>({n,st:'pile',x:0,z:0,y:0,rot:rnd(0,TAU),off:[rnd(-.02,.02),rnd(-.02,.02)]}));G.pile=[0,1,2,3,4,5,6];
 const S=seekers(),D=hitters();G.turnOf=G.turnOf||[0,0];const lead=G.mode==='play'&&G.seek===0?S[0]:S[G.turnOf[G.seek]++%4];G.thrower=lead;
 const sp=[[-2.6,T.LINE+.9],[2.6,T.LINE+.9],[4.1,T.LINE+.5]],dp=[[-3.7,-1.4],[3.7,-1.4],[-1.7,-4.6],[2,-5.4]];let n=0;
 for(const k of G.kids)Object.assign(k,{out:false,bag:[],dash:0,cdA:0,punch:0,cdB:0,cd:0,vx:0,vz:0,ai:{t:rnd(0,.5),w:rnd(0,9),brave:.5},work:0,busy:null,thr:0,cheer:0});
 for(const k of S){const p=k===lead?[0,T.LINE+.35]:sp[n++];k.x=p[0];k.z=p[1];k.face=-Math.PI/2}
 D.forEach((k,i)=>{k.x=dp[i][0];k.z=dp[i][1];k.face=Math.PI/2});
 G.ball={x:0,y:1.2,z:T.LINE,vx:0,vy:0,vz:0,by:lead,kind:'aim',n:0,spin:0};
 if(G.mode==='play')G.me=G.seek===0?lead.i:D[0].i;
 ready();emit('round',{seek:G.seek})}
function ready(){G.phase='aim';G.aim={x:0,h:.5,on:false};G.wait=0;const b=G.ball,k=G.thrower;k.x=0;k.z=T.LINE+.35;k.face=-Math.PI/2;k.vx=k.vz=0;Object.assign(b,{by:k,kind:'aim',vx:0,vy:0,vz:0,n:0});
 G.botAim={x:0,h:.5,t:rnd(1.1,1.9)}}

/* ---- Phase 1: the throw. h is the height the ball reaches at the stones, from the ground (0) to just over the top (1). ---- */
const height=h=>mixv(-.22,1.12,h);
function sway(){const s=G.mode==='play'&&G.seek===0?LEVEL[G.level].sway:0;return{x:Math.sin(G.t*1.9)*s*1.6+Math.sin(G.t*3.1)*s*.6,h:Math.sin(G.t*2.4+1)*s*.55}}
function launch(x,h){const p={x:.12,y:1.3,z:T.LINE-.15},v=11.2,t=p.z/v,y=height(h);return{...p,vx:(x-p.x)/t,vy:(y-p.y+.5*T.G*t*t)/t,vz:-v}}
function release(x,h){const b=G.ball,l=launch(x,h);Object.assign(b,l,{by:null,kind:'break',n:0,t:0});G.thrower.thr=.35;G.phase='fly';emit('throw')}
function breakPile(b){const at=clamp(Math.floor(b.y/T.STONE),0,G.pile.length-1),from=at>=4?2:at>=2?1:0,f=1-at/6,sx=Math.sign(b.x||.1); // hit it high and five fall close by, hit it low and all seven fly
 const down=G.pile.splice(from);G.fell=down.length;
 down.forEach((n,i)=>{const s=G.stones[n],y=(from+i)*T.STONE;let x,z,q=0;do{const a=-Math.PI/2+rnd(-1,1)*mixv(1.5,2.9,f),d=mixv(3,6.6,f)*rnd(.75,1.25);x=clamp(Math.cos(a)*d,-T.X+.5,T.X-.5);z=clamp(Math.sin(a)*d,T.FAR+1,T.NEAR-1.6)}while(++q<12&&(H(x,z)<1.6||G.stones.some(o=>o!==s&&o.st==='air'&&H(o.tx-x,o.tz-z)<.8)));
  Object.assign(s,{st:'air',t:0,dur:.5+H(x,z)*.09,sx:b.x*.2,sy:y,sz:0,tx:x,tz:z,hop:mixv(.35,1.1,f)*rnd(.7,1.2),spin:rnd(-9,9)})});
 const a=f>.5?-Math.PI/2+rnd(-1.5,1.5):-Math.PI/2+rnd(-.6,.6)+sx*.25,v=mixv(4.2,6,f);Object.assign(b,{vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:mixv(2.6,4.4,f),kind:'pop',n:0,t:0});
 for(const k of hitters())k.sure=human(k)||Math.random()<lvl(k).catch;
 G.phase='scramble';G.clock=LEVEL[G.level].time;emit('break',{f,n:G.fell,x:0,z:0})}
function missed(){G.throws--;emit('miss',{left:G.throws});if(G.throws<=0)return endRound(-1,0,'miss');G.phase='wait';G.wait=.7}

/* ---- Ends ---- */
function endRound(team,pts,why){if(G.phase==='end'||G.phase==='over')return;G.phase='end';G.wait=2.4;G.why=why;G.won=team;G.pts=pts;if(team>=0)G.score[team]+=pts;
 for(const k of G.kids)k.cheer=team===k.team?1:0;emit('end',{team,pts,why})}
function next(){if(Math.max(...G.score)>=G.target){G.phase='over';emit('over',{team:G.score[0]>G.score[1]?0:1});return}
 const stay=G.won===G.seek&&G.streak<1;if(stay)G.streak++;else{G.streak=0;G.seek=1-G.seek}startRound()} // winners of a rebuild throw again, but never more than twice running

/* ---- Actions ---- */
function hop(k,dx,dz){if(k.cdA>0||k.out)return false;const l=H(dx,dz);if(l>.1)k.face=Math.atan2(dz,dx);k.dash=T.HOP;k.cdA=T.HOPCD;emit('hop',{i:k.i});return true}
function punch(k){if(!G.rules.punch||k.cdB>0||k.out||k.team!==G.seek)return false;k.punch=T.PUNCH;k.cdB=T.PUNCHCD;emit('punch',{i:k.i});return true}
function shoot(k,to,err=0,dx=0,dz=0){const b=G.ball;if(b.by!==k)return;let x,z;if(to){const t=dist(k,to)/T.SHOT;x=to.x+to.vx*t*.85;z=to.z+to.vz*t*.85}else{x=k.x+dx*7;z=k.z+dz*7}
 const a=Math.atan2(z-k.z,x-k.x)+rnd(-1,1)*err,d=Math.max(1,H(x-k.x,z-k.z)),t=d/T.SHOT,y=.38+rnd(-.5,1)*err*3.2;
 Object.assign(b,{by:null,kind:'shot',x:k.x+Math.cos(a)*.3,z:k.z+Math.sin(a)*.3,y:1,vx:Math.cos(a)*T.SHOT,vz:Math.sin(a)*T.SHOT,vy:(y-1+.5*T.G*t*t)/t,n:0,t:0,to:null,from:k,seen:{}});k.cd=.45;k.thr=.35;k.face=a;emit('shot',{i:k.i})}
function pass(k,to){const b=G.ball;if(b.by!==k||!to)return;const d=Math.max(.8,dist(k,to)),t=d/T.PASS,a=Math.atan2(to.z-k.z,to.x-k.x);
 Object.assign(b,{by:null,kind:'pass',x:k.x+Math.cos(a)*.3,z:k.z+Math.sin(a)*.3,y:1.1,vx:Math.cos(a)*T.PASS,vz:Math.sin(a)*T.PASS,vy:(.5*T.G*t*t)/t,n:0,t:0,to,from:k});k.cd=.45;k.thr=.35;k.face=a;emit('pass',{i:k.i})}
function take(k){const b=G.ball;b.by=k;b.kind='held';b.held=0;b.to=null;b.vx=b.vy=b.vz=0;k.vx=k.vz=0;k.ai.t=lvl(k).think*rnd(.7,1.3)*(G.rules.sudden?1.7:1);if(G.mode==='play'&&k.team===0)G.me=k.i;emit('take',{i:k.i})}
function out(k){k.out=true;k.dash=0;k.busy=null;for(const n of k.bag){const s=G.stones[n],a=rnd(0,TAU);let x=clamp(k.x+Math.cos(a)*.8,-T.X+.4,T.X-.4),z=clamp(k.z+Math.sin(a)*.8,T.FAR+.8,T.NEAR-1.2);if(H(x,z)<1.6){const q=1.7/(H(x,z)||1);x*=q;z*=q}Object.assign(s,{st:'air',t:0,dur:.4,sx:k.x,sy:.8,sz:k.z,tx:x,tz:z,hop:.2,spin:4,by:null})}k.bag=[];
 G.stats.outs+=k.team?1:0;emit('out',{i:k.i,x:k.x,z:k.z});
 if(G.rules.sudden||!alive().length)return endRound(1-G.seek,1,G.rules.sudden?'sudden':'allout');
 if(human(k)){const n=alive().sort((a,b)=>b.bag.length-a.bag.length||dist(a,k)-dist(b,k))[0];G.me=n.i;emit('swap',{i:n.i,after:k.i})}}
function shout(k){if(!G.ready||G.phase!=='scramble'||!k||k.out)return;const n=G.fell;emit('shout',{i:k.i});if(k.team===0){G.stats.rebuilt++;G.stats.best=Math.max(G.stats.best,G.clock)}endRound(G.seek,n===7?2:1,'shout')}

const can=(k,s)=>s.st==='ground'&&k.bag.length<2&&(!G.rules.numbered||s.n<=G.pile.length+1);
const fits=k=>k.bag.find(n=>!G.rules.numbered||n===G.pile.length);
const need=k=>H(k.x,k.z)<T.CIRCLE&&(fits(k)!==undefined||(G.pile.length===7&&!G.ready));
function work(k,dt){ // hold the button in the circle: lay stones, then draw three rings
 k.busy=null;if(k.out||!need(k)||k.dash>0){k.work=0;return}
 if(G.pile.length===7){k.busy='trace';if(G.tracer===undefined||G.tracer===k.i||!G.kids[G.tracer].busy){G.tracer=k.i;const was=Math.floor(G.trace*3);G.trace=Math.min(1,G.trace+dt/T.TRACE);if(Math.floor(G.trace*3)>was)emit('ring',{n:Math.floor(G.trace*3)});if(G.trace>=1){G.ready=true;G.shoutT=lvl(k).shout*rnd(.7,1.3);emit('ready')}}return}
 k.busy='stack';k.work+=dt/T.STACK;if(k.work>=1){k.work=0;const n=fits(k),s=G.stones[n];k.bag.splice(k.bag.indexOf(n),1);s.st='pile';s.by=null;s.off=[rnd(-.03,.03),rnd(-.03,.03)];s.pop=.2;G.pile.push(n);emit('stack',{i:k.i,n:G.pile.length})}}

/* ---- Movement ---- */
function go(k,ix,iz,sp,dt){const l=H(ix,iz);if(l>1){ix/=l;iz/=l}let vx=ix*sp,vz=iz*sp;if(k.dash>0){vx=Math.cos(k.face)*T.RUN*1.75;vz=Math.sin(k.face)*T.RUN*1.75}
 const q=1-Math.exp(-dt*(k.dash>0?30:14));k.vx+=(vx-k.vx)*q;k.vz+=(vz-k.vz)*q;k.x=clamp(k.x+k.vx*dt,-T.X,T.X);k.z=clamp(k.z+k.vz*dt,T.FAR,T.NEAR);
 if(k.dash<=0&&H(k.vx,k.vz)>.4){let d=Math.atan2(k.vz,k.vx)-k.face;d-=Math.round(d/TAU)*TAU;k.face+=d*Math.min(1,dt*14)}
 const r=H(k.x,k.z),min=k.team===G.seek?.62:T.KEEP;if(G.phase!=='end'&&!k.out&&r<min){const f=min/(r||.01);k.x*=f;k.z=(k.z||.01)*f}}
const to=(k,x,z,sp,dt,near=.12)=>{const dx=x-k.x,dz=z-k.z,d=H(dx,dz);if(d<near)go(k,0,0,sp,dt);else go(k,dx/d*Math.min(1,d*2.5),dz/d*Math.min(1,d*2.5),sp,dt);return d};
// walk round the stones, not through them
const round=(k,x,z,sp,dt,near,rad)=>{const dx=x-k.x,dz=z-k.z,d=H(dx,dz)||1,u=clamp(-(k.x*dx+k.z*dz)/(d*d),0,1),cx=k.x+dx*u,cz=k.z+dz*u;if(u>.02&&u<.98&&H(cx,cz)<rad&&H(x,z)>rad*.95){const a=Math.atan2(k.z,k.x),b=Math.atan2(z,x);let s=b-a;s-=Math.round(s/TAU)*TAU;const w=a+Math.sign(s)*.7;return to(k,Math.cos(w)*(rad+.25),Math.sin(w)*(rad+.25),sp,dt,.05)}return to(k,x,z,sp,dt,near)};

/* ---- Bots: the team that rebuilds ---- */
function seekBot(k,dt){const L=lvl(k),ai=k.ai,b=G.ball,h=b.by&&b.by.team!==G.seek?b.by:null,sp=T.RUN*L.speed*T.SLOW[k.bag.length];ai.t-=dt;ai.w+=dt;k.busy=null;
 if(b.kind==='shot'&&b.seen&&b.seen[k.i]===undefined){const dx=k.x-b.x,dz=k.z-b.z,d=H(dx,dz),v=H(b.vx,b.vz)||1,al=(dx*b.vx+dz*b.vz)/v,side=Math.abs(dx*b.vz-dz*b.vx)/v;
  if(al>0&&side<.8&&d<v*.24){b.seen[k.i]=1;if(Math.random()<L.dodge){if(G.rules.punch&&k.cdB<=0&&Math.random()<.35)punch(k);else{const s=(dx*b.vz-dz*b.vx)>0?1:-1;hop(k,b.vz*s,-b.vx*s)}}}}
 if(G.ready){if(!(G.mode==='play'&&k.team===0)&&k===alive()[0]&&(G.shoutT-=dt)<=0)return shout(k)}
 if(ai.t<=0){ai.t=rnd(.25,.5);ai.brave=Math.random();const free=G.stones.filter(s=>can(k,s)&&!alive().some(o=>o!==k&&!human(o)&&o.ai.s===s.n&&o.ai.job==='get'));
  const cost=s=>dist(k,s)+(h?Math.max(0,3.4-dist(h,s))*1.6:0);free.sort((p,q)=>cost(p)-cost(q));const s=free[0],full=G.pile.length===7;
  if(full&&!G.ready){const near=alive().filter(o=>!human(o)).sort((p,q)=>H(p.x,p.z)-H(q.x,q.z))[0];ai.job=near===k?'stack':'lure'}
  else if(fits(k)!==undefined&&(k.bag.length===2||!s||H(k.x,k.z)<cost(s)*.9))ai.job='stack';else if(s){ai.job='get';ai.s=s.n}else ai.job=k.bag.length?'near':'lure'}
 const hd=h?dist(k,h):99,push=G.clock<14;let x,z;
 if(ai.job==='stack'){const r=H(k.x,k.z);if(h&&!push&&H(h.x,h.z)<3.3&&b.held<T.HOLD*.8&&ai.brave<.72&&r>2){x=k.x/r*4.4;z=k.z/r*4.4}else{if(r<T.CIRCLE-.1){go(k,0,0,sp,dt);k.face=Math.atan2(-k.z,-k.x);work(k,dt);return}x=k.x/r*.95;z=k.z/r*.95}}
 else if(ai.job==='get'&&G.stones[ai.s].st==='ground'){x=G.stones[ai.s].x;z=G.stones[ai.s].z}
 else{const a=k.i*1.9+Math.sin(ai.w*.5)*.8,r=ai.job==='near'?2.4:4.6;x=Math.cos(a)*r;z=Math.sin(a)*r;if(h&&hd<4){x+=(k.x-h.x)/hd*3;z+=(k.z-h.z)/hd*3}}
 if(hd<6.5&&!(ai.job==='stack'&&H(k.x,k.z)<2)){const px=-(k.z-h.z)/hd,pz=(k.x-h.x)/hd,w=Math.sin(ai.w*3.4)*1.5;x+=px*w;z+=pz*w}
 round(k,clamp(x,-T.X,T.X),clamp(z,T.FAR,T.NEAR),sp,dt,.12,.75)}

/* ---- Bots: the team that hits ---- */
const clear=(a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,d=H(dx,dz)||1,u=clamp(-(a.x*dx+a.z*dz)/(d*d),0,1);return top()<.35||H(a.x+dx*u,a.z+dz*u)>.5};
const shotAt=k=>{const L=alive().filter(s=>clear(k,s)).map(s=>[dist(k,s)-(s.busy?1.2:0)-(s.bag.length?.4:0)+(s.dash>0?3:0),s]).sort((a,b)=>a[0]-b[0]);return L[0]};
const bestMate=k=>{let best=null,bs=1e9;for(const o of hitters()){if(o===k)continue;const s=shotAt(o),c=(s?s[0]:9)+dist(k,o)*.12+(dist(k,o)<1.5?2:0);if(c<bs){bs=c;best=o}}return[best,bs]};
function holder(k,dt){const L=lvl(k),b=G.ball;b.held+=dt;k.vx=k.vz=0;const s=shotAt(k);if(s&&!human(k)){let d=Math.atan2(s[1].z-k.z,s[1].x-k.x)-k.face;d-=Math.round(d/TAU)*TAU;k.face+=d*Math.min(1,dt*10)}
 if(human(k)){if(b.held>=T.HOLD){pass(k,bestMate(k)[0]);emit('late')}return}
 if((k.ai.t-=dt)>0&&b.held<T.HOLD)return;const[m,ms]=bestMate(k);
 if(s&&s[0]<L.range&&(s[0]<ms+.9||s[0]<2.6||b.held>1.8))shoot(k,s[1],L.err*(s[1].dash>0?1.5:1));else if(m)pass(k,m)}
function chaser(){const b=G.ball,x=clamp(b.x+b.vx*.4,-T.X,T.X),z=clamp(b.z+b.vz*.4,T.FAR,T.NEAR);return[...hitters()].sort((p,q)=>H(p.x-x,p.z-z)-H(q.x-x,q.z-z))[0]}
function hitBot(k,dt,ch){const L=lvl(k),b=G.ball,sp=T.RUN*1.02*L.speed;k.ai.w+=dt;
 if(b.to===k){return to(k,b.x+b.vx*.12,b.z+b.vz*.12,sp,dt,.3)}
 if(!b.by&&k===ch){return round(k,clamp(b.x+b.vx*.22,-T.X,T.X),clamp(b.z+b.vz*.22,T.FAR,T.NEAR),sp,dt,.05,T.KEEP)}
 // spread out: everyone marks the runner nobody else marks, and stays between the runner and the stones
 const men=hitters().filter(o=>o!==ch&&o!==b.by),A=alive().sort((p,q)=>(q.bag.length*1.5-H(q.x,q.z)*.4)-(p.bag.length*1.5-H(p.x,p.z)*.4)),m=A[men.indexOf(k)%Math.max(1,A.length)];
 let x,z;if(m){const r=H(m.x,m.z)||1,R=clamp(r-1.9,T.KEEP+.5,4.6),a=Math.atan2(m.z,m.x)+Math.sin(k.ai.w*.8+k.i)*.25;x=Math.cos(a)*R;z=Math.sin(a)*R}else{const a=k.i*1.6;x=Math.cos(a)*3;z=Math.sin(a)*3}
 round(k,x,z,sp*.86,dt,.25,T.KEEP)}

/* ---- The person playing ---- */
function tapA(){const k=me(),I=G.inp;if(G.mode!=='play'||G.phase!=='scramble'||!k)return; // seekers dodge, hitters throw or dive
 if(k.team===G.seek)return hop(k,I.x,I.z);if(G.ball.by===k){const l=H(I.x,I.z);const A=alive();let t=null,bs=9;for(const s of A){const d=dist(k,s);let a=0;if(l>.2){a=Math.atan2(s.z-k.z,s.x-k.x)-Math.atan2(I.z,I.x);a=Math.abs(a-Math.round(a/TAU)*TAU);if(a>.75)continue}const c=d*.2+a*2.2+(s.dash>0?.6:0);if(c<bs){bs=c;t=s}}
  if(t)shoot(k,t,.02+Math.max(0,dist(k,t)-3.2)*.014);else shoot(k,null,.02,I.x/(l||1),I.z/(l||1));return}
 return hop(k,I.x,I.z)}
function tapB(){const k=me(),I=G.inp;if(G.mode!=='play'||G.phase!=='scramble'||!k)return;if(k.team===G.seek){if(G.ready)return shout(k);if(!need(k))punch(k);return}
 if(G.ball.by===k){const l=H(I.x,I.z);let t=null,bs=99;if(l>.2)for(const o of hitters()){if(o===k)continue;let a=Math.atan2(o.z-k.z,o.x-k.x)-Math.atan2(I.z,I.x);a=Math.abs(a-Math.round(a/TAU)*TAU);if(a<bs){bs=a;t=o}}pass(k,t||bestMate(k)[0]);return}
 const L=hitters().filter(o=>o!==k).sort((p,q)=>dist(p,G.ball)-dist(q,G.ball));if(L[0]){G.me=L[0].i;G.swapT=1.2;emit('swap',{i:G.me})}}
function driven(k,dt){const I=G.inp;if(k.team===G.seek){const w=I.hold&&need(k);go(k,w?0:I.x,w?0:I.z,T.RUN*1.04*T.SLOW[k.bag.length],dt);if(w)k.face=Math.atan2(-k.z,-k.x);if(I.hold)work(k,dt);else{k.busy=null;k.work=0}}
 else if(G.ball.by===k){holder(k,dt);if(H(I.x,I.z)>.2)k.face=Math.atan2(I.z,I.x)}else go(k,I.x,I.z,T.RUN*1.08,dt)}

/* ---- The ball ---- */
function fly(dt){const b=G.ball;b.t+=dt;b.vy-=T.G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.spin+=H(b.vx,b.vz)*dt*6;
 if(b.y<.09){b.y=.09;if(b.vy<-.9){b.n++;emit('bounce',{v:-b.vy,x:b.x,z:b.z})}b.vy=b.vy<-.9?-b.vy*.58:0;const f=b.vy?.82:Math.exp(-dt*1.1);b.vx*=f;b.vz*=f;if(b.kind==='pop')b.kind='loose'}
 const X=8.3;if(Math.abs(b.x)>X){b.x=Math.sign(b.x)*X;b.vx*=-.6;emit('wall',{x:b.x,z:b.z})}if(b.z<-11.6){b.z=-11.6;b.vz*=-.6;emit('wall',{x:b.x,z:b.z})}if(b.z>9.3){b.z=9.3;b.vz*=-.6}
 if(!G.pile.length)return;const r=H(b.x,b.z),i=clamp(Math.floor(b.y/T.STONE),0,G.pile.length-1);
 if(b.y<top()+.08&&r<RAD(G.pile[i])+.1){if(b.kind==='break')return breakPile(b);if(b.kind==='pass')return;const nx=b.x/(r||1),nz=b.z/(r||1),d=b.vx*nx+b.vz*nz;if(d<0){b.vx-=1.7*d*nx;b.vz-=1.7*d*nz;if(b.kind==='shot')b.kind='loose';emit('wall',{x:b.x,z:b.z})}}}
function contact(){const b=G.ball,v=H(b.vx,b.vz);
 if(b.kind==='shot'){if(b.n>2||v<4.2)b.kind='loose';else for(const k of alive()){const d=dist(b,k);
   if(k.punch>0&&d<1.15&&b.y<1.9){const a=Math.atan2(b.z-k.z,b.x-k.x)+rnd(-.5,.5);Object.assign(b,{kind:'loose',vx:Math.cos(a)*8.5,vz:Math.sin(a)*8.5,vy:3.2,n:0});k.cdB=Math.min(k.cdB,1);emit('block',{i:k.i,x:k.x,z:k.z});return}
   if(d<.44&&b.y<1.75&&k.dash<=0){b.vx*=-.25;b.vz*=-.25;b.vy=1.6;b.kind='loose';if(b.y<T.KNEE)out(k);else emit('high',{i:k.i,x:k.x,z:k.z});return}}}
 if(b.by)return;for(const k of hitters()){if(k.cd>0)continue;const d=dist(b,k),reach=b.to===k?1:.72+(k.dash>0?.35:0);if(d>reach||b.y>2)continue;if(b.kind==='shot'&&v>6)continue;
  if(b.kind==='pop'){if(!G.rules.catch||b.t<.12)continue;if(!k.sure){b.vx*=.4;b.vz*=.4;b.kind='loose';k.cd=.5;emit('fumble',{i:k.i});return}take(k);if(k.team===0)G.stats.catches++;emit('caught',{i:k.i});return endRound(1-G.seek,1,'catch')}
  if(b.to&&b.to!==k&&b.kind==='pass'&&b.t<.8&&dist(b,b.to)<6)continue;take(k);return}
 if(b.kind==='pass'&&b.t>1.4){b.kind='loose';b.to=null}}

/* ---- One tick ---- */
function step(dt){G.t+=dt;
 for(const k of G.kids)for(const q of['dash','cdA','punch','cdB','cd','thr'])if(k[q]>0)k[q]-=dt;
 for(const s of G.stones){if(s.pop>0)s.pop-=dt;if(s.st==='air'){s.t+=dt;const u=Math.min(1,s.t/s.dur);s.x=mixv(s.sx,s.tx,1-(1-u)*(1-u));s.z=mixv(s.sz,s.tz,1-(1-u)*(1-u));s.y=Math.max(0,s.sy*(1-u)+Math.abs(Math.sin(u*Math.PI*2))*s.hop*(1-u));s.rot+=s.spin*(1-u)*dt;if(u>=1){s.st='ground';s.y=0;emit('land',{x:s.x,z:s.z})}}}
 if(G.phase==='aim'){const k=G.thrower;k.vx=k.vz=0;if(!human(k)){const a=G.botAim;if((a.t-=dt)<=0){const e=lvl(k).aim*(G.throws===1?.25:1);release(rnd(-1,1)*e*2.4,clamp(rnd(.2,.84)+rnd(-1,1)*e,.18,G.throws===1?.86:1.15))}}idle(dt);return}
 if(G.phase==='fly'){fly(dt);const b=G.ball;idle(dt);if(G.phase==='fly'&&(b.z<-2||b.t>2.4||H(b.vx,b.vz)<.4))missed();return}
 if(G.phase==='wait'){fly(dt);idle(dt);if((G.wait-=dt)<=0)ready();return}
 if(G.phase==='end'){if(!G.ball.by)fly(dt);for(const k of G.kids){if(k.out)leave(k,dt);else go(k,0,0,1,dt)}if((G.wait-=dt)<=0)next();return}
 if(G.phase!=='scramble')return;
 G.clock-=dt;if(G.clock<=0){G.clock=0;return endRound(1-G.seek,1,'time')}
 const b=G.ball;if(b.by){const k=b.by;b.x=k.x+Math.cos(k.face)*.3;b.z=k.z+Math.sin(k.face)*.3;b.y=1.05}else fly(dt);
 const ch=b.by?null:b.to||chaser();
 if(G.mode==='play'&&G.seek===1){G.swapT=(G.swapT||0)-dt;if(!b.by&&ch&&ch.i!==G.me&&G.swapT<=0&&(b.to===ch||dist(me(),b)>dist(ch,b)+1.1)){G.me=ch.i;G.swapT=.5;emit('swap',{i:ch.i,auto:1})}}
 for(const k of G.kids){if(G.phase!=='scramble')return;if(k.out){leave(k,dt);continue}
  if(human(k))driven(k,dt);else if(k.team===G.seek)seekBot(k,dt);else if(b.by===k)holder(k,dt);else hitBot(k,dt,ch);
  if(k.team===G.seek&&!k.out)for(const s of G.stones)if(can(k,s)&&dist(k,s)<.62){s.st='held';s.by=k;k.bag.push(s.n);emit('pick',{i:k.i,n:s.n})}}
 if(G.phase==='scramble')contact();
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const p=G.kids[i],q=G.kids[j];if(p.out||q.out)continue;const dx=q.x-p.x,dz=q.z-p.z,d=H(dx,dz)||.01;if(d<.55){const f=(.55-d)/d/2;if(b.by!==p){p.x-=dx*f;p.z-=dz*f}if(b.by!==q){q.x+=dx*f;q.z+=dz*f}}}}
function idle(dt){for(const k of G.kids){if(k===G.thrower)continue;go(k,0,0,1,dt)}}
function leave(k,dt){const s=k.x<0?-1:1,z=clamp(k.z,-6,4);if(to(k,s*7.25,z+(k.i%4-1.5)*.3,2.6,dt,.2)<.25){let d=(s<0?0:Math.PI)-k.face;d-=Math.round(d/TAU)*TAU;k.face+=d*dt*6}}
return{G,T,LEVEL,RAD,match,step,release,launch,sway,tapA,tapB,shout:()=>shout(me()),need,fits,can,alive,seekers,hitters,me,human,top,dist,H,TAU,clamp,rnd,any}})();
if(typeof module!=='undefined')module.exports=PG;
