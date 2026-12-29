// People for the café: sculpted heads, hair, clothes and simple poses, built from code.
// Every rigid part is one mesh with colours baked into it, so a person costs only a few draw calls.
import * as T from './three.module.js';
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},gs=(u,s)=>Math.exp(-u*u/(s*s));
export const clothMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:0});
const C=c=>new T.Color(c);
/** Collects geometries with a colour (or a colour function) and merges them. */
export class Parts{
  constructor(){this.list=[]}
  add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
    if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}
    const c=new Float32Array(g.attributes.position.count*3),p=g.attributes.position,k=typeof color==='function'?null:C(color),q=new T.Color();
    for(let i=0;i<p.count;i++){if(k)q.copy(k);else color(q,p.getX(i),p.getY(i),p.getZ(i));q.toArray(c,i*3)}
    g.setAttribute('color',new T.BufferAttribute(c,3));
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
    this.list.push(g);return this}
  mesh(mat=clothMat){return new T.Mesh(mergeGeos(this.list),mat)}
}
export function mergeGeos(list){
  let nv=0,ni=0;for(const g of list){nv+=g.attributes.position.count;ni+=g.index.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3).fill(1),U=new Float32Array(nv*2),I=new Uint32Array(ni);let v=0,i=0;
  for(const g of list){const a=g.attributes;P.set(a.position.array,v*3);N.set(a.normal.array,v*3);if(a.color)K.set(a.color.array,v*3);if(a.uv)U.set(a.uv.array,v*2);
    for(let j=0;j<g.index.count;j++)I[i+j]=g.index.array[j]+v;v+=a.position.count;i+=g.index.count;g.dispose()}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(K,3));o.setAttribute('uv',new T.BufferAttribute(U,2));o.setIndex(new T.BufferAttribute(I,1));return o}
const HW=.119,HH=.170,HD=.146;
// Head surface in unit space; a = angle from the front, y = -1 (chin) .. 1 (crown).
function headPoint(a,y,male,out){
  const r=Math.sqrt(Math.max(0,1-y*y));let x=Math.sin(a)*r,z=Math.cos(a)*r;const jaw=ss(.05,-1,y);
  const f=Math.max(0,Math.cos(a));                       // 1 in front, 0 at the ears
  x*=1-(male?.17:.27)*Math.pow(jaw,1.35);
  if(z<0){z*=1.10;if(y<-.25)z*=1-.45*ss(-.25,-.95,y)}else z=z*.93+.10*jaw*f*r;
  if(z>0){const ax=Math.abs(x);
    z-=.105*gs(ax-.37,.18)*gs(y-.05,.13);
    z+=(male?.05:.025)*gs(y-.25,.09)*gs(x,.55);
    z+=(.045+.215*ss(.14,-.20,y))*gs(x,.085+.055*ss(0,-.2,y))*ss(.32,.10,y)*ss(-.33,-.235,y);
    z+=.022*gs(ax-.13,.06)*gs(y+.22,.06);
    z+=.035*gs(y+.475,.14)*gs(x,.33);
    z+=.075*gs(y+.83,.13)*gs(x,.28);z+=.03*gs(ax-.5,.2)*gs(y+.12,.2)}
  return out.set(x,y,z)}
// Dense in front where the face is, sparse behind.
const A=t=>Math.PI*t*(.42+.58*t*t);
function surface(nu,nv,fn){const P=[],I=[],K=[],p=new T.Vector3(),k=new T.Color();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){fn(A(i/nu*2-1),-Math.cos(j/nv*Math.PI),p,k);P.push(p.x,p.y,p.z);K.push(k.r,k.g,k.b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,d,a,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // weld the seam at the back of the head
  const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu;const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}
  g.setAttribute('color',new T.Float32BufferAttribute(K,3));return g}
function pushSurface(parts,g){g.scale(HW,HH,HD);g.computeBoundingSphere();const n=g.attributes.normal;for(let i=0;i<n.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i),l=Math.hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)}parts.list.push(g)}
const hash=x=>{const s=Math.sin(x*127.1)*43758.5453;return s-Math.floor(s)};
function hairSurface(style,color){const base=C(color),light=C(color).lerp(C('#d9b48a'),.22),tmp=new T.Vector3();
  const long=style==='long'||style==='pony',top={short:.09,part:.15,curly:.19,long:.115,bob:.13,bun:.085,pony:.09,crop:.045}[style];
  return surface(72,48,(a,y,p,k)=>{const t=Math.abs(a);headPoint(a,y,false,p);const r=Math.sqrt(Math.max(0,1-y*y));tmp.set(Math.sin(a)*r,y,Math.cos(a)*r);
    // hairline height for this direction: forehead, temple, over the ear, nape
    let line=.60-.10*gs(t-.75,.22);if(style==='part'||style==='long')line=.60-.16*ss(-.35,.75,a)*ss(1.3,.3,t)+.02;
    line+=(((style==='short'||style==='crop'||style==='part'||style==='curly')?-.02:-.10)-line)*ss(.98,1.34,t);line+=((long||style==='bob'?-.75:-.52)-line)*ss(1.62,2.15,t);
    const m=ss(line-.055,line+.05,y),st=Math.sin(a*46+Math.sin(y*9)*1.4)*.5+Math.sin(a*97+y*5)*.5;
    let v=top*(.55+.45*ss(-.2,.8,y));if(style==='part')v+=.07*ss(.35,.95,y)*ss(-1.6,.6,a);if(style==='curly')v+=.055*Math.sin(a*11+y*7)*Math.sin(y*13+a*5);
    v+=.012*st;const s=m*(1+v)+(1-m)*.90;p.copy(tmp);p.x*=1-.22*ss(0,-1,y);if(p.z<0){p.z*=1.10;if(y<-.25)p.z*=1-.35*ss(-.25,-.95,y)}else p.z*=.95;p.multiplyScalar(s);
    k.copy(base).lerp(light,Math.max(0,.35+.5*st)*.55).multiplyScalar(.82+.25*ss(-.3,.9,y))})}
function hairCurtain(len,color){const base=C(color),light=C(color).lerp(C('#d9b48a'),.22),P=[],K=[],I=[],nu=44,nv=16,k=new T.Color();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,a=Math.PI+u*1.92,y=.42-v*len;const st=Math.sin(u*60+v*3);
    const flare=1.10+.13*Math.sin(Math.min(1,v*1.25)*Math.PI*.62)+.014*st-(v>.86?(v-.86)*1.5:0);
    P.push(Math.sin(a)*flare*(1-.02*v)*HW,y*HH,(Math.cos(a)*flare*1.06-(v>.5?.10*(v-.5):0))*HD);k.copy(base).lerp(light,(.5+.5*st)*.5).multiplyScalar(1.02-.22*v);K.push(k.r,k.g,k.b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,c,d,a,d,b,a,d,c,a,b,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);
  const n=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){const l=Math.hypot(P[i],P[i+2])||1;n[i]=P[i]/l;n[i+2]=P[i+2]/l}g.setAttribute('normal',new T.BufferAttribute(n,3));return g}
const LOOKS={
  Oliver:{m:1,skin:'#e2b08d',hair:'#5a3a22',style:'part',top:'#31465c',inner:'#e9e4da',pants:'#3a3f49',kind:'jacket',eye:'#5b7a8c'},
  Emma:{m:0,skin:'#f0c4a4',hair:'#8a5530',style:'long',top:'#c9785e',inner:'#f1e6d6',pants:'#44536b',kind:'sweater',eye:'#5d7650'},
  Noah:{m:1,skin:'#8d5a3b',hair:'#1d1512',style:'crop',top:'#d9a441',inner:'#ffffff',pants:'#2f3238',kind:'sweater',eye:'#3b2415',beard:1},
  Sophia:{m:0,skin:'#d9a27c',hair:'#241713',style:'bun',top:'#2f6157',inner:'#efe7da',pants:'#23262d',kind:'jacket',eye:'#4a2f1c',glasses:1},
  Lucas:{m:1,skin:'#eec1a0',hair:'#b98246',style:'curly',top:'#7a8c6b',inner:'#f4efe6',pants:'#5a5347',kind:'shirt',eye:'#4f7391'},
  Amelia:{m:0,skin:'#f3cbb0',hair:'#a8431f',style:'bob',top:'#e8dcc6',inner:'#b04a3c',pants:'#6b4a3a',kind:'coat',eye:'#4d7d62',scarf:'#b5483a'},
  Ethan:{m:1,skin:'#c98f67',hair:'#2b1d15',style:'short',top:'#70303a',inner:'#efe9df',pants:'#39424f',kind:'hoodie',eye:'#3f2817',beard:.7,glasses:1},
  Chloe:{m:0,skin:'#a56a45',hair:'#1b1210',style:'pony',top:'#7c86b8',inner:'#ffffff',pants:'#2d3550',kind:'shirt',eye:'#3a2214'}
};
const cap=(r,l,s=12)=>new T.CapsuleGeometry(r,l,5,s);
function hand(p,skin,x,y,z,rx=0,ry=0,rz=0){const g=new T.Object3D();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);g.updateMatrix();const q=new Parts();
  q.add(new T.SphereGeometry(1,14,10),skin,0,-.035,0,0,0,0,.019,.042,.034);for(let i=0;i<4;i++)q.add(cap(.0085,.034,6),skin,.004,-.088-(i===1||i===2?.006:0),-.022+i*.0148,0,0,.12);q.add(cap(.0095,.028,6),skin,.006,-.04,.040,-.7,0,0);
  for(const o of q.list){o.applyMatrix4(g.matrix);p.list.push(o)}}
export function makePerson(data,{sit=false,cup=null}={}){
  const k=LOOKS[data.name]||LOOKS[data.gender==='female'?'Emma':'Oliver'],male=!!k.m,skin=C(k.skin),dark=C(k.skin).multiplyScalar(.80),root=new T.Group(),u={};
  // ---- head
  const H=new Parts(),lip=C(male?'#a9675a':'#b5473f'),blush=C('#cf7a66'),stub=C(k.hair).lerp(skin,.45);
  pushSurface(H,surface(84,60,(a,y,p,c)=>{headPoint(a,y,male,p);c.copy(skin);if(p.z>0){const ax=Math.abs(p.x);c.lerp(dark,.55*gs(ax-.37,.16)*gs(y-.09,.11));c.lerp(blush,(male?.10:.20)*gs(ax-.48,.17)*gs(y+.14,.16));c.lerp(blush,.10*gs(p.x,.10)*gs(y+.2,.08));
}
    if(male&&!k.beard)c.lerp(stub,.16*ss(-.28,-.5,y)*ss(1.5,1.0,Math.abs(a)));if(y<-.8)c.lerp(dark,.35)}));
  { // mouth: two soft lips and the line between them, curved into a light smile
    const q=new T.Vector3(),at=(x,y)=>{let lo=0,hi=1.2;for(let i=0;i<18;i++){const a=(lo+hi)/2;headPoint(a,y/HH,male,q);q.x*HW<Math.abs(x)?lo=a:hi=a}return q.z*HD};
    const W=male?.031:.029,lipAt=(dy,sag,r,col,dz,wk=1)=>{const pts=[];for(let i=-6;i<=6;i++){const u=i/6,x=u*W*wk,y=-.0805+.0095*u*u+dy*(1-u*u)+sag*Math.cos(u*Math.PI*1.5)*(1-u*u);pts.push(new T.Vector3(x,y,at(x,y)+dz*(1-.75*u*u)))}
      const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),26,r,8,false),p=g.attributes.position;for(let i=0;i<p.count;i++){const c=pts[Math.round(Math.floor(i/9)/26*12)],u=Math.min(1,Math.abs(p.getX(i))/(W*wk)),f=.30+.70*Math.sqrt(1-u*u);const yc=-.0805+.0095*u*u+dy*(1-u*u)+sag*Math.cos(u*Math.PI*1.5)*(1-u*u);p.setY(i,yc+(p.getY(i)-yc)*f)}g.computeVertexNormals();H.add(g,col)};
    const c0=male?C(k.skin).lerp(lip,.55):C(k.skin).lerp(lip,.85);lipAt(.0042,-.0012,male?.0042:.0050,c0.clone().multiplyScalar(.92),.0006);lipAt(-.0050,0,male?.0052:.0062,c0,.0002,.90);lipAt(0,-.0006,.0014,C(k.skin).multiplyScalar(.38),.0050,1.04)}
  if(k.beard)pushSurface(H,surface(60,48,(a,y,p,c)=>{headPoint(a,y,true,p);const t=Math.abs(a),m=ss(-.12-.30*ss(1.0,.3,t),-.30-.24*ss(1.0,.3,t),y)*ss(1.62,1.40,t)*(1-gs(y+.475,.075)*ss(.36,.2,Math.abs(p.x))),mo=gs(y+.345,.035)*ss(.30,.2,Math.abs(p.x))*ss(.8,.4,t);const w=Math.max(m,mo);p.multiplyScalar(w*(1.012+.03*k.beard+.008*Math.sin(a*70+y*40))+(1-w)*.93);c.set(k.hair).lerp(skin,.10+.08*Math.sin(a*80))}));
  pushSurface(H,hairSurface(k.style,k.hair));
  if(k.style==='long')H.list.push(hairCurtain(2.55,k.hair));if(k.style==='bob')H.list.push(hairCurtain(1.38,k.hair));
  if(k.style==='bun')H.add(new T.SphereGeometry(1,18,14),(c,x,y)=>c.set(k.hair).multiplyScalar(.95+.25*Math.sin(x*22+y*9)),0,.125,-.125,0,0,0,.062);
  if(k.style==='pony'){H.add(new T.SphereGeometry(1,16,12),(c,x,y)=>c.set(k.hair).multiplyScalar(1+.3*Math.sin(x*20)),0,-.02,-.215,.35,0,0,.045,.135,.045);H.add(new T.TorusGeometry(.03,.011,8,16),'#c65b4b',0,.075,-.172,1.0)}
  const iris=C(k.eye),hc=C(k.hair).multiplyScalar(.8);
  for(const s of [-1,1]){
    H.add(new T.SphereGeometry(.0225,18,20).rotateX(Math.PI/2),(c,x,y,z)=>{const t=Math.acos(Math.min(1,z/.0225));t<.30?c.set('#0b0807'):t<.60?c.copy(iris):t<.68?c.copy(iris).multiplyScalar(.45):c.set('#f4efe9')},s*.0435,.0095,.1035,0,-s*.05);
    H.add(new T.SphereGeometry(.0036,6,5),'#ffffff',s*.0435+.006,.0165,.1262);
    for(let i=0;i<3;i++)H.add(cap(male?.0058:.0040,.013,5),hc,s*(.024+i*.0165),.0475+(i===1?.0055:i===2?.002:0),.1305-i*i*.0032,0,-s*.25*i,Math.PI/2+s*(i-1)*-.28);
    H.add(new T.SphereGeometry(1,12,10),dark,s*.118,-.004,-.006,0,s*.35,0,.012,.033,.021);
    if(k.glasses){H.add(new T.TorusGeometry(.031,.0032,6,26),'#2a211d',s*.0435,.008,.1345,0,s*.10);H.add(cap(.0026,.125,5),'#2a211d',s*.1,.012,.065,Math.PI/2,0,s*.12)}}
  if(k.glasses)H.add(cap(.0026,.018,5),'#2a211d',0,.012,.138,0,0,Math.PI/2);
  u.head=new T.Group();u.head.position.set(0,2.012,.016);u.head.scale.setScalar(1.05);u.head.add(H.mesh());
  const L=new Parts();for(const s of [-1,1]){L.add(new T.SphereGeometry(.0247,18,8,0,Math.PI*2,0,1.02),dark,s*.0435,.0095,.1035,.40,0,0);L.add(new T.TorusGeometry(.0211,.0019,5,18,Math.PI),'#1d1411',s*.0435,.0095+.0128*Math.cos(.40),.1035+.0128*Math.sin(.40),Math.PI/2+.40,0,0)}
  u.lids=L;                                                   // merged into the head: soft, half-relaxed eyelids
  u.head.children[0].geometry=mergeGeos([u.head.children[0].geometry,...L.list]);delete u.lids;
  // ---- torso and clothes
  const B=new Parts(),wide=male?1:.90,thick=k.kind==='coat'||k.kind==='hoodie'?1.09:1,base=sit?-.34:0;
  const prof=(male?[[.02,.93],[.178,.95],[.184,1.05],[.172,1.2],[.192,1.42],[.203,1.56],[.201,1.65],[.178,1.722],[.118,1.768],[.074,1.79],[.066,1.80]]:[[.02,.93],[.188,.95],[.194,1.03],[.150,1.23],[.176,1.45],[.183,1.56],[.180,1.65],[.158,1.720],[.105,1.764],[.068,1.786],[.060,1.80]]).map(([r,y])=>new T.Vector2(r,y));
  const spl=new T.SplineCurve(prof).getPoints(46),fab=(c0,amp=.05)=>{const c1=C(c0);return(c,x,y,z)=>c.copy(c1).multiplyScalar(1-amp+amp*Math.sin(x*60)*Math.sin(y*55)+.05*Math.sin(y*24+x*16)*Math.sin(z*20))};
  const torso=new T.LatheGeometry(spl,88);{const p=torso.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),x=p.getX(i),sh=ss(1.45,1.68,y);let zz=z*(.66-.06*sh);if(!male&&z>0)zz+=.036*gs(y-1.5,.085)*gs(Math.abs(x)-.075,.07);p.setX(i,x*(1.10+.10*sh)*wide*thick);p.setZ(i,zz*thick)}torso.computeVertexNormals()}
  const open=k.kind==='jacket'||k.kind==='coat';
  B.add(torso,(c,x,y,z)=>{fab(k.top)(c,x,y,z);if(k.kind==='sweater'&&y<1.0)c.multiplyScalar(.85);if(k.kind==='shirt'&&z>0&&Math.abs(x)<.011)c.multiplyScalar(.8)});
  if(open){ // shirt front and lapels, laid on the torso with clean edges
    const pts=spl,R=y=>{for(let i=1;i<pts.length;i++)if(pts[i].y>=y){const a=pts[i-1],b=pts[i],q=(y-a.y)/Math.max(1e-5,b.y-a.y);return a.x+(b.x-a.x)*q}return .066};
    const Z=(x,y,o)=>{const sh=ss(1.45,1.68,y),q=x/((1.10+.10*sh)*wide*thick),r0=R(y);let z=Math.sqrt(Math.max(0,r0*r0-q*q))*(.66-.06*sh);if(!male)z+=.036*gs(y-1.5,.085)*gs(Math.abs(q)-.075,.07);return z*thick+o};
    const strip=(xa,xb,y0,y1,o,color)=>{const P=[],I=[],nx=8,ny=30;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const y=y0+(y1-y0)*j/ny,x=xa(y)+(xb(y)-xa(y))*i/nx;P.push(x,y,Z(x,y,o))}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,b,d,a,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();B.add(g,color)};
    const w=y=>.020+.060*ss(1.18,1.72,y);strip(y=>-w(y),w,.96,1.785,.0035,k.inner);strip(()=>-.004,()=>.004,1.0,1.76,.0055,C(k.inner).multiplyScalar(.8));
    for(const e of [-1,1]){const inn=y=>w(y)-.004,wd=y=>inn(y)+.040*ss(1.28,1.6,y)*ss(1.79,1.70,y)+.006;e>0?strip(inn,wd,.96,1.78,.0075,C(k.top).multiplyScalar(.72)):strip(y=>-wd(y),y=>-inn(y),.96,1.78,.0075,C(k.top).multiplyScalar(.72))}}
  B.add(new T.CylinderGeometry(male?.057:.046,male?.066:.056,.17,20),skin,0,1.842,-.004,.10);
  if(k.kind==='shirt'||open)for(const s of [-1,1])B.add(new T.BoxGeometry(.075,.012,.05),open?k.top:k.inner,s*.047,1.79,.052,.75,s*.4,s*-.55);
  if(k.kind==='sweater')B.add(new T.TorusGeometry(.066,.016,8,24),fab(k.top),0,1.797,0,Math.PI/2);
  if(k.kind==='hoodie'){B.add(new T.TorusGeometry(.088,.034,10,24),fab(k.top),0,1.79,-.028,Math.PI/2-.3,0,0,1,1.05,1.1);for(const s of [-1,1])B.add(cap(.0045,.10,5),'#efe9df',s*.03,1.68,.128,.12)}
  if(k.scarf){B.add(new T.TorusGeometry(.078,.034,10,26),fab(k.scarf,.12),0,1.815,.002,Math.PI/2+.12);B.add(cap(.034,.20,10),fab(k.scarf,.12),.05,1.64,.125,.08,0,.08,1,1,.5)}
  B.add(new T.SphereGeometry(1,20,12),k.pants,0,.96,0,0,0,0,.188*wide*1.06,.10,.125);
  // ---- legs
  const leg=s=>{const q=new Parts();if(sit){q.add(cap(.078,.30),k.pants,s*.095,.93,.19,Math.PI/2);q.add(cap(.060,.38),k.pants,s*.10,.68,.40);q.add(cap(.045,.11,10),'#33271f',s*.10,.435,.46,Math.PI/2,0,0,1,1,.8)}
    else{q.add(new T.SphereGeometry(.086,16,12),k.pants,0,.0,0);q.add(new T.CylinderGeometry(.086,.063,.44,20),k.pants,0,-.22,0);q.add(new T.SphereGeometry(.063,16,12),k.pants,0,-.44,0);q.add(new T.CylinderGeometry(.063,.050,.42,20),k.pants,0,-.65,-.002);q.add(cap(.045,.12,10),'#33271f',0,-.88,.045,Math.PI/2,0,0,1.05,1,.85)}return q};
  if(sit)for(const s of [-1,1])B.list.push(...leg(s).list);else{u.legs=[-1,1].map(s=>{const m=leg(s).mesh();m.position.set(s*.092,.93,0);root.add(m);return m})}
  // ---- arms: [shoulder pitch, elbow bend, inward turn]
  const arm=(s,pose)=>{const q=new Parts(),[bend,turn]=pose,sl=fab(k.top),r=k.kind==='coat'||k.kind==='hoodie'?1.12:1;
    q.add(new T.SphereGeometry(.0625*r,20,16),sl,0,-.004,0);q.add(new T.CylinderGeometry(.0622*r,.0475*r,.285,20,1,true),sl,0,-.1465,0);q.add(new T.SphereGeometry(.0475*r,14,12),sl,0,-.29,0);const e=new T.Object3D();e.position.set(0,-.29,0);e.rotation.set(-bend,0,-s*turn,'ZXY');e.updateMatrix();const f=new Parts();
    f.add(new T.CylinderGeometry(.047*r,.036*r,.235,18),sl,0,-.118,0);f.add(new T.CylinderGeometry(.038*r,.038*r,.022,16),C(k.top).multiplyScalar(.82),0,-.236,0);f.add(new T.CylinderGeometry(.023,.026,.05,12),skin,0,-.255,0);hand(f,skin,0,-.272,0,0,s>0?0:Math.PI,0);
    for(const g of f.list){g.applyMatrix4(e.matrix);q.list.push(g)}
    const m=q.mesh();m.position.set(s*.212*wide*thick,1.672,-.004);m.userData.elbow=e.matrix.clone();return m};
  u.arms=sit?[arm(-1,[1.35,.35]),arm(1,[1.45,.42])]:[arm(-1,[.22,.0]),arm(1,cup?[1.55,.25]:[.30,.0])];
  if(sit){u.arms[0].rotation.x=-.42;u.arms[1].rotation.x=-.42}else{u.arms[0].rotation.z=-.085;u.arms[1].rotation.z=.085;if(cup)u.arms[1].rotation.x=-.18}
  if(cup&&!sit){const c=cup();c.position.set(-.035,-.345,.02);c.rotation.x=Math.PI/2;const h=new T.Group();h.matrixAutoUpdate=false;h.matrix.copy(u.arms[1].userData.elbow);h.add(c);u.arms[1].add(h)}
  root.add(B.mesh(),u.head,...u.arms);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  if(sit)root.children.forEach(o=>o.position.y+=base);
  Object.assign(root.userData,{rig:u,sit,seed:hash(data.name.length*7.7+data.name.charCodeAt(1))*6});root.scale.setScalar((male?1.015:.965)*(sit?1.04:1.17));return root}
/** Breathing, glances, weight shifts; walk = 0..1 for how much the person is walking. */
export function animatePerson(g,now,walk=0){const {rig:u,seed,sit}=g.userData,t=now*.001+seed,w=Math.sin(now*.0085+seed);
  u.head.rotation.y=Math.sin(t*.55)*.16+Math.sin(t*.23)*.12;u.head.rotation.x=Math.sin(t*.8)*.035+(sit?.10:.03);u.head.rotation.z=Math.sin(t*.4)*.03;
  if(!sit){u.legs[0].rotation.x=w*.55*walk;u.legs[1].rotation.x=-w*.55*walk;u.arms[0].rotation.x=-w*.45*walk+Math.sin(t*.7)*.03;if(!u.arms[1].children.length)u.arms[1].rotation.x=w*.45*walk+Math.sin(t*.6+1)*.03}}
