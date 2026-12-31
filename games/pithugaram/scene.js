/* Pithu Garam: the 3D picture. The houses, children and painted textures come from Bandar Killa. */
const COLS=['#f6b81f','#ee7a22','#e2503a','#f2cf3a','#2179c4','#19a59a','#4458b8','#4fb0dc'],GIRL=i=>i===2||i===4||i===6,TEE=i=>i===1||i===5;
const SKIN=['#a86f49','#8f5a3a','#b98058','#9a6240','#a97450','#7d4e33','#b07a55','#94613f'];
function buildScene(cv){
 const{G,T:RULE,H,TAU,clamp,rnd}=PG,KID=1.24;let stage=null;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),phone=Math.min(innerWidth,innerHeight)<600;
 const ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 ren.outputEncoding=T.sRGBEncoding;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.18;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 let pr=Math.min(phone?1.75:2,devicePixelRatio||1);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.5,120);sc.fog=new T.Fog('#ffffff',30,90);
 const bin=[];let collect=false;stage=sc;let sunAt=[-11,17,8]; // what the current place is made of, so it can be thrown away
 let sd=11;const r=(a=0,b=1)=>{sd=(sd*16807)%2147483647;return a+sd/2147483647*(b-a)};

 /* painted textures */
 const tex=(w,h,f,rx=0,ry=0,lin)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(!lin)t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());if(collect)bin.push(t);if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
 const grain=(c,w,h,n,a)=>{for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(0,0,0,${r(0,a)})`:`rgba(255,245,225,${r(0,a)})`;const s=r(.6,2.6);c.fillRect(r(0,w),r(0,h),s,s)}};
 const blot=(c,x,y,q,col)=>{const k=c.createRadialGradient(x,y,0,x,y,q);k.addColorStop(0,col);k.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.fillStyle=k;c.fillRect(x-q,y-q,q*2,q*2)};
 const bricks=(cols,mortar,bump)=>(c,w,h)=>{c.fillStyle=bump?'#333':mortar;c.fillRect(0,0,w,h);const bw=w/8,bh=h/16;for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const x=i*bw+(j%2)*bw/2,y=j*bh,v=bump?`hsl(0,0%,${66+((i+8)%8*37+j*53)%26}%)`:cols[((i+8)%8*7+j*5+((i+8)%8*j)%3)%cols.length];if(i<0&&!(j%2))continue;const put=X=>{c.fillStyle=v;c.beginPath();c.roundRect(X+1.6,y+1.6,bw-3.2,bh-3.2,2.5);c.fill();if(!bump){c.fillStyle='rgba(255,230,200,.13)';c.fillRect(X+3,y+2.4,bw-7,1.4);c.fillStyle='rgba(40,10,5,.18)';c.fillRect(X+3,y+bh-4,bw-6,1.6)}};put(x);if(x+bw>w)put(x-w)}if(!bump)grain(c,w,h,9000,.16)};
 const pave=['#a9694c','#9c5d43','#b27254','#94573f','#a86247','#b87a5b','#8e5540'];
 const lin=c=>typeof c==='string'?new T.Color(c).convertSRGBToLinear():c,std=o=>{o={roughness:.92,metalness:0,...o};for(const k of['color','emissive'])if(o[k])o[k]=lin(o[k]);const m=new T.MeshStandardMaterial(o);if(collect)bin.push(m);return m};
 const mesh=(geo,mat,x=0,y=0,z=0,p=stage,cast=true)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
 const box=(w,h,d,mat,x,y,z,p,c)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,p,c);

 const hemiL=new T.HemisphereLight('#cfe0f2','#b98a6a',.85);sc.add(hemiL);
 const sun=new T.DirectionalLight('#ffe0b0',2.15);sun.castShadow=true;sun.shadow.mapSize.set(phone?1536:2048,phone?1536:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:14,bottom:-14,near:1,far:50});sc.add(sun,sun.target);

 /* shared materials and small props */
 const wood=tex(128,256,(c,w,h)=>{c.fillStyle='#6a4327';c.fillRect(0,0,w,h);for(let i=0;i<170;i++){c.fillStyle=`rgba(${r()<.5?'30,14,6':'190,130,80'},${r(.05,.25)})`;c.fillRect(r(0,w),0,r(.5,2.5),h)}for(const x of[0,43,86])c.fillStyle='rgba(20,8,3,.7)',c.fillRect(x,0,2,h)});
 const woodM=std({map:wood,roughness:.75}),dark=std({color:'#221a17',roughness:.4}),iron=std({color:'#33383c',roughness:.55,metalness:.5}),stone=std({color:'#bfae97'});
 const oldBrick=bricks(['#9b5038','#8a4632','#a85a40','#7e3f2d'],'#8f7f6d');
 const plaster=(col)=>tex(512,512,(c,w,h)=>{oldBrick(c,w,h);c.globalCompositeOperation='source-over';c.save();c.beginPath();c.rect(0,0,w,h);for(let n=0;n<3;n++){const x=r(40,w-40),y=r(30,h-30);c.moveTo(x+40,y);for(let a=TAU;a>0;a-=.35)c.lineTo(x+Math.cos(a)*r(16,48),y+Math.sin(a)*r(12,34));c.closePath()}c.clip('evenodd');c.fillStyle=col;c.fillRect(0,0,w,h);for(let i=0;i<40;i++)blot(c,r(0,w),r(0,h),r(20,120),r()<.5?'rgba(255,245,225,.12)':'rgba(70,45,30,.14)');for(let i=0;i<22;i++){const x=r(0,w),l=r(60,300),k=c.createLinearGradient(0,0,0,l);k.addColorStop(0,'rgba(50,35,28,.32)');k.addColorStop(1,'rgba(50,35,28,0)');c.fillStyle=k;c.fillRect(x,0,r(2,12),l)}const k=c.createLinearGradient(0,h*.72,0,h);k.addColorStop(0,'rgba(70,45,30,0)');k.addColorStop(1,'rgba(70,45,30,.55)');c.fillStyle=k;c.fillRect(0,0,w,h);grain(c,w,h,7000,.13);c.restore()});
 const cols=['#5fa39c','#d9a95a','#c47f86','#7f9fc0','#dcc9a0','#82a886','#c98a5e','#b9a3c2','#5b93a8','#d8b27a'];
 const cloth=(c1,c2,w,h,x,y,z,ry)=>{const q=new T.PlaneGeometry(w,h,8,8),p=q.attributes.position;for(let i=0;i<p.count;i++){const k=.5-p.getY(i)/h;p.setZ(i,Math.sin(p.getX(i)*11)*.05*(.3+k))}q.computeVertexNormals();const m=mesh(q,std({side:T.DoubleSide,map:tex(64,64,(c)=>{c.fillStyle=c1;c.fillRect(0,0,64,64);c.fillStyle=c2;for(let i=0;i<64;i+=16)c.fillRect(0,i,64,4);grain(c,64,64,500,.12)})}),x,y,z);m.rotation.y=ry;return m};
 const wire=(a,b,sag,rad,mat)=>{const m=V((a.x+b.x)/2,(a.y+b.y)/2-sag,(a.z+b.z)/2);return mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),24,rad,5),mat,0,0,0)};
 const cw=std({color:'#2a2523'});
 const flagC=['#d6423f','#e9b93a','#2f8f68','#3f77b5','#d86a94','#f1ece0'].map(c=>std({color:c,side:T.DoubleSide})),fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.15,0,0,0,-.34,0],3));fg.computeVertexNormals();
 const flags=rows=>{for(const[z,y]of rows){wire(V(-9.3,y,z),V(9.3,y+.3,z-.7),1,.01,cw);for(let i=1;i<34;i++){const t=i/34,m=mesh(fg,flagC[i%6],-9.3+18.6*t,y+.3*t-2*t*(1-t)*1.0-.0,z-.7*t);m.rotation.x=r(-.4,.4)}}};
 const clay=std({color:'#a4583a'}),leaf=[std({color:'#4c7a3a',side:T.DoubleSide}),std({color:'#35622f',side:T.DoubleSide})],lg=new T.SphereGeometry(.16,7,5);lg.scale(.45,.12,1.3);lg.translate(0,0,.2);
 const pot=(x,z,k=1)=>{const o=new T.Group();stage.add(o);o.position.set(x,0,z);o.scale.setScalar(k);mesh(new T.CylinderGeometry(.26,.18,.42,16),clay,0,.21,0,o);mesh(new T.TorusGeometry(.26,.035,8,18),clay,0,.42,0,o).rotation.x=Math.PI/2;for(let i=0;i<20;i++){const m=mesh(lg,leaf[i%2],0,.45+r(0,.42),0,o);m.rotation.set(r(-.9,.1),r(0,TAU),0,'YXZ');m.scale.setScalar(r(.8,1.4))}};
 const mg=new T.LatheGeometry([[0,0],[.16,.01],[.3,.15],[.33,.3],[.26,.46],[.13,.54],[.17,.62],[.15,.62]].map(p=>new T.Vector2(...p)),20);const jar=(x,z,k=1)=>mesh(mg,clay,x,0,z).scale.setScalar(k);
 const charpai=(x,z)=>{const o=new T.Group();stage.add(o);o.position.set(x,0,z);for(const u of[-.42,.42])for(const v of[-.95,.95])mesh(new T.CylinderGeometry(.045,.035,.52,8),woodM,u,.26,v,o);for(const u of[-.42,.42])mesh(new T.CylinderGeometry(.035,.035,1.9,8),woodM,u,.45,0,o).rotation.x=Math.PI/2;for(const v of[-.95,.95])mesh(new T.CylinderGeometry(.035,.035,.84,8),woodM,0,.45,v,o).rotation.z=Math.PI/2;box(.8,.03,1.86,std({map:tex(128,256,(c,w,h)=>{c.fillStyle='#cdb68a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(90,60,30,.6)';for(let i=-h;i<w+h;i+=9){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.moveTo(i,0);c.lineTo(i-h,h);c.stroke()}})}),0,.46,0,o)};
 const scoot=(x,z,ry,col)=>{const o=new T.Group();stage.add(o);o.position.set(x,0,z);o.rotation.set(0,ry,.1);const pa=std({color:col,roughness:.32,metalness:.25}),ch=std({color:'#c9ccd0',metalness:.9,roughness:.25}),tyre=std({color:'#1b1a1a'}),el=(sx,sy,sz,m,X,Y,Z)=>{const q=mesh(new T.SphereGeometry(1,18,12),m,X,Y,Z,o);q.scale.set(sx,sy,sz);return q};
  for(const q of[-.62,.62]){const w=mesh(new T.TorusGeometry(.18,.07,10,20),tyre,0,.24,q,o);w.rotation.y=Math.PI/2;mesh(new T.CylinderGeometry(.11,.11,.09,14),ch,0,.24,q,o).rotation.z=Math.PI/2}
  el(.21,.25,.42,pa,0,.5,-.45);box(.3,.07,.55,pa,0,.27,.1,o);const f=box(.36,.68,.05,pa,0,.6,.4,o);f.rotation.x=-.2;el(.1,.12,.22,pa,0,.42,.6);el(.16,.07,.36,std({color:'#2b211d',roughness:.5}),0,.79,-.35);mesh(new T.CylinderGeometry(.03,.03,.5,8),ch,0,.95,.36,o).rotation.x=-.25;mesh(new T.CylinderGeometry(.022,.022,.62,8),ch,0,1.12,.3,o).rotation.z=Math.PI/2;el(.09,.09,.08,ch,0,1.08,.4);for(const q of[-.24,.24])el(.06,.05,.015,ch,q,1.27,.32)};

 /* children: jointed bodies in shalwar kameez, or T-shirt and jeans */
 const limb=(a,b,l)=>{const p=[];for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;p.push(new T.Vector2(Math.max(.0001,b*Math.sin(t)),-l-b*.55*Math.cos(t)))}for(let i=0;i<=5;i++){const t=i/5*Math.PI/2;p.push(new T.Vector2(Math.max(.0001,a*Math.cos(t)),a*.55*Math.sin(t)))}return new T.LatheGeometry(p,14)};
 const weave=tex(64,64,c=>{c.fillStyle='#808080';c.fillRect(0,0,64,64);for(let i=0;i<64;i+=2){c.fillStyle=`rgba(255,255,255,${r(.05,.3)})`;c.fillRect(i,0,1,64);c.fillStyle=`rgba(0,0,0,${r(.05,.3)})`;c.fillRect(0,i,64,1)}},5,5,1);
 const hairM=std({color:'#17100d',roughness:.55}),eyeW=std({color:'#f4efe6',roughness:.3}),iris=std({color:'#22130c',roughness:.15}),lip=std({color:'#8a4238'}),bandM=[std({color:'#c22a2f'}),std({color:'#f3f0e6'})],sash=std({color:'#b3202c'});
 const kids=COLS.map((col,i)=>{const girl=GIRL(i),tee=TEE(i),sk=std({color:SKIN[i],roughness:.62}),kc=new T.Color(col).convertSRGBToLinear();kc.offsetHSL(0,-.12,-.02);const top=std({color:kc,bumpMap:weave,bumpScale:.002,side:T.DoubleSide}),leg=std({color:tee?'#3a4e6b':girl?kc.clone().lerp(new T.Color('#fff'),.55):'#e6decb',bumpMap:weave,bumpScale:.002});
  const o=new T.Group(),hip=new T.Group(),tor=new T.Group(),j={};sc.add(o);o.add(hip);hip.add(tor);
  const pr=tee?[[.12,-.06],[.155,.02],[.15,.15],[.16,.32],[.15,.43],[.1,.49],[.058,.51]]:[[.12,-.06],[.16,.02],[.15,.16],[.158,.32],[.148,.43],[.1,.49],[.058,.515]];
  const body=mesh(new T.LatheGeometry(pr.map(p=>new T.Vector2(...p)),22),top,0,0,0,tor);body.scale.z=.7;
  const hy=tee?-.12:girl?-.36:-.29,hr=tee?.19:girl?.27:.23,sk2=new T.Group();hip.add(sk2);mesh(new T.LatheGeometry([[hr,hy],[hr*.93,hy*.6],[tee?.172:.176,-.03],[.146,.05],[.095,.13]].map(p=>new T.Vector2(...p)),26),top,0,0,0,sk2); // the loose lower half, which opens as the legs move
  if(!tee){box(.028,.2,.012,std({color:girl?'#efd48a':'#f3ecdc'}),0,.37,.108,tor,false);for(let q=0;q<3;q++)mesh(new T.SphereGeometry(.008,6,5),iris,0,.43-q*.05,.117,tor,false);const hem=mesh(new T.TorusGeometry(hr-.002,.008,6,26),std({color:girl?'#efd48a':'#f3ecdc'}),0,hy+.012,0,sk2,false);hem.rotation.x=Math.PI/2}
  else for(let q=0;q<2;q++){const b=mesh(new T.CylinderGeometry(.163,.163,.05,22,1,true),std({color:'#efe9dc',side:T.DoubleSide}),0,.3-q*.1,0,tor,false);b.scale.z=.7}
  mesh(new T.CylinderGeometry(.045,.05,.1,12),sk,0,.54,0,tor);
  const hd=new T.Group();hd.position.set(0,.7,.01);tor.add(hd);const sp=(R,m,x,y,z,a=1,b=1,c=1)=>{const q=mesh(new T.SphereGeometry(R,20,16),m,x,y,z,hd);q.scale.set(a,b,c);return q};
  sp(.132,sk,0,0,0,.93,1.06,.98);sp(.085,sk,0,-.07,.028,1,.8,1);sp(.02,sk,0,-.018,.132,.85,1,1);for(const s of[-1,1]){sp(.03,sk,s*.123,-.01,0,.45,1,.8);sp(.023,eyeW,s*.046,.014,.109,1.1,.8,.6);sp(.0135,iris,s*.046,.013,.121,1,1,.6);const b=box(.042,.008,.012,hairM,s*.047,.049,.118,hd,false);b.rotation.z=s*-.1}
  const mo=mesh(new T.TorusGeometry(.026,.006,6,12,Math.PI),lip,0,-.058,.112,hd,false);mo.rotation.z=Math.PI;
  const hg=new T.SphereGeometry(.144,26,18,0,TAU,0,1.62),hp=hg.attributes.position;for(let q=0;q<hp.count;q++){const k=1+Math.sin(hp.getX(q)*70+i)*Math.sin(hp.getZ(q)*60)*.03;hp.setXYZ(q,hp.getX(q)*k,hp.getY(q)*k,hp.getZ(q)*k)}hg.computeVertexNormals();const ha=mesh(hg,hairM,0,.018,-.012,hd);ha.rotation.x=-.42;ha.scale.set(.97,1.05,1);if(!girl)for(let q=-3;q<=3;q++){const f=sp(.034,hairM,q*.03+(i%2?.008:-.008),.083-Math.abs(q)*.004,.1-Math.abs(q)*.009,.75,1,.5);f.rotation.z=(i%2?-1:1)*.55}
  if(girl)for(const s of[-1,1]){for(let q=0;q<5;q++)sp(.036-q*.0035,hairM,s*(.115+q*.006),-.03-q*.052,-.06,1,1.05,1);sp(.026,std({color:col}),s*.145,-.28,-.06,1.5,.7,1)}
  const band=mesh(new T.TorusGeometry(.139,.017,7,26),bandM[i<4?0:1],0,.055,-.004,hd);band.rotation.x=Math.PI/2-.12;band.scale.y=1.02;const tie=box(.03,.15,.012,bandM[i<4?0:1],.02,-.0,-.155,hd);tie.rotation.x=.3;
  for(const s of[-1,1]){const k=s<0?'L':'R';const a=new T.Group();a.position.set(s*.165,.435,0);tor.add(a);mesh(limb(.056,.046,.19),top,0,0,0,a);const f=new T.Group();f.position.y=-.2;a.add(f);mesh(limb(tee?.036:.044,tee?.027:.04,tee?.18:.13),tee?sk:top,0,0,0,f);if(!tee)mesh(limb(.03,.026,.18),sk,0,0,0,f);const h=mesh(new T.SphereGeometry(.036,12,10),sk,0,-.215,0,f);h.scale.set(.7,1.25,1);j['a'+k]=a;j['f'+k]=f;
   const l=new T.Group();l.position.set(s*.078,-.02,0);hip.add(l);mesh(limb(.092,tee?.066:.078,.3),leg,0,0,0,l);const n=new T.Group();n.position.y=-.31;l.add(n);mesh(limb(tee?.064:.078,tee?.048:.046,.24),leg,0,0,0,n);mesh(limb(.033,.028,.29),sk,0,0,0,n);const ft=mesh(new T.SphereGeometry(1,14,10),sk,0,-.325,.045,n);ft.scale.set(.044,.034,.098);j['l'+k]=l;j['n'+k]=n}
  o.rotation.order='YXZ';return{o,hip,tor,hd,j,sk2,tee,x:0,z:0,sp:0,ry:0,ph:i}});
 const ground=(w,l,z,map,bump,rx,ry,o={})=>{const m=mesh(new T.PlaneGeometry(w,l),std({map:tex(512,512,map,rx,ry),...(bump?{bumpMap:tex(512,512,bump,rx,ry,1),bumpScale:.035}:{}),...o}),0,0,z,stage,false);m.rotation.x=-Math.PI/2;return m};
 const flat=(w,h,t,x,z,y,o={})=>{const m=mesh(new T.PlaneGeometry(w,h),std({map:t,transparent:true,depthWrite:false,roughness:1,...o}),x,y,z,stage,false);m.rotation.x=-Math.PI/2;return m};
 const dirt=(dark,pale,n=60)=>flat(19,36,tex(512,1024,(c,w,h)=>{for(let i=0;i<n;i++)blot(c,r(0,w),r(0,h),r(20,90),`rgba(${dark},${r(.05,.22)})`);for(let i=0;i<n/2;i++)blot(c,r(0,w),r(0,h),r(20,110),`rgba(${pale},${r(.05,.2)})`);for(const x of[0,w])for(let y=0;y<h;y+=30)blot(c,x,y,70,`rgba(${dark},.3)`)}),0,-6,.006);
 const flowers=(base,edge,a,b,mid)=>(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(const y of[8,h-22]){c.fillStyle=edge;c.fillRect(0,y,w,12)}for(let x=52;x<w;x+=92){for(let p=0;p<10;p++){const q=p*TAU/10;c.fillStyle=p%2?a:b;c.beginPath();c.ellipse(x+Math.cos(q)*24,95+Math.sin(q)*24,17,9,q,0,TAU);c.fill()}c.fillStyle=mid;c.beginPath();c.arc(x,95,13,0,TAU);c.fill();for(const q of[-1,1]){c.fillStyle='#4f8f56';c.beginPath();c.ellipse(x+46,95+q*32,17,7,q*.6,0,TAU);c.fill()}}for(let i=0;i<50;i++)blot(c,r(0,w),r(0,h),r(15,70),r()<.5?'rgba(255,240,215,.13)':'rgba(50,25,15,.2)');grain(c,w,h,9000,.2)};
 const endWall=(paint,cap=stone,h=3)=>{const z=-12.1;box(19,h,.5,[cap,cap,cap,cap,std({map:tex(1024,190,paint)}),cap],0,h/2,z);box(19.2,.18,.75,cap,0,h+.06,z)};
 const town=(n=13,z0=-29)=>{for(let i=0;i<n;i++)box(r(3,5),r(5,9.5),4,std({color:cols[(i*3)%10]}),-21+i*3.6,3,z0-(i%3)*4,stage,false)};
 const mosque=(x,z,y=0)=>{const w=std({color:'#e6dccb'}),d=mesh(new T.SphereGeometry(2.4,28,18,0,TAU,0,1.75),w,x,10.2+y,z,stage,false);d.scale.y=1.15;box(6,9,5,w,x,5+y,z,stage,false);for(const q of[x-5.1,x+5.1]){mesh(new T.CylinderGeometry(.42,.55,15,12),w,q,7.5+y,z+1,stage,false);mesh(new T.SphereGeometry(.6,14,10),w,q,15.4+y,z+1,stage,false);mesh(new T.CylinderGeometry(.72,.6,.3,12),w,q,13.4+y,z+1,stage,false)}};
 const acts=[];
 const fanB=new T.LatheGeometry([[.3,0],[.27,.35],[.2,.75],[.23,1.05],[.17,1.28],[.07,1.36]].map(p=>new T.Vector2(...p)),14),fanH=new T.SphereGeometry(.15,14,10),fanA=new T.CylinderGeometry(.045,.05,.55,8);fanA.translate(0,-.25,0);const fanM=COLS.map(c=>{const k=new T.Color(c);k.offsetHSL(0,-.15,-.06);return std({color:k.getStyle()})}),fanS=SKIN.map(c=>std({color:c}));
 function fan(x,z,ry,i,keen=0){const o=new T.Group();stage.add(o);o.position.set(x,0,z);o.rotation.y=ry;const k=r(1.02,1.22);o.scale.setScalar(k);mesh(fanB,fanM[i],0,0,0,o);mesh(fanH,fanS[(i*3)%8],0,1.5,0,o);const h=mesh(fanH,i%3===1?fanM[(i+3)%8]:hairM,0,1.545,-.02,o,false);h.scale.set(1.08,.86,1.08);const A=[-1,1].map(s=>{const a=mesh(fanA,fanM[i],s*.22,1.2,0,o,false);a.rotation.set(-1.25,0,s*-.45);return a}),p=r(0,6);acts.push((d,t)=>{const c=Math.sin(t*(keen?11:7)+p),on=keen||Math.sin(t*.5+p)>.2;o.position.y=on?Math.abs(Math.sin(t*5.5+p))*.06*(1+keen):0;A[0].rotation.z=.45-(on?.22*c:0);A[1].rotation.z=-.45+(on?.22*c:0)})}
 function mood({sky=['#6fa3c7','#d9d3bd','#f0c898'],sun:s='#ffe0b0',power=2.15,from=[-11,17,8],hemi=['#cfe0f2','#b98a6a',.85],fog='#e6c9a4'}){sc.background=tex(16,256,(c,w,h)=>{const k=c.createLinearGradient(0,0,0,h);sky.forEach((q,i)=>k.addColorStop([0,.55,1][i],q));c.fillStyle=k;c.fillRect(0,0,w,h)});sun.color.set(s);sun.intensity=power;sunAt=from;hemiL.color.set(hemi[0]);hemiL.groundColor.set(hemi[1]);hemiL.intensity=hemi[2];sc.fog.color.copy(lin(fog))}
 function gali(){mood({});ground(32,46,-6,bricks(pave,'#5f4536'),bricks(pave,'#333',1),17,24);dirt('50,25,15','232,200,160');
 for(const s of[-1,1]){const m=box(.34,.05,36,std({color:'#4a3a30'}),s*9.0,.0,-6,stage,false);box(.12,.12,36,std({color:'#8d7766'}),s*8.8,.05,-6)}
 let ci=0;
 for(const s of[-1,1]){let z=-23.5;while(z<13){const w=r(6,7.8),h=r(4.6,6.6),fx=s*9.35,mz=z+w/2,mat=std({map:plaster(cols[ci++%10])});
   const hs=new T.Group();stage.add(hs);const side=std({color:'#a48c74'});
   mesh(new T.BoxGeometry(5,h,w-.04),[mat,mat,side,side,mat,mat],fx+s*2.5,h/2,mz,hs);
   box(.3,.22,w,stone,fx-s*.05,h+.08,mz,hs);box(.16,.55,w,mat,fx+s*.1,h+.42,mz,hs);box(.1,.42,w-.04,std({color:'#8a7462'}),fx-s*.04,.21,mz,hs);
   for(let q=z+.5;q<z+w-.3;q+=.62)box(.18,.16,.2,stone,fx-s*.07,h-.12,q,hs,false);
   const win=(zz,y,ww,hh)=>{box(.14,hh+.22,ww+.22,stone,fx-s*.02,y,zz,hs);box(.1,hh,ww,dark,fx-s*.06,y,zz,hs,false);for(let q=-1;q<=1;q++)box(.05,hh,.03,iron,fx-s*.13,y,zz+q*ww*.28,hs,false);for(const e of[-1,1]){const m=box(.05,hh,ww*.5,woodM,fx-s*.3,y,zz+e*(ww*.62),hs);m.rotation.y=e*s*.9}box(.36,.07,ww+.36,stone,fx-s*.12,y-hh/2-.14,zz,hs)};
   const dz=z+r(1.4,2.2);box(.2,2.32,1.36,stone,fx-s*.03,1.2,dz,hs);box(.16,2.1,1.1,woodM,fx-s*.09,1.12,dz,hs);box(.6,.16,1.5,stone,fx-s*.28,.08,dz,hs);for(const q of[-.09,.09])mesh(new T.SphereGeometry(.035,8,6),std({color:'#b8923e',metalness:.8,roughness:.35}),fx-s*.19,1.1,dz+q,hs,false);
   const arch=mesh(new T.CylinderGeometry(.6,.6,.17,20,1,false,0,Math.PI),stone,fx-s*.04,2.3,dz,hs);arch.rotation.set(Math.PI/2,0,Math.PI/2);
   win(z+w-1.6,1.75,.95,1.1);
   if(ci%2){ // wooden balcony
     const y=3.5,bw=2.5,bz=mz;if(z>-20&&z<6)spots.push([fx-s*.62,y-.44,bz+(ci%4?-.35:.4),s]);box(1,.12,bw,woodM,fx-s*.5,y-.5,bz,hs);for(let q=-1;q<=1.001;q+=.2)box(.05,.7,.05,woodM,fx-s*.96,y-.1,bz+q*bw/2.05,hs);box(.08,.07,bw,woodM,fx-s*.96,y+.27,bz,hs);for(const e of[-1,1]){box(.08,1.75,.08,woodM,fx-s*.94,y+.4,bz+e*(bw/2-.06),hs);box(.9,.06,.06,woodM,fx-s*.5,y+.27,bz+e*(bw/2-.05),hs);const b=box(.09,.75,.09,woodM,fx-s*.36,y-.85,bz+e*.9,hs);b.rotation.z=s*-.85}const rf=box(1.25,.08,bw+.3,woodM,fx-s*.55,y+1.32,bz,hs);rf.rotation.z=s*.16;box(.12,1.7,1.1,dark,fx-s*.01,y+.4,bz,hs,false)}
   else{win(z+1.8,3.7,.9,1.15);win(z+w-1.7,3.7,.9,1.15)}
   z+=w}}
 wire(V(8.3,2.85,-11),V(8.3,2.85,-5.4),.2,.012,cw);[['#e8e2d3','#c9d6e0'],['#b43b4b','#e6c25f'],['#4f86a8','#dfe8ee'],['#ded0b4','#9b5c46'],['#6d9a6a','#eadfb8']].forEach((c,i)=>cloth(c[0],c[1],.8,1.1,8.3,2.2,-10.4+i*1.05,Math.PI/2));
 flags([[-9.6,4.6],[-14.2,4.9]]);
 mesh(new T.CylinderGeometry(.09,.13,7,10),std({color:'#6d6a66'}),-8.5,3.5,-7.4);box(1.1,.08,.08,iron,-8.5,6.5,-7.4);for(const q of[-.45,0,.45]){wire(V(-8.5+q,6.55,-7.4),V(-8.8+q,5.6,-24),.7,.012,cw);wire(V(-8.5+q,6.55,-7.4),V(8.9,5.6+q*.5,-2+q*3),.9,.012,cw)}
 endWall(flowers('#9e2f45','#d9a63a','#e5bb4b','#efe6d0','#2f7f7a'));town();mosque(4.5,-38);
 pot(8.3,-3.2);pot(8.35,-2.5,.8);pot(-8.35,2.4);pot(8.3,6);pot(-8.3,-13,1.1);pot(8.3,-15);
 jar(-8.35,1.5);jar(-8.3,.85,.8);charpai(8.05,4.4);
 scoot(-8.1,-9.6,.35,'#2f7a78');scoot(8.1,-7.6,-2.8,'#c9c1ae');
 }
 /* ---- What belongs to this game: chalk, stones, tape ball, bicycles, pigeons, neighbours ---- */
 mood({sky:['#5f8fb8','#f0c39a','#ffb066'],sun:'#ffc98a',power:2.5,from:[-6.5,10,9.5],hemi:['#ffe3c4','#b07a58',.8],fog:'#f2bd8a'});ren.toneMappingExposure=1.02;
 const spots=[];gali();
 const chalk=(c,x,y,q,a)=>{for(let i=0;i<5;i++){c.fillStyle=`rgba(255,253,244,${r(.2,a)})`;c.beginPath();c.arc(x+r(-q,q),y+r(-q,q),r(.8,q*.62),0,TAU);c.fill()}};
 flat(4,4,tex(512,512,(c,w)=>{blot(c,w/2,w/2,200,'rgba(255,240,215,.3)');for(let a=0;a<TAU;a+=.008)chalk(c,w/2+Math.cos(a)*(RULE.CIRCLE*w/4+r(-1.5,1.5)),w/2+Math.sin(a)*(RULE.CIRCLE*w/4+r(-1.5,1.5)),5.5,.9)}),0,0,.012);
 flat(13,1,tex(1024,80,(c,w,h)=>{for(let x=14;x<w-14;x+=2.4)chalk(c,x,h/2+Math.sin(x*.02)*2,6,.9)}),0,RULE.LINE,.012);
 const bike=(x,z,ry,col,lean=.16)=>{const o=new T.Group();stage.add(o);o.position.set(x,0,z);o.rotation.set(0,ry,lean,'YXZ');const p=std({color:col,roughness:.4,metalness:.3}),ch=std({color:'#c3c6c9',metalness:.85,roughness:.3}),ty=std({color:'#1d1b1b'});
  const bar=(a,b,q=.018,m=p)=>mesh(new T.TubeGeometry(new T.LineCurve3(V(0,...a),V(0,...b)),1,q,7),m,0,0,0,o);
  for(const q of[-.55,.55]){const w=new T.Group();w.position.set(0,.36,q);o.add(w);w.rotation.y=Math.PI/2;mesh(new T.TorusGeometry(.33,.022,7,30),ty,0,0,0,w);mesh(new T.TorusGeometry(.3,.01,5,30),ch,0,0,0,w,false);for(let i=0;i<7;i++){const s=mesh(new T.CylinderGeometry(.003,.003,.6,3),ch,0,0,0,w,false);s.rotation.z=i/7*Math.PI}const g=mesh(new T.TorusGeometry(.37,.016,5,18,Math.PI*.8),p,0,0,0,w);g.rotation.z=.3;g.scale.z=2.4}
  bar([.36,-.55],[.33,-.08]);bar([.36,-.55],[.8,-.2]);bar([.33,-.08],[.86,-.22]);bar([.8,-.2],[.82,.36]);bar([.33,-.08],[.72,.38]);bar([.36,.55],[.98,.34]);const h=mesh(new T.TorusGeometry(.24,.014,6,16,Math.PI),ch,0,.98,.33,o);h.rotation.x=1.9;const st=mesh(new T.SphereGeometry(1,12,8),std({color:'#3a241a'}),0,.92,-.24,o);st.scale.set(.08,.045,.15);box(.16,.02,.36,ch,0,.76,-.6,o);const c=mesh(new T.TorusGeometry(.085,.012,6,16),ch,.03,.33,-.08,o);c.rotation.y=Math.PI/2};
 bike(8.15,1.2,.12,'#2b5d8c',-.14);bike(-8.15,-3.6,2.9,'#8f2f2f',-.14);bike(8.2,-13,.2,'#2f6b48',-.14);
 // neighbours on the balconies and by the wall
 spots.forEach(([x,y,z,s],i)=>{fan(x,z,-s*Math.PI/2,i%8);const o=stage.children[stage.children.length-1],f=acts.pop();o.position.y=y;acts.push((d,t)=>{const k=cheer>0;f(d,t);o.position.y=y+(k?Math.abs(Math.sin(t*9+i))*.1:0)})});
 fan(-5.6,-11.5,.2,3);fan(-4.7,-11.6,-.1,6);fan(5.3,-11.5,-.2,1);
 let cheer=0;

 const STC=['#8d8377','#b98a62','#7d8791','#a4583a','#c9b795','#6f7a72','#c77a4e'];
 const stoneM=STC.map((c,n)=>{const R=PG.RAD(n),g=new T.CylinderGeometry(R,R*1.04,RULE.STONE*.94,22,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);const k=1+.07*Math.sin(a*3+n*2)+.045*Math.sin(a*7+n)+(n%3===1?.06*Math.cos(a*4):0);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();
  const m=mesh(g,std({map:tex(128,128,(q,w,h)=>{q.fillStyle=c;q.fillRect(0,0,w,h);for(let i=0;i<14;i++)blot(q,r(0,w),r(0,h),r(8,34),r()<.5?'rgba(255,245,225,.22)':'rgba(40,25,15,.22)');if(n===3||n===6){q.strokeStyle='rgba(255,235,200,.75)';q.lineWidth=5;q.beginPath();q.arc(64,64,40,0,TAU);q.stroke()}grain(q,w,h,900,.2)}),roughness:.95}),0,0,0,sc);return m});
 const glowM=[...Array(7)].map(()=>{const m=mesh(new T.RingGeometry(.86,1,32),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.9,depthWrite:false,toneMapped:false}),0,.02,0,sc,false);m.rotation.x=-Math.PI/2;m.receiveShadow=false;return m});
 const ballM=mesh(new T.SphereGeometry(.115,24,18),std({roughness:.8,map:tex(256,128,(c,w,h)=>{c.fillStyle='#a9d32c';c.fillRect(0,0,w,h);grain(c,w,h,2600,.16);c.fillStyle='#17171a';c.fillRect(0,h*.4,w,h*.2);c.fillRect(w*.2,0,w*.1,h);c.fillRect(w*.7,0,w*.1,h)})}),0,1,0,sc);
 const spot=mesh(new T.RingGeometry(.2,.3,28),new T.MeshBasicMaterial({color:'#c8ff3a',transparent:true,opacity:.9,depthWrite:false,toneMapped:false}),0,.03,0,sc,false);spot.rotation.x=-Math.PI/2;
 const ringG=[...Array(3)].map((_,i)=>{const m=mesh(new T.RingGeometry(.62+i*.17,.7+i*.17,72,1),new T.MeshBasicMaterial({color:i===2?'#ffd23f':'#ffffff',depthWrite:false,toneMapped:false,side:T.DoubleSide}),0,.022+i*.001,0,sc,false);m.rotation.x=-Math.PI/2;return m});
 const feet=[...Array(8)].map((_,i)=>{const m=mesh(new T.RingGeometry(.36,.43,36),new T.MeshBasicMaterial({color:i<4?'#ffb21a':'#2aa7ff',transparent:true,opacity:.85,depthWrite:false,toneMapped:false}),0,.024,0,sc,false);m.rotation.x=-Math.PI/2;return m});
 const mine=mesh(new T.RingGeometry(.5,.6,40),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthWrite:false,toneMapped:false}),0,.03,0,sc,false);mine.rotation.x=-Math.PI/2;
 const arrow=mesh(new T.ConeGeometry(.16,.3,4),new T.MeshBasicMaterial({color:'#ffffff'}),0,2.4,0,sc,false);arrow.rotation.x=Math.PI;

 /* dust, and stone chips */
 const dt3=tex(64,64,c=>blot(c,32,32,32,'rgba(236,206,166,.85)')),dust=[...Array(44)].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:dt3,transparent:true,depthWrite:false,opacity:0}));s.t=9;sc.add(s);return s});let di=0;
 const puff=(x,z,k,sp=0)=>{const s=dust[di++%44];s.t=0;s.k=k;s.vx=rnd(-1,1)*sp;s.vz=rnd(-1,1)*sp;s.position.set(x+rnd(-.1,.1),.08,z+rnd(-.1,.1))};

 /* pigeons: they peck about, and fly up when the stones go */
 const pg=std({color:'#8b93a0'}),pd=std({color:'#59616e'}),pn=std({color:'#4f7f72',roughness:.4,metalness:.3}),beak=std({color:'#d8874a'}),wingG=(()=>{const s=new T.Shape();s.moveTo(0,.07);s.quadraticCurveTo(.2,.1,.34,-.05);s.lineTo(.12,-.1);s.lineTo(0,-.09);const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();pd.side=T.DoubleSide;
 const birds=[...Array(phone?9:14)].map((_,i)=>{const o=new T.Group();sc.add(o);const b=mesh(new T.SphereGeometry(1,10,8),pg,0,.13,0,o);b.scale.set(.075,.075,.13);const h=new T.Group();h.position.set(0,.19,.1);o.add(h);const n=mesh(new T.SphereGeometry(.045,8,6),pn,0,.03,0,h);n.scale.y=1.3;mesh(new T.ConeGeometry(.012,.04,5),beak,0,.04,.055,h,false).rotation.x=Math.PI/2;const t=box(.07,.012,.13,pd,0,.13,-.16,o);const w=[-1,1].map(s=>{const m=mesh(wingG,pd,s*.05,.16,0,o);m.scale.x=s;return m});const a=i*2.4,q=2.6+(i%5)*1.1;return{o,h,w,s:i%2?-1:1,hx:clamp(Math.cos(a)*q*1.25,-6.4,6.4),hz:-Math.abs(Math.sin(a)*q)-1.6,t:0,up:0,ph:rnd(0,9),x:0,z:0}});
 birds.forEach(b=>{b.x=b.hx;b.z=b.hz});
 function pigeons(dt,t){for(const b of birds){const k=b.o;if(b.up>0){b.t+=dt;const u=b.t;b.x+=b.vx*dt;b.z+=b.vz*dt;const y=Math.min(9,u*3.4+u*u*.8);k.position.set(b.x,y,b.z);k.rotation.y=Math.atan2(b.vx,b.vz);b.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*34+b.ph)*.95);if((b.up-=dt)<=0){b.back=1.4;b.x=b.hx;b.z=b.hz}}
   else if(b.back>0){b.back-=dt;const u=Math.max(0,b.back/1.4);k.position.set(b.hx+b.s*u*5,u*u*7,b.hz-u*3);k.rotation.y=-b.s*1.2;b.w.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(t*28+b.ph)*.9)}
   else{const st=Math.sin(t*.5+b.ph),wk=st>.3;if(wk){b.x+=Math.sin(b.ph+Math.floor(t*.25)*2)*dt*.35;b.z+=Math.cos(b.ph+Math.floor(t*.25)*2)*dt*.35;k.rotation.y=b.ph+Math.floor(t*.25)*2}b.h.rotation.x=wk?Math.sin(t*14)*.12:Math.max(0,Math.sin(t*5+b.ph))*1.1;k.position.set(b.x,0,b.z);b.w.forEach((w,i)=>{w.rotation.z=(i?1:-1)*-1.35});
    if(PG.G.kids.some(a=>H(a.x-b.x,a.z-b.z)<1.3))lift(b)}}}
 function lift(b){if(b.up>0)return;b.up=rnd(6,11);b.t=0;const a=rnd(-.6,.6);b.vx=b.s*(2+rnd(0,2));b.vz=-2+a*3}

 const mix=(o,k,v,q)=>o.rotation[k]+=(v-o.rotation[k])*q;
 function pose(a,k,dt){const x=a.x,z=a.z,J=k.j,v=Math.min(1.5,H(x-k.x,z-k.z)/Math.max(dt,.004)/3.9),tele=H(x-k.x,z-k.z)>1.2;k.x=x;k.z=z;k.sp+=((tele?0:v)-k.sp)*Math.min(1,dt*14);const s=Math.min(1.15,k.sp),q=Math.min(1,dt*18);
  let d=Math.atan2(Math.cos(a.face),Math.sin(a.face))-k.ry;d-=Math.round(d/TAU)*TAU;k.ry+=d*(tele?1:Math.min(1,dt*13));k.o.position.set(x,0,z);k.o.scale.setScalar(KID);k.o.rotation.y=k.ry;const hop=a.dash>0?Math.sin((1-a.dash/RULE.HOP)*Math.PI):0,joy=a.cheer&&!calm?Math.abs(Math.sin(G.t*7+a.i)):0;k.o.position.y=hop*.62+joy*.28;
  const old=Math.floor(k.ph/Math.PI);k.ph+=dt*(s>.06?6+6.5*s:0);if(Math.floor(k.ph/Math.PI)!==old&&s>.6)puff(x,z,.45);
  const p=k.ph,sn=Math.sin(p),cs=Math.cos(p),still=Math.max(0,1-s*2.2),t=G.t+a.i*1.7,low=a.busy?1:0,leap=hop>0?1:0;
  mix(J.lL,'x',leap?-1.25:-sn*.95*s-.3*still-low*1.15,q);mix(J.lR,'x',leap?-.7:sn*.95*s-.3*still-low*1.15,q);mix(J.nL,'x',leap?1.5:(.2+1.25*Math.max(0,cs))*s+.5*still+low*1.35,q);mix(J.nR,'x',leap?1.7:(.2+1.25*Math.max(0,-cs))*s+.5*still+low*1.35,q);J.lL.rotation.z=-.12*still;J.lR.rotation.z=.12*still;
  k.hip.position.y+=((.715-.03*still-.035*s+Math.abs(sn)*.05*s+(still?Math.sin(t*2.6)*.006:0)-low*.27)-k.hip.position.y)*q;
  mix(k.tor,'x',.1+.17*s+.08*still+low*.5+leap*.2,q);k.tor.rotation.y=sn*.17*s;k.hd.rotation.x=-.08-.1*still;k.hd.rotation.y=still*Math.sin(t*1.3)*.2;
  k.sk2.scale.z=k.tee?.95+.25*Math.abs(sn)*s+.12*still:.82+.8*Math.abs(sn)*s+.4*still+low*.3+leap*.4;k.sk2.rotation.x=.06*s;
  let aL=sn*.95*s-.25*still,aR=-sn*.95*s-.25*still,fL=-1.25*s-.6*still,fR=fL,zL=-.1-.25*still,zR=-zL;
  if(a.bag.length&&!low){aL=aR=-.75;fL=fR=-1.05;zL=.12;zR=-.12}
  if(low){const w=Math.sin(G.t*(a.busy==='trace'?7:12));aL=-.9;fL=-.5;aR=-1.15+w*.22;fR=-.35;zR=a.busy==='trace'?Math.cos(G.t*7)*.4:.05}
  if(G.ball.by===a){aR=-2.5;fR=-.9;zR=.25;aL=-1.1;fL=-.2}
  if(a.thr>0){aR=-2.9+(.35-a.thr)*7;fR=-.4}
  if(a.punch>0){aR=-1.55;fR=0;zR=0;aL=-.8;fL=-1.7}
  if(a.cheer){aL=aR=-2.8;fL=fR=-.3;zL=-.3;zR=.3}
  if(a.out&&s<.3&&!a.cheer){const o=Math.abs(Math.sin(G.t*6+a.i))*.35;aL=aR=-1.2;fL=fR=-.7;zL=.35-o;zR=-.35+o}
  mix(J.aL,'x',aL,q);mix(J.aR,'x',aR,q);mix(J.fL,'x',fL,q);mix(J.fR,'x',fR,q);mix(J.aL,'z',zL,q);mix(J.aR,'z',zR,q)}

 const look=V(0,1,0),eye=V(0,4,14),tmp=V(0,0,0),L2=V(0,0,0);let slow=0,frames=0,shake=0,cut=true,lastMode='',W=1,HH=1;
 const at=(x,y,z)=>{tmp.set(x,y,z).project(cam);return[(tmp.x+1)/2*W,(1-tmp.y)/2*HH,tmp.z<1]};
 return{at,cam,shake:v=>{if(!calm)shake=Math.max(shake,v)},puff,cheer:v=>cheer=v,scatter:()=>birds.forEach(b=>setTimeout(()=>lift(b),rnd(0,260))),
  size(w,h){W=w;HH=h;ren.setPixelRatio(pr);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?48:h<500?36:38;cam.updateProjectionMatrix()},
  draw(dt){const t=performance.now()/1000,play=G.mode==='play',my=PG.me(),b=G.ball;cheer-=dt;
   if(++frames>40&&frames<400){slow+=dt;if(frames%60===0){if(slow/60>.026&&pr>1){pr=Math.max(1,pr-.35);this.size(W,HH)}slow=0}}
   G.kids.forEach((a,i)=>{pose(a,kids[i],dt);const f=feet[i];f.visible=!a.out;f.position.set(a.x,.024,a.z)});
   mine.visible=arrow.visible=play&&!!my&&!my.out&&G.phase!=='aim'&&G.phase!=='over';if(mine.visible){mine.position.set(my.x,.03,my.z);arrow.position.set(my.x,2.45+Math.sin(t*5)*.06+(my.dash>0?.5:0),my.z);arrow.rotation.y=t*2}
   G.stones.forEach((s,n)=>{const m=stoneM[n],g=glowM[n];g.visible=s.st==='ground';m.rotation.set(0,s.rot,0);if(s.st==='pile'){const i=G.pile.indexOf(n);m.position.set(s.off[0],(i+.5)*RULE.STONE+Math.max(0,s.pop||0)*.9,s.off[1])}
    else if(s.st==='held'){const k=kids[s.by.i],i=s.by.bag.indexOf(n);tmp.set(0,.93+i*.12,.42).multiplyScalar(KID).applyAxisAngle(L2.set(0,1,0),k.ry);m.position.copy(tmp).add(k.o.position)}
    else{m.position.set(s.x,s.y+RULE.STONE*.5,s.z);if(s.st==='air')m.rotation.x=s.y*2.2;else{const next=!G.rules.numbered||n===G.pile.length;g.position.set(s.x,.02,s.z);g.scale.setScalar(PG.RAD(n)+.16+Math.sin(t*5+n)*.03);g.material.opacity=next?.95:.25}}});
   if(b.by){const k=kids[b.by.i];k.o.updateMatrixWorld(true);k.j.fR.localToWorld(tmp.set(0,-.3,.02));ballM.position.copy(tmp)}else ballM.position.set(b.x,Math.max(.11,b.y),b.z);ballM.rotation.set(b.spin,b.spin*.6,0);
   spot.visible=!b.by&&G.phase==='scramble';spot.position.set(b.x,.03,b.z);spot.scale.setScalar(1+Math.min(1.6,b.y)*.7);
   ringG.forEach((m,i)=>{const u=clamp(G.trace*3-i,0,1);m.visible=u>0;m.geometry.setDrawRange(0,Math.floor(u*72)*6)});
   for(const s of dust){s.t+=dt;const k=s.t/.65;s.visible=k<1;if(k<1){s.position.x+=(s.vx||0)*dt;s.position.z+=(s.vz||0)*dt;s.scale.setScalar((.25+k*.75)*s.k*1.3);s.position.y=.08+k*.25*s.k;s.material.opacity=(1-k)*.55}}
   pigeons(dt,t);for(const f of acts)f(dt,t);
   // camera: low behind the thrower to aim, high above the lane for the scramble
   const port=W<HH,hf=2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),fit=(w,h)=>Math.max(w/2/Math.tan(hf/2),h/2/Math.tan(cam.fov*Math.PI/360));let mode,ax,ay,az,pit,dis,yaw=0;
   if(!play){mode='show';const q=calm?.5:t/9;pit=.24;dis=port?fit(9,8):fit(13,8.4);ax=0;ay=port?2.6:1.7;az=-.4;yaw=Math.sin(q)*.3}
   else if((G.phase==='aim'||G.phase==='wait'||G.phase==='fly')&&G.seek===0){mode='aim';ax=0;ay=port?.95:.85;az=0;pit=port?.3:.2;dis=port?10.2:9.6;yaw=port?.13:.19}
   else if(G.phase==='aim'||G.phase==='wait'||G.phase==='fly'){mode='wide';ax=0;ay=.4;az=port?.4:.2;pit=port?.86:.7;dis=port?fit(9.6,12):fit(14,10.6)}
   else{mode='run';ax=clamp(my.x*.44+b.x*.18,-3.2,3.2);az=clamp(my.z*.44+b.z*.18,-4.5,2.8)+(port?1:HH<500?-1.1:0);ay=.3;pit=port?.98:.86;dis=port?fit(8.4,10):fit(14.6,HH<500?9.4:10.9);if(G.phase==='end'){ax*=.3;az*=.3;dis*=.84;pit*=.85}}
   if(mode!==lastMode&&(mode==='aim'||mode==='wide'&&lastMode!=='wide'||mode==='show'))cut=true;lastMode=mode;const q=cut?1:Math.min(1,dt*4.2);cut=false;
   look.lerp(tmp.set(ax,ay,az),q);eye.lerp(tmp.set(ax+Math.sin(yaw)*Math.cos(pit)*dis,ay+Math.sin(pit)*dis,az+Math.cos(yaw)*Math.cos(pit)*dis),q);
   cam.position.copy(eye);shake*=Math.exp(-dt*7);if(shake>.01){cam.position.x+=Math.sin(t*61)*shake*.12;cam.position.y+=Math.sin(t*47)*shake*.12}cam.lookAt(look);
   sun.target.position.set(0,0,look.z*.4-1);sun.position.copy(sun.target.position).add(L2.set(...sunAt).multiplyScalar(1.5));ren.render(sc,cam)}}
}
