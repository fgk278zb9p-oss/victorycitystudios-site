'use strict';
{
/* ---------- Ayarlanacak bilgiler ---------- */
const APP_VERSION='1.3';
const INTRO_MS=(()=>{try{if(sessionStorage.getItem('vcs-acilis'))return 0;sessionStorage.setItem('vcs-acilis','1')}catch(e){}return 2000})();               /* açılıştaki logo süresi */
const MIN_AGE=15;                  /* hesap açma yaşı */
const POLL_MS=10000;               /* vardiyaları kaç ms'de bir yenile */
const ADMIN_EMAILS=['selcukekrem1907@icloud.com'];   /* firebase/firestore.rules ile aynı olmalı */
/* Eserler. url varsa yayında, yoksa "Çok yakında". Uygulamadaki "Eser bağlantıları" ekranı buradaki url'nin yerine geçer. */
const WORKS=[
 {id:'oilbaron',name:'Oil Baron',desc:'Petrol imparatorluğunu kur',url:'https://apps.apple.com/app/id6838953052'},
 {id:'pixelshop',name:'Pixel Shop',desc:'Bilgisayar mağazanı büyüt',url:'https://apps.apple.com/app/id6851882480'},
 {id:'deserted',name:'Deserted Island',desc:'Issız adada hayatta kal',url:'https://apps.apple.com/app/id6852605950'},
 {id:'vcs',name:'VCS',desc:'Tüm eserler tek uygulamada',url:'https://apps.apple.com/app/id6848907354'},
 {id:'elcuid',name:'Elcuid',desc:'Arapça öğren'},
 {id:'elvoce',name:'Elvoce',desc:'İngilizce ve İtalyanca öğren'},
 {id:'cremawick',name:'Cremawick',desc:'Kahve dükkânını işlet'}
];
const KIOSK_EMAIL='contact@victorycitistudios.com';   /* işyerindeki QR ekranı; kurallardakiyle aynı olmalı */
const FIREBASE_CONFIG={apiKey:'AIzaSyA-5MM0OHr2seYhJK6W_2TaYavdP7_8jBo',authDomain:'vcs-app-268a5.firebaseapp.com',projectId:'vcs-app-268a5',storageBucket:'vcs-app-268a5.firebasestorage.app',messagingSenderId:'338984107942',appId:'1:338984107942:web:578b038e65afa397cd9967'};

const $=id=>document.getElementById(id),root=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ---------- Dil ----------
   Kaynak dil Türkçe. Çeviriler lang.js içinde; eksik olan metin İngilizce gösterilir. {0}, {1}: değişken yerleri. */
const LANGS=[['tr','Türkçe','tr-TR'],['en','English','en-US'],['de','Deutsch','de-DE'],['es','Español','es-ES'],['fr','Français','fr-FR'],['pt','Português','pt-BR'],['it','Italiano','it-IT'],['ru','Русский','ru-RU'],['ja','日本語','ja-JP'],['ko','한국어','ko-KR'],['ar','العربية','ar-u-nu-latn'],['id','Bahasa Indonesia','id-ID'],['hi','हिन्दी','hi-IN']];
const DICT=window.VCSLANG,EN=DICT.en,langOk=c=>LANGS.some(l=>l[0]===c);
let lang=store.get('vcs-lang',null);
if(!langOk(lang))lang=(navigator.languages||[navigator.language||'']).map(x=>x.slice(0,2).toLowerCase()).map(x=>x==='in'?'id':x).find(langOk)||'en';
const T=(s,...a)=>(lang==='tr'?s:DICT[lang]&&DICT[lang][s]||EN[s]||s).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const loc=()=>LANGS.find(l=>l[0]===lang)[2];
const fixed=[];
{
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let n;n=w.nextNode();){const s=n.data.trim();if(Object.hasOwn(EN,s)&&!n.parentElement.closest('script,style'))fixed.push([s,t=>{n.data=n.data.replace(n.data.trim(),()=>t)}])}
 document.querySelectorAll('[aria-label],[placeholder]').forEach(el=>['aria-label','placeholder'].forEach(k=>{const s=el.getAttribute(k);if(s&&Object.hasOwn(EN,s))fixed.push([s,t=>el.setAttribute(k,t)])}));
}
function applyLang(){
 root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
 fixed.forEach(([s,put])=>put(T(s)));
 const L=window.VCSLEGAL,d=L[lang]||L.en;
 $('docK').innerHTML=d.k;$('docG').innerHTML=d.g;
 document.querySelectorAll('[data-date]').forEach(e=>{e.textContent=T('Son güncelleme: {0}',new Date(2027,0,1).toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'}))});
 $('rOkT').innerHTML=T('{0} ve {1} metinlerini okudum, kabul ediyorum.','<a href="#kosullar">'+esc(T('Kullanım koşulları'))+'</a>','<a href="#gizlilik">'+esc(T('Gizlilik metni'))+'</a>');
 $('setLang').textContent=LANGS.find(l=>l[0]===lang)[1];
 $('langList').innerHTML=LANGS.map(([c,n])=>`<button type="button" data-lang="${c}" lang="${c}" aria-pressed="${c===lang}"><span>${n}</span></button>`).join('');
}
const press=(id,v)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));

/* ---------- iPhone tarafı ---------- */
const cap=window.Capacitor;
const isNative=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
const native=(m,o)=>cap.nativePromise('VCSNative',m,o||{});
let appleOn=false;
let appleRaw='';
async function appleHazirla(){   /* pencere tıklama anında açılabilsin diye her şey önceden hazırlanır */
 appleRaw=crypto.randomUUID()+crypto.randomUUID();
 const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(appleRaw));
 AppleID.auth.init({clientId:'com.victorycitystudios.vcs.web',scope:'name email',redirectURI:location.origin+'/',usePopup:true,nonce:[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')});
}
async function appleWeb(){
 const nonce=appleRaw;
 try{
  const r=await AppleID.auth.signIn(),n=r.user&&r.user.name||{};
  return {token:r.authorization.id_token,nonce,name:[n.firstName,n.lastName].filter(Boolean).join(' '),code:''};
 }catch(e){throw /popup_closed|cancel/i.test(e&&e.error||'')?{code:'canceled'}:e}
 finally{appleHazirla().catch(()=>{})}
}
if(!isNative&&location.protocol==='https:'){
 const b=document.createElement('script');b.src='https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';b.async=true;
 b.onload=()=>appleHazirla().then(()=>{appleOn=true;render()}).catch(()=>{});document.head.append(b);
}
if(isNative)native('info').then(r=>{appleOn=!!(r&&r.apple);if(r&&r.solid)root.dataset.solid='1';render()}).catch(()=>{});

/* ---------- Görünüm ---------- */
const darkMq=matchMedia('(prefers-color-scheme: dark)');
function applyLook(){
 const t=store.get('vcs-look','light'),d=t==='dark'||(t==='system'&&darkMq.matches);
 root.dataset.look=d?'dark':'light';root.dataset.size=store.get('vcs-size','normal');
 scene();press('themeSeg',t);press('sizeSeg',root.dataset.size);
 if(isNative&&!$('intro'))cap.nativePromise('StatusBar','setStyle',{style:'DARK'}).catch(()=>{});
}
darkMq.addEventListener('change',applyLook);
/* Her ekranın kendi Roma fotoğrafı var; geniş ekranda enine olanı kullanılır */
const wideMq=matchMedia('(min-aspect-ratio:1/1)');
const PHOTO={ayarlar:'ayarlar',hesap:'hesap',dil:'hesap',eserler:'eserler',qr:'eserler',ana:'ana',onaylar:'ana',vardiya:'vardiya'},WIDE={eserler:1,vardiya:1};
let shot='';
function scene(){
 const sub=SUB.includes(view);root.dataset.sub=sub?'1':'';$('backBtn').hidden=!sub;$('whoTop').hidden=view!=='kisi';
 const wide=wideMq.matches;let n=PHOTO[view]||'verus';
 if(wide&&!WIDE[n])n=n==='ana'?'eserler':'vardiya';
 if(n==='eserler'&&root.dataset.look==='dark')n='eserler-gece';
 if(wide)n+='-g';
 if(n===shot)return;shot=n;
 const [a,b]=document.querySelectorAll('#scene .ph'),nx=a.classList.contains('on')?b:a,old=nx===a?b:a,i=new Image();
 i.onload=i.onerror=()=>{if(shot!==n)return;nx.style.backgroundImage=`url(bg/${n}.webp)`;nx.classList.add('on');old.classList.remove('on')};
 i.src=`bg/${n}.webp`;
}
wideMq.addEventListener('change',scene);

/* ---------- Zaman ---------- */
const hm=t=>new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
const p2=n=>String(n).padStart(2,'0');
const clockTxt=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/3600)+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60)};
const shortTxt=ms=>{const m=Math.max(0,Math.floor(ms/60000));return Math.floor(m/60)+':'+p2(m%60)};
const durTxt=ms=>{const m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);return h?T('{0} sa {1} dk',h,m%60):T('{0} dk',m)};
const worked=s=>(s.endAt||Date.now())-s.startAt;

/* ---------- Vardiya saatleri ----------
   sched: {s:'09:00',e:'18:00',d:[1,2,3,4,5]} (0: pazar). Bitiş başlangıçtan önceyse ertesi gün biter. */
const DAYS=[1,2,3,4,5,6,0];
const dayName=(d,w)=>new Date(2026,1,1+d).toLocaleDateString(loc(),{weekday:w||'short'});   /* 1 Şubat 2026 pazar */
const hmOf=x=>{const [h,m]=x.split(':');return hm(new Date(2026,1,1,+h,+m))};
const schedOk=c=>!!c&&/^\d\d:\d\d$/.test(c.s)&&/^\d\d:\d\d$/.test(c.e)&&Array.isArray(c.d)&&c.d.length>0;
function spans(c,t){
 return [-1,0,1].map(k=>{
  const n=new Date(t),at=(x,p)=>{const [h,m]=x.split(':');return new Date(n.getFullYear(),n.getMonth(),n.getDate()+k+p,+h,+m).getTime()};
  return {day:new Date(n.getFullYear(),n.getMonth(),n.getDate()+k).getDay(),from:at(c.s,0),to:at(c.e,c.e<=c.s?1:0)};
 }).filter(w=>c.d.includes(w.day));
}
/* t anındaki girişin ait olduğu vardiya: en çok 6 saat erken gelinmiş sayılır */
const spanOf=(c,t)=>schedOk(c)?spans(c,t).filter(w=>t<w.to&&t>w.from-216e5).sort((a,b)=>Math.abs(a.from-t)-Math.abs(b.from-t))[0]||null:null;
const schedTxt=c=>hmOf(c.s)+' – '+hmOf(c.e)+' · '+(c.d.length===7?T('Her gün'):DAYS.filter(d=>c.d.includes(d)).map(d=>dayName(d)).join(', '));
/* Yöneticiye gösterilen notlar */
function lateTags(c,s){
 if(!schedOk(c))return [];
 const now=Date.now(),on=s&&active(s),out=[];
 const cur=spans(c,now).filter(w=>w.from+6e4<=now&&(now<w.to||new Date(w.from).toDateString()===new Date(now).toDateString())).sort((a,b)=>b.from-a.from)[0];
 if(cur&&!on&&!(s&&s.state==='done'&&s.endAt>cur.from))return [T('Gelmedi')];
 if(!s||!(on||s.state==='done'))return [];
 const first=s.first||s.startAt,w=spanOf(c,first);if(!w)return [];
 if(first-w.from>=6e4)out.push(T('{0} geç kaldı',durTxt(first-w.from)));
 if(s.state==='done'&&w.to-s.endAt>=6e4)out.push(T('{0} erken çıktı',durTxt(w.to-s.endAt)));
 return out;
}
const dayOff=c=>schedOk(c)&&!c.d.includes(new Date().getDay());

/* ---------- Eserler ---------- */
let links=store.get('vcs-links',{});
const goodUrl=u=>/^https:\/\/apps\.apple\.com\/\S+$/.test(u||'');
const urlOf=w=>goodUrl(links[w.id])?links[w.id]:w.url||'';
function renderWorks(){
 const live=WORKS.filter(urlOf),soon=WORKS.filter(w=>!urlOf(w));
 $('live').innerHTML=live.map(w=>`<article class="work"><img src="img/${w.id}.webp" alt=""><div><h2>${esc(w.name)}</h2><p>${esc(T(w.desc))}</p></div><a class="get" href="${esc(urlOf(w))}" target="_blank" rel="noopener" aria-label="${esc(w.name)}: ${T('İndir')}">${T('İndir')}</a></article>`).join('');
 $('soonT').hidden=!soon.length;
 $('soon').innerHTML=soon.map(w=>`<article><img src="img/${w.id}.webp" alt=""><div><h2>${esc(w.name)}</h2><p>${esc(T(w.desc))}</p></div><b>${T('Çok yakında')}</b></article>`).join('');
}

/* ---------- Sunucu ---------- */
const F=window.VCSFB,fbApp=F.initializeApp(FIREBASE_CONFIG);
const auth=F.initializeAuth(fbApp,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]});
const db=F.getFirestore(fbApp),D=(...p)=>F.doc(db,...p);
let acct=null,uid=null,isStaff=false,half=null,flow=false;   /* half: girişi var, bilgileri yok; flow: giriş işlemi sürüyor */
let staff=[],jobs={},roles=[],profs=[],avs={},shifts=[],mine=null,me=null,myJob=null,adminErr='',netErr='';   /* me: çalışan kaydım, myJob: sınıfım ve yetkilerim */
let pendingApple=false;
const verified=()=>!!(auth.currentUser&&auth.currentUser.emailVerified);
const isAdmin=()=>!!acct&&verified()&&ADMIN_EMAILS.includes(acct.email);
/* QR ekranı yalnız bilgisayarda, sitede; telefonda ve uygulamada bu hesap da normal görünür */
const deskMq=matchMedia('(hover:hover) and (pointer:fine)');
const isKiosk=()=>!isNative&&deskMq.matches&&!!acct&&verified()&&acct.email===KIOSK_EMAIL;
const onStaff=()=>!!acct&&!isAdmin()&&!isKiosk()&&isStaff&&verified();
const roleName=()=>isAdmin()?T('Yönetici'):onStaff()?roleTxt(myJob):T('Kullanıcı');
/* Sınıflar ve yetkiler. Sıra: kişiye verilen, sınıfınki, varsayılan. Aynısı firestore.rules içinde de denetlenir. */
const PERMS=[
 ['shift','Vardiyaya girebilir',true],
 ['team','Kimin vardiyada olduğunu görür',false],
 ['shifts','Başkasının vardiyasını başlatır ve bitirir',false],
 ['hours','Vardiya saatlerini ayarlar',false],
 ['photos','Profil fotoğraflarını onaylar',false],
 ['users','Kayıtlı kullanıcıları görür',false],
 ['links','Eser bağlantılarını değiştirir',false]];
const BASE='calisan',dflt=k=>PERMS.find(p=>p[0]===k)[2];
const roleOf=j=>{const id=j&&j.role||BASE;const x=roles.find(y=>y.id===id);return id===BASE?{perms:{},...x,id,name:'Çalışan',base:true}:x||null};
const roleHas=(ro,k)=>ro&&ro.perms&&k in ro.perms?ro.perms[k]===true:dflt(k);
const has=(j,k)=>j&&j.perms&&k in j.perms?j.perms[k]===true:roleHas(roleOf(j),k);
const can=k=>isAdmin()||(onStaff()&&(k==='staff'||k==='roles'?false:has(myJob,k)));
const seesTeam=()=>can('team')||can('shifts')||can('hours');
const own=(o,f,t)=>o&&(o[t]&&o[t][lang]||o[f])||'';               /* yöneticinin yazdığı metin, varsa benim dilimde */
const roleTxt=j=>{const ro=roleOf(j);return !ro?T('Çalışan'):ro.base?T('Çalışan'):own(ro,'name','t')};
const allRoles=()=>[roleOf(null),...roles.filter(x=>x.id!==BASE)];
const hasApple=u=>!!u&&(u.providerData||[]).some(p=>p.providerId==='apple.com');
const hasPw=u=>!!u&&(u.providerData||[]).some(p=>p.providerId==='password');
function fbErr(e){
 const c=(e&&e.code)||'';
 if(/email-already-in-use/.test(c))return T('Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.');
 if(/account-exists/.test(c))return T('Bu e-postayla şifreli bir hesabın var. Şifrenle giriş yap, Apple hesabını ona bağlayalım.');
 if(/operation-not-allowed|invalid-idp|configuration-not-found/.test(c))return T('Apple ile giriş henüz açılmadı. E-posta ile devam et.');
 if(/user-mismatch/.test(c))return T('Bu, hesabının sahibi olan Apple hesabı değil.');
 if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return T('E-posta ya da şifre hatalı.');
 if(/invalid-email/.test(c))return T('Geçerli bir e-posta yaz.');
 if(/weak-password/.test(c))return T('Şifre en az 8 karakter olmalı.');
 if(/too-many-requests/.test(c))return T('Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.');
 if(/network|unavailable|offline/.test(c))return T('İnternet bağlantısı yok. Bağlantını kontrol edip tekrar dene.');
 if(/permission-denied/.test(c))return T('Bu işlem için iznin yok.');
 return T('Bir sorun oldu. Biraz sonra tekrar dene.');
}
function busy(b,on){b.disabled=on;b.classList.toggle('busy',on)}
/* fn çalışırken düğmeyi kilitler, hatayı out'a yazar */
async function run(btn,out,fn){
 if(btn.disabled)return;
 busy(btn,true);if(out)out.textContent='';
 try{await fn()}catch(e){if(out)out.textContent=e&&typeof e.say==='string'?e.say:fbErr(e)}
 finally{busy(btn,false)}
}
const say=(s,...a)=>({say:T(s,...a)});

const cacheKey=()=>'vcs-acct-'+uid;
const keep=()=>{if(uid)store.set(cacheKey(),{acct,isStaff,me,myJob,roles:isAdmin()?[]:roles})};
/* true: hesap hazır; false: girişi var ama bilgileri yok */
async function loadAccount(u){
 if(!u.emailVerified){try{await u.reload();if(verified())await auth.currentUser.getIdToken(true)}catch(e){}}
 let a,p;
 try{[a,p]=await Promise.all([F.getDoc(D('users',u.uid)),F.getDoc(D('profiles',u.uid))])}
 catch(e){const c=store.get('vcs-acct-'+u.uid,null);if(!c)throw e;uid=u.uid;acct=c.acct;isStaff=c.isStaff;me=c.me||null;myJob=c.myJob||null;roles=c.roles||[];return true}
 if(!a.exists())return false;
 const d=a.data();
 if(d.ach||d.days)F.updateDoc(D('users',u.uid),{ach:F.deleteField(),days:F.deleteField()}).catch(()=>{});   /* 1.0'dan kalan başarımlar */
 acct={name:d.name,username:d.username,email:(u.email||d.email||'').toLowerCase()};
 uid=u.uid;half=null;
 if(p.exists()){const x=p.data();acct.sent=x.photo||'';acct.seen=x.seen||'';acct.block=x.block===true}
 try{const v=await F.getDoc(D('avatars',uid));if(v.exists())acct.photo=v.data().photo}catch(e){}
 await checkStaff();keep();return true;
}
async function checkStaff(){
 try{const d=await F.getDoc(D('staff',acct.email));isStaff=d.exists();me=isStaff?d.data():null}catch(e){isStaff=false;me=null}
 if(!isStaff||!verified()){myJob=null;return}
 try{const j=await F.getDoc(D('jobs',acct.email));myJob=j.exists()?j.data():null}catch(e){myJob=null}
 try{const id=myJob&&myJob.role||BASE,x=await F.getDoc(D('roles',id));roles=x.exists()?[{id,...x.data()}]:[]}catch(e){roles=[]}
 /* yönetici adı düzelttiyse onu kullan; elle vardiya için kaydıma kimliğimi yaz */
 if(me.name&&me.name!==acct.name){acct.name=me.name;F.updateDoc(D('users',uid),{name:me.name.slice(0,40)}).catch(()=>{})}
 if(me.uid!==uid)F.updateDoc(D('staff',acct.email),{uid}).then(()=>{if(me)me.uid=uid}).catch(()=>{});
}
let meAt=0;
async function refreshMe(){if(!acct||isAdmin()||!verified()||Date.now()-meAt<60000)return;meAt=Date.now();const w=uid;await checkStaff();if(w===uid){keep();if(seesTeam()||can('photos')||can('users'))await loadPeople()}}
async function loadLinks(){
 try{const d=await F.getDoc(D('config','links'));if(d.exists()){links=d.data();store.set('vcs-links',links);renderWorks()}}catch(e){}
}
const colOf=async(n,on)=>on?(await F.getDocs(F.collection(db,n))).docs.map(d=>({id:d.id,...d.data()})):null;
async function loadPeople(){
 const who=uid,sf=c=>c.catch(()=>null);
 const [s,p,v,j,ro]=await Promise.all([sf(colOf('staff',seesTeam())),sf(colOf('profiles',can('users')||can('photos'))),sf(colOf('avatars',seesTeam()||can('users')||can('photos'))),sf(colOf('jobs',isAdmin())),sf(colOf('roles',isAdmin()))]);
 if(who!==uid)return;
 if(s)staff=s.map(({id,...d})=>({email:id,...d,name:d.name||''})).sort((a,b)=>(a.name||a.email).localeCompare(b.name||b.email,loc()));
 if(p)profs=p.filter(x=>x.username).sort((a,b)=>a.username.localeCompare(b.username));
 if(v)avs=Object.fromEntries(v.map(x=>[x.id,x.photo]));
 if(j)jobs=Object.fromEntries(j.map(({id,...d})=>[id,d]));
 if(ro)roles=ro.sort((a,b)=>(a.at||0)-(b.at||0));
 render();
}
let polling=false;
async function poll(){
 if(polling||document.visibilityState!=='visible'||!acct)return;
 polling=true;const who=uid;
 try{
  await refreshMe();
  if(seesTeam()){const r=await F.getDocs(F.collection(db,'shifts'));if(who===uid){shifts=r.docs.map(d=>({id:d.id,...d.data()}));adminErr=''}}
  if(onStaff()){const r=await F.getDoc(D('shifts',uid));if(who===uid){mine=r.exists()?r.data():null;netErr=''}}
 }catch(e){const m=T('Vardiyalar alınamadı.')+' '+fbErr(e);if(isAdmin())adminErr=m;else{netErr=m;if(seesTeam())adminErr=m}}
 polling=false;render();
}
setInterval(poll,POLL_MS);
setInterval(tick,1000);

/* ---------- Çizim ---------- */
const initials=(n,k)=>(n||'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toLocaleUpperCase(loc())).join('')||(k||'?')[0].toUpperCase();
const photoOk=p=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p||'');
const avatar=(name,k,photo,bg)=>`<div class="av" aria-hidden="true"${bg?` style="background:${bg}"`:''}>${photoOk(photo)?`<img src="${photo}" alt="">`:esc(initials(name,k))}</div>`;
const COLORS=['#ffd452','#9fe3c4','#ffb5a6','#b9c9ff','#ffc98f','#d9c1ff'];
const colorOf=s=>COLORS[[...s].reduce((a,c)=>a+c.charCodeAt(0),0)%COLORS.length];
const ICON={
 qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 eserler:'M5 4h5v6H5zM14 4h5v10h-5zM5 14h5v6H5zM14 18h5v2h-5z',vardiya:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500V12l3 2',
 ayarlar:'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',ana:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',onaylar:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.200l2.800 2.800L16 9.500'};
const LABEL={qr:'Vardiya kodu',eserler:'Eserler',vardiya:'Aktivasyon',ayarlar:'Ayarlar',ana:'Ana sayfa',onaylar:'Onaylar'};
const SUB=['hesap','calisanlar','ekle','kisi','siniflar','sinif','saatler','ceviri','kullanicilar','baglantilar','dil','kosullar','gizlilik'];
const NEED={calisanlar:'staff',ekle:'staff',siniflar:'roles',sinif:'roles',ceviri:'staff',saatler:'hours',kullanicilar:'users',baglantilar:'links'};
const allowed=v=>v==='kisi'?seesTeam()&&!!staffOf(person):!NEED[v]||can(NEED[v]);
const UP={kisi:()=>can('staff')&&fromList?'calisanlar':'ana',sinif:()=>'siniflar',ceviri:()=>trBack};
const tabsNow=()=>isKiosk()?['qr']:isAdmin()||onStaff()?[...(seesTeam()?['ana']:[]),...(can('photos')&&waiting().length?['onaylar']:[]),'eserler',...(!isAdmin()&&can('shift')?['vardiya']:[]),'ayarlar']:['eserler','ayarlar'];
const waiting=()=>profs.filter(x=>photoOk(x.photo)&&!x.seen&&!x.block);   /* onay bekleyen fotoğraflar */
const active=s=>s.state==='on';
const staffOf=e=>staff.find(x=>x.email===e);
const shiftOf=e=>shifts.find(x=>x.email===e);
const uidOf=e=>{const m=staffOf(e),s=shiftOf(e);return m&&m.uid||s&&s.id||''};
/* Aynı içeriği yeniden çizme: dokunma ve animasyonlar bozulmasın */
const put=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}return false};

let view='eserler',backTo='ayarlar',tabKey='';
function render(){
 root.dataset.kiosk=isKiosk()?'1':'';
 const u=auth.currentUser,ids=tabsNow(),tab=SUB.includes(view)?'ayarlar':view,n=can('photos')?waiting().length:0;
 /* sekmeler */
 if(tabKey!==ids.join()+lang){
  tabKey=ids.join()+lang;
  $('tabList').innerHTML=ids.map(k=>`<a href="#${k}" data-k="${k}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${T(LABEL[k])}</span>${k==='onaylar'?'<b class="bdg" hidden></b>':''}</a>`).join('');
  $('pill').style.width=100/ids.length+'%';
 }
 document.querySelectorAll('#tabs a').forEach(a=>a.dataset.k===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('pill').style.transform=`translateX(${Math.max(0,ids.indexOf(tab))*(root.dir==='rtl'?-100:100)}%)`;
 const bd=document.querySelector('.bdg');if(bd){bd.hidden=!n;bd.textContent=n}
 put($('meBtn'),acct&&photoOk(acct.photo)?`<img src="${acct.photo}" alt="">`:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/></svg>');
 /* ayarlar */
 $('setAcc').textContent=acct?acct.name:T('Giriş yap');$('setRole').textContent=acct?roleName():'';
 const mine_=[...document.querySelectorAll('[data-can]')];mine_.forEach(a=>{a.hidden=!can(a.dataset.can)});
 $('setAdmin').hidden=mine_.every(a=>a.hidden);$('setStaff').textContent=T('{0} kişi',staff.length);$('setUsers').textContent=profs.length;
 /* hesap */
 $('authBox').hidden=!!acct;$('profBox').hidden=!acct;
 if(acct){
  put($('pAv'),photoOk(acct.photo)?`<img src="${acct.photo}" alt="">`:esc(initials(acct.name,acct.username)));
  $('pName').textContent=acct.name;$('pUser').textContent='@'+acct.username;$('pMail').textContent=acct.email;$('pRole').textContent=roleName();
  const ok=verified(),duty=onStaff()?own(myJob,'duty','dutyT'):'';
  $('verNote').hidden=ok;$('editBox').hidden=!ok;$('dutyBox').hidden=!duty;$('pDuty').textContent=duty;
  const st=acct.block?'Fotoğraf eklemen kapatıldı.':acct.seen==='no'?'Fotoğrafın uygun bulunmadı. Başka bir fotoğraf seçebilirsin.':acct.sent&&!acct.seen?'Fotoğrafın onay bekliyor. Onaylanana kadar başkaları göremez.':'Yeni fotoğraf, onaylanınca görünür. +18 ve uygunsuz fotoğraf yasaktır.';
  $('phInfo').textContent=T(st);$('phInfo').hidden=can('staff')&&!acct.sent&&!acct.block;$('phPick').hidden=!!acct.block;$('phDel').hidden=!acct.photo&&!acct.sent;
  const pw=hasPw(u)||!hasApple(u);$('delPw').hidden=!pw;
  $('delT').textContent=T(pw?'Hesabın, fotoğrafın ve vardiya bilgilerin kalıcı olarak silinecek. Onaylamak için şifreni yaz.':'Hesabın, fotoğrafın ve vardiya bilgilerin kalıcı olarak silinecek. Onaylamak için Apple ile yeniden giriş istenecek.');
 }else{
  $('authT').textContent=T(half?'Son bir adım':'VCS hesabı');$('authD').textContent=T(half?'Hesabını tamamlamak için birkaç bilgi gerekiyor.':'Çalışanlar vardiyasını bu hesapla başlatır.');
  $('appleBox').hidden=!!half||!appleOn;$('modeSeg').hidden=!!half;$('regStop').hidden=!half;
  document.querySelectorAll('[data-pw]').forEach(x=>{x.hidden=!!half});
  $('regBtn').textContent=T(half?'Hesabı tamamla':'Hesap oluştur');
  if(half)mode(false);
 }
 if(onStaff())renderShift();
 if(isAdmin()||onStaff())renderAdmin();
 tick();scene();
}
function renderShift(){
 const s=mine,on=!!s&&active(s),c=me&&me.sched;let t,d,sm;
 if(on){t='Vardiyadasın';d=T(s.startBy?'Yönetici başlattı: {0}':'Başlangıç: {0}',hm(s.startAt));sm='Çıkarken işyerindeki QR kodu yeniden okut.'}
 else{
  const last=s&&s.state==='done';t='Hazır mısın?';
  d=last?T('Son vardiyan {0} sürdü.',durTxt(worked(s)))+(s.endBy?' '+T('Yönetici bitirdi: {0}',hm(s.endAt)):''):T(isNative?'İşe geldiğinde ekrandaki QR kodu okut.':'İşe geldiğinde ekrandaki QR kodu telefonunun kamerasıyla okut.');
  sm=last?'İşe geldiğinde ekrandaki QR kodu okut.':'';
 }
 if(sending)sm='Kaydediliyor…';
 $('shT').textContent=T(t);$('shD').textContent=d;$('shS').textContent=sm?T(sm):'';$('shS').hidden=!sm;
 $('shScan').hidden=!isNative||sending;$('shScan').textContent=T(on?'Çıkış için QR okut':'Giriş için QR okut');
 $('shClock').hidden=!on;$('shPlan').hidden=!schedOk(c);if(schedOk(c))$('shPlan').textContent=dayOff(c)&&!on?T('Bugün izinlisin'):schedTxt(c);
 $('shiftBox').classList.toggle('live',on);
 if(netErr&&!$('shE').textContent)$('shE').textContent=netErr;else if(!netErr&&$('shE')._net)$('shE').textContent='';
 $('shE')._net=!!netErr;
}
const noteOf=s=>s&&active(s)?T(s.startBy?'{0} saatinde yönetici başlattı':'{0} saatinde başladı',hm(s.startAt)):s&&s.state==='done'?T('Son vardiya: {0}',hm(s.startAt)+' – '+hm(s.endAt)+' ('+durTxt(worked(s))+')'):T('Vardiyada değil');
const seesLate=()=>isAdmin()||can('hours');
const tagsOf=(m,s)=>!seesLate()?'':(lateTags(m.sched,s).map(x=>`<b class="tag">${esc(x)}</b>`).join('')||(dayOff(m.sched)&&!(s&&active(s))?`<b class="tag calm">${T('İzinli')}</b>`:''));
function renderAdmin(){
 $('anaE').textContent=adminErr;
 if(seesTeam()){
  const rows=staff.map(m=>({m,s:shiftOf(m.email)})),rank=r=>r.s&&active(r.s)?0:1;
  rows.sort((a,b)=>rank(a)-rank(b));
  const on=rows.filter(r=>!rank(r)).length;
  $('anaT').textContent=on?T('{0} kişi vardiyada',on):T('Vardiyada kimse yok');
  put($('team'),rows.length?rows.map(({m,s})=>{
   const a=s&&active(s),nm=m.name||m.email,hand=can('shifts')&&m.email!==acct.email;
   return `<li class="${a?'live':''}"><button type="button" class="who" data-who="${esc(m.email)}">${avatar(nm,m.email,avs[uidOf(m.email)],colorOf(m.email))}<span class="tx"><b>${esc(nm)}</b><small>${esc(noteOf(s))}</small>${tagsOf(m,s)}</span></button><span class="act">${a?`<span class="tm" data-tm="${esc(s.id)}"></span>`:''}${hand?`<button type="button" class="btn w sm" data-hand="${esc(m.email)}">${T(a?'Bitir':'Başlat')}</button>`:''}</span></li>`}).join(''):`<li><p>${T('Henüz çalışan yok. Ayarlar > Çalışan ekle bölümünden ekleyebilirsin.')}</p></li>`);
 }
 /* onaylar: fotoğraflar */
 if(can('photos')){
  const w=waiting();if(view==='onaylar'&&!w.length)go(tabsNow()[0]);
  put($('reqs'),w.map(x=>{const m=staff.find(y=>y.uid===x.id);return `<article class="panel g1 req"><img src="${x.photo}" alt=""><div class="tx"><h2>${esc(m&&m.name||'@'+x.username)}</h2>${m?`<p class="small">@${esc(x.username)}</p>`:''}</div><div class="row"><button type="button" class="btn w" data-no="${esc(x.id)}">${T('Reddet')}</button><button type="button" class="btn" data-ok="${esc(x.id)}">${T('Onayla')}</button></div></article>`}).join(''));
 }
 if(can('staff'))put($('staffList'),staff.length?staff.map(m=>`<li><button type="button" class="who go" data-who="${esc(m.email)}">${avatar(m.name,m.email,avs[uidOf(m.email)],colorOf(m.email))}<span class="tx"><b>${esc(m.name||m.email)}</b><small>${esc(roleTxt(jobs[m.email]))}${schedOk(m.sched)?' · '+esc(schedTxt(m.sched)):''}</small></span></button></li>`).join(''):`<li><p>${T('Henüz çalışan eklenmedi.')}</p></li>`);
 if(can('roles'))put($('roleList'),allRoles().map(x=>`<a href="#sinif" data-role="${esc(x.id)}"><span>${esc(x.base?T('Çalışan'):own(x,'name','t'))}</span><span>${T('{0} kişi',staff.filter(m=>(roleOf(jobs[m.email])||{id:BASE}).id===x.id).length)}</span></a>`).join(''));
 $('uCount').textContent=T('{0} kayıtlı hesap',profs.length);
 if(can('users'))put($('userGrid'),profs.map(x=>`<li>${avatar('',x.username,avs[x.id],colorOf(x.username))}<span>@${esc(x.username)}</span>${can('photos')?`${photoOk(avs[x.id])?`<button type="button" class="lnk" data-drop="${esc(x.id)}">${T('Fotoğrafı kaldır')}</button>`:''}<button type="button" class="lnk" data-block="${esc(x.id)}">${T(x.block?'Fotoğrafa izin ver':'Fotoğrafı yasakla')}</button>`:''}</li>`).join(''));
 if(view==='kisi')personTop();
}
function tick(){
 if(mine&&!$('shClock').hidden)$('shClock').textContent=clockTxt(worked(mine));
 document.querySelectorAll('[data-tm]').forEach(e=>{const s=shifts.find(x=>x.id===e.dataset.tm);if(s)e.textContent=shortTxt(worked(s))});
}

/* ---------- Vardiya: çalışan ---------- */
let sending=false;
/* QR okutma: ekrandaki kod siteyi #v=… ile açar. İlk okutma vardiyayı başlatır, sonraki bitirir. */
/* Aynı vardiyada ara verip dönen kişi geç kalmış sayılmasın: ilk giriş saklanır */
function firstOf(c,s,at){
 if(!s||s.state!=='done')return {};
 const f=s.first||s.startAt,a=spanOf(c,f),b=spanOf(c,at);return a&&b&&a.from===b.from&&f<at?{first:f}:{};
}
const SCAN=/^#v=([a-z0-9]{8}\.[a-z0-9]{12})$/,AGAIN=120000;
let scan=null;
function takeScan(){const m=SCAN.exec(location.hash);if(!m)return false;scan=m[1];history.replaceState(null,'','#eserler');return true}
let toastT=0;
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true},7000)}
async function useScan(){
 if(!scan||sending)return;
 const qr=scan;scan=null;
 if(isKiosk())return;
 if(!acct){go('hesap');return toast(T('Önce giriş yap, sonra QR kodu yeniden okut.'))}
 if(!verified()){go('hesap');return toast(T('Önce e-postanı doğrula, sonra QR kodu yeniden okut.'))}
 if(!onStaff())return toast(T('Bu hesap çalışan listesinde değil. Yöneticiye haber ver.'));
 if(!can('shift'))return toast(T('Bu işlem için iznin yok.'));
 go('vardiya');sending=true;$('shE').textContent='';render();
 try{
  const at=Date.now(),r=await F.getDoc(D('shifts',uid)),s=r.exists()?r.data():null;mine=s;
  if(s&&s.state==='on'&&at-s.startAt<AGAIN)throw say('Vardiyan az önce başladı. Çıkarken QR kodu yeniden okut.');
  if(s&&s.state==='done'&&at-s.endAt<AGAIN)throw say('Vardiyan az önce bitti.');
  if(s&&s.state==='on'){await F.updateDoc(D('shifts',uid),{state:'done',endAt:at,qr,startLoc:X(),endLoc:X(),endRejected:X()});mine={...s,state:'done',endAt:at};toast(T('Çıkışın kaydedildi. İyi dinlenmeler.'))}
  else{const d={name:acct.name.slice(0,40),email:acct.email,state:'on',startAt:at,qr,...firstOf(me&&me.sched,s,at)};await F.setDoc(D('shifts',uid),d);mine=d;toast(T('Girişin kaydedildi. Kolay gelsin.'))}
 }catch(e){$('shE').textContent=e&&typeof e.say==='string'?e.say:/permission-denied/.test(e&&e.code||'')?T('Kodun süresi dolmuş olabilir. QR kodu yeniden okut. Yine olmazsa telefonunun saatini otomatiğe al.'):fbErr(e)}
 finally{sending=false}
 render();poll();
}

/* Uygulamada kod iPhone'un kendi kamerasıyla uygulama içinden okunur */
$('shScan').addEventListener('click',()=>run($('shScan'),$('shE'),async()=>{
 let r;try{r=await native('scan',{title:T('QR kodu okut'),close:T('Vazgeç')})}catch(e){if(e&&e.code==='canceled')return;throw say(e&&e.code==='denied'?'Kamera izni kapalı. iPhone Ayarlar > VCS > Kamera bölümünden aç, sonra tekrar dene.':'Bir sorun oldu. Biraz sonra tekrar dene.')}
 const t=String(r&&r.text||''),m=t.startsWith(QR_URL)&&SCAN.exec(t.slice(QR_URL.length-3));
 if(!m)throw say('Bu, işyerindeki vardiya kodu değil.');
 scan=m[1];useScan();
}));

/* ---------- Vardiya: işyerindeki QR ekranı ---------- */
const QR_MS=30000,QR_URL='https://victorycitistudios.com/#v=';
let qrAt=0,qrCode='',qrBusy=false,awake=null;
const rnd=n=>{let o='';while(o.length<n)for(const b of crypto.getRandomValues(new Uint8Array(24)))if(b<252&&o.length<n)o+='abcdefghijklmnopqrstuvwxyz0123456789'[b%36];return o};
const screenId=()=>{let v=store.get('vcs-ekran','');if(!/^[a-z0-9]{8}$/.test(v)){v=rnd(8);store.set('vcs-ekran',v)}return v};
function drawQr(text){
 const m=VCSQR(text),n=m.length+8;let d='';
 m.forEach((r,y)=>r.forEach((on,x)=>{if(on)d+=`M${x+4} ${y+4}h1v1h-1z`}));
 $('qrBox').innerHTML=`<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${esc(T('Vardiya kodu'))}"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${d}"/></svg>`;
}
async function kiosk(force){
 if(!isKiosk()||document.visibilityState!=='visible')return;
 if(!awake&&navigator.wakeLock){awake=1;navigator.wakeLock.request('screen').then(w=>{awake=w;w.addEventListener('release',()=>{awake=null})}).catch(()=>{awake=null})}
 const now=Date.now();
 if(qrAt&&now-qrAt>QR_MS*2){$('qrBox').innerHTML='';$('qrBox').classList.add('busy')}   /* eskimiş kod ekranda kalmasın */
 if(qrBusy||(!force&&qrAt&&now-qrAt<QR_MS))return;
 qrBusy=true;const id=screenId(),code=rnd(12);
 try{
  await F.setDoc(D('qr',id),{code,prev:qrCode,at:Date.now()});
  if(isKiosk()){qrCode=code;qrAt=Date.now();drawQr(QR_URL+id+'.'+code);$('qrBox').classList.remove('busy');$('qrE').textContent=''}
 }catch(e){$('qrE').textContent=/permission-denied/.test(e&&e.code||'')?T('Kod hazırlanamadı. Bu cihazın saatini otomatiğe al.'):fbErr(e)}
 setTimeout(()=>{qrBusy=false},4000);
}
setInterval(kiosk,1000);
document.addEventListener('visibilitychange',()=>kiosk());
$('qrOut').addEventListener('click',()=>sure($('qrOut'),()=>$('logout').click()));
const X=()=>F.deleteField();
/* Önde açılan küçük pencere */
function sheet(html,wire){const d=$('sheet');d.innerHTML=html;d.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>d.close()));if(wire)wire(d);if(!d.open)d.showModal()}
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').close()});

/* ---------- Vardiya: elle başlatma ve bitirme ---------- */
const localIso=t=>{const d=new Date(t);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'T'+p2(d.getHours())+':'+p2(d.getMinutes())};
function handSheet(email){
 const m=staffOf(email),s=shiftOf(email),end=!!s&&active(s),id=uidOf(email),nm=m&&m.name||email;
 if(!id)return sheet(`<h2>${esc(nm)}</h2><p>${T('Bu kişi yeni sürümle henüz giriş yapmadı. Bir kez girince vardiyasını buradan başlatabilirsin.')}</p><button type="button" class="btn" data-x>${T('Tamam')}</button>`);
 sheet(`<h2>${esc(nm)}</h2><p>${T(end?'Vardiyası bitirilsin mi?':'Vardiyası başlatılsın mı?')}</p><label>${T(end?'Bitiş saati':'Başlangıç saati')}<input type="datetime-local" id="hWhen" value="${localIso(Date.now())}" max="${localIso(Date.now())}"></label><p class="err" id="hWErr" role="alert"></p><button type="button" class="btn" id="hGo">${T(end?'Evet, bitir':'Evet, başlat')}</button><button type="button" class="btn w" data-x>${T('Vazgeç')}</button>`,d=>{
  const w=d.querySelector('#hWhen'),b=d.querySelector('#hGo'),was=w.value;
  b.addEventListener('click',()=>run(b,d.querySelector('#hWErr'),async()=>{
   const now=Date.now(),at=w.value===was?now:new Date(w.value).getTime();     /* saat değişmediyse şu an */
   if(!at)throw say('Saati seç.');
   if(at>now)throw say('İleri bir saat seçilemez.');
   const r=await F.getDoc(D('shifts',id)),c=r.exists()?r.data():null,on=!!c&&active(c);
   if(on!==end){await poll();d.close();return}                                 /* bu arada kendisi okutmuş */
   if(end){
    if(at<c.startAt)throw say('Bitiş, başlangıçtan önce olamaz.');
    await F.updateDoc(D('shifts',id),{state:'done',endAt:at,endBy:true,startLoc:X(),endLoc:X(),endRejected:X()});
   }else{
    if(c&&c.state==='done'&&at<c.endAt)throw say('Bu saat, önceki vardiyanın içinde kalıyor.');
    await F.setDoc(D('shifts',id),{name:nm.slice(0,40),email,state:'on',startAt:at,startBy:true,...firstOf(m&&m.sched,c,at)});
   }
   d.close();polling=false;await poll();
  }));
 });
}
document.addEventListener('click',e=>{
 const h=e.target.closest('[data-hand]');if(h)return handSheet(h.dataset.hand);
 const w=e.target.closest('[data-who]');if(w)openPerson(w.dataset.who,view==='calisanlar');
});

/* İki dokunuşla onay: önce "Emin misin?" */
function sure(b,fn){
 if(b.dataset.sure){delete b.dataset.sure;fn();return}
 const t=b.textContent;b.dataset.sure=1;b.textContent=T('Emin misin?');
 setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent=t}},4000);
}
/* ---------- Fotoğraf onayı ---------- */
async function judge(id,ok,b){
 await run(b,$('onE'),async()=>{
  const r=await F.getDoc(D('profiles',id)),x=profs.find(p=>p.id===id);
  if(r.exists()&&x&&r.data().photo===x.photo){          /* bu arada değiştirdiyse yenisi yeniden sorulur */
   if(ok){await F.setDoc(D('avatars',id),{photo:x.photo,at:Date.now()});await F.updateDoc(D('profiles',id),{seen:'ok'})}
   else await F.updateDoc(D('profiles',id),{photo:X(),seen:'no'});
  }
 });
 await loadPeople();
}
$('reqs').addEventListener('click',e=>{const b=e.target.closest('[data-ok],[data-no]');if(b)judge(b.dataset.ok||b.dataset.no,!!b.dataset.ok,b)});
const dropPhoto=async id=>{await F.deleteDoc(D('avatars',id));await F.updateDoc(D('profiles',id),{photo:X(),seen:'no'})};
$('userGrid').addEventListener('click',e=>{
 const d=e.target.closest('[data-drop]'),b=e.target.closest('[data-block]');
 if(d)sure(d,()=>run(d,null,async()=>{await dropPhoto(d.dataset.drop);await loadPeople()}));
 if(b)sure(b,()=>run(b,null,async()=>{const id=b.dataset.block,x=profs.find(p=>p.id===id);if(!x.block&&avs[id])await dropPhoto(id);await F.updateDoc(D('profiles',id),{block:!x.block});await loadPeople()}));
});

/* ---------- Çalışan sayfası ---------- */
let person='',fromList=false;
function openPerson(email,list){person=email;fromList=list;drawPerson();if(view==='kisi')render();else go('kisi')}
function personTop(){
 const m=staffOf(person);if(!m||!$('pTop'))return;
 const s=shiftOf(person),a=s&&active(s),nm=m.name||m.email;
 put($('whoTop'),`${avatar(nm,m.email,avs[uidOf(person)],colorOf(m.email))}<div><h1>${esc(nm)}</h1><p>${esc(noteOf(s))}</p></div>`);
 put($('pTop'),`<div><p class="small">${esc(m.email)}</p>${tagsOf(m,s)}</div>${a?`<p class="clock" data-tm="${esc(s.id)}"></p>`:''}${can('shifts')&&person!==acct.email?`<button type="button" class="btn" data-hand="${esc(person)}">${T(a?'Vardiyayı bitir':'Vardiyayı başlat')}</button>`:''}`);tick();
}
const toggles=(perms,ro,own_)=>PERMS.map(([k,t])=>`<label class="sw"><span><b>${T(t)}</b>${own_&&k in own_?`<small class="own">${T('Bu kişiye özel')}</small>`:''}</span><input type="checkbox" data-perm="${k}"${perms(k)?' checked':''}></label>`).join('');
function drawPerson(){
 const m=staffOf(person),j=jobs[person]||{},boss=can('staff');if(!m)return;
 $('person').innerHTML=`<div class="panel g1 stack" id="pTop"></div>
 ${can('hours')?`<div class="panel g1 set"><a href="#saatler" id="pHours"><span>${T('Vardiya saatleri')}</span><span>${schedOk(m.sched)?esc(schedTxt(m.sched)):T('Ayarlanmadı')}</span></a></div>`:''}
 ${boss?`<div class="panel g1 stack"><h2>${T('Sınıfı')}</h2><div class="opts" id="pRoles" role="group">${allRoles().map(x=>`<button type="button" data-v="${esc(x.id)}" aria-pressed="${(roleOf(j)||{id:BASE}).id===x.id}">${esc(x.base?T('Çalışan'):own(x,'name','t'))}</button>`).join('')}</div></div>
 <form class="panel g1" id="dForm" novalidate><h2>${T('Görev tanımı')}</h2><textarea id="dText" maxlength="1000" rows="4" aria-label="${T('Görev tanımı')}" placeholder="${T('Bu kişinin işi ne?')}">${esc(j.duty||'')}</textarea><p class="err" id="dErr" role="alert"></p><button class="btn" type="submit" id="dBtn">${T('Kaydet')}</button>${j.duty?`<button class="lnk" type="button" id="dTr">${T(j.dutyT?'Çevirilere bak':'Diğer dillere çevir')}</button>`:''}</form>
 <div class="panel g1 stack"><h2>${T('Yetkileri')}</h2><div id="pPerms">${toggles(k=>has(j,k),null,j.perms||{})}</div>${j.perms&&Object.keys(j.perms).length?`<button class="lnk" type="button" id="pReset">${T('Sınıfının yetkilerine dön')}</button>`:''}<p class="err" id="pErr" role="alert"></p></div>
 <form class="panel g1" id="mForm" novalidate><label>${T('Ad soyad')}<input id="mName" maxlength="40" autocomplete="off" value="${esc(m.name)}"></label><p class="err" id="mErr" role="alert"></p><button class="btn w" type="submit" id="mBtn">${T('Adı kaydet')}</button><button class="lnk" type="button" id="mRm">${T('Çalışan listesinden çıkar')}</button></form>`:''}`;
 personTop();
 if(can('hours'))$('pHours').addEventListener('click',()=>{hourPick=[person]});
 if(!boss)return;
 const job=(f,b,o)=>run(b,o,async()=>{await F.setDoc(D('jobs',person),clean({...jobs[person],...f}));await loadPeople();drawPerson()});
 $('pRoles').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b&&b.getAttribute('aria-pressed')!=='true')job({role:b.dataset.v},b,$('pErr'))});
 $('pPerms').addEventListener('change',e=>{const k=e.target.dataset.perm;job({perms:{...j.perms,[k]:e.target.checked}},e.target,$('pErr'))});
 if($('pReset'))$('pReset').addEventListener('click',()=>job({perms:null},$('pReset'),$('pErr')));
 if($('dTr'))$('dTr').addEventListener('click',()=>openTr('duty',person,false));
 $('dForm').addEventListener('submit',e=>{e.preventDefault();const v=$('dText').value.trim();if(v===(j.duty||''))return;job({duty:v||null,dutyT:null},$('dBtn'),$('dErr')).then(()=>{if(v&&(jobs[person]||{}).duty===v)askTr('duty',person)})});
 $('mForm').addEventListener('submit',e=>{e.preventDefault();run($('mBtn'),$('mErr'),async()=>{const n=$('mName').value.trim();if(!n)throw say('Adını yaz.');await F.updateDoc(D('staff',person),{name:n});await loadPeople();drawPerson()})});
 $('mRm').addEventListener('click',()=>sure($('mRm'),()=>run($('mRm'),$('mErr'),async()=>{await F.deleteDoc(D('jobs',person));await F.deleteDoc(D('staff',person));await loadPeople();go('calisanlar')})));
}
const clean=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v!=null));

/* ---------- Sınıflar ---------- */
let roleId=BASE;
$('roleList').addEventListener('click',e=>{const a=e.target.closest('[data-role]');if(a){roleId=a.dataset.role;drawRole()}});
$('roleForm').addEventListener('submit',e=>{e.preventDefault();run($('roBtn'),$('roErr'),async()=>{
 const n=$('roName').value.trim();if(!n)throw say('Sınıfa bir ad yaz.');
 if(allRoles().some(x=>(x.base?T('Çalışan'):x.name).toLocaleLowerCase(loc())===n.toLocaleLowerCase(loc())))throw say('Bu adda bir sınıf var.');
 const id=rnd(10);await F.setDoc(D('roles',id),{name:n,perms:{},at:Date.now()});$('roleForm').reset();await loadPeople();roleId=id;drawRole();go('sinif');askTr('role',id);
})});
function drawRole(){
 const x=roles.find(y=>y.id===roleId)||roleOf(null),fix=roleId===BASE;
 $('roleBox').innerHTML=`<h1>${esc(fix?T('Çalışan'):own(x,'name','t'))}</h1>
 <div class="one g1"><div class="panel g1 stack"><h2>${T('Bu sınıf neler yapabilir?')}</h2><div id="rPerms">${toggles(k=>roleHas(x,k))}</div><p class="err" id="rPErr" role="alert"></p></div>
 ${fix?'':`<form class="panel g1" id="rnForm" novalidate><label>${T('Sınıfın adı')}<input id="rnName" maxlength="30" autocomplete="off" value="${esc(x.name)}"></label><p class="err" id="rnErr" role="alert"></p><button class="btn w" type="submit" id="rnBtn">${T('Adı kaydet')}</button><button class="lnk" type="button" id="rnTr">${T(x.t?'Çevirilere bak':'Diğer dillere çevir')}</button><button class="lnk" type="button" id="rnDel">${T('Sınıfı sil')}</button></form>`}</div>`;
 $('rPerms').addEventListener('change',e=>run(e.target,$('rPErr'),async()=>{const y=roles.find(z=>z.id===roleId)||{name:'Çalışan',at:0};const {id,base,...d}=y;await F.setDoc(D('roles',roleId),{...d,perms:{...y.perms,[e.target.dataset.perm]:e.target.checked}});await loadPeople();drawRole()}));
 if(fix)return;
 $('rnTr').addEventListener('click',()=>openTr('role',roleId,false));
 $('rnForm').addEventListener('submit',e=>{e.preventDefault();run($('rnBtn'),$('rnErr'),async()=>{const n=$('rnName').value.trim();if(!n)throw say('Sınıfa bir ad yaz.');if(n===x.name)return;await F.updateDoc(D('roles',roleId),{name:n,t:X()});await loadPeople();drawRole();askTr('role',roleId)})});
 $('rnDel').addEventListener('click',()=>sure($('rnDel'),()=>run($('rnDel'),$('rnErr'),async()=>{
  for(const [m,j] of Object.entries(jobs))if(j.role===roleId){const {role,...d}=j;await F.setDoc(D('jobs',m),d)}   /* o sınıftakiler Çalışan'a döner */
  await F.deleteDoc(D('roles',roleId));await loadPeople();go('siniflar')})));
}

/* ---------- Vardiya saatleri: tek ve toplu ---------- */
let hourPick=null;
function openHours(){
 const one=hourPick&&staffOf(hourPick[0]),c=one&&schedOk(one.sched)?one.sched:{s:'09:00',e:'18:00',d:[1,2,3,4,5]},pick=hourPick||[];hourPick=null;
 $('hS').value=c.s;$('hE').value=c.e;$('hErr').textContent=$('hMsg').textContent='';
 $('hD').innerHTML=DAYS.map(d=>`<button type="button" data-d="${d}" aria-pressed="${c.d.includes(d)}" aria-label="${esc(dayName(d,'long'))}">${esc(dayName(d))}</button>`).join('');
 $('hP').innerHTML=staff.length?`<label class="sw"><span><b>${T('Herkes')}</b></span><input type="checkbox" id="hAll"></label>`+staff.map(m=>`<label class="sw"><span><b>${esc(m.name||m.email)}</b><small>${schedOk(m.sched)?esc(schedTxt(m.sched)):T('Ayarlanmadı')}</small></span><input type="checkbox" data-m="${esc(m.email)}"${pick.includes(m.email)?' checked':''}></label>`).join(''):`<p>${T('Henüz çalışan eklenmedi.')}</p>`;
}
const hourBoxes=()=>[...document.querySelectorAll('#hP [data-m]')];
$('hD').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
$('hP').addEventListener('change',e=>{if(e.target.id==='hAll')hourBoxes().forEach(x=>{x.checked=e.target.checked});else if($('hAll'))$('hAll').checked=hourBoxes().every(x=>x.checked)});
async function putHours(c){
 const w=hourBoxes().filter(x=>x.checked).map(x=>x.dataset.m);if(!w.length)throw say('En az bir kişi seç.');
 for(let i=0;i<w.length;i+=400){const b=F.writeBatch(db);w.slice(i,i+400).forEach(m=>b.update(D('staff',m),{sched:c||X()}));await b.commit()}
 await loadPeople();hourPick=w.slice(0,1);openHours();hourBoxes().forEach(x=>{x.checked=w.includes(x.dataset.m)});if(staffOf(person))drawPerson();$('hMsg').textContent=T('Kaydedildi. Sen değiştirene kadar aynı kalır.');
}
$('hourForm').addEventListener('submit',e=>{e.preventDefault();run($('hBtn'),$('hErr'),async()=>{
 const s=$('hS').value.slice(0,5),x=$('hE').value.slice(0,5),d=[...document.querySelectorAll('#hD [aria-pressed=true]')].map(b=>+b.dataset.d);
 if(!s||!x||s===x)throw say('Başlangıç ve bitiş saatini seç.');if(!d.length)throw say('En az bir gün seç.');
 await putHours({s,e:x,d});
})});
$('hDel').addEventListener('click',()=>sure($('hDel'),()=>run($('hDel'),$('hErr'),()=>putHours(null))));

/* ---------- Yöneticinin yazdığı metinlerin çevirisi ----------
   Çeviriyi iPhone'un kendi çeviri özelliği yapar (iOS 18 ve sonrası). Yönetici bakıp onaylamadan yayınlanmaz. */
let tr=null,trBack='ayarlar';
const trItem=()=>tr.kind==='duty'?{text:(jobs[tr.id]||{}).duty||'',map:(jobs[tr.id]||{}).dutyT||{}}:{text:(roles.find(x=>x.id===tr.id)||{}).name||'',map:(roles.find(x=>x.id===tr.id)||{}).t||{}};
function askTr(kind,id){sheet(`<h2>${T('Diğer dillere çevrilsin mi?')}</h2><p>${T('Çevirileri önce sen görürsün, istersen düzeltirsin.')}</p><button type="button" class="btn" id="tYes">${T('Çevir')}</button><button type="button" class="btn w" data-x>${T('Olduğu gibi bırak')}</button>`,d=>d.querySelector('#tYes').addEventListener('click',()=>{d.close();openTr(kind,id,true)}))}
function openTr(kind,id,auto){
 tr={kind,id};trBack=kind==='duty'?'kisi':'sinif';const {text,map}=trItem(),has_=Object.keys(map).length>0;
 $('trS').textContent=text;$('trErr').textContent=$('trInfo').textContent='';
 $('trList').innerHTML=LANGS.filter(l=>l[0]!==lang).map(([c,n])=>`<label lang="${c}">${n}<textarea data-t="${c}" rows="${kind==='duty'?3:1}" maxlength="1500" dir="auto">${esc(map[c]||'')}</textarea></label>`).join('');
 $('trNo').hidden=!has_;go('ceviri');if(auto||!has_)fillTr();
}
async function fillTr(){
 const me_=tr,from=lang,{text}=trItem(),boxes=[...document.querySelectorAll('[data-t]')];let miss=0,done=0;
 if(!isNative){$('trInfo').textContent=T('Otomatik çeviri iPhone uygulamasında çalışır. Buradan elle yazabilirsin.');return}
 await new Promise(r=>setTimeout(r,80));                /* sayfa açılsın */
 for(const b of boxes){
  if(tr!==me_||view!=='ceviri')return;
  $('trInfo').textContent=T('Çevriliyor… {0}/{1}',++done,boxes.length);
  try{const r=await native('translate',{text,from,to:b.dataset.t});if(!b.value)b.value=String(r&&r.text||'')}
  catch(e){miss++;if(e&&e.code==='old'){$('trInfo').textContent=T('Otomatik çeviri için iOS 18 gerekir. Elle yazabilirsin.');return}}
 }
 if(tr===me_)$('trInfo').textContent=miss?T('{0} dil çevrilemedi. Boş kalanları elle yazabilirsin.',miss):T('Çeviriler hazır. Kontrol edip onayla.');
}
async function saveTr(map){
 const m=map&&Object.keys(map).length?{...map,[lang]:trItem().text}:null;
 if(tr.kind==='duty')await F.setDoc(D('jobs',tr.id),clean({...jobs[tr.id],dutyT:m}));else await F.updateDoc(D('roles',tr.id),{t:m||X()});
 await loadPeople();if(tr.kind==='duty')drawPerson();else drawRole();const b=trBack;tr=null;go(b);
}
$('trForm').addEventListener('submit',e=>{e.preventDefault();run($('trOk'),$('trErr'),()=>saveTr(Object.fromEntries([...document.querySelectorAll('[data-t]')].map(b=>[b.dataset.t,b.value.trim()]).filter(x=>x[1]))))});
$('trNo').addEventListener('click',()=>sure($('trNo'),()=>run($('trNo'),$('trErr'),()=>saveTr(null))));

/* ---------- Giriş ve kayıt ---------- */
function mode(login){$('logForm').hidden=!login;$('regForm').hidden=login;$('tabLog').setAttribute('aria-pressed',login);$('tabReg').setAttribute('aria-pressed',!login)}
$('tabLog').addEventListener('click',()=>mode(true));$('tabReg').addEventListener('click',()=>mode(false));
function clearForms(){['logForm','regForm'].forEach(f=>$(f).reset());document.querySelectorAll('#v-hesap .err').forEach(x=>{x.textContent=''});$('verMsg').textContent=$('nMsg').textContent='';human(false);$('delBox').hidden=true;$('delPass').value=''}
function entered(){clearForms();store.set('vcs-last-id',acct.email);$('nName').value=acct.name;renderWorks();render();people();poll();kiosk(true);go(isKiosk()?'qr':isAdmin()?'ana':onStaff()?(can('shift')?'vardiya':tabsNow()[0]):verified()?'eserler':'hesap')}
const people=()=>{if(seesTeam()||can('photos')||can('users'))return loadPeople()};
function signedOut(){acct=uid=mine=half=null;qrAt=0;qrCode='';$('qrBox').innerHTML='';isStaff=pendingApple=false;me=myJob=null;meAt=0;person='';['person','roleBox','hP','trList','team','reqs','staffList','roleList','userGrid','whoTop'].forEach(k=>{$(k).innerHTML='';delete $(k)._h});staff=[];jobs={};roles=[];profs=[];avs={};shifts=[];adminErr=netErr='';clearForms();$('lUser').value=store.get('vcs-last-id','')||'';mode(true);render()}
/* Bir giriş işlemi: bu sırada onAuthStateChanged araya girmesin */
async function during(fn){flow=true;try{return await fn()}finally{flow=false}}
async function opened(u,name){
 if(await loadAccount(u)){if(await expired(u)){signedOut();throw say('E-postası 7 gün içinde doğrulanmadığı için bu hesap silindi. Yeniden hesap oluşturabilirsin.')}entered()}
 else{half=u;$('rName').value=name||'';render();go('hesap');scrollTop()}
}
/* 7 gün içinde doğrulanmayan hesabı sil. 1.3 öncesi hesaplarda süre, bu sürümle ilk açılışta başlar. */
async function expired(u){
 if(u.emailVerified)return false;
 const k='vcs-ver-'+u.uid,seen=store.get(k,0)||Date.now();store.set(k,seen);
 const made=Date.parse(u.metadata&&u.metadata.creationTime||'')||seen;
 if(Date.now()-Math.max(made,seen)<7*864e5)return false;
 try{const b=F.writeBatch(db);b.delete(D('usernames',acct.username));b.delete(D('profiles',u.uid));b.delete(D('users',u.uid));await b.commit()}catch(e){}
 try{await F.deleteUser(u)}catch(e){try{await F.signOut(auth)}catch(_){}}
 store.set(cacheKey(),null);store.set(k,null);return true;
}
/* Gerçek kişi kontrolü: 2 saniye basılı tut */
let isHuman=false,humT=0;
function human(on){isHuman=on;clearTimeout(humT);const b=$('hum');b.classList.remove('run');b.setAttribute('aria-pressed',on);$('humT').textContent=T(on?'Teşekkürler, gerçek kişisin':'Gerçek kişi olduğunu göstermek için basılı tut')}
const humDown=e=>{if(isHuman||!e.isTrusted||(e.type==='keydown'&&((e.key!==' '&&e.key!=='Enter')||e.repeat)))return;e.preventDefault();$('hum').classList.add('run');clearTimeout(humT);humT=setTimeout(()=>{human(true);$('rErr').textContent=''},2000)};
const humUp=()=>{if(!isHuman)human(false)};
['pointerdown','keydown'].forEach(k=>$('hum').addEventListener(k,humDown));['pointerup','pointerleave','pointercancel','keyup','blur'].forEach(k=>$('hum').addEventListener(k,humUp));
$('hum').addEventListener('contextmenu',e=>e.preventDefault());
async function appleSheet(){
 let r;try{r=await (isNative?native('apple'):appleWeb())}catch(e){throw e&&e.code==='canceled'?{say:''}:say('Bir sorun oldu. Biraz sonra tekrar dene.')}
 return {cred:F.appleCredential(r.token,r.nonce),name:r.name||'',code:r.code||''};
}
$('appleBtn').addEventListener('click',()=>run($('appleBtn'),$('apErr'),()=>during(async()=>{
 const a=await appleSheet();let c;
 try{c=await F.signInWithCredential(auth,a.cred)}catch(e){
  if(/account-exists/.test(e&&e.code||'')){pendingApple=true;mode(true)}
  throw /invalid-credential/.test(e&&e.code||'')?say('Apple ile giriş tamamlanamadı. Biraz sonra tekrar dene.'):e}
 await opened(c.user,a.name);
})));
$('logForm').addEventListener('submit',e=>{e.preventDefault();run($('logBtn'),$('lErr'),()=>during(async()=>{
 const mail=$('lUser').value.trim().toLowerCase(),pass=$('lPass').value;
 if(!mailOk(mail))throw say('Geçerli bir e-posta yaz.');
 if(!pass)throw say('Şifreni yaz.');
 const c=await F.signInWithEmailAndPassword(auth,mail,pass);
 if(pendingApple){pendingApple=false;try{const a=await appleSheet();await F.linkWithCredential(c.user,a.cred)}catch(x){}}
 await opened(c.user);
}))});
$('regForm').addEventListener('submit',e=>{e.preventDefault();run($('regBtn'),$('rErr'),()=>during(async()=>{
 const name=$('rName').value.trim(),user=$('rUser').value.trim().toLowerCase(),b=$('rBirth').value;
 const mail=half?(half.email||'').toLowerCase():$('rMail').value.trim().toLowerCase(),pass=$('rPass').value;
 if(!name)throw say('Adını yaz.');
 if(!/^[a-z0-9_.]{3,20}$/.test(user))throw say('Kullanıcı adı 3-20 karakter olmalı: harf, rakam, nokta ya da alt çizgi.');
 if(!b)throw say('Doğum tarihini seç.');
 if(ageOf(b)<MIN_AGE)throw say('Hesap açmak için en az {0} yaşında olmalısın. Eserleri hesapsız görebilirsin.',MIN_AGE);
 if(!half&&!mailOk(mail))throw say('Geçerli bir e-posta yaz.');
 if(!half&&pass.length<8)throw say('Şifre en az 8 karakter olmalı.');
 if(!isHuman)throw say('Önce gerçek kişi olduğunu göster: düğmeyi 2 saniye basılı tut.');
 if(!$('rOk').checked)throw say('Hesap oluşturmak için kullanım koşullarını ve gizlilik metnini kabul etmelisin.');
 const taken=say('Bu kullanıcı adı başka biri tarafından kullanılıyor. Başka bir ad seç.');
 if((await F.getDoc(D('usernames',user))).exists())throw taken;
 const fresh=!half,u=half||(await F.createUserWithEmailAndPassword(auth,mail,pass)).user;
 const w=F.writeBatch(db);
 w.set(D('usernames',user),{uid:u.uid});w.set(D('users',u.uid),{name,username:user,email:mail,created:Date.now()});w.set(D('profiles',u.uid),{username:user});
 try{await w.commit()}catch(x){if(fresh)try{await F.deleteUser(u)}catch(_){}throw x&&/permission-denied/.test(x.code||'')?taken:x}
 if(!u.emailVerified){auth.languageCode=lang;F.sendEmailVerification(u).catch(()=>{})}
 await opened(u);
}))});
function ageOf(s){const [y,m,d]=s.split('-').map(Number),n=new Date();let a=n.getFullYear()-y;if(n.getMonth()+1<m||(n.getMonth()+1===m&&n.getDate()<d))a--;return a}
{const n=new Date();$('rBirth').max=n.getFullYear()+'-'+p2(n.getMonth()+1)+'-'+p2(n.getDate())}
/* Yarım kalan girişi bırak: hesap bilgisi hiç oluşmadığı için giriş kaydı da silinir */
$('regStop').addEventListener('click',()=>run($('regStop'),$('rErr'),()=>during(async()=>{const u=half;try{await F.deleteUser(u)}catch(e){await F.signOut(auth)}signedOut()})));
$('forgot').addEventListener('click',()=>run($('forgot'),$('lErr'),async()=>{
 const mail=$('lUser').value.trim().toLowerCase();
 if(!mailOk(mail))throw say('Önce e-posta adresini yaz, sonra "Şifremi unuttum"a dokun.');
 auth.languageCode=lang;await F.sendPasswordResetEmail(auth,mail);
 throw say('Şifre yenileme bağlantısı e-postana gönderildi. Gelen kutunu ve gereksiz klasörünü kontrol et.');
}));
$('logout').addEventListener('click',()=>during(async()=>{try{await F.signOut(auth)}catch(e){}signedOut();go('ayarlar')}));

/* E-posta doğrulama */
$('verSend').addEventListener('click',()=>run($('verSend'),$('verMsg'),async()=>{auth.languageCode=lang;await F.sendEmailVerification(auth.currentUser);throw say('E-posta {0} adresine gönderildi. Gelmezse gereksiz (spam) klasörüne bak.',auth.currentUser.email)}));
async function recheck(){
 const u=auth.currentUser;if(!u||!acct)return false;
 if(!u.emailVerified)await u.reload();
 if(!verified())return false;
 await auth.currentUser.getIdToken(true);await checkStaff();keep();render();people();poll();return true;
}
$('verCheck').addEventListener('click',()=>run($('verCheck'),$('verMsg'),async()=>{if(!await recheck())throw say('E-posta henüz doğrulanmamış görünüyor. E-postadaki bağlantıya dokunduktan sonra tekrar dene.')}));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(!verified())recheck().catch(()=>{});poll()}});

/* Hesap silme */
$('delAsk').addEventListener('click',()=>{$('delErr').textContent='';$('delBox').hidden=false;$('delBox').scrollIntoView({block:'center'})});
$('delNo').addEventListener('click',()=>{$('delBox').hidden=true;$('delPass').value=''});
$('delYes').addEventListener('click',()=>run($('delYes'),$('delErr'),()=>during(async()=>{
 const u=auth.currentUser;let code='';
 if(hasPw(u)||!hasApple(u)){
  if(!$('delPass').value)throw say('Şifreni yaz.');
  await F.reauthenticateWithCredential(u,F.EmailAuthProvider.credential(u.email,$('delPass').value));
 }else{const a=await appleSheet();await F.reauthenticateWithCredential(u,a.cred);code=a.code}
 if(code)await revokeApple(u,code);
 /* yeni kurallar yayında değilse bu ikisi reddedilebilir, silmeyi durdurmasın */
 await F.deleteDoc(D('shifts',u.uid)).catch(()=>{});await F.deleteDoc(D('avatars',u.uid)).catch(()=>{});
 if(onStaff())await F.deleteDoc(D('jobs',acct.email)).catch(()=>{});
 if(onStaff())await F.deleteDoc(D('staff',acct.email)).catch(()=>{});
 const b=F.writeBatch(db);b.delete(D('usernames',acct.username));b.delete(D('profiles',u.uid));b.delete(D('users',u.uid));await b.commit();
 await F.deleteUser(u);
 store.set(cacheKey(),null);store.set('vcs-last-id','');signedOut();go('ayarlar');
})));
async function revokeApple(u,code){
 try{await fetch('https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key='+FIREBASE_CONFIG.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({providerId:'apple.com',tokenType:'CODE',token:code,idToken:await u.getIdToken()})})}catch(e){}
}

/* Profil fotoğrafı */
function pickPhoto(file){
 const err=t=>{$('phErr').textContent=t};err('');
 if(!file||!acct)return;
 if(!/^image\//.test(file.type))return err(T('Lütfen bir fotoğraf seç.'));
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=async()=>{
  const S=256,c=document.createElement('canvas');c.width=c.height=S;
  const s=Math.min(img.naturalWidth,img.naturalHeight);
  c.getContext('2d').drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,0,0,S,S);URL.revokeObjectURL(url);
  const data=c.toDataURL('image/jpeg',.82);
  try{
   await F.setDoc(D('profiles',uid),{username:acct.username,photo:data});acct.sent=data;acct.seen='';
   if(isAdmin()){await F.setDoc(D('avatars',uid),{photo:data,at:Date.now()});await F.updateDoc(D('profiles',uid),{seen:'ok'});acct.photo=data;acct.seen='ok'}
  }catch(e){return err(T('Fotoğraf kaydedilemedi.')+' '+fbErr(e))}
  keep();render();people();
 };
 img.onerror=()=>{URL.revokeObjectURL(url);err(T('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.'))};
 img.src=url;
}
['phGal','phCam'].forEach(id=>$(id).addEventListener('change',e=>{pickPhoto(e.target.files[0]);e.target.value=''}));
$('phDel').addEventListener('click',()=>run($('phDel'),$('phErr'),async()=>{if(acct.sent)await F.updateDoc(D('profiles',uid),{photo:X(),seen:X()});await F.deleteDoc(D('avatars',uid));delete acct.photo;acct.sent=acct.seen='';keep();render()}));
$('nameForm').addEventListener('submit',e=>{e.preventDefault();$('nMsg').textContent='';run($('nBtn'),$('nErr'),async()=>{
 const n=$('nName').value.trim().replace(/\s+/g,' ');if(!n)throw say('Adını yaz.');
 await F.updateDoc(D('users',uid),{name:n});if(onStaff()){await F.updateDoc(D('staff',acct.email),{name:n,uid});me={...me,name:n}}
 acct.name=n;keep();render();$('nMsg').textContent=T('Kaydedildi.');
})});

/* ---------- Yönetim ---------- */
$('staffForm').addEventListener('submit',e=>{e.preventDefault();run($('sBtn'),$('sErr'),async()=>{
 const n=$('sName').value.trim(),v=$('sMail').value.trim().toLowerCase();
 if(!n)throw say('Adını yaz.');
 if(!mailOk(v))throw say('Geçerli bir e-posta yaz.');
 if(staff.some(x=>x.email===v))throw say('Bu e-posta zaten listede.');
 await F.deleteDoc(D('jobs',v));await F.setDoc(D('staff',v),{name:n,added:Date.now()});$('staffForm').reset();await loadPeople();openPerson(v,true);
})});
function renderLinks(){$('kErr').textContent=$('kMsg').textContent='';$('linkList').innerHTML=WORKS.filter(w=>w.id!=='vcs').map(w=>`<label for="k-${w.id}">${esc(w.name)}<input id="k-${w.id}" type="url" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="https://apps.apple.com/…" value="${esc(urlOf(w))}"></label>`).join('')}
$('linkForm').addEventListener('submit',e=>{e.preventDefault();$('kMsg').textContent='';run($('kBtn'),$('kErr'),async()=>{
 const n={};
 for(const w of WORKS.filter(w=>w.id!=='vcs')){const v=$('k-'+w.id).value.trim();if(v&&!goodUrl(v))throw say('{0}: bağlantı https://apps.apple.com/ ile başlamalı.',w.name);if(v)n[w.id]=v}
 await F.setDoc(D('config','links'),n);links=n;store.set('vcs-links',n);renderWorks();renderLinks();$('kMsg').textContent=T('Kaydedildi.');
})});

/* ---------- Ayarlar ---------- */
const seg=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b.dataset.v)});
seg('themeSeg',v=>{store.set('vcs-look',v);applyLook()});
seg('sizeSeg',v=>{store.set('vcs-size',v);applyLook()});
$('langList').addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b||b.dataset.lang===lang)return;lang=b.dataset.lang;store.set('vcs-lang',lang);document.querySelectorAll('.err,#verMsg,#kMsg,#nMsg,#hMsg').forEach(x=>{x.textContent=''});applyLang();human(isHuman);renderWorks();render()});

/* ---------- Gezinme ---------- */
const scrollTop=()=>{$('scr').scrollTop=0};
function go(v){if(location.hash==='#'+v)route();else location.hash=v}
function route(){
 if(takeScan()){useScan();return}
 let v=location.hash.slice(1);const ok=isKiosk()?['qr']:tabsNow().concat(SUB);
 if(!ok.includes(v)||!allowed(v))v=tabsNow()[0];
 if(v!==view){
  if(['kosullar','gizlilik'].includes(v))backTo=['hesap'].includes(view)?view:'ayarlar';
  else if(SUB.includes(v))backTo=UP[v]?UP[v]():'ayarlar';
  view=v;scrollTop();
  if(v==='baglantilar')renderLinks();
  if(['kullanicilar','calisanlar','siniflar','onaylar'].includes(v))loadPeople();
  if(v==='saatler')openHours();
  if(v==='hesap'&&acct)$('nName').value=acct.name;
  if(v==='vardiya'||v==='ana')poll();
 }
 document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
 render();
}
addEventListener('hashchange',route);
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>go(backTo)));

/* ---------- Açılış ---------- */
$('setVer').textContent=APP_VERSION;if(!matchMedia('(pointer:coarse)').matches)document.querySelector('[for=phCam]').hidden=true;
applyLang();applyLook();renderWorks();mode(true);$('lUser').value=store.get('vcs-last-id','')||'';
takeScan();if(!['ayarlar','hesap','kosullar','gizlilik','dil'].includes(location.hash.slice(1)))history.replaceState(null,'','#eserler');route();loadLinks();
if(!INTRO_MS)$('intro').remove();else setTimeout(()=>{const i=$('intro');i.classList.add('out');setTimeout(()=>{i.remove();applyLook()},460)},INTRO_MS);

let first=true;
F.onAuthStateChanged(auth,async u=>{
 if(flow)return;
 if(u){
  let ok=null;
  if(uid!==u.uid&&!(half&&half.uid===u.uid)){try{ok=await loadAccount(u)}catch(e){}}
  if(flow)return;
  if(ok===false&&!acct&&!half){half=u;$('rName').value=u.displayName||''}
  if(ok&&await expired(u)){signedOut();first=false;return}
  if(ok){people();poll();$('nName').value=acct.name;if(first&&view==='eserler'&&isAdmin())go('ana')}
 }else if(acct||half)signedOut();
 first=false;route();kiosk();useScan();
});
}
