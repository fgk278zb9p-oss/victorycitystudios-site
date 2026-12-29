const TANK=[[0,'#5B6275'],[.35,'#D3D8E3'],[.7,'#9AA2B5'],[1,'#585E70']],CHIM=[[0,'#8A5A4B'],[.4,'#D9A28F'],[1,'#6E4538']],PIPE=[[0,'#E3E7EF'],[.45,'#9AA2B5'],[1,'#4F566A']];
const TANK_STOPS=TANK,CHIM_STOPS=CHIM,PIPE_STOPS=PIPE;
const al=(c,o,f)=>{if(o<1){const g=c.globalAlpha;c.globalAlpha=g*o;f();c.globalAlpha=g}else f()};
const rect=(c,x,y,w,h,k,o=1)=>al(c,o,()=>{c.fillStyle=k;c.fillRect(x,y,w,h)});
const rrect=(c,x,y,w,h,r,k,o=1)=>al(c,o,()=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()});
const oval=(c,x,y,w,h,k,o=1)=>al(c,o,()=>{c.fillStyle=k;c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.fill()});
const ovalStroke=(c,x,y,w,h,k,l)=>{c.strokeStyle=k;c.lineWidth=l;c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.stroke()};
const ln=(c,a,b,w,k,o=1)=>al(c,o,()=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()});
const poly=(c,p,k,o=1)=>al(c,o,()=>{c.fillStyle=k;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.fill()});
const pfill=(c,p,k,o)=>al(c,o,()=>{c.fillStyle=k;c.fill(p)}),pstroke=(c,p,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.stroke(p)};
const gr=(c,x0,y0,x1,y1,s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);for(const[a,k]of s)g.addColorStop(a,k);return g};
const hFill=(c,x,y,w,h,s)=>{c.fillStyle=gr(c,x,0,x+w,0,s);c.fillRect(x,y,w,h)};
const hFillOval=(c,x,y,w,h,s)=>{c.fillStyle=gr(c,x,0,x+w,0,s);c.beginPath();c.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,7);c.fill()};
const vFillRound=(c,x,y,w,h,r,s)=>{c.fillStyle=gr(c,0,y,0,y+h,s);c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const blinkOn=(t,p,s)=>(t+s)%p<p/2;
const puff=(c,t,cx,cy,r,d)=>{const p=((t+d)%3.2)/3.2,e=1-(1-p)*(1-p),rr=r*(.6+1.5*p),y=cy-26*e;oval(c,cx-rr,y-rr,rr*2,rr*2,'#E1E1EB',.64*(1-p))};
const flame=(c,t,bx,by,top)=>{const w=(1-Math.cos(t*2*Math.PI))/2;c.save();c.translate(bx,by);c.scale(1-.2*w,1+.28*w);c.translate(-bx,-by);const o=new Path2D(`M${bx} ${top}C${bx-4} ${top+6} ${bx-3} ${by-3} ${bx} ${by}C${bx+3} ${by-3} ${bx+4} ${top+6} ${bx} ${top}Z`),i=new Path2D(`M${bx} ${top+5}C${bx-1.5} ${top+8} ${bx-1} ${by-4} ${bx} ${by-2}C${bx+1} ${by-4} ${bx+1.5} ${top+8} ${bx} ${top+5}Z`);pfill(c,o,'#FF922B',1);pfill(c,i,'#FFD36A',1);c.restore()};
const truck=c=>{oval(c,-26,-1.4,52,4.8,'#000',.3);rect(c,-25,-5,49,2,'#2B2F3A');c.fillStyle=gr(c,-24,0,8,0,TANK);c.beginPath();c.roundRect(-24,-17,32,12,6);c.fill();rect(c,-24,-12,32,2.4,'#C8453A',.9);poly(c,[[10,-5],[10,-15],[18,-15],[23,-9],[23,-5]],'#C8453A');poly(c,[[13,-13],[17.5,-13],[20.5,-9],[13,-9]],'#BFE0FF');for(const x of[-16,-6,15]){oval(c,x-3.3,-6.3,6.6,6.6,'#111');oval(c,x-1.2,-4.2,2.4,2.4,'#9AA')}};
function drawBuilding(id,c,t,seed){const sd=seed;switch(id){
case "pump":{
            oval(c, -23,-2,46,6, '#000000', 0.28);
  rect(c, 6,-9,14,9, '#3A4252');
  rect(c, 6,-9,14,2.5, '#5A6477');
  rect(c, -24,-4,8,4, '#3A4252');
  poly(c, [[-9, 0], [0, -23], [9, 0]], '#2B303C');
  poly(c, [[0, -23], [9, 0], [4, 0]], '#454D5E');
  c.save();const b=c;
  const a = Math.sin((t + sd * 0.37) * Math.PI / 2) * 0.105;
  b.translate(0,-23);
  b.rotate(a);
  b.translate(0,23);
  rrect(b, -23,-28,46,5.5, 2.5, '#F0B429');
  rrect(b, -23,-28,46,2, 1, '#FFD66B');
  const head=new Path2D();
  head.moveTo(-23, -31);
  head.quadraticCurveTo(-32, -25,-23, -18);
  head.closePath();
  pfill(b,head,'#D99A22',1);
  oval(b, 11,-27,12,12, '#C98A1A');
  oval(b, 14.6,-23.4,4.8,4.8, '#8F5F0E');c.restore();
  break}case "rig":{
            oval(c, -20,-2,40,6, '#000000', 0.28);
  poly(c, [[-13, 0], [-3, -54], [3, -54], [13, 0]], '#222838', 0.6);
  ln(c, [-13, 0], [-3, -54], 1.4, '#C9CCD4');
  ln(c, [13, 0], [3, -54], 1.4, '#C9CCD4');
  ln(c, [-13, 0], [13, 0], 1.4, '#C9CCD4');
  ln(c, [-10.4, -14], [10.4, -14], 1.4, '#C9CCD4');
  ln(c, [-7.8, -28], [7.8, -28], 1.4, '#C9CCD4');
  ln(c, [-5.2, -42], [5.2, -42], 1.4, '#C9CCD4');
  ln(c, [-13, 0], [10.4, -14], 1, '#C9CCD4');
  ln(c, [13, 0], [-10.4, -14], 1, '#C9CCD4');
  ln(c, [-10.4, -14], [7.8, -28], 1, '#C9CCD4');
  ln(c, [10.4, -14], [-7.8, -28], 1, '#C9CCD4');
  ln(c, [-7.8, -28], [5.2, -42], 1, '#C9CCD4');
  ln(c, [7.8, -28], [-5.2, -42], 1, '#C9CCD4');
  ln(c, [-5.2, -42], [3, -54], 1, '#C9CCD4');
  ln(c, [5.2, -42], [-3, -54], 1, '#C9CCD4');
  rect(c, -5,-58,10,4, '#E8B44A');
  rect(c, -16,-3,32,3, '#3A4252');
  rect(c, -16,-3,32,1, '#5A6477');
  const dy = 16 * (1 - Math.cos((t + sd * 0.45) * Math.PI / 1.6)) / 2;
  rrect(c, -3.5,-46 + dy,7,6, 1, '#F0B429');
  rect(c, -1,-40 + dy,2,5, '#333333');
  if(blinkOn(t, 1.2, 0)){ oval(c, -1.6,-62.6,3.2,3.2, '#FF4D4D') }
            else { oval(c, -1.6,-62.6,3.2,3.2, '#FF4D4D', 0.15) }

 break}case "tank":{
            oval(c, -19,-2,38,6, '#000000', 0.28);
  hFill(c, -15,-24,30,22, TANK_STOPS);
  hFillOval(c, -15,-6,30,8, TANK_STOPS);
  rect(c, -15,-15,30,4, '#C8453A', 0.85);
  oval(c, -15,-28.5,30,9, '#B4BCCD');
  ovalStroke(c, -15,-28.5,30,9, '#6B7385', 0.6);
  oval(c, -8,-26,10,3, '#E8ECF4', 0.7);
  ln(c, [11, -4], [13, -21], 0.9, '#333333');
  break}case "refinery":{
            oval(c, -44,-3,88,8, '#000000', 0.28);
  hFill(c, -30,-64,7,42, CHIM_STOPS);
  rect(c, -30,-64,7,5, '#C8453A');
  rect(c, -30,-59,7,3, '#F3EAD7');
  hFill(c, -19,-54,6,32, CHIM_STOPS);
  rect(c, -19,-54,6,4, '#C8453A');
  rect(c, -38,-22,46,22, '#7D8598');
  poly(c, [[8, -22], [18, -27], [18, -5], [8, 0]], '#5D6477');
  poly(c, [[-38, -22], [8, -22], [18, -27], [-28, -27]], '#A5ADC0');
  for(let k=0;k<5;k++){
                const on = blinkOn(t, 4, (k) * 0.9);
  rect(c, -34 + (k) * 8.6,-15,4.4,5, '#FFD36A', on ? 1 : 0.15)
            }
            ln(c, [18, -14], [23, -14], 3, '#5D6477');
  hFill(c, 22,-52,10,50, TANK_STOPS);
  oval(c, 22,-54,10,4, '#B4BCCD');
  for(let j=0;j<5;j++){
                rect(c, 22,-44 + (j) * 9,10,1.4, '#4B5265')
            }
            ln(c, [39, 0], [39, -44], 2, '#444444');
  flame(c, t, 39, -45, -58);
  puff(c, t, -26.5, -66, 3.2, 0);
  puff(c, t, -26.5, -66, 3.2, 1.6);
  puff(c, t, -16, -56, 2.8, 0.8);
  puff(c, t, -16, -56, 2.8, 2.4);
  break}case "lab":{
            oval(c, -31,-3,62,8, '#000000', 0.28);
  rect(c, -26,-26,40,26, '#D8DDE8');
  poly(c, [[14, -26], [24, -31], [24, -5], [14, 0]], '#AAB1C2');
  poly(c, [[-26, -26], [14, -26], [24, -31], [-16, -31]], '#EEF1F7');
  for(let k=0;k<4;k++){
                const x = -22 + (k) * 9;
  rect(c, x,-20,6,7, '#5AA9E6');
  rect(c, x,-20,6,2, '#BFE0FF', 0.7)
            }
            rect(c, -5,-9,9,9, '#4B5265');
  const dome=new Path2D();
  dome.moveTo(-17, -31);
  dome.bezierCurveTo(-17, -35.97,-12.97, -40,-8, -40);
  dome.bezierCurveTo(-3.03, -40,1, -35.97,1, -31);
  dome.closePath();
  pfill(c,dome,'#EEF1F7',1);
  const dome2=new Path2D();
  dome2.moveTo(-13, -31);
  dome2.bezierCurveTo(-13, -34.87,-10.76, -38,-8, -38);
  dome2.bezierCurveTo(-5.24, -38,-3, -34.87,-3, -31);
  dome2.closePath();
  pfill(c,dome2,'#5AA9E6',0.7);
  ln(c, [10, -31], [10, -43], 2, '#7D8598');
  c.save();const b=c;
  const da = -28.0 * Math.cos(t * Math.PI / 2.6) * Math.PI / 180;
  b.translate(10,-42);
  b.rotate(da);
  b.translate(-10,42);
  const dish=new Path2D();
  dish.moveTo(3, -46);
  dish.quadraticCurveTo(10, -38,17, -46);
  dish.closePath();
  pfill(b,dish,'#C8453A',1);
  ln(b, [3, -46], [17, -46], 1.4, '#8F2F27');c.restore();
  oval(c, 8.4,-50.6,3.2,3.2, '#FF4D4D', blinkOn(t, 1.2, 0) ? 1 : 0.15);
  break}case "pipeline":{
            oval(c, -32,-2,64,6, '#000000', 0.28);
  rect(c, -24,-12,6,12, '#3A4252');
  rect(c, 18,-12,6,12, '#3A4252');
  vFillRound(c, -33,-23,66,12, 6, PIPE_STOPS);
  rect(c, -21,-24,3.2,14, '#C8453A');
  rect(c, 18,-24,3.2,14, '#C8453A');
  rect(c, -1.6,-24,3.2,14, '#C8453A');
  rect(c, -31,-19,62,2, '#FFD36A', 0.45);
  rect(c, -2,-31,4,8, '#444444');
  ovalStroke(c,-5.5,-39.5,11,11,'#C8453A',2);
  ln(c, [-5.5, -34], [5.5, -34], 1.2, '#C8453A');
  ln(c, [0, -39.5], [0, -28.5], 1.2, '#C8453A');
  break}case "chem":{
            oval(c, -37,-3,74,8, '#000000', 0.28);
  hFill(c, -32,-58,13,58, TANK_STOPS);
  oval(c, -32,-60.2,13,4.4, '#B4BCCD');
  for(let k=0;k<5;k++){
                rect(c, -32,-50 + (k) * 10,13,1.4, '#4B5265')
            }
            hFill(c, -14,-44,15,44, CHIM_STOPS);
  rect(c, -14,-44,15,5, '#C8453A');
  oval(c, -14,-46.4,15,4.8, '#D9A28F');
  oval(c, 3,-33,32,32, '#C9D0DE');
  oval(c, 8,-28,12,12, '#FFFFFF', 0.35);
  const low=new Path2D();
  low.moveTo(3, -17);
  low.bezierCurveTo(3, -8.16,10.16, -1,19, -1);
  low.bezierCurveTo(27.84, -1,35, -8.16,35, -17);
  low.closePath();
  pfill(c,low,'#000',0.18);
  rect(c, 17,-2,4,3, '#4B5265');
  ln(c, [-19, -36], [-14, -36], 2.2, '#7D8598');
  ln(c, [1, -30], [6, -26], 2.2, '#7D8598');
  ln(c, [40, 0], [40, -48], 2, '#444444');
  flame(c, t, 40, -48, -62);
  puff(c, t, -25.5, -62, 3, 0);
  puff(c, t, -25.5, -62, 3, 1.6);
  puff(c, t, -6.5, -48, 2.8, 0.9);
  break}default:{ 
            oval(c, -46,-3,92,8, '#000000', 0.28);
  hFill(c, -44,-30,27,30, TANK_STOPS);
  oval(c, -44,-34,27,8, '#B4BCCD');
  ovalStroke(c, -44,-34,27,8, '#6B7385', 0.6);
  rect(c, -44,-18,27,4, '#C8453A', 0.85);
  hFill(c, -13,-36,27,36, TANK_STOPS);
  oval(c, -13,-40,27,8, '#B4BCCD');
  ovalStroke(c, -13,-40,27,8, '#6B7385', 0.6);
  rect(c, -13,-22,27,4, '#E8B44A', 0.9);
  const gantry=new Path2D();
  gantry.moveTo(22, 0);
  gantry.lineTo(22, -46);
  gantry.lineTo(46, -46);
  gantry.lineTo(46, 0);
  pstroke(c,gantry,'#E8B44A',2.6);
  ln(c, [18, -46], [52, -46], 3, '#E8B44A');
  ln(c, [22, -23], [46, -23], 1.4, '#E8B44A');
  const dy = 16 * (1 - Math.cos(t * Math.PI / 1.6)) / 2;
  ln(c, [36, -45 + dy], [36, -32 + dy], 1, '#CCCCCC');
  rect(c, 32.5,-32 + dy,7,6, '#C8453A');
  rect(c, 24,-6,8,6, '#5AA9E6');
  rect(c, 33,-6,8,6, '#E8B44A');
  oval(c, 47.2,-50.8,3.6,3.6, '#FF4D4D', blinkOn(t, 1.2, 0) ? 1 : 0.15)
}}}
const CAPS={pump:10,rig:8,tank:8,refinery:3,lab:4,pipeline:4,chem:3,terminal:2},ART={pump:46,rig:34,tank:34,refinery:86,lab:52,pipeline:64,chem:76,terminal:96},ORDER=Object.keys(CAPS);
const SKY=[[[0,'#FFD7A8'],[.7,'#FFB27A'],[1,'#E98F5A']],[[0,'#8EC5FF'],[1,'#DCECFF']],[[0,'#F6C25F'],[.7,'#F08A4B'],[1,'#D4623D']],[[0,'#3A2C63'],[.65,'#A8466F'],[1,'#F08A4B']],[[0,'#070B1F'],[1,'#16224D']]];
/* W genişliğinde (birim), H=200+30*aşama yüksekliğinde sahne */
function drawScene(c,W,H,t,si,own,flag){const wy=H-200,night=si>=4,ss=Math.min(si,5);
c.fillStyle=gr(c,0,0,0,H,SKY[Math.min(si,4)]);c.fillRect(0,0,W,H);
if(night)for(let i=0;i<Math.round(W/22);i++){const x=(i*137.5)%W,y=(i*61.7)%(H*.38),r=.7+(i%3)*.4;oval(c,x-r,y-r,r*2,r*2,'#fff',.55+.45*Math.sin(t*2+i*3))}
const sx=W*.86,sy=H*.09+22,g=c.createRadialGradient(sx,sy,0,sx,sy,31),k2=night?'233,228,200':'255,211,106';g.addColorStop(0,night?'#FFFBE8':'#FFF6D0');g.addColorStop(.6,`rgb(${k2})`);g.addColorStop(.72,`rgba(${k2},0)`);c.fillStyle=g;c.fillRect(sx-32,sy-32,64,64);
for(let i=0;i<4;i++){const w=[68,44,56,50][i],p=((t+[0,40,15,60][i])/[110,150,125,140][i])%1,x=-w*1.2+(W+w*2.4)*p;c.globalAlpha=.4;c.fillStyle='#fff';c.beginPath();c.roundRect(x,H*[.12,.26,.36,.06][i],w,H*.06,14);c.fill();c.globalAlpha=1}
const hy=H*.4,hh=H*.26;c.beginPath();c.moveTo(0,hy+hh);for(let x=0;x<=W;x+=8)c.lineTo(x,hy+hh*(.52+.28*Math.sin(x*.021+1)+.14*Math.sin(x*.047)));c.lineTo(W,hy+hh);c.closePath();al(c,.55,()=>{c.fillStyle='#3A2A17';c.fill()});
const gt=H*.64;c.fillStyle=gr(c,0,gt,0,H,[[0,'#A98550'],[.7,'#7A5A2F'],[1,'#5E4524']]);c.fillRect(0,gt,W,H-gt);
rect(c,0,181+wy,W,19,'#2A2D36');c.setLineDash([10,8]);ln(c,[0,190.5+wy],[W,190.5+wy],1.2,'#E8B44A',.8);c.setLineDash([]);
const R=2+Math.min(si,2),mf=(1+ss*.3)*(W/400>1.4?1.4:1),rows=Array.from({length:R},()=>[]);let n0=0;for(const id of ORDER){const n=Math.min(own[id]||0,Math.round(CAPS[id]*mf));for(let i=0;i<n;i++)rows[n0++%R].push(id)}
const KF=[1,.8,.64,.52],ys=[172,150,128,106],gap=8,av=W-74;let sc=W>520?1.25:1;rows.forEach((r,i)=>{const w=r.reduce((a,d)=>a+ART[d]*KF[i],0)+gap*Math.max(0,r.length-1);if(w>0)sc=Math.min(sc,(av-i*10)/w)});let seed=0;
for(let ri=R-1;ri>=0;ri--){const kk=KF[ri]*sc;let x=60+ri*10;for(const id of rows[ri]){const w=ART[id]*kk;c.save();c.translate(x+w/2,ys[ri]+wy);c.scale(kk,kk);drawBuilding(id,c,t,seed++);c.restore();x+=w+gap*sc}}
for(let i=0;i<Math.min(own.tanker||0,Math.round(W/100));i++){const d=(8+i*2.2)*W/400,p=((t+i*2.9)/d)%1;c.save();c.translate(-70+p*(W+140),194+wy);truck(c);c.restore()}
rect(c,16,H*.33,3,H*.42,'#C9CDD8');oval(c,13.5,H*.33-6,8,8,'#F2C94C');for(let i=0;i<14;i++){const sw=48/14,dy=Math.sin(t*4-i*.55)*2.2*i/14;c.save();c.beginPath();c.rect(19+i*sw,0,sw+.4,H);c.clip();c.translate(19,H*.35+dy);c.scale(.8,.8);flagDraw(c,flag);c.restore()}}
const P=c=>({rect:(x,y,w,h,k)=>rect(c,x,y,w,h,k),circle:(x,y,r,k)=>oval(c,x-r,y-r,r*2,r*2,k),ring:(x,y,r,w,k)=>ovalStroke(c,x-r,y-r,r*2,r*2,k,w),poly:(a,k)=>poly(c,a,k),line:(a,b,d,e,w,k)=>ln(c,[a,b],[d,e],w,k),star(x,y,r,o,k){poly(c,Array.from({length:10},(_,i)=>{const a=o+i*Math.PI/5,q=i%2?r*.4:r;return[x+q*Math.cos(a),y+q*Math.sin(a)]}),k)},h3(a,b,d){rect(c,0,0,60,11,a);rect(c,0,10.7,60,11,b);rect(c,0,21.3,60,10.7,d)},v3(a,b,d){rect(c,0,0,20.2,32,a);rect(c,20,0,20.2,32,b);rect(c,40,0,20,32,d)},nordic(b,k,w){rect(c,0,0,60,32,b);rect(c,21-w/2,0,w,32,k);rect(c,0,16-w/2,60,w,k)},unionJack(){c.save();c.beginPath();c.rect(0,0,60,32);c.clip();rect(c,0,0,60,32,'#012169');for(const[w,k]of[[6,'#fff'],[2,'#C8102E']]){ln(c,[0,0],[60,32],w,k);ln(c,[60,0],[0,32],w,k)}for(const[w,k]of[[10,'#fff'],[6,'#C8102E']]){ln(c,[30,0],[30,32],w,k);ln(c,[0,16],[60,16],w,k)}c.restore()},save(k){c.save();c.scale(k,k)},restore:()=>c.restore()});
const flagDraw=(c,k)=>(FLAGS[k]||FLAGS.US)(P(c),-Math.PI/2);
