/* yap.py üretir, elle değiştirme */
'use strict';
/* ==================== yetenek ağacı ==================== */
const DAL=[['hayat','Survival'],['alet','Toolmaking'],['yapi','Building'],['av','Hunting'],['deniz','Seafaring'],['beden','Body']];
/* kimlik: [ad, dal, bedel, önce gereken, açıklama] */
const YET={
 yagmur:['Rainwater','hayat',1,null,'Build a rain collector.'],ocak:['Stone hearth','hayat',1,'yagmur','Build a hearth that rain can\'t put out.'],sifa:['Herbal remedy','hayat',2,'ocak','Make the remedy that cures poisoning.'],mutfak:['Island kitchen','hayat',2,'sifa','Make clay pots, soup, stew, cheese and omelettes.'],
 cekic:['Stone hammer','alet',1,null,'Break rocks and dismantle the wreck.'],dokuma:['Weaving','alet',1,'cekic','Make rope, cloth, wool clothes, rugs and curtains.'],marangoz:['Carpentry','alet',2,'dokuma','Saw planks; build plank houses, workbenches and furniture.'],kap:['Ironwork','alet',2,'marangoz','Make buckets, flasks, pickaxes, shovels, saws, shears and lanterns.'],
 yatak:['Restful sleep','yapi',1,null,'Make leaf beds and stools.'],isik:['Light','yapi',1,'yatak','Make torch posts, candles and wall candles.'],kamp:['Farming','yapi',2,'isik','Make pens, coops, troughs, fields, fences, tables and hammocks.'],kulube:['Masonry','yapi',3,'kamp','Build stone houses, stoves, ovens and wells.'],
 mizrak:['Spear','av',1,null,'Hunt from a distance and spear fish.'],bicak:['Stone blade','av',1,'mizrak','Make a knife and skin your prey.'],tuzak:['Trapping','av',2,'bicak','Build cage traps and meat racks.'],yay:['Weaponry','av',3,'tuzak','Make bows, cutlasses, daggers, iron spears and shields.'],
 olta:['Fishing rod','deniz',1,null,'Catch fish from the shore.'],yuzme:['Good swimmer','deniz',1,'olta','Swim faster and tire less.'],nefes:['Long breath','deniz',2,'yuzme','Stay under water twice as long.'],sal:['Fishery','deniz',2,'nefes','Knit fishing nets and catch more fish.'],
 sirt:['Strong back','beden',1,null,'Carry 12 kg more.'],kondisyon:['Stamina','beden',1,'sirt','Tire less while running.'],deri:['Leatherwork','beden',2,'kondisyon','Sew vests, boots, gloves, trousers, coats and bags.'],dayanik:['Tough body','beden',3,'deri','Get hungry slower and heal faster.']};
const KILIT={yagmur:'yagmur',ocak:'ocak',ilac:'sifa',comlek:'mutfak',corba:'mutfak',cekic:'cekic',ip:'dokuma',bez:'dokuma',tahta:'marangoz',tezgah:'marangoz',kutu:'marangoz',kova:'kap',matara:'kap',yatak:'yatak',oturak:'yatak',direk:'isik',cit:'kamp',masa:'kamp',hamak:'kamp',bayrak:'kamp',mizrak:'mizrak',bicak:'bicak',tuzak:'tuzak',kurutma:'tuzak',yay:'yay',ok:'yay',olta:'olta',ag:'sal',yelek:'deri',cizme:'deri',tderi:'deri',eldiven:'deri',dpantolon:'deri',mont:'deri',scanta:'deri',kazma:'kap',kurek:'kap',testere:'kap',makas:'kap',fener:'kap',civi:'marangoz',dbalta:'yay',pala:'yay',hancer:'yay',dmizrak:'yay',kalkan:'yay',sapan:'mizrak',yunip:'dokuma',kumas:'dokuma',hirka:'dokuma',corap:'dokuma',bere:'dokuma',atki:'dokuma',yagmurluk:'dokuma',hali:'dokuma',perde:'dokuma',mum:'isik',dmum:'isik',tugla:'kulube',soba:'kulube',firin:'kulube',kuyu:'kulube',agil:'kamp',kumes:'kamp',yemlik:'kamp',tarla:'kamp',gyatak:'marangoz',sandalye:'marangoz',raf:'marangoz',dolap:'marangoz',saksi:'yatak',omlet:'mutfak',peynir:'mutfak',tereyagi:'mutfak',guvec:'mutfak',bcorba:'mutfak',ezme:'mutfak',hasyum:'mutfak',cay:'sifa',tutkal:'mutfak'};
/* ev parçaları: dal serbest, tahta marangozluk, taş taş ustalığı ister */
const PKIL=[null,'marangoz','kulube'];
const yet=id=>!!S.yt[id],kilit=k=>k[1]=='_'?PKIL[evMal]:KILIT[k],bilir=k=>!kilit(k)||yet(kilit(k)),xpN=()=>Math.round(38*Math.pow(1.13,S.sev));
function xp(n){S.xp+=n;while(S.xp>=xpN()){S.xp-=xpN();S.sev++;S.yp++;chirp([[520,780],[780,1180]],.05,.2,.12,'sine');toast('New skill point');say('I\'m getting better at this.')}}
function ogren(id){const y=YET[id];if(yet(id)||S.yp<y[2]||(y[3]&&!yet(y[3])))return false;S.yp-=y[2];S.yt[id]=1;chirp([[440,660],[660,990],[880,1320]],.05,.24,.1,'sine');note('',`Learned: ${y[0].toLowerCase()}.`);save();return true}
/* eski kayıt: zaten yaptığı şeyleri biliyor say */
function yetUyum(){const L=[...Object.keys(S.inv),...S.built.map(b=>b.k)];if(!S.yuy){S.yuy=1;for(const k of L){let id=KILIT[k];if(S.st.agac+S.st.kaya+S.built.length>0)while(id&&!yet(id)){S.yt[id]=1;id=YET[id][3]}}S.stx={...S.st}}
  if(!S.yan.length)S.yan=Object.keys(S.inv).filter(i=>TOOLS.includes(i)).slice(0,5)}

/* ==================== ağırlık ==================== */
const KG={odun:2.5,tas:1.1,tahta:1.4,kil:1.2,dal:.4,ip:.7,bez:.4,deri:.8,koko:.9,cet:.7,pet:.6,balta:1.6,cekic:1.9,mizrak:1.2,kova:1.5,yay:.8,comlek:1.2,rom:.8,matara:.6,dbalta:1.8,kazma:2.2,kurek:1.8,testere:.9,ag:1.2,fener:.9,pala:1.1,paslipala:1.1,dmizrak:1.6,kalkan:2.6,demir:.5,sut:.6,tugla:.9,kurk:.4,tderi:.6,mont:2.2,scanta:1};
const yuk=()=>{let t=0;for(const i in S.inv)t+=(KG[i]??.15)*S.inv[i];return t+(S.kova?6:0)},yukMax=()=>40+(yet('sirt')?12:0)+(gi('sirt')?15:0);
const yukK=()=>{const a=yuk()/yukMax();return a<=1?1:Math.max(.42,1-(a-1)*.9)};

/* ==================== zıplama, düşme, eğilme ==================== */
let py=0,vy=0,yerde=true,egil=false,egk=0,sersem=0;
function zipla(){if(mode!='play'||koy||salda())return;if(egil){egil=false;egTus();return}if(!yerde||swimming())return;if(S.enerji<4)return say('I\'m too tired to jump.');yerde=false;vy=4.7*Math.sqrt(yukK());S.enerji-=1.2;hit(600,.18,.12)}
function egTus(){const b=$('egil');b.setAttribute('aria-pressed',egil);b.classList.toggle('on',egil)}
function egilme(){if(mode!='play'||salda()||swimming())return;egil=!egil;egTus();hit(420,.1,.12)}
function dusey(dt,swm){egk+=((egil&&!swm?1:0)-egk)*Math.min(1,dt*10);sersem=Math.max(0,sersem-dt);const g=zm(S.x,S.z,py);if(Math.hypot(S.x-dusey.x,S.z-dusey.z)>2.5||dusey.x===undefined){if(dusey.x!==undefined||py<g)py=g;vy=0;yerde=true;eyeY=py+1.65}dusey.x=S.x;dusey.z=S.z;
  if(salda()||swm){py=g;vy=0;yerde=true;if(egil){egil=false;egTus()}return}
  if(yerde){if(g<py-.42){yerde=false;vy=0}else py=g}
  if(!yerde){vy-=11.5*dt;py+=vy*dt;if(py<=g){const h=-vy;py=g;yerde=true;vy=0;if(g<-.35){sicra(S.x,seaY,S.z,Math.min(40,8+h*3),1.3);halka(S.x,seaY+.02,S.z,.3,1.6,1.4,.5);hit(700,.5,.4)}else{hit(240,.25+Math.min(.6,h*.06),.16);if(g<3)toz(S.x,g+.05,S.z,Math.min(14,h*2|0));sersem=Math.min(.35,h*.035);if(h>8.2){const d=(h-8.2)*9;hurt(d,h>11?'kanama':null,3,h>11?'I fell from a height. My leg is bad.':null);sars=.6;say('Ah! I fell from a height.')}}}}
  /* çok dik yamaçta kayma */
  const e=.7,gx=(ht(S.x+e,S.z)-ht(S.x-e,S.z))/(2*e),gz=(ht(S.x,S.z+e)-ht(S.x,S.z-e))/(2*e),sl=Math.hypot(gx,gz);if(yerde&&sl>1.05&&g>0&&g<ht(S.x,S.z)+.05){const k=Math.min(4,(sl-1.05)*7)*dt/sl;S.x-=gx*k;S.z-=gz*k;if(Math.random()<dt*8)toz(S.x,g+.05,S.z,2,[.5,.42,.32])}}

/* ==================== düşen, yuvarlanan, yüzen eşyalar ==================== */
const CISIM=[],YUZER={yun:1,yunip:1,kumas:1,mum:1,tuy:1,sut:0,peynir:0,kmeyve:1,yaprak:1,dal:1,odun:1,koko:1,tahta:1,yaprak:1,mizrak:1,guava:1,elma:1,ok:1},CR={odun:.14,tas:.10,cakmak:.05,koko:.12,dal:.04,tahta:.05,kabuk:.03};
const cmesh=i=>{const k=kim(i);return k.m&&meshes[k.m]?k.m:'i_bez'};
function birak(i,n,x,y,z,v=[0,0,0]){for(let q=0;q<n;q++){if(CISIM.length>70){const o=CISIM.shift();o.o.on=false}const c={i,x:x+Q(-.06,.06)*(n>1?3:1),y:y+q*.05,z:z+Q(-.06,.06)*(n>1?3:1),v:[v[0]+Q(-.4,.4)*(n>1),v[1],v[2]+Q(-.4,.4)*(n>1)],a:Math.random()*6.28,w:Q(-5,5),r:CR[i]||.06,t:0,dur:false};c.o=put(cmesh(i),c.x,c.y,c.z,1,c.a);CISIM.push(c)}}
const cisimYaz=()=>{S.yer=CISIM.map(c=>[c.i,+c.x.toFixed(2),+(c.dur||YUZER[c.i]&&c.y<.3?c.y:ht(c.x,c.z)+.03).toFixed(2),+c.z.toFixed(2),+c.a.toFixed(2)])};
function cisimYukle(){for(const c of CISIM)c.o.on=false;for(const k in meshes){const l=meshes[k].list;if(l.some(o=>o.cis))meshes[k].list=l.filter(o=>!o.cis)}CISIM.length=0;for(const[i,x,y,z,a]of S.yer||[]){const c={i,x,y,z,v:[0,0,0],a,w:0,r:CR[i]||.06,t:9,dur:true};c.o=put(cmesh(i),x,y,z,1,a);c.o.cis=1;CISIM.push(c)}}
function cisimStep(dt){for(const c of CISIM){c.o.cis=1;const v=c.v,su=ht(c.x,c.z)<-.12&&!pondAt(c.x,c.z);if(c.dur&&!(su&&YUZER[c.i]))continue;c.t+=dt;
    const deniz=su?waveH(c.x,c.z,time,wav*.5):-99;
    if(su&&c.y<deniz){if(!c.isl){c.isl=1;sicra(c.x,deniz,c.z,Math.min(22,6-v[1]*3|0));halka(c.x,deniz+.02,c.z,.15,1.1,1.3,.45);hit(850,.35,.3)}
      if(YUZER[c.i]){v[1]+=(deniz-c.y)*26*dt;v[1]*=Math.exp(-4.5*dt);const r=Math.hypot(c.x,c.z)||1;v[0]+=(-c.x/r*.10*wav+Math.sin(time*.4+c.a)*.05)*dt*3;v[2]+=(-c.z/r*.10*wav+Math.cos(time*.35+c.a)*.05)*dt*3;c.dur=false;c.t=Math.min(c.t,2)}else{v[1]-=3*dt;v[1]*=Math.exp(-2.5*dt)}v[0]*=Math.exp(-1.1*dt);v[2]*=Math.exp(-1.1*dt);c.w*=Math.exp(-2*dt)}
    else v[1]-=9.8*dt;
    c.x+=v[0]*dt;c.y+=v[1]*dt;c.z+=v[2]*dt;c.a+=c.w*dt;
    const h=zm(c.x,c.z,c.y+.25)+c.r*.25;if(c.y<h){const e=.4,nx=(ht(c.x-e,c.z)-ht(c.x+e,c.z))/(2*e),nz=(ht(c.x,c.z-e)-ht(c.x,c.z+e))/(2*e),l=Math.hypot(nx,1,nz),n=[nx/l,1/l,nz/l],vn2=v[0]*n[0]+v[1]*n[1]+v[2]*n[2];c.y=h;
      if(vn2<0){const kum=h<2.6,b=(c.i=='tas'||c.i=='koko'?kum?.16:.34:.15)+1;if(vn2<-1.4){hit(c.i=='tas'?1500:c.i=='koko'?420:300,Math.min(.6,-vn2*.09),.09);if(kum)toz(c.x,h+.03,c.z,Math.min(7,-vn2*1.4|0))}for(let k=0;k<3;k++)v[k]-=b*vn2*n[k];const yuv=c.i=='koko'||c.i=='odun'||c.i=='tas',f=Math.exp(-(kum?6.5:yuv?1.9:5)*dt);v[0]*=f;v[2]*=f;c.w=yuv?Math.hypot(v[0],v[2])/Math.max(.08,c.r)*.35:c.w*.8}
      if(Math.hypot(...v)<.22&&(1/l)>.86||c.t>14){c.dur=true;v.fill(0);shDirty=true}}
    for(const k of grid.get(gk(c.x,c.z))||[])if(k.on){const ex=c.x-k.x,ez=c.z-k.z,d=Math.hypot(ex,ez),m=k.r+c.r;if(d<m&&d>1e-4&&c.y<h+(k.r>.45?2:5)){const nx=ex/d,nz=ez/d,q=v[0]*nx+v[2]*nz;c.x=k.x+nx*m;c.z=k.z+nz*m;if(q<0){v[0]-=1.4*q*nx;v[2]-=1.4*q*nz;if(q<-2)hit(700,.4,.08)}}}
    if(c.at&&!c.dur&&Math.hypot(...v)>5)for(const a of an){if(a.dead||a.dost!==undefined)continue;const A2=AN[a.k],cy=A2.bird||A2.fish?a.y:a.y+(A2.h||.1);if((a.x-c.x)**2+(cy-c.y)**2+(a.z-c.z)**2<Math.max(.3,(A2.L||.4)*.45)**2){strike(a,(c.i=='tas'?11:6)*c.at);c.at=0;v[0]*=-.2;v[2]*=-.2;break}}
    const o=c.o.a;o[0]=c.x;o[1]=c.y;o[2]=c.z;o[4]=c.a;if(!c.dur&&(c.i=='tas'||c.i=='koko'))o[6]=c.a*2}
  }
function cisimAl(cand,N0){let b=null,bd=2.4;for(const c of CISIM){if(!c.dur&&!YUZER[c.i]||c.t<.7)continue;const[d,f]=facing(c.x,c.z);if(d<bd&&(d<1||f>.5)&&Math.abs(c.y-py)<2.2){bd=d;b=c}}if(!b)return;
  cand(b.x,b.z,2.4,()=>{const L=CISIM.filter(c=>c.i==b.i&&dist(c.x,c.z,[b.x,b.z])<2.6);N0(`Take: ${I[b.i].toLowerCase()}${L.length>1?` (${L.length})`:''}`,()=>{for(const c of L){c.o.on=false;CISIM.splice(CISIM.indexOf(c),1)}const m=meshes[cmesh(b.i)];m.list=m.list.filter(o=>o.on||!o.cis);give(b.i,L.length);grabT=.55;hit(850,.3,.08);cisimYaz()})},-.35)}
const FIRLAT={tas:15,koko:12,cakmak:14,kabuk:11,elma:13,guava:13};
function firlat(i){if(S.enerji<3)return say('My arm has no strength left.');swing=1e-4;swHit=false;S.enerji-=1.4}
function firlatSal(){const i=S.tool,p=FIRLAT[i];if(!p||!has(i))return;const c=Math.cos(S.pitch),d=[-Math.sin(S.yaw)*c,Math.sin(S.pitch)+.16,-Math.cos(S.yaw)*c];birak(i,1,S.x+d[0]*.6,eyeY-.1,S.z+d[2]*.6,mulc(d,p));CISIM[CISIM.length-1].at=1;take(i);hit(900,.3,.12)}

/* ==================== elde yeme, içme ==================== */
let ye=null;/* {i,t,L,n} */
const ICILIR={rom:1,ilac:1,corba:1};
function yemeBasla(i){if(ye||!EAT[i]||!has(i)||mode!='play')return;ye={i,t:0,L:ICILIR[i]?2.1:i=='koko'?3.1:2.5,n:0,ic:!!ICILIR[i]};S.tool=i;hotbar()}
function yemeStep(dt){if(!ye)return;const y=ye,o=y.t;y.t+=dt;const k=y.t/y.L,B=y.ic?[.32,.5,.68]:[.30,.52,.74];
  if(y.i=='koko')for(const q of[.06,.14])if(o/y.L<q&&k>=q){hit(1500,.7,.08);hit(300,.5,.1);yonga(...onNokta(),6,[.42,.28,.15]);sars=.12}
  for(const q of B)if(o/y.L<q&&k>=q){y.n++;if(y.ic)hit(620,.35,.16,3);else{hit(1900,.32,.07);setTimeout(()=>hit(1300,.2,.06),140);setTimeout(()=>hit(1500,.18,.06),290);const c=Math.cos(S.pitch),p=[S.x-Math.sin(S.yaw)*c*.45,eyeY+Math.sin(S.pitch)*.45-.13,S.z-Math.cos(S.yaw)*c*.45];em(1,...p,{n:3,c:/et|yen|balik|kurut/.test(y.i)?[.42,.22,.12]:[.75,.62,.42],s:.006,l:.8,sp:.35,vy:.2,g:7})}}
  if(k>=1){const i=y.i;ye=null;eat(i);yeT=0;if(!has(i)&&S.tool==i)S.tool='';hotbar()}}
/* avuçla su içme */
let avuc=0,avucF=null;function avucla(f){if(avuc>0)return;avuc=1.9;avucF=f;hit(780,.4,.35)}
function avucStep(dt){if(avuc<=0)return;const o=avuc;avuc-=dt;const w=S.x-Math.sin(S.yaw)*.9,z=S.z-Math.cos(S.yaw)*.9;if(o>1.45&&avuc<=1.45){const y=pondAt(w,z)?LV[pondAt(w,z)]-.3:Math.max(seaY,ht(w,z));sicra(w,y,z,14,.9);halka(w,y+.02,z,.12,.8,1.2,.45)}if(avuc<1.1&&avuc>.35&&Math.random()<dt*26){const c=Math.cos(S.pitch);em(2,S.x-Math.sin(S.yaw)*c*.42+Q(-.05,.05),eyeY+Math.sin(S.pitch)*.4-.2,S.z-Math.cos(S.yaw)*c*.42+Q(-.05,.05),{c:SU,a:.7,s:.006,l:.6,g:7,sp:.1})}if(o>.75&&avuc<=.75)hit(620,.35,.2,3);if(avuc<=.3&&avucF){const f=avucF;avucF=null;f()}}

/* her karede */
function yeniStep(dt){yemeStep(dt);avucStep(dt);cisimStep(dt);for(const[k,n]of[['agac',12],['kaya',8],['av',14],['balik',11]]){const d=S.st[k]-(S.stx[k]||0);if(d>0)xp(d*n);S.stx[k]=S.st[k]}}

/* ==================== kedi ve köpek ==================== */
const DRENK={kopek:[[.60,.335,.150],[.20,.130,.085]],kedi:[[.66,.27,.075],[.27,.27,.285]]},YEM={kopek:['cet','pet','kurut','cbalik','pbalik','peksimet'],kedi:['cbalik','pbalik','cyen','pyen','cet','pet']};
const DAD={kopek:['Dog','Dog','dog'],kedi:['Cat','Cat','kedi']};
function dostKur(){if(!S.dost){const yer=(ox,oz)=>{for(let q=0;q<60;q++){const x=P.start[0]+ox+Q(-9,9),z=P.start[1]+oz+Q(-9,9),h=ht(x,z);if(h>.8&&h<9&&slope(x,z)<.4&&!pondAt(x,z))return[+x.toFixed(1),+z.toFixed(1)]}return[P.start[0]+4,P.start[1]-6]};
  S.dost=[['kopek',0,-17,-15],['kedi',0,15,-19],['kopek',1,34,-34],['kedi',1,-36,-38]].map(([k,r,x,z])=>{const p=yer(x,z);return{k,r,x:p[0],z:p[1],g:0,ac:0,kal:0}})}
 for(let i=an.length-1;i>=0;i--)if(AN[an[i].k].evcil)an.splice(i,1);
 for(const d of S.dost)an.push({k:d.k,D:d,renk:DRENK[d.k][d.r],x:d.x,z:d.z,ry:Math.random()*6.28,hp:99,ph:Math.random()*9,v:0,m:'gez',t:Q(1,4),s:d.k=='kopek'?1.02:1.12,y:ht(d.x,d.z),ot:0,yem:0,mut:0,d:99})}
const ses=(a,ty)=>{if(a.d>40)return;const g=Math.min(1,6/(a.d+3));if(a.k=='kopek'){if(ty=='hav'){for(let i=0;i<2;i++)setTimeout(()=>{chirp([[430,190]],.10*g,.13,0,'sawtooth');hit(620,.45*g,.11,1.2)},i*230)}else chirp([[620,900],[820,560]],.03*g,.2,.16,'triangle')}else if(ty=='mir')for(let i=0;i<9;i++)setTimeout(()=>hit(95,.55*g,.07,1.5),i*85);else chirp([[620,930],[930,560]],.05*g,.24,.17,'sawtooth')};
function dostStep(a,A2,d,dt){const D=a.D,kop=a.k=='kopek',el=YEM[a.k].includes(S.tool)&&mode!='title';a.t-=dt;a.mut=Math.max(0,a.mut-dt);if(d<20&&mode=='play'&&first('h'+a.k,kop?'There\'s a dog on the beach. It must have survived the ship. Shy but gentle.':'I saw a cat in the bushes. Our ship\'s mouser!'))say(kop?'A dog! It survived too.':'The ship\'s cat!');
  let sp=0,want=a.want??a.ry,otur=false;const kac=D.g<25&&!el,hed=Math.atan2(S.x-a.x,S.z-a.z);
  if(a.yem>0){a.yem-=dt;if(a.yem<=0){a.mut=4;ses(a,kop?'hav':'mir')}}
  else if(D.g>=55&&!D.kal){if(d>55&&mode=='play'){const b=S.yaw+Math.PI+Q(-.6,.6),x=S.x+Math.sin(b)*-9,z=S.z+Math.cos(b)*-9;if(ht(x,z)>.2&&!swimming()&&!salda()){a.x=S.x+Math.sin(S.yaw)*9;a.z=S.z+Math.cos(S.yaw)*9}}
    const u=el?1.35:kop?2.3:2.7;if(d>u+(a.git?0:1.1)){a.git=1;want=hed;sp=d>9?A2.run:d>4.5?Math.max(3.2,mv0*1.05):Math.min(2.2,.7+(d-u))}else{a.git=0;if(d<u+2)want=hed;otur=mv0<.2}}
  else if(el&&d<17){want=hed;sp=d>1.7+(D.g<25?.7:0)?(d>6?2.6:1.1):0;otur=sp==0}
  else if(D.kal){want=hed;otur=true}
  else if(kac&&d<4.2){want=Math.atan2(a.x-S.x,a.z-S.z);sp=d<2.2?A2.run*.6:1.6;a.t=1}
  else if(a.t>0&&a.gz)sp=A2.sp*.8;else{if(a.t<0){a.t=Q(2.5,7);a.gz=Math.random()<.5;a.want=want=Math.hypot(a.x-D.x,a.z-D.z)>16?Math.atan2(D.x-a.x,D.z-a.z):a.ry+Q(-1.5,1.5)}otur=!a.gz}
  if(sp>0){const fx=a.x+Math.sin(want)*.9,fz=a.z+Math.cos(want)*.9;if(ht(fx,fz)<-.25||pondAt(fx,fz)){if(D.g>=55||el){sp=0;otur=true}else a.want=want=Math.atan2(-a.x,-a.z)+Q(-.5,.5)}}
  a.want=want;a.ry+=clamp(adiff(want,a.ry),-4.5*dt,4.5*dt);a.v+=(sp-a.v)*Math.min(1,dt*6);if(a.v<.04)a.v=0;a.x+=Math.sin(a.ry)*a.v*dt;a.z+=Math.cos(a.ry)*a.v*dt;const l=dist(a.x,a.z,[S.x,S.z]);if(l<.75&&l>.01){a.x=S.x+(a.x-S.x)/l*.75;a.z=S.z+(a.z-S.z)/l*.75}push(a,kop?.24:.15);const g=zm(a.x,a.z,a.y+.1);a.y+=(g-a.y)*Math.min(1,dt*14);
  a.ot+=((otur&&a.v<.1&&a.yem<=0?1:0)-a.ot)*Math.min(1,dt*4);if(D.g>=55&&!D.kal){D.x=+a.x.toFixed(1);D.z=+a.z.toFixed(1)}if(D.g>=25&&Math.random()<dt*.025)ses(a,Math.random()<.4?'hav':'x')}
/* oturma, yeme, kuyruk sallama */
const dostKok=a=>{const o=a.ot||0,H2=AN[a.k].h;return chain(mS(a.s),mT(0,-H2*.29*o,H2*.10*o),mX(-.50*o))};
function dostPoz(a,r){const p=a.ph,o=a.ot||0,y=a.yem>0?ss(0,.3,a.yem)*ss(2.6,2.3,a.yem):0,kop=a.k=='kopek',b=.5*o;if(o>.01){r[2]=mul(r[2],mX(b));r[4]=mul(r[4],mX(b));r[6]=mul(r[6],mX(-1.05*o));r[8]=mul(r[8],mX(-1.05*o));r[7]=mul(r[7],mX(1.35*o));r[9]=mul(r[9],mX(1.35*o))}
  const bak=a.d<7&&!y?clamp(adiff(Math.atan2(S.x-a.x,S.z-a.z),a.ry),-.9,.9):Math.sin(p*.4)*.35,yuk=a.d<3.5&&!y?-.28:0;r[1]=chain(mX(b*.9+yuk*(1-y)+y*(kop?.80:.70)+(y?Math.sin(p*9)*.07:0)),mY(bak*(1-y)),mZ(kop&&a.D.g>=25&&a.d<4?Math.sin(p*.7)*.16:0));
  const mu=(a.mut>0||(a.D.g>=55&&a.d<5))?1:.2;r[10]=kop?chain(mX(-.15+b*.8),mY(Math.sin(p*(mu>.5?15:2.5))*(.12+.55*mu))):chain(mX(-.2+b*1.1),mY(Math.sin(p*1.6)*.35),mZ(Math.sin(p*1.1)*.15))}
function dostAct(cand,N0){for(const a of an){if(!AN[a.k].evcil||a.d>3||a.yem>0)continue;const D=a.D,ad=DAD[a.k];cand(a.x,a.z,2.7,()=>{const y=YEM[a.k].includes(S.tool)?S.tool:YEM[a.k].find(i=>has(i));if(y)N0(`Feed: ${I[y].toLowerCase()}`,()=>{take(y);a.yem=2.6;grabT=.55;D.g=Math.min(100,D.g+(D.g<25?32:26));D.ac=S.t;for(let i=0;i<4;i++)setTimeout(()=>hit(1500,.15,.05),500+i*380);if(D.g>=55&&first('dost'+a.k+D.r,`The ${ad[0].toLowerCase()} trusts me now and won't leave my side.`)){xp(15);say(`The ${ad[0].toLowerCase()} is with me now.`)}else if(D.g<55)say('If I feed it a little more, it will get used to me.')});
   if(D.g>=25)N0('Pet',()=>{grabT=.55;setTimeout(()=>grabT=.55,480);a.mut=5;D.g=Math.min(100,D.g+3);ses(a,a.k=='kedi'?'mir':'x');S.uyku=Math.min(100,S.uyku+1);S.enerji=Math.min(100,S.enerji+2)});
   if(D.g>=55)N0(D.kal?'Come':'Stay here',()=>{D.kal=D.kal?0:1;D.x=a.x;D.z=a.z;hit(900,.1,.08);if(!D.kal)ses(a,'hav')})},YEM[a.k].includes(S.tool)?-1.4:-.5)}}
