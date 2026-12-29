/* yap.py üretir, elle değiştirme */
'use strict';
/* ==================== sesler: gruplar ==================== */
const SGR={ates:'s_ates',deniz:'s_deniz',hava:'s_hava',hay:'s_hay',esya:'s_esya'};
let SG='esya';const gr=(g,f)=>{const o=SG;SG=g;try{f()}finally{SG=o}};
audio=function(){if(A){A.c.resume();return}try{const c=new(window.AudioContext||window.webkitAudioContext),m=c.createGain();m.gain.value=OPT.ses;const lim=c.createDynamicsCompressor?c.createDynamicsCompressor():null;if(lim){lim.threshold.value=-14;lim.ratio.value=5;m.connect(lim);lim.connect(c.destination)}else m.connect(c.destination);
  const G={};for(const k in SGR){G[k]=c.createGain();G[k].gain.value=OPT[SGR[k]];G[k].connect(m)}
  const mk=(sn,f)=>{const b=c.createBuffer(1,c.sampleRate*sn,c.sampleRate);f(b.getChannelData(0),c.sampleRate);return b};
  const nb=mk(4,d=>{let l=0;for(let i=0;i<d.length;i++){l=l*.94+(Math.random()*2-1)*.24;d[i]=l}}),
   kahve=mk(5,d=>{let l=0;for(let i=0;i<d.length;i++){l=l*.992+(Math.random()*2-1)*.055;d[i]=l}for(let i=0;i<4000;i++){const t=i/4000;d[i]=d[i]*t+d[d.length-4000+i]*(1-t)}}),
   beyaz=mk(3,d=>{for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.5}),
   /* çıtırtı: odunun çatlaması, kısa ve düzensiz patlamalar */
   cit=mk(7,(d,sr)=>{let t=0;while(t<6.9){t+=-Math.log(1-Math.random())*.10;const kume=Math.random()<.14?3+Math.random()*6|0:1;for(let k=0;k<kume;k++){const a=(t+k*(.006+Math.random()*.03))*sr|0,L=sr*(.0012+Math.random()*.006)|0,g=Math.pow(Math.random(),3)*.95+.03,w=1200+Math.random()*4200;for(let i=0;i<L*5&&a+i<d.length;i++)d[a+i]+=(Math.random()*2-1+Math.sin(i/sr*w*6.283)*.7)*g*Math.exp(-i/L)}}});
  const nz=(buf,type,f,q,g0)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(b).connect(g).connect(G[g0]);s.start(0,Math.random()*2.5);return{g,b}};
  A={c,m,G,nb,sea:nz(nb,'lowpass',620,.3,'deniz'),wind:nz(nb,'bandpass',360,.7,'deniz'),uw:nz(nb,'lowpass',210,.8,'deniz'),rain:nz(beyaz,'bandpass',3400,.35,'hava'),rain2:nz(nb,'lowpass',900,.3,'hava'),fire:nz(kahve,'lowpass',240,.4,'ates'),fire2:nz(beyaz,'bandpass',1050,.45,'ates'),fire3:nz(cit,'highpass',420,.3,'ates')};c.resume()}catch(e){A=null}};
hit=function(f,g,d,q=1,ty='bandpass',gp){if(!A)return;const c=A.c,s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain(),t=c.currentTime;s.buffer=A.nb;b.type=ty;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(v).connect(A.G[gp||SG]);s.start(t,Math.random()*2.5,d)};
chirp=function(fs,g,d,gap,ty='triangle',gp){if(!A)return;const G=A.G[gp||SG];fs.forEach((f,i)=>{const o=A.c.createOscillator(),v=A.c.createGain(),t=A.c.currentTime+i*gap;o.type=ty;o.frequency.setValueAtTime(f[0]||f,t);if(f[1])o.frequency.exponentialRampToValueAtTime(f[1],t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.02);v.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(v).connect(G);o.start(t);o.stop(t+d)})};
const sesAyar=()=>{if(!A)return;const t=A.c.currentTime;A.m.gain.setTargetAtTime(OPT.ses,t,.03);for(const k in SGR)A.G[k].gain.setTargetAtTime(OPT[SGR[k]],t,.03)};
/* hayvan sesi: gırtlaktan gelen, süzgeçli titreşim */
function bogur(f0,f1,d,g,vib,form,gp='hay'){if(!A)return;const c=A.c,t=c.currentTime,o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),v=c.createGain(),b1=c.createBiquadFilter(),b2=c.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f0*.92,t);o.frequency.linearRampToValueAtTime(f0*1.06,t+d*.25);o.frequency.linearRampToValueAtTime(f1,t+d);l.frequency.value=vib[0];lg.gain.value=f0*vib[1];l.connect(lg).connect(o.frequency);b1.type='bandpass';b1.frequency.value=form[0];b1.Q.value=2.2;b2.type='bandpass';b2.frequency.value=form[1];b2.Q.value=3;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.05);v.gain.setValueAtTime(g,t+d*.65);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(b1).connect(v);o.connect(b2).connect(v);v.connect(A.G[gp]);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}
const HSES={koyun:g=>bogur(310,250,.75,.16*g,[9,.05],[720,1700]),keci:g=>bogur(430,360,.62,.13*g,[13,.07],[950,2300]),inek:g=>bogur(118,92,1.5,.26*g,[4,.012],[330,820]),geyik:g=>bogur(210,150,.5,.10*g,[6,.03],[500,1200]),tavuk:g=>{for(let i=0;i<4;i++)setTimeout(()=>bogur(i==3?620:430,i==3?760:330,i==3?.26:.09,.07*g,[22,.03],[1200,2600]),i*170)},ordek:g=>{for(let i=0;i<3;i++)setTimeout(()=>bogur(330,240,.17,.11*g,[34,.05],[1050,2200]),i*230)}};
const hses=(a,z=1)=>{const f=HSES[a.k];if(f&&a.d<45)f(z*Math.min(1,7/(a.d+4)))};

/* ==================== yeni hayvanlar ==================== */
const YH=(n,o)=>quad(n,{no:1,T:T_.fur,c:[1,1,1],...o});
YH('koyun',{L:.86,H:.37,r:.418,sp:.120,ny:.10,a:{sp:.7,run:4.4,hp:30,flee:4.5,ad:'Sheep',et:4,cift:1,cik:{yun:1,yag:1}}});
YH('keci',{L:.70,H:.43,r:.345,sp:.088,ny:.12,a:{sp:.8,run:5.2,hp:28,flee:5,ad:'Goat',et:3,deri:1,cift:1,cik:{yag:1}}});
YH('inek',{L:1.66,H:.70,r:.58,sp:.185,ny:.20,a:{sp:.65,run:4.2,hp:75,flee:3.5,ad:'Cow',et:8,deri:3,cift:1,cik:{yag:3}}});
YH('geyik',{L:.92,H:.66,r:.436,sp:.095,ny:.20,a:{sp:.9,run:7.4,hp:40,flee:13,ad:'Deer',et:5,deri:2,cik:{boynuz:2,yag:1}}});
YH('tavsan',{L:.15,H:.10,r:.045,sp:.034,ny:.05,a:{sp:.5,run:5.6,hp:6,flee:6.5,ad:'Rabbit',et:1,cik:{kurk:1}}});
for(const[n,h,y,zk,nk]of[['tavuk',.125,.215,.095,.29],['ordek',.100,.180,.105,.245]]){YH(n,{L:.20,H:h,r:(y-h)/.55,sp:.036,ny:.1,a:n=='tavuk'?{sp:.45,run:3.6,hp:5,flee:2.6,ad:'Chicken',et:1,cift:1,kus2:1,cik:{tuy:3}}:{sp:.4,run:3.0,hp:5,flee:3,ad:'Duck',et:1,cift:1,kus2:1,su2:1,cik:{tuy:3}}});const B=AN[n].bones;B[1]=[0,nk,zk,0];B[2]=[-.036,h,.018,0];B[3]=[-.036,h*.5,.020,2];B[4]=[.036,h,.018,0];B[5]=[.036,h*.5,.020,4];B[10]=[0,nk*.9,-.09,0]}
delete POP.pekari;delete AN.pekari;Object.assign(POP,{koyun:3,keci:2,inek:2,geyik:2,tavsan:3,tavuk:3,ordek:3});
const cayir=(x,z)=>{const i=Math.round(x+SIZE/2),j=Math.round(z+SIZE/2);return CIMG[clamp(j,0,N)*(N+1)+clamp(i,0,N)]>.4};
Object.assign(hab,{koyun:(h,x,z)=>h>2.2&&h<26&&slope(x,z)<.45&&cayir(x,z),keci:(h,x,z)=>h>4&&h<42&&slope(x,z)<.9,inek:(h,x,z)=>h>2.2&&h<16&&slope(x,z)<.35&&cayir(x,z),geyik:(h,x,z)=>h>4&&h<34,tavsan:(h,x,z)=>h>2.2&&h<24&&cayir(x,z),tavuk:(h,x,z)=>h>2&&h<14&&slope(x,z)<.4,ordek:(h,x,z)=>h<14&&Math.min(dist(x,z,P.pond),dist(x,z,P.pond2))<13});
for(const[k,x,y,z,r]of[['koyun',.0660,.8068,.6060,.0125],['keci',.0560,.8827,.5215,.0112],['inek',.1160,1.1855,1.1520,.0215],['geyik',.0592,1.3030,.6690,.0125],['tavsan',.0275,.1780,.1405,.0092],['tavuk',.0235,.3970,.1390,.0050],['ordek',.0243,.3500,.1600,.0050]])mesh('goz_'+k,b=>{b.bf=()=>[1,1,0];b.T=203;for(const s of[-1,1])b.blob([s*x,y,z],[r,r,r],k=='tavuk'?[.32,.12,.02]:[.020,.012,.008],{s:10})},1);
Object.assign(HK,{koyun:[1,1,1],keci:[1,1,1],inek:[1,1,1],geyik:[1,1,1],tavsan:[1,1,1],tavuk:[1,1,1],ordek:[1,1,1]});
const TON={koyun:[[1,1,1],[.92,.88,.80],[.34,.28,.24]],keci:[[1,1,1],[.70,.66,.62],[1.05,.95,.85]],inek:[[1,1,1],[.90,.92,.95]],tavuk:[[1,1,1],[1.35,1.9,3.2],[.55,.42,.5]],tavsan:[[1,1,1],[.72,.72,.76]]};
const OTLAR=['yaprak','lif'],URUN={koyun:['yun',3,40,'Shear the wool'],keci:['sut',2,18,'Milk it'],inek:['sut',4,20,'Milk it'],tavuk:['yumurta',1,20,'Take the egg'],ordek:['yumurta',1,24,'Take the egg']};
/* evcilleşen çiftlik hayvanları kayda girer */
function suruKur(){for(let i=an.length-1;i>=0;i--)if(an[i].C)an.splice(i,1);for(const c of S.suru)an.push({k:c.k,C:c,x:c.x,z:c.z,ry:Math.random()*6.28,hp:AN[c.k].hp,ph:Math.random()*9,v:0,m:'gez',t:Q(1,4),s:c.s||1,y:ht(c.x,c.z),renk:c.r,ut:c.ut,d:99})}
const kalan=a=>{const u=URUN[a.k];if(!u)return 0;const yem=a.C&&S.built.some(b=>(b.k=='yemlik')&&dist(b.x,b.z,[a.x,a.z])<14)?.55:1;return Math.max(0,(a.ut??-99)+u[2]*yem-S.t)};
function ciftStep(a,A2,d,dt){a.renk||=(TON[a.k]||[[1,1,1]])[Math.random()*(TON[a.k]||[1]).length|0];a.t-=dt;if(a.hurt>0)a.hurt-=dt;if(a.yem>0)a.yem-=dt;const el=OTLAR.includes(S.tool)&&mode=='play',C=a.C,kac=(a.hurt>0||(!C&&!el&&d<A2.flee*(egil?.42:1)*(mv0>4?1.35:1)))&&mode!='title';let sp=0,want=a.want??a.ry;
  if(d<24&&mode=='play'&&!C)seeAn(a,A2,d);
  if(kac){want=Math.atan2(a.x-S.x,a.z-S.z)+Math.sin(a.ph)*.4;sp=a.hurt>0?A2.run:A2.run*.7;a.t=1.4;a.gz=1;if(!a.kc){a.kc=1;hses(a);if(!C&&!(a.hurt>0)&&first('kac'+a.k,`The ${A2.ad.toLowerCase()} ran when it saw me. I should come closer with leaves in my hand, or crouch.`))say('It ran. If I held some leaves, it would come to me.')}}
  else{a.kc=0;if(a.yem>0)sp=0;else if(el&&d<14){want=Math.atan2(S.x-a.x,S.z-a.z);sp=d>1.5+(A2.L>1?.9:0)?1.1:0}
   else if(a.t>0)sp=a.gz?A2.sp:0;else{a.t=Q(3,9);a.gz=Math.random()<.45;const ev=C?[C.x,C.z]:null;a.want=want=ev&&Math.hypot(a.x-C.x,a.z-C.z)>7?Math.atan2(C.x-a.x,C.z-a.z):a.ry+Q(-1.4,1.4);if(!C&&!hab[a.k](ht(a.x,a.z),a.x,a.z))a.want=want=A2.su2?Math.atan2(P.pond[0]-a.x,P.pond[1]-a.z):Math.atan2(-a.x,-a.z)}}
  const fx=a.x+Math.sin(want)*(1+A2.L*.6),fz=a.z+Math.cos(want)*(1+A2.L*.6),h=ht(a.x,a.z),su=A2.su2&&pondAt(a.x,a.z);if(ht(fx,fz)<(A2.su2?-.3:.5)||(!A2.su2&&pondAt(fx,fz))||Math.abs(ht(fx,fz)-h)/(1+A2.L*.6)>1.2)a.want=want=Math.atan2(-a.x,-a.z)+Q(-.5,.5);
  a.want=want;a.ry+=clamp(adiff(want,a.ry),-(kac?4:1.8)*dt,(kac?4:1.8)*dt);a.v+=(sp-a.v)*Math.min(1,dt*(kac?6:2.5));if(a.v<.04)a.v=0;a.x+=Math.sin(a.ry)*a.v*dt;a.z+=Math.cos(a.ry)*a.v*dt;const l=dist(a.x,a.z,[S.x,S.z]),mn=.35+A2.L*.45;if(l<mn&&l>.01&&mode=='play'){a.x=S.x+(a.x-S.x)/l*mn;a.z=S.z+(a.z-S.z)/l*mn}if(d<60)push(a,.18+A2.L*.18);
  const g=su?Math.max(ht(a.x,a.z),LV[su]-.32-.055+Math.sin(a.ph*1.7)*.008):zm(a.x,a.z,(a.y??0)+.1);a.y+=(g-a.y)*Math.min(1,dt*12);a.yuz=su&&ht(a.x,a.z)<LV[su]-.45;{const e=A2.L*.4,q=su?0:Math.atan2(ht(a.x+Math.sin(a.ry)*e,a.z+Math.cos(a.ry)*e)-ht(a.x-Math.sin(a.ry)*e,a.z-Math.cos(a.ry)*e),2*e);a.sl=(a.sl||0)+(clamp(q,-.5,.5)-(a.sl||0))*Math.min(1,dt*5)}
  if(C&&!a.hurt){if(d<60&&Math.hypot(a.x-C.x,a.z-C.z)>60){a.x=C.x;a.z=C.z}}if(d<40&&Math.random()<dt*.028&&mode!='title')hses(a,.8);if(a.yuz&&a.v>.1&&Math.random()<dt*2)halka(a.x,a.y+.05,a.z,.05,.5,1.2,.3)}
function ciftAct(cand,N0){for(const a of an){const A2=AN[a.k];if(!A2.cift||a.dead||a.d>3.6)continue;cand(a.x,a.z,2.2+A2.L*.5,()=>{const u=URUN[a.k],kl=kalan(a);
  if(u){const ne=u[0]=='yun'?(has('makas')||has('bicak')||has('hancer')?'':'You need shears for the wool'):u[0]=='sut'?(has('kova')?S.kova?'Empty the bucket first':'':'You need a bucket to milk it'):'';if(kl>0)N0(u[0]=='yun'?`Wool is growing (${Math.ceil(kl)} hours)`:u[0]=='sut'?`Milk is filling (${Math.ceil(kl)} hours)`:`No egg yet (${Math.ceil(kl)} hours)`,()=>{},true);else N0(ne||u[3],()=>{a.ut=S.t;if(a.C)a.C.ut=S.t;give(u[0],u[1]+(u[0]=='yun'&&has('makas')?1:0));grabT=.55;a.t=3;a.gz=0;hses(a,.7);if(u[0]=='yun'){for(let i=0;i<4;i++)setTimeout(()=>hit(3200,.22,.06,3),i*190);em(1,a.x,a.y+.7,a.z,{n:12,c:[.80,.76,.66],s:.03,l:1.6,sp:.8,vy:.5,g:2,d:1.5})}else if(u[0]=='sut')for(let i=0;i<5;i++)setTimeout(()=>hit(1900,.2,.12,4),i*210);first('ur'+a.k,{koyun:'I sheared my first wool. I can knit something for the cold nights.',keci:'I milked a goat. Still warm.',inek:'I have a cow now, and milk too.',tavuk:'A fresh egg! Breakfast on the island.',ordek:'I found a duck egg.'}[a.k])},!!ne)}
  const y=OTLAR.find(i=>S.tool==i)||OTLAR.find(i=>has(i));if(y&&!(a.yem>0)&&!a.C)N0(`Feed: ${I[y].toLowerCase()}`,()=>{take(y);a.yem=3;a.gv=(a.gv||0)+1;grabT=.55;hses(a);for(let i=0;i<4;i++)setTimeout(()=>hit(1500,.12,.05,1,'bandpass','hay'),300+i*380);if(a.gv>=3){a.C={k:a.k,x:+a.x.toFixed(1),z:+a.z.toFixed(1),r:a.renk,s:a.s,ut:a.ut??S.t-99};S.suru.push(a.C);xp(12);say(`The ${A2.ad.toLowerCase()} trusts me now.`);note('',`I hunted down ${/^[aeiou]/i.test(A2.ad)?'an':'a'} ${A2.ad.toLowerCase()}.`)}else say('If I feed it a little more, it will get used to me.')});
  if(a.C)N0(a.gel?'Graze here':'Follow me',()=>{a.gel=!a.gel;if(!a.gel){a.C.x=+a.x.toFixed(1);a.C.z=+a.z.toFixed(1)}hses(a)})},.1)}}
function gelStep(dt){for(const a of an)if(a.C&&a.gel&&!a.dead&&!(a.hurt>0)){a.C.x=S.x;a.C.z=S.z;if(a.d>2.6+AN[a.k].L){a.want=Math.atan2(S.x-a.x,S.z-a.z);a.gz=1;a.t=1;if(a.d>6)a.v+=(AN[a.k].run*.75-a.v)*Math.min(1,dt*3)}else{a.t=1;a.gz=0}}}
const YAZH={koyun:'A curly-woolled sheep is grazing. It must have come off some ship.',keci:'There are goats gone wild among the rocks.',inek:'A cow! Someone lived on this island before me.',geyik:'I saw an antlered deer behind the bushes.',tavsan:'A rabbit darted out of the grass.',tavuk:'Wild chickens are scratching the ground.',ordek:'Green-headed ducks are swimming on the pond.'};

/* ==================== giysi ve vücut ısısı ==================== */
const giyIsi=()=>{let t=S.wear.ust=='gomlek'?4:0;for(const y in S.giy)if(S.giy[y])t+=GY[S.giy[y]][1];return t};
function giy(k){const[y]=GY[k],e=S.giy[y];if(!has(k))return;take(k);S.giy[y]=k;if(e)give(e,1,1);hit(1500,.25,.2,.7);rebuildMe();hotbar();save()}
function soyun(y){const e=S.giy[y];if(!e)return;S.giy[y]='';give(e,1,1);hit(1500,.2,.2,.7);rebuildMe();hotbar();save()}
let titre=0,nefes=0,isiN='';
const sobaYak=()=>S.built.some(b=>(b.k=='soba'||b.k=='firin')&&b.f>0&&dist(S.x,S.z,[b.x,b.z])<9);
function isiStep(dt,gh,swm){const h=tod(),gece=h>19.5||h<6.3,ic=evKap,at=S.built.find(b=>FIRE(b)&&dist(S.x,S.z,[b.x,b.z])<5.5),dam=roofed(),yag=gi('ust')=='yagmurluk';let T=100;isiN='';const ek2=(v,ad)=>{T-=v;if(v>12&&!isiN)isiN=ad};
  if(S.wetp>.25)ek2(34*S.wetp,'You\'re wet');if(rain>.25&&!dam)ek2(yag?6:22,'Rain');if(swm)ek2(24,'The water is cold');if(gece)ek2(ic>=2?14:42,'The night is cold');if(S.w.k=='firtina'&&ic<1)ek2(16,'Wind');const y=py;if(y>20)ek2((y-20)*1.3,'High and windy');T+=giyIsi();if(at)T+=70;else if(ic>=2&&sobaYak())T+=62;else if(S.sol=='mesale'&&S.torch>0)T+=8;if(ic>=1.6)T+=S.built.some(b=>b.k=='hali'&&dist(b.x,b.z,[S.x,S.z])<4)?14:8;T=clamp(T,0,100);
  const f=T>S.isi?(at||sobaYak()?95:30):16+(S.isi-T)*.25;S.isi=clamp(S.isi+clamp(T-S.isi,-1,1)*f*gh,0,100);if(S.isi<45&&at&&!isiStep.b){isiStep.b=1;say('Oh, a fire. I\'m warming up.')}if(S.isi>75)isiStep.b=0;
  if(S.isi<48){S.enerji-=dt*.5*(1-S.isi/48);if(Math.random()<dt*.035)say(isiN=='You\'re wet'?'I\'m soaked. I\'m cold.':'I\'m cold. I need a fire.');if(first('usu','I\'m shivering with cold. I should light a fire or wear something thick.'));}
  if(S.isi<20){S.can-=gh*(20-S.isi)*.9;if(Math.random()<dt*.02)note('don','I can\'t feel my fingers from the cold.',6)}
  titre=ss(50,15,S.isi);const bu=S.isi<62||(gece&&ic<1&&T<78);nefes-=dt;if(bu&&!uw&&nefes<0){nefes=Q(2.4,3.6)-titre;const c=Math.cos(S.pitch),p=[S.x-Math.sin(S.yaw)*c*.38,eyeY+Math.sin(S.pitch)*.38-.10,S.z-Math.cos(S.yaw)*c*.38];em(0,...p,{n:5,c:[.92,.95,1],a:.17,s:.035,gs:.20,l:1.5,vx:-Math.sin(S.yaw)*.42,vz:-Math.cos(S.yaw)*.42,vy:.10,sp:.08,d:1.1})}}
ICN.isi=['Warmth','#ff9d6b','<path d="M8 11.300V4.500a2 2 0 0 1 4 0v6.800a4 4 0 1 1-4 0z" fill="none" stroke="#ff9d6b" stroke-width="1.700"/><circle cx="10" cy="14.500" r="1.900" fill="#ff9d6b"/>'.replaceAll('00"','"')];
{const k='isi',d=el('div',null,'st');d.id='s_isi';d.innerHTML=`<svg viewBox="0 0 20 20">${ICN[k][2]}</svg><span><b>Warmth</b><span class="bar" style="display:block"><i style="background:${ICN[k][1]}"></i></span></span>`;d.hidden=true;$('stats').append(d)}

/* ==================== eşya davranışları ==================== */
const KES=['bicak','hancer','pala','paslipala','makas'],kesici=()=>KES.find(k=>has(k)&&k!='makas'),AGAC={balta:1,dbalta:2,testere:1.4},KAYA={cekic:1,kazma:2},vurucu=w=>AGAC[w]||KAYA[w];
const HASAR={balta:15,cekic:13,bicak:12,mizrak:22,dbalta:22,kazma:14,kurek:9,testere:7,makas:5,paslipala:19,pala:34,hancer:20,dmizrak:36,ag:2,olta:2,sapan:3};
FIRE.k=new Set(['ates','ocak','soba','firin']);
const KAPAS={kutu:60,dolap:160},doluluk=b=>Object.values(b.ic||{}).reduce((a,n)=>a+n,0);
function ekinE(b){return Math.min(2,Math.floor((S.t-(b.t0||0))/16))}
function yeniAct(b,k,N0,dinlen){
  if(k=='gyatak'){N0('Sleep',()=>sleep(b));dinlen('Lie down and rest',18,.5)}
  else if(k=='sandalye'||k=='oturak')dinlen('Sit and rest',k=='sandalye'?20:15,.5);
  else if(k=='masa'||k=='raf'){const mx=k=='masa'?4:12,L=b.ust||=[];const t=S.tool;if(t&&t!='kova'&&t!='matara'&&L.length<mx)N0(`Put down: ${I[t].toLowerCase()}`,()=>{take(t);L.push(t);grabT=.5;hit(700,.3,.1);syncBuilt();save()});if(L.length)N0(`Take: ${I[L[L.length-1]].toLowerCase()}`,()=>{give(L.pop());grabT=.5;hit(800,.3,.1);syncBuilt();save()});if(k=='masa'){const y=Object.keys(S.inv).find(i=>EAT[i]&&EAT[i][0]>17&&!/^c(et|balik|yen)$/.test(i));if(y)N0(`Sit and eat: ${I[y].toLowerCase()}`,()=>{S.enerji=Math.min(100,S.enerji+8);S.uyku=Math.min(100,S.uyku+2);yemeBasla(y)});N0('Craft at the table',()=>openP('ure'))}}
  else if(k=='kutu'||k=='dolap'){const ic=b.ic||={},t=S.tool,n=doluluk(b);if(t&&!TOOLS.includes(t)&&n<KAPAS[k])N0(`Put in: ${I[t].toLowerCase()} (${cnt(t)})`,()=>{const q=Math.min(cnt(t),KAPAS[k]-n);ic[t]=(ic[t]||0)+q;take(t,q);grabT=.5;hit(420,.4,.18);save()});N0(`Open (${n}/${KAPAS[k]})`,()=>{acikKutu=b;openP('kutu')})}
  else if(k=='kuyu'){N0('Drink water',()=>avucla(()=>drink('temiz')));if(has('matara')&&(!S.flask||S.flask.n<3))N0('Fill the flask',()=>fill('kaynamis'));if(has('kova')&&!S.kova)N0('Fill the bucket',()=>{S.kova=1;hotbar();hit(700,.5,.5)})}
  else if(k=='kumes'){const n=S.suru.filter(c=>AN[c.k].kus2&&dist(c.x,c.z,[b.x,b.z])<16).length,h=S.t-(b.t0||0),y=Math.min(6,Math.floor(h/10)*n);N0(y?`Take the eggs (${y})`:n?'No eggs yet':'Tame a chicken or duck nearby',()=>{b.t0=S.t;give('yumurta',y);grabT=.5},!y)}
  else if(k=='yemlik')N0('The trough is full',()=>{},true);
  else if(k=='tarla'){const e=ekinE(b),h=Math.ceil(32-(S.t-(b.t0||0)));if(e==2)N0('Harvest',()=>{b.t0=S.t;give('guava',6);give('lif',4);grabT=.6;xp(6);yaprakEfekt(b.x,yb(b)+.5,b.z,14,1);syncBuilt();first('has','I took the first harvest from my own field.')});else N0(`The crop is growing (${h} hours)`,()=>{},true)}
  else if(k=='dmum')N0(b.f>0?'Put out the candle':b.mu>0||has('mum')?'Light the candle':'You need a candle',()=>{if(b.f>0){b.mu=b.f;b.f=0;hit(2600,.12,.12)}else{if(!(b.mu>0)){take('mum');b.mu=26}b.f=b.mu;b.mu=0;hit(1500,.2,.25)}syncBuilt()},!(b.f>0||b.mu>0||has('mum')));
  else if(k=='perde')N0(b.kp?'Open the curtain':'Close the curtain',()=>{b.kp=b.kp?0:1;hit(1800,.2,.3,.6);syncBuilt()})}
let acikKutu=null;
/* sapan, ağ, kürek */
function sapanAt(){if(!has('tas'))return say('I need a stone for the sling.');if(S.enerji<3)return say('My arm has no strength left.');swing=1e-4;swHit=false;S.enerji-=1.2;hit(300,.25,.3)}
function sapanSal(){const c=Math.cos(S.pitch),d=[-Math.sin(S.yaw)*c,Math.sin(S.pitch)+.05,-Math.cos(S.yaw)*c];birak('tas',1,S.x+d[0]*.6,eyeY-.08,S.z+d[2]*.6,mulc(d,27));const q=CISIM[CISIM.length-1];q.at=2.4;take('tas');hit(1300,.4,.12)}
function kaz(){const x=S.x-Math.sin(S.yaw)*1.3,z=S.z-Math.cos(S.yaw)*1.3,h=ht(x,z);if(zm(x,z,py)>h+.02)return;S.enerji-=2.2;hit(520,.8,.16,.7);hit(1700,.3,.12);toz(x,h+.1,z,12,h<2.6?KUM:[.36,.25,.16],1.3);em(1,x,h+.1,z,{n:12,c:h<2.6?[.70,.58,.42]:[.26,.17,.10],s:.022,l:1.2,sp:1.6,vy:2,g:8});S.kz=(S.kz||0)+1;if(S.kz%3==0){const r=Math.random();if(h<2.2)r<.5?give('kil',2):r<.8?give('kabuk',2):give('tas',2);else r<.45?give('kil',2):r<.75?give('tas',2):give('cakmak')}}

/* ==================== sol el: meşale, fener, kalkan ==================== */
const isikVar=()=>(S.sol=='mesale'&&S.torch>0)||(S.sol=='fener'&&S.fen>0);
function solStep(gh,swm){const t=S.sol;if(!t)return;if(!has(t)){S.sol='';hotbar();return}
  if(t=='mesale'){if(S.torch<=0&&has('mesale')){S.torch=4;hit(1500,.4,.4)}S.torch-=gh;if(uw||swm)S.torch=0;if(S.torch<=0){S.torch=0;const n=cnt('mesale');take('mesale');say('The torch went out.');if(n>1)S.sol='mesale';hotbar()}}
  else if(t=='fener'){if(S.fen<=0){if(has('mum')){take('mum');S.fen=12;hit(1500,.3,.3)}else if(!solStep.u){solStep.u=1;say('I need a candle for the lantern.')}}else{solStep.u=0;if(uw)return;S.fen=Math.max(0,S.fen-gh)}}}

/* ==================== adada uyanma ==================== */
let uyan=0;const UYL=10.5;
{const g=el('div');g.id='goz';g.hidden=true;g.innerHTML='<i></i><i></i>';stage.append(g)}
function uyanBas(){uyan=1e-3;S.pitch=0;$('goz').hidden=false;$('hud').classList.add('uyk');gr('deniz',()=>hit(260,.8,2.5,.4,'lowpass'))}
const goz=t=>{/* kapak açıklığı 0-1 */const k=[[.6,1.1,.30],[1.5,1.9,.0],[2.1,3.0,.62],[3.3,3.5,.05],[3.65,4.4,1]];let v=0;for(const[a,b,h]of k)if(t>=a){const p=k[k.findIndex(q=>q[0]==a)-1];v=mix(p?p[2]:0,h,ss(a,b,t))}return v};
function uyanStep(dt){if(!uyan)return;const o=uyan;uyan+=dt;const v=goz(uyan),g=$('goz');g.style.setProperty('--k',(50*(1-v)).toFixed(2)+'%');if(v>=.999&&!g.hidden)g.hidden=true;const an2=(t,f)=>{if(o<t&&uyan>=t)f()};
  an2(1.2,()=>gr('deniz',()=>hit(520,.5,2.2,.4,'lowpass')));an2(2.4,()=>{hit(420,.5,.18,1.2);setTimeout(()=>hit(380,.6,.22,1.2),260);em(2,S.x,ht(S.x,S.z)+.15,S.z,{n:12,c:SU,a:.7,s:.012,l:.6,sp:.8,vy:.6,g:7})});an2(4.6,()=>{say('Salt. Sand. I\'m breathing.');hit(900,.25,.5,.6)});an2(5.4,()=>{toz(S.x,ht(S.x,S.z)+.05,S.z,8);hit(1300,.3,.3)});an2(7.6,()=>{hit(500,.3,.2);toz(S.x,ht(S.x,S.z)+.05,S.z,5)});an2(8.6,()=>hit(1300,.2,.15));
  if(uyan>UYL){uyan=0;g.hidden=true;$('hud').classList.remove('uyk');eyeY=ht(S.x,S.z)+1.65;say('The wreck is over there. Something useful must be left.');save()}}
/* yüzükoyun -> dirsek -> diz -> ayakta */
function uyanKam(){const t=uyan,g=ht(S.x,S.z),k1=ss(4.4,6.0,t),k2=ss(6.6,8.0,t),k3=ss(8.0,9.6,t),sal=Math.sin(t*2.1)*(1-k3)*.03+Math.sin((t-8)*2.4)*Math.exp(-Math.max(0,t-8)*.8)*.09*k3,y=.17+k1*.38+k2*.36+k3*.74,rl=mix(1.28,.22,k1)*(1-k2*.7)*(1-k3)+sal,yw=S.yaw+mix(.75,.1,k1)*(1-k3)+Math.sin(Math.max(0,t-8.2)*1.5)*.5*ss(8.2,9,t)*ss(UYL,9.6,t),pt=mix(.05,-.38,k1)*(1-k2)+mix(0,-.55,k2)*(1-k3)+S.pitch*k3;
  return{cam:[S.x+Math.cos(S.yaw)*sal*.5,g+y+Math.sin(t*1.7)*.006,S.z],yaw:yw,pit:pt,up:[Math.cos(yw)*Math.sin(rl),Math.cos(rl),-Math.sin(yw)*Math.sin(rl)]}}

/* ==================== ısıtma: ilk çizimde takılmasın ==================== */
async function isit(on){const M=mode,T=S.tool,L=S.sol,K=koy,W=[cov,rain,wetG],by=[S.x,S.z,S.yaw,S.pitch,eyeY],bek=()=>new Promise(r=>setTimeout(r,12));mode='play';hotbar();const ip=P.start;let n=0;const tik=async()=>{render();gl.flush();on&&on(++n/17);await bek()};S.x=ip[0];S.z=ip[1];eyeY=ht(...ip)+1.65;S.pitch=-.1;py=ht(...ip);for(let i=0;i<6;i++)animals(.05);
  for(const y of[2.2,3.9,5.5,.6]){S.yaw=y;await tik()}rain=.8;cov=.9;wetG=.6;em(0,S.x+1,eyeY,S.z+1,{n:4});await tik();rain=W[1];cov=W[0];wetG=W[2];for(const t of['balta','mizrak','yay','olta']){S.tool=t;S.sol=t=='balta'?'mesale':'';S.torch=S.sol?1:0;swing=.4;await tik()}swing=0;S.torch=0;S.tool='';S.sol='';grabT=.4;avuc=1;await tik();avuc=grabT=0;S.yaw=.2;S.x=-20;S.z=20;eyeY=ht(-20,20)+1.65;await tik();S.yaw=3.2;await tik();
  uyan=5.6;S.x=ip[0];S.z=ip[1];await tik();uyan=0;
mode='intro';firtinaBas();S.ix=0;S.iz=6.5;for(const q of[1,2,3]){IT=q;if(q==2)S.yaw=3.1;if(q==3){GV.y=HY;S.iz=7;S.yaw=.2}intro(.02);await tik()}GV.i=-1;mode=M;S.tool=T;S.sol=L;koy=K;[S.x,S.z,S.yaw,S.pitch,eyeY]=by;sq.length=0;sayT=0;$('say').style.opacity=0;pa.length=0;an.length=0;booted=false;py=ht(S.x,S.z);IT=0;irocks.forEach(o=>o.on=false);$('is').hidden=true;$('im').hidden=true;$('ctx').replaceChildren()}
