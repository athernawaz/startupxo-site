/* Pithu Garam: screens, controls, sound and labels. The rules are in rules.js and the 3D picture in scene.js. */
{
const $=i=>document.getElementById(i),{G,T,LEVEL,clamp,rnd,any,H,TAU}=PG,ov=$('o'),g=ov.getContext('2d');
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[k]||'null');localStorage[k]=JSON.stringify(v)}catch{return null}};
const BOYS=['Raju','Bablu','Munna','Chintu','Guddu','Pappu','Billu','Sheru','Kaka','Jeeta','Bittu','Sunny'],GIRLS=['Pinky','Guddi','Rani','Laali','Nikki','Simmi','Chanda','Munni'];
const S=Object.assign({name:any(BOYS),first:0,level:0,target:5,rules:{sudden:false,catch:true,punch:true,numbered:false}},store('pgSet')||{});
const ctl=new Pad(),root=document.documentElement;
let view=null,W=1,HH=1,D=1,Z=1,page='start',paused=false,stop=0;

/* ---- Sound: everything is made in the browser, there are no recordings ---- */
let ac=null,mute=!!store('pgMute'),bus=null,nb=null;
const on=()=>ac&&ac.state==='running'&&!mute&&G.mode==='play';
function wake(){Tunes.start();if(!ac){try{ac=new(window.AudioContext||webkitAudioContext)();bus=ac.createDynamicsCompressor();bus.connect(ac.destination)}catch{return}nb=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume()}
const beep=(f,f2,d,type='triangle',v=.16,at=0)=>{if(!on())return;const o=ac.createOscillator(),q=ac.createGain(),t=Math.max(ac.currentTime,at||0);o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(bus);o.start(t);o.stop(t+d)};
const hiss=(f,Q,d,v,at=0)=>{if(!on())return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),q=ac.createGain(),t=Math.max(ac.currentTime,at||0);s.buffer=nb;b.type='bandpass';b.frequency.value=f;b.Q.value=Q;q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(q).connect(bus);s.start(t,Math.random()*.1);s.stop(t+d)};
const now=d=>ac?ac.currentTime+d:0;
// dhol: the deep side (dagga) and the sharp side (tilli)
const dagga=(t,v=1)=>{beep(128,56,.26,'sine',.34*v,t);beep(210,80,.06,'triangle',.12*v,t)},tilli=(t,v=1)=>{hiss(2300,2.2,.05,.5*v,t);beep(540,430,.05,'triangle',.09*v,t)};
const CHAAL=[[0,'D',1],[1.33,'T',.6],[2,'T',.9],[3.33,'D',.7],[4,'T',.9],[5.33,'D',.7],[6,'T',1],[7.33,'T',.6]]; // the swung bhangra beat, eight half beats
let beatAt=0,bar=0;
function dhol(){if(Tunes.playing()){Tunes.rate(G.mode==='play'&&G.phase==='scramble'&&(G.clock<12||G.ready||G.pile.length===7)?1.1:1);beatAt=0;return}if(!on()||paused||G.phase!=='scramble'){beatAt=0;return}const hot=G.clock<12||G.ready||G.pile.length===7,half=hot?.17:.215;if(!beatAt)beatAt=ac.currentTime+.08;while(beatAt<ac.currentTime+.2){for(const[p,k,v]of CHAAL){const t=beatAt+p*half,V=v*(hot?.8:.5);k==='D'?dagga(t,V):tilli(t,V*.8)}if(bar++%4===3)for(let i=0;i<4;i++)tilli(beatAt+(7+i*.25)*half,.35);beatAt+=8*half}}
const clatter=n=>{for(let i=0;i<n;i++){const t=now(.02+Math.random()*.3);hiss(rnd(1500,3400),6,.06,.7,t);beep(rnd(700,1500),rnd(400,700),.05,'square',.04,t)}};
const flap=()=>{for(let i=0;i<16;i++)hiss(rnd(600,1100),1.2,.05,.22,now(.1+i*.055+Math.random()*.02))};
const claps=(n=22,len=1.3)=>{for(let i=0;i<n;i++)hiss(rnd(1100,2000),1.4,.05,.28,now(Math.random()*len))};
const coo=()=>{beep(330,300,.18,'sine',.035);beep(350,290,.3,'sine',.04,now(.22))},bell=()=>{for(const d of[0,.16])beep(2100,2080,.35,'sine',.05,now(d))};
let amb=4;function street(dt){if((amb-=dt)>0||!on()||paused)return;amb=rnd(4,9);any([coo,coo,bell])()}

/* ---- Small labels in the picture ---- */
let fx=[],says=[],tipT=0,tipTxt='',seen=store('pgSeen')||{};
const pop=(x,z,txt,col='#fff')=>fx.push({x,z,txt,col,t:0}),say=(i,txt,d=1.4)=>{says=says.filter(s=>s.i!==i);says.push({i,txt,t:d})};
const tip=(txt,d=2,cls='')=>{tipTxt=txt;tipT=d;$('tip').textContent=txt;$('tip').className=cls;$('tip').hidden=false};
const nameOf=i=>i===G.me?'You':G.kids[i].name;
const WHY={shout:n=>n===2?'All seven rebuilt: 2 points':'Tower rebuilt: 1 point',catch:()=>'Caught off the stones: 1 point',allout:()=>'Everyone is out: 1 point',sudden:()=>'One hit, all out: 1 point',time:()=>'Time is up: 1 point',miss:()=>'Three misses, the teams swap'};
const DO={
 round(e){fx=[];says=[];tip(e.seek===0?'Your team throws':'Your team defends',1.8)},
 throw(){hiss(900,.7,.2,.4)},
 miss(e){if(e.left)tip(`Missed. ${e.left} ${e.left===1?'try':'tries'} left`,1.4)},
 break(e){stop=calm?0:.07;view.shake(.5+e.f*.9);view.scatter();clatter(e.n+3);flap();hiss(300,.7,.25,1);for(let i=0;i<6+e.f*8;i++)view.puff(0,0,1+e.f,2.5);pop(0,0,e.n===7?'All seven!':e.n+' stones','#ffd23f');if(e.n===7&&G.seek===0)tip('Rebuild all seven for 2 points',2.4)},
 bounce(e){if(e.v>1.5)beep(170,90,.07,'sine',Math.min(.2,e.v*.03))},wall(e){beep(140,70,.08,'sine',.16);view.puff(e.x,e.z,.6)},
 land(e){hiss(1900,5,.05,.3);view.puff(e.x,e.z,.6)},
 pick(e){if(e.i===G.me)beep(420,700,.1)},
 stack(e){hiss(2400,7,.06,.8);beep(300+e.n*70,320+e.n*75,.12,'triangle',.16);view.puff(0,0,.5);if(e.n===7&&G.seek===0)tip('Hold to draw three rings',2)},
 ring(e){beep(500+e.n*130,560+e.n*150,.16,'triangle',.16)},
 ready(){if(G.seek===0)tip('Shout now!',9,'us')},
 hop(e){if(e.i===G.me)hiss(700,.6,.2,.3)},punch(e){if(e.i===G.me)hiss(500,.8,.12,.4)},
 shot(e){hiss(800,.7,.16,.5)},pass(e){hiss(1200,.8,.12,.25)},take(){beep(240,200,.05,'triangle',.08)},
 out(e){hiss(420,.8,.12,1);beep(150,60,.12,'sine',.28);view.shake(.35);pop(e.x,e.z,G.kids[e.i].team?'Out!':nameOf(e.i)==='You'?'You are out':'Out!',G.kids[e.i].team?'#ffd23f':'#fff');for(let i=0;i<4;i++)view.puff(e.x,e.z,.8,1.5)},
 swap(e){if(e.after!==undefined)tip('You are out. Now you play '+G.kids[e.i].name,2)},
 high(e){pop(e.x,e.z,'Too high!');hiss(420,.8,.08,.5)},
 block(e){pop(e.x,e.z,'Punched away!','#ffd23f');beep(200,90,.1,'square',.1);hiss(600,.8,.1,.8);view.shake(.2)},
 fumble(e){say(e.i,'Oh!',.8)},caught(e){say(e.i,'Caught it!',1.8);beep(600,900,.15)},
 late(){tip('Three seconds are up, so the ball was passed',1.8)},
 shout(e){say(e.i,'Pithu Garam!',2.4);view.shake(.3);for(let i=0;i<4;i++)dagga(now(i*.12),1.1);[523,659,784,1046].forEach((f,i)=>beep(f,f,.24,'triangle',.15,now(.1+i*.11)));claps()},
 end(e){view.cheer(2.2);if(e.team===0)claps();else if(e.team===1)beep(300,150,.4,'triangle',.12);tip(WHY[e.why](e.pts)+(e.team<0?'':e.team?' to the rivals':' to you'),2.4,e.team===0?'us':e.team===1?'them':'')},
 over(e){const w=e.team===0;$('win').textContent=w?'You win!':'The rivals win';$('r0').textContent=G.score[0];$('r1').textContent=G.score[1];const s=G.stats,n=(a,b)=>a+' '+b+(a===1?'':'s');$('stat').textContent=`You rebuilt ${n(s.rebuilt,'tower')}, put out ${n(s.outs,'rival')} and made ${n(s.catches,'catch').replace('catchs','catches')}.`;show('over');$('again').focus({preventScroll:true})}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- Hints: each one goes away once you have done it ---- */
function hint(){if(tipT>0)return;const k=PG.me(),pad=ctl.on,N=ctl.names,touch=!pad&&!matchMedia('(hover:hover) and (pointer:fine)').matches,B=pad?N.act:touch?'the yellow button':'E',A=pad?N.ok:touch?'the white button':'Space';let t='';
 if(G.phase==='aim')t=pad&&!mute&&ac&&ac.state!=='running'&&askSound>0?'For sound, click or touch the screen once':G.seek===0?pad?`Aim with ${N.move}, throw with ${N.ok}`:(touch||seen.aim>1?'Pull back, aim and let go':'Drag back and let go, or use the arrow keys and Space'):'Get ready to grab the ball';
 else if(G.phase==='scramble'&&k){if(k.team===G.seek){
   if(G.ready)t='Shout now!';else if(PG.need(k))t=G.pile.length===7?`Hold ${B} to draw three rings`:(seen.stack>4?'':`Hold ${B} to stack`);
   else if(k.bag.length&&!(seen.stack>4))t='Take the stones to the circle';else if(!k.bag.length&&G.pile.length<7&&!(seen.pick>4))t=G.rules.numbered?`Find stone ${G.pile.length+1}`:'Run over the stones to pick them up';else if(!(seen.hop>2)&&G.ball.by)t=`Dodge low balls with ${A}`;else if(G.rules.numbered&&G.pile.length<7&&!k.bag.length)t=`Next is stone ${G.pile.length+1}`}
  else if(G.ball.by===k){if(!(seen.shot>3))t=pad?`Aim with ${N.move}. ${N.ok} throws at legs, ${N.act} passes`:touch?'Aim with your thumb. Throw at legs, or pass':'Aim with the arrows. Space throws, E passes'}else if(!G.ball.by&&!(seen.take>3))t='Get to the ball'}
 if(t!==tipTxt){tipTxt=t;$('tip').innerHTML=t;$('tip').className=''}$('tip').hidden=!t}
const learn=k=>{seen[k]=(seen[k]||0)+1;if(seen[k]<9)store('pgSeen',seen)};

/* ---- Screens ---- */
let shownAt=0,askSound=8;
function show(p){page=p;Tunes.hold(G.mode!=='play'||p==='paused');Tunes.level(2);for(const i of['start','setup','paused','over'])$(i).hidden=i!==p;const play=G.mode==='play';$('hud').hidden=$('play').hidden=!play||p==='over'||p==='setup';$('tower').hidden=$('hud').hidden;if(p||!play)$('tip').hidden=true;paused=p==='paused'||p==='setup'&&play;shownAt=performance.now();if(p!=='paused')$('lost').hidden=true;ctl.fresh();padMenu()}
function names(){const b=[...BOYS].filter(n=>n.toLowerCase()!==S.name.toLowerCase()).sort(()=>Math.random()-.5),q=[...GIRLS].filter(n=>n.toLowerCase()!==S.name.toLowerCase()).sort(()=>Math.random()-.5);return[...Array(8)].map((_,i)=>i===0?S.name:GIRL(i)?q.pop():b.pop())}
function begin(){wake();S.name=($('nm').value.trim()||S.name).slice(0,12);save();clear();PG.match('play',{level:S.level,target:S.target,rules:S.rules,first:S.first,names:names()});tipT=0;show('');if(document.activeElement)document.activeElement.blur()}
function demo(p='start'){clear();PG.match('attract',{level:1,target:99,rules:{sudden:false,catch:false,punch:true,numbered:false},first:0,names:names()});show(p)}
const save=()=>store('pgSet',S);
function paint(){$('nm').value=S.name;document.querySelectorAll('.seg').forEach(q=>q.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S[q.dataset.k])));document.querySelectorAll('.rule').forEach(b=>b.setAttribute('aria-checked',S.rules[b.dataset.r]));$('wav').style.display=mute?'none':'';Tunes.paint(mute)}
document.querySelectorAll('.seg').forEach(q=>q.addEventListener('click',e=>{const b=e.target.closest('button');if(b){S[q.dataset.k]=+b.dataset.v;save();paint()}}));
document.querySelectorAll('.rule').forEach(b=>b.addEventListener('click',()=>{S.rules[b.dataset.r]=!S.rules[b.dataset.r];save();paint()}));
$('nm').addEventListener('input',()=>{const v=$('nm').value.trim();if(v){S.name=v.slice(0,12);save()}});$('dice').onclick=()=>{S.name=any(BOYS.concat(GIRLS).filter(n=>n!==S.name));save();paint()};
$('go').onclick=$('go2').onclick=$('again').onclick=begin;$('toset').onclick=()=>show('setup');$('back').onclick=()=>show('start');$('menu').onclick=()=>demo('setup');
$('pause').onclick=()=>hold();$('resume').onclick=()=>{wake();show('')};$('quit').onclick=()=>demo();$('mute').onclick=()=>{mute=Tunes.turn(mute);store('pgMute',mute);wake();paint()};
const hold=()=>{if(G.mode==='play'&&!page&&G.phase!=='over'){clear();show('paused');$('resume').focus({preventScroll:true})}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()});addEventListener('blur',()=>clear());

/* ---- Controls: drag back to throw, then a thumb stick and two buttons ---- */
const I=G.inp,keys=new Set();let pull=null,joy=null;
function clear(){keys.clear();I.x=I.z=0;I.hold=false;pull=joy=null;G.aim&&(G.aim.on=false);for(const b of['A','B'])$(b).classList.remove('on')}
const aiming=()=>G.mode==='play'&&!page&&G.phase==='aim'&&G.seek===0;
$('c').addEventListener('pointerdown',e=>{if(G.mode!=='play'||page)return;e.preventDefault();wake();try{$('c').setPointerCapture(e.pointerId)}catch{}
 if(aiming()){if(!pull)pull={id:e.pointerId,x:e.clientX,y:e.clientY}}else if(!joy)joy={id:e.pointerId,x:e.clientX,y:e.clientY,X:e.clientX,Y:e.clientY}});
$('c').addEventListener('pointermove',e=>{if(pull&&e.pointerId===pull.id&&aiming()){const s=Math.min(260,HH*.34),dx=e.clientX-pull.x,dy=e.clientY-pull.y;G.aim.on=H(dx,dy)>16&&dy>4;G.aim.x=clamp(-dx/s*1.5,-1.3,1.3);G.aim.h=clamp(dy/s,0,1.15)}
 if(joy&&e.pointerId===joy.id){joy.X=e.clientX;joy.Y=e.clientY;let dx=joy.X-joy.x,dy=joy.Y-joy.y,l=H(dx,dy);const R=52;if(l>R*1.25){joy.x+=dx*(1-R*1.25/l);joy.y+=dy*(1-R*1.25/l);dx=joy.X-joy.x;dy=joy.Y-joy.y;l=H(dx,dy)}const m=l<9?0:Math.min(1,l/R*1.15);I.x=l?dx/l*m:0;I.z=l?dy/l*m:0}});
const lift=e=>{if(pull&&e.pointerId===pull.id){pull=null;if(aiming()&&G.aim.on&&e.type==='pointerup')fire();else if(G.aim)G.aim.on=false}if(joy&&e.pointerId===joy.id){joy=null;I.x=I.z=0;steer()}};
for(const n of['pointerup','pointercancel'])$('c').addEventListener(n,lift);
function fire(){const s=PG.sway();PG.release(G.aim.x+s.x,G.aim.h+s.h);G.aim.on=false;learn('aim')}
function press(b){wake();if(G.mode!=='play'||page||G.phase!=='scramble')return;const k=PG.me(),mineBall=G.ball.by===k;if(b==='A'){if(k.team===G.seek)learn('hop');else if(mineBall)learn('shot');PG.tapA()}else{I.hold=true;if(!PG.need(k))PG.tapB()}}
for(const b of['A','B']){const q=$(b);q.addEventListener('pointerdown',e=>{e.preventDefault();try{q.setPointerCapture(e.pointerId)}catch{}q.classList.add('on');press(b)});for(const n of['pointerup','pointercancel','lostpointercapture'])q.addEventListener(n,()=>{q.classList.remove('on');if(b==='B')I.hold=false});q.addEventListener('contextmenu',e=>e.preventDefault())}
$('shout').addEventListener('pointerdown',e=>{e.preventDefault();PG.shout()});$('shout').addEventListener('click',()=>PG.shout());
const DIR={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
function steer(){if(joy)return;let x=0,z=0;for(const k of keys)if(DIR[k]){x+=DIR[k][0];z+=DIR[k][1]}const l=H(x,z)||1;I.x=x/l;I.z=z/l}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(G.mode!=='play')return;if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)page==='paused'?show(''):hold();return}if(page)return;
 if(DIR[e.code]||['Space','KeyE','Enter','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();if(e.repeat)return;keys.add(e.code);steer();
 if(aiming()){if(DIR[e.code]&&!G.aim.on){G.aim.on=true;G.aim.x=0;G.aim.h=.55}if(e.code==='Space'||e.code==='Enter'){if(!G.aim.on){G.aim.x=0;G.aim.h=.55}fire()}return}
 if(e.code==='Space')press('A');if(e.code==='KeyE'||e.code.startsWith('Shift'))press('B');if(e.code==='Enter')PG.shout()});
addEventListener('keyup',e=>{keys.delete(e.code);steer();if(!keys.has('KeyE')&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight'))I.hold=false});
function keyAim(dt){if(!aiming()||pull||!G.aim.on)return;G.aim.x=clamp(G.aim.x+I.x*dt*.8,-1.3,1.3);G.aim.h=clamp(G.aim.h-I.z*dt*.65,0,1.15)}

/* ---- PlayStation 5 controller: pad.js reads it. The last thing used decides: controller, keys or touch ---- */
let lock=null;
function awake(){if(!ctl.on||lock||!navigator.wakeLock)return;lock=navigator.wakeLock.request('screen').then(l=>{l.addEventListener('release',()=>{lock=null})}).catch(()=>{lock=null})}
function usePad(v){if(ctl.on===v)return;ctl.on=v;root.classList.toggle('pad',v);clear();$('sk').innerHTML=v?ctl.names.back:'';tipT=Math.min(tipT,.01);size();ctl.fresh();padMenu()}
const list=()=>page?[...$(page).querySelectorAll('button')]:[];
function padMenu(){const m=$('mk');m.hidden=!ctl.on||!page;if(m.hidden)return;const N=ctl.names,q=$(page).querySelector('.card');page==='setup'?q.children[0].after(m):q.append(m);m.innerHTML=[...(page==='setup'?[[N.stop,'play']]:[]),[N.ok,'choose'],...(page==='start'?[]:[[N.back,page==='paused'?'keep playing':page==='over'?'settings':'back']]),[N.mute,'music and sound']].map(q=>`<span>${q[0]}${q[1]}</span>`).join('');
 if(!list().includes(document.activeElement))(page==='setup'?$('setup').querySelector('[aria-pressed=true]'):$(page).querySelector('.go')).focus({preventScroll:true})}
function gamepad(dt){ctl.read(dt);if(ctl.lost){usePad(false);if(G.mode==='play'&&!page){hold();$('lost').hidden=page!=='paused'}return}
 if(ctl.used&&!ctl.on){usePad(true);if(page)return}
 if(!ctl.on)return;const hit=(...n)=>n.some(n=>ctl.hits.includes(n));if(hit(3)){$('mute').click();padMenu()}
 if(!page){I.x=ctl.x;I.z=ctl.z;I.hold=!!ctl.b;if(ctl.hits.length){wake();awake()}if(ac&&ac.state!=='running'&&G.phase==='aim')askSound-=dt;if(hit(9))return hold();
  if(aiming()){if(!G.aim.on){G.aim.on=true;G.aim.x=0;G.aim.h=.55}if(hit(0,7))fire();return}
  if(hit(0,7))press('A');if(hit(2,6))press('B');if(hit(1))PG.shout();return}
 if(page==='over'&&performance.now()-shownAt<700)return; // a late press from the game must not start a new match
 const L=list(),at=L.includes(document.activeElement)?document.activeElement:null;
 if(hit(1)){const b={setup:'back',paused:'resume',over:'menu'}[page];if(b)$(b).click();return}
 if(hit(9))return $(page).querySelector('.go').click();if(hit(0))return at&&at.click();
 if(ctl.go){const b=padNext(at,ctl.go,L);if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}}}
addEventListener('pointerdown',()=>usePad(false),true);addEventListener('keydown',()=>usePad(false),true);

/* ---- The numbers on the screen ---- */
const last={};const put=(i,v)=>{if(last[i]!==v){last[i]=v;$(i).textContent=v}};
$('tower').innerHTML=[6,5,4,3,2,1,0].map(n=>`<i style="width:${44-n*4.4}px"></i>`).join('');
function hud(){if(G.mode!=='play'||page==='over')return;const k=PG.me(),run=G.phase==='scramble';put('s0',G.score[0]);put('s1',G.score[1]);$('time').hidden=!run;if(run){put('time',Math.ceil(G.clock));$('time').classList.toggle('hot',G.clock<10)}
 const carried=G.stones.filter(s=>s.st==='held').length,sig=G.pile.length+'/'+carried+G.ready;if(last.tw!==sig){last.tw=sig;[...$('tower').children].forEach((q,i)=>{const n=6-i;q.className=n<G.pile.length?'on':n<G.pile.length+carried?'bag':''});$('tower').classList.toggle('full',G.ready);$('tower').setAttribute('aria-label',G.pile.length+' of 7 stones in the tower')}
 const seek=k&&k.team===G.seek,ball=k&&G.ball.by===k,need=k&&run&&seek&&PG.need(k);
 const a=seek?'Dodge':ball?'Throw':'Dive',b=seek?(G.ready?'Shout':need?(G.pile.length===7?'Rings':'Stack'):G.rules.punch?'Punch':'Stack'):ball?'Pass':'Switch';put('A',a);put('B',b);$('pad').hidden=!run;
 if(k){$('A').style.setProperty('--w',ball?0:clamp(k.cdA/T.HOPCD,0,1).toFixed(2));$('B').style.setProperty('--w',need?(G.pile.length===7?G.trace:clamp(k.work,0,1)).toFixed(2):seek&&G.rules.punch?clamp(k.cdB/T.PUNCHCD,0,1).toFixed(2):0);$('B').classList.toggle('dim',!!seek&&!need&&!G.rules.punch)}
 $('shout').hidden=!(run&&G.ready&&seek);
 const N=ctl.names,kt=ctl.on?(G.phase==='aim'&&G.seek===0?[[N.move,'aim'],[N.ok,'throw']]:!run?[]:G.ready&&seek?[[N.move,'move'],[N.ok,'dodge'],[N.back,'shout']]:[[N.move,ball?'aim':'move'],[N.ok,a.toLowerCase()],...(seek&&!need&&!G.rules.punch?[]:[[N.act,(need?'hold: ':'')+b.toLowerCase()]])]).concat([[N.stop,'break']]).map(q=>`<span>${q[0]}${q[1]}</span>`).join(''):G.phase==='aim'&&G.seek===0?'<b>Drag back</b> or <b>arrows</b> aim &nbsp; <b>Space</b> throw':G.ready&&seek&&run?'<b>E</b> or <b>Enter</b> shout':`<b>Arrows / WASD</b> ${ball?'aim':'move'} &nbsp; <b>Space</b> ${a.toLowerCase()} &nbsp; <b>E</b> ${need?'hold: ':''}${b.toLowerCase()}`;if(last.k!==kt){last.k=kt;$('keys').innerHTML=kt}
 hint()}
const at=(...a)=>{const p=view.at(...a);return[p[0]/Z,p[1]/Z]};
function txt(t,x,y,f,c,w){g.font=f;g.lineWidth=w;g.strokeStyle='rgba(45,15,8,.9)';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
function edge(x,y,col,draw){const p=30,t=118,X=clamp(x,p,W-p),Y=clamp(y,t,HH-p-10);if(Math.abs(X-x)+Math.abs(Y-y)<14)return;const a=Math.atan2(y-Y,x-X);g.save();g.translate(X,Y);g.fillStyle='#33150f';g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.save();g.rotate(a);g.fillStyle=col;g.beginPath();g.moveTo(27,0);g.lineTo(17,-8);g.lineTo(17,8);g.fill();g.restore();draw();g.restore()}
function overlay(dt){g.setTransform(D*Z,0,0,D*Z,0,0);g.clearRect(0,0,W,HH);if(G.mode!=='play')return;g.textAlign='center';g.lineJoin='round';const small=W<500;
 if(G.phase==='aim'&&G.seek===0){const s=PG.sway(),a=G.aim;if(a.on){const l=PG.launch(a.x+s.x,a.h+s.h),n=26,m=LEVEL[G.level].arc;for(let i=1;i<=n;i++){const t=i/n*(l.z/11.2+.02);if(i/n>m)break;const y=l.y+l.vy*t-.5*T.G*t*t;if(y<.02)break;const[x,q]=at(l.x+l.vx*t,y,l.z+l.vz*t);g.globalAlpha=1-.45*i/n;g.fillStyle='#fff';g.strokeStyle='rgba(45,15,8,.7)';g.lineWidth=2;g.beginPath();g.arc(x,q,Math.max(2.4,7-i*.17),0,TAU);g.fill();g.stroke()}g.globalAlpha=1}
  // power bar beside the thrower: how high on the tower the ball goes
  const[bx,by]=at(0,1.05,T.LINE+.35),X=HH<480?Math.max(110,bx-105):Math.min(W-34,bx+(small?96:130)),h=120,Y=clamp(by-60,150,HH-h-(small?90:84)),f=a.on?clamp((a.h+s.h)/1.15,0,1):0;g.fillStyle='#33150f';g.beginPath();g.roundRect(X-10,Y-6,20,h+12,10);g.fill();g.fillStyle=f>.92?'#e2503a':'#ffc42e';g.beginPath();g.roundRect(X-5,Y+h*(1-f),10,Math.max(4,h*f),5);g.fill();
  for(let i=0;i<G.throws;i++){g.fillStyle='#a9d32c';g.beginPath();g.arc(X,Y+h+24+i*19,7,0,TAU);g.fill();g.strokeStyle='#33150f';g.lineWidth=3;g.stroke()}
  if(pull&&a.on){g.strokeStyle='rgba(255,243,218,.85)';g.lineWidth=5;g.beginPath();g.moveTo(pull.x,pull.y);const q=Math.min(260,HH*.34);g.lineTo(pull.x-a.x/1.5*q,pull.y+a.h*q);g.stroke();g.fillStyle='#fff3da';g.beginPath();g.arc(pull.x-a.x/1.5*q,pull.y+a.h*q,15,0,TAU);g.fill()}
  else if(!a.on&&!calm&&!ctl.on){const u=(performance.now()/1500)%1,X=W/2,Y=HH*(small?.72:.7);g.globalAlpha=Math.sin(u*Math.PI)*.9;g.strokeStyle='#fff3da';g.lineWidth=5;g.beginPath();g.moveTo(X,Y);g.lineTo(X+18*u,Y+74*u);g.stroke();g.fillStyle='#fff3da';g.beginPath();g.arc(X+18*u,Y+74*u,14,0,TAU);g.fill();g.globalAlpha=1}}
 for(const k of G.kids){if(k.out)continue;const[x,y]=at(k.x,2.12+(k.dash>0?.4:0),k.z),m=k.i===G.me;if(G.phase==='scramble'&&(m||!small))txt(k.name,x,y-(m?14:0),`700 ${m?17:small?12:14}px "Baloo 2","Noto Nastaliq Urdu",sans-serif`,m?'#fff':k.team?'#a9dcff':'#ffd97a',4);
  if(G.ball.by===k&&G.phase==='scramble'){const q=1-clamp(G.ball.held/T.HOLD,0,1),Y=y-(m?44:30);g.fillStyle='#33150f';g.beginPath();g.arc(x,Y,12,0,TAU);g.fill();g.strokeStyle=q<.35?'#ff6a4a':'#c8ff3a';g.lineWidth=5;g.beginPath();g.arc(x,Y,8,-Math.PI/2,-Math.PI/2+q*TAU);g.stroke()}
  if(k.busy==='stack'&&k.work>0){g.strokeStyle='#33150f';g.lineWidth=9;g.beginPath();g.arc(x,y-34,12,0,TAU);g.stroke();g.strokeStyle='#ffc42e';g.lineWidth=5;g.beginPath();g.arc(x,y-34,12,-Math.PI/2,-Math.PI/2+k.work*TAU);g.stroke()}}
 if(G.phase==='scramble'&&G.ball.by&&G.ball.by.i===G.me){const k=G.ball.by;for(const s of PG.alive()){const[x,y]=at(s.x,.35,s.z);g.strokeStyle='rgba(255,90,60,.9)';g.lineWidth=3;g.beginPath();g.arc(x,y,small?11:14,0,TAU);g.stroke()}}
 if(G.rules.numbered)for(const s of G.stones)if(s.st!=='pile'){const p=s.st==='held'?[s.by.x,1.5,s.by.z]:[s.x,s.y+.35,s.z],[x,y]=at(...p);g.fillStyle=s.n===G.pile.length?'#ffc42e':'#33150f';g.beginPath();g.arc(x+(s.st==='held'?s.by.bag.indexOf(s.n)*22-11:0),y,11,0,TAU);g.fill();g.fillStyle=s.n===G.pile.length?'#33150f':'#fff';g.font='800 14px "Baloo 2",sans-serif';g.fillText(s.n+1,x+(s.st==='held'?s.by.bag.indexOf(s.n)*22-11:0),y+5)}
 if(G.phase==='scramble'){for(const s of G.stones)if(s.st==='ground'){const[x,y]=at(s.x,.1,s.z);edge(x,y,'#ffc42e',()=>{g.fillStyle='#e0b98a';if(G.rules.numbered){g.font='800 16px "Baloo 2",sans-serif';g.fillStyle='#fff';g.fillText(s.n+1,0,6)}else{g.beginPath();g.ellipse(0,0,10,5,0,0,TAU);g.fill()}})}
  if(!G.ball.by){const[x,y]=at(G.ball.x,G.ball.y,G.ball.z);edge(x,y,'#c8ff3a',()=>{g.fillStyle='#a9d32c';g.beginPath();g.arc(0,0,8,0,TAU);g.fill()})}
  if(PG.me().team===G.seek&&(PG.me().bag.length||G.pile.length===7)){const[x,y]=at(0,.4,0);edge(x,y,'#fff',()=>{g.fillStyle='#fff';for(const[w,q]of[[16,5],[12,0],[8,-5]])g.fillRect(-w/2,q,w,4)})}}
 for(const s of says){s.t-=dt;const k=G.kids[s.i],[px,py]=at(k.x,2.2,k.z),big=s.txt==='Pithu Garam!';g.font=(big?'400 30px Lalezar':'700 16px "Baloo 2"')+',sans-serif';const w=g.measureText(s.txt).width+26,h=big?46:30,x=clamp(px,w/2+6,W-w/2-6),y=Math.max(150,py-46);g.globalAlpha=clamp(s.t*4,0,1);g.fillStyle=big?'#b3341f':'#fff3da';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,14);g.moveTo(px-9,y+h/2-3);g.lineTo(px,y+h/2+12);g.lineTo(px+9,y+h/2-3);g.fill();g.fillStyle=big?'#ffc42e':'#33150f';g.fillText(s.txt,x,y+(big?11:6));g.globalAlpha=1}says=says.filter(s=>s.t>0);
 for(const f of fx){f.t+=dt;const[x,y]=at(f.x,1.4,f.z);g.globalAlpha=clamp(1.15-f.t*f.t,0,1);txt(f.txt,x,y-f.t*34,'400 27px Lalezar,sans-serif',f.col,6);g.globalAlpha=1}fx=fx.filter(f=>f.t<1.05);
 if(joy){g.fillStyle='rgba(51,21,15,.3)';g.beginPath();g.arc(joy.x,joy.y,52,0,TAU);g.fill();g.fillStyle='rgba(255,243,218,.85)';const l=H(joy.X-joy.x,joy.Y-joy.y)||1,q=Math.min(52,l)/l;g.beginPath();g.arc(joy.x+(joy.X-joy.x)*q,joy.y+(joy.Y-joy.y)*q,23,0,TAU);g.fill()}}

/* ---- Run ---- */
// with a controller the player often sits far from a TV, so everything written is larger there
function size(){const w=innerWidth,h=innerHeight;D=Math.min(2,devicePixelRatio||1);Z=ctl.on?clamp(Math.min(w/1100,h/640),1,2.4):1;root.style.setProperty('--z',Z.toFixed(3));W=w/Z;HH=h/Z;ov.width=w*D;ov.height=h*D;view&&view.size(w,h)}
let prev=0,acc=0;
const FEEL={break:[.6,.8,220],stack:[0,.45,70],ring:[0,.5,90],shout:[1,1,450],block:[.5,.8,140],out:[1,1,320]};
function events(){const E=G.ev.splice(0);for(const e of E){if(ctl.on&&G.mode==='play'&&FEEL[e.k]&&(e.i===G.me||e.k==='break'||e.k==='shout'))ctl.shake(...FEEL[e.k]);if(e.i===G.me&&G.mode==='play'){if(e.k==='pick')learn('pick');if(e.k==='stack')learn('stack');if(e.k==='take')learn('take')}
 if(G.mode==='play')DO[e.k]&&DO[e.k](e);else if(e.k==='break'){view.scatter();for(let i=0;i<9;i++)view.puff(0,0,1.4,2.5)}else if(e.k==='land')view.puff(e.x,e.z,.6);else if(e.k==='end')view.cheer(2)}}
function tick(dt){if(!paused){keyAim(dt);if(stop>0)stop-=dt;else{acc+=dt;while(acc>=1/60){PG.step(1/60);acc-=1/60;events();if(stop>0){acc=0;break}}}tipT-=dt;street(dt);dhol()}}
function frame(t){const dt=Math.min(.1,(t-prev)/1000||.016);prev=t;gamepad(dt);tick(dt);hud();view.draw(paused?0:dt);overlay(paused?0:dt);requestAnimationFrame(frame)}
try{view=buildScene($('c'));paint();demo();size();addEventListener('resize',size);requestAnimationFrame(frame)}catch(e){console.error(e);$('oops').hidden=false}
window.PGUI={seen,S,begin,demo,get view(){return view}};
}
