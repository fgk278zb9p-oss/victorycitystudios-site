'use strict';
{
/* ---------- Ayarlanacak bilgiler ---------- */
const APP_VERSION='1.2';
const INTRO_MS=(()=>{try{if(sessionStorage.getItem('vcs-acilis'))return 0;sessionStorage.setItem('vcs-acilis','1')}catch(e){}return 2000})();               /* açılıştaki logo süresi */
const MIN_AGE=15;                  /* hesap açma yaşı */
const POLL_MS=10000;               /* vardiyaları kaç ms'de bir yenile */
const ADMIN_EMAILS=['selcukekrem1907@icloud.com'];   /* firebase/firestore.rules ile aynı olmalı */
/* Eserler. url varsa yayında, yoksa "Çok yakında". Uygulamadaki "Eser bağlantıları" ekranı buradaki url'nin yerine geçer.
   art: karttaki çizim (yalnız yayındakilerde görünür) */
const ART_DEFAULT='<rect width="350" height="250" fill="#5b4fc7"/><circle cx="264" cy="82" r="96" fill="#7a6ee6"/><path d="M0 190c90-30 210 10 350-24v84H0z" fill="#3d329b"/>';
const WORKS=[
 {id:'vcs',name:'VCS',desc:'Tüm eserler tek uygulamada',url:'https://apps.apple.com/app/id6848907354',
  art:'<rect width="350" height="250" fill="#e8344f"/><circle cx="264" cy="84" r="94" fill="#ff6b78"/><path d="M0 196V120h34v-22h40v40h26V78h46v62h30v-34h38v44h34v-26h40v36h62v36z" fill="#a81536"/><path d="M112 92h9v11h-9zM128 92h9v11h-9zM112 114h9v11h-9zM46 112h8v10h-8zM60 128h8v10h-8zM186 120h8v10h-8zM200 136h8v10h-8z" fill="#ffd566"/><path d="M0 176c100-14 230 8 350-10v84H0z" fill="#7a0c28"/>'},
 {id:'oilbaron',name:'Oil Baron',desc:'Petrol imparatorluğunu kur',url:'https://apps.apple.com/app/id6838953052',
  art:'<rect width="350" height="250" fill="#ffb928"/><circle cx="264" cy="84" r="88" fill="#ffd566"/><path d="M0 192c70-34 120-22 180-8s110 10 170-14v80H0z" fill="#d9731a"/><path d="M128 188l30-122h12l30 122h-9l-8-32h-38l-8 32zm20-46h32l-5-22h-22zm8-34h16l-6-26h-4z" fill="#6b3410"/><path d="M0 214c90-22 200-4 350-22v58H0z" fill="#8f430f"/>'},
 {id:'pixelshop',name:'Pixel Shop',desc:'Bilgisayar mağazanı büyüt',url:'https://apps.apple.com/app/id6851882480',
  art:'<rect width="350" height="250" fill="#2f6df6"/><circle cx="264" cy="84" r="96" fill="#4f86ff"/><path d="M26 74h150v20H26zM26 126h150v12H26z" fill="#1c4bc0"/><path d="M36 38h34v36H36zM82 48h24v26H82zM118 32h44v42h-44zM40 100h52v26H40zM106 104h22v22h-22zM140 98h28v28h-28z" fill="#7ff0d0"/><path d="M0 176h350v74H0z" fill="#1a43ad"/>'},
 {id:'deserted',name:'Deserted Island',desc:'Issız adada hayatta kal',url:'https://apps.apple.com/app/id6852605950',
  art:'<rect width="350" height="250" fill="#ff9a5c"/><rect width="350" height="70" fill="#f47c57"/><circle cx="264" cy="84" r="92" fill="#ffc27d"/><path d="M0 150h350v100H0z" fill="#1f7a86"/><path d="M214 158h100v5H214zM228 170h72v5h-72zM20 162h46v4H20z" fill="#ffc27d" opacity=".7"/><path d="M10 192c36-34 84-44 128-32 30 8 48 20 66 34z" fill="#f2d59a"/><path d="M98 164c2-34 8-62 22-88l8 4c-12 26-17 52-18 84z" fill="#6b3f1f"/><path d="M124 78c-22-16-46-14-62 6 20-6 40-4 62-6zM124 78c-10-26-32-36-56-28 22 4 40 12 56 28zM124 78c6-26 28-38 54-30-22 4-40 12-54 30zM124 78c24-12 48-6 60 16-18-10-38-12-60-16zM124 78c14 8 22 24 18 44-6-16-12-30-18-44z" fill="#1d6b4a"/><path d="M0 184c70-10 200 8 350-8v74H0z" fill="#12505f"/>'},
 {id:'elcuid',name:'Elcuid',desc:'Arapça öğren'},
 {id:'elvoce',name:'Elvoce',desc:'İngilizce ve İtalyanca öğren'},
 {id:'cremawick',name:'Cremawick',desc:'Kahve dükkânını işlet'}
];
const KIOSK_EMAIL='contact@victorycitistudios.com';   /* işyerindeki QR ekranı; kurallardakiyle aynı olmalı */
const FIREBASE_CONFIG={apiKey:'AIzaSyA-5MM0OHr2seYhJK6W_2TaYavdP7_8jBo',authDomain:'vcs-app-268a5.firebaseapp.com',projectId:'vcs-app-268a5',storageBucket:'vcs-app-268a5.firebasestorage.app',messagingSenderId:'338984107942',appId:'1:338984107942:web:578b038e65afa397cd9967'};

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ---------- Dil ----------
   Kaynak dil Türkçe. EN'de karşılığı olan her metin İngilizcede onunla gösterilir. {0}, {1}: değişken yerleri. */
const EN={
 'Eserler':'Works','Aktivasyon':'Check-in','Ana sayfa':'Home','Onaylar':'Approvals','Ayarlar':'Settings','Apple ile giriş tamamlanamadı. Biraz sonra tekrar dene.':'Sign in with Apple could not be completed. Try again in a moment.','Bize yaz':'Contact us','Hesap':'Account','Ana menü':'Main menu','Geri':'Back',
 'Çalışanlar':'Staff','Kullanıcılar':'Users','Eser bağlantıları':'Work links','Kullanım koşulları':'Terms of Use','Gizlilik metni':'Privacy Notice',
 'Çok yakında':'Coming soon','Tüm eserler tek uygulamada':'All our works in one app','İndir':'Get','Petrol imparatorluğunu kur':'Build your oil empire','Bilgisayar mağazanı büyüt':'Grow your computer store','Arapça öğren':'Learn Arabic','İngilizce ve İtalyanca öğren':'Learn English and Italian','Kahve dükkânını işlet':'Run your coffee shop','Issız adada hayatta kal':'Survive on a desert island',
 /* QR */
 'QR kodu okut':'Scan QR code','Bu, işyerindeki vardiya kodu değil.':'This is not the shift code at your workplace.','Kamera izni kapalı. iPhone Ayarlar > VCS > Kamera bölümünden aç, sonra tekrar dene.':'Camera access is off. Turn it on in iPhone Settings > VCS > Camera, then try again.','İşe geldiğinde ekrandaki QR kodu okut.':'Scan the QR code on the screen when you arrive at work.',
 'Vardiya kodu':'Shift code','Vardiya girişi ve çıkışı':'Shift check-in and check-out','Girişte ve çıkışta bu kodu telefonunun kamerasıyla okut.':'Scan this code with your phone camera when you arrive and when you leave.','Önce giriş yap, sonra QR kodu yeniden okut.':'Log in first, then scan the QR code again.','Önce e-postanı doğrula, sonra QR kodu yeniden okut.':'Verify your email first, then scan the QR code again.','Bu hesap çalışan listesinde değil. Yöneticiye haber ver.':'This account is not on the staff list. Tell the administrator.','Vardiyan az önce başladı. Çıkarken QR kodu yeniden okut.':'Your shift has just started. Scan the QR code again when you leave.','Vardiyan az önce bitti.':'Your shift has just ended.','Bitirme isteğin yöneticide bekliyor.':'Your request to end is waiting for the administrator.','Çıkışın kaydedildi. İyi dinlenmeler.':'You are checked out. Have a good rest.','Girişin kaydedildi. Kolay gelsin.':'You are checked in. Have a good shift.','Kodun süresi dolmuş olabilir. QR kodu yeniden okut. Yine olmazsa telefonunun saatini otomatiğe al.':'The code may have expired. Scan the QR code again. If it still fails, set your phone time to automatic.','Kod hazırlanamadı. Bu cihazın saatini otomatiğe al.':'The code could not be prepared. Set this device time to automatic.','Beklemek istemezsen isteği geri al ve QR kodu okut.':'If you do not want to wait, withdraw the request and scan the QR code.','Çıkarken işyerindeki QR kodu yeniden okut.':'Scan the QR code at the workplace again when you leave.','İşe geldiğinde ekrandaki QR kodu telefonunun kamerasıyla okut.':'When you arrive at work, scan the QR code on the screen with your phone camera.','Konumun yalnızca QR kodu okuttuğunda, bir kez gönderilir.':'Your location is sent only once, when you scan the QR code.','Giriş konumu':'Check-in location','Çıkış konumu':'Check-out location',
 /* vardiya */
 'Hazır mısın?':'Ready?','Son vardiyan {0} sürdü.':'Your last shift was {0}.',
 
 'Onay bekleniyor':'Waiting for approval','İsteğin {0} saatinde yöneticiye gitti.':'Your request was sent to the administrator at {0}.','İsteği geri al':'Cancel request',
 'Vardiyadasın':'You are on shift','Başlangıç: {0}':'Started: {0}','Vardiyayı bitir':'End shift',
 'Bitiş onayı bekleniyor':'Waiting to end','Bitirme isteğin {0} saatinde gitti.':'Your request to end was sent at {0}.','Süren durdu. Yönetici onaylayınca vardiyan kapanır.':'Your time has stopped. The shift closes when the administrator approves.','Konum alınıyor…':'Getting location…',
 'Konum izni kapalı. Tarayıcının adres çubuğundaki simgeden bu siteye konum izni ver, sonra tekrar dene.':'Location access is off. Allow location for this site from the icon in your browser\'s address bar, then try again.','Konumun bulunamadı. Açık bir yere geçip tekrar dene.':'Your location could not be found. Move to an open area and try again.',
 '{0} sa {1} dk':'{0} h {1} min','{0} dk':'{0} min',
 /* yönetici */
 '{0} kişi vardiyada':'{0} on shift','Vardiyada kimse yok':'No one is on shift','Başlangıç onayını bekliyor':'Waiting for start approval','{0} saatinde başladı':'Started at {0}','Bitiş onayını bekliyor':'Waiting for end approval','Son vardiya: {0}':'Last shift: {0}','Vardiyada değil':'Not on shift','Bitir':'End','Emin misin?':'Sure?',
 'Henüz çalışan yok. Ayarlar > Çalışanlar bölümünden ekleyebilirsin.':'No staff yet. You can add them under Settings > Staff.','Bekleyen istek yok.':'No pending requests.','Vardiya başlatmak istiyor · {0}':'Wants to start a shift · {0}','Vardiyayı bitirmek istiyor · {0} · {1}':'Wants to end the shift · {0} · {1}','Reddet':'Decline','Onayla':'Approve','Haritada aç':'Open in Maps','{0} için konumu haritada aç':'Open the location of {0} in Maps',
 'Vardiyalar alınamadı.':'Shifts could not be loaded.',
 /* ayarlar ve hesap */
 'Giriş yap':'Log in','Dil':'Language','Tema':'Theme','Gündüz':'Day','Gece':'Night','Sistem':'System','Yazı boyutu':'Text size','Normal':'Normal','Büyük':'Large','Sürüm':'Version','Geliştirici':'Developer',
 'Kullanıcı':'User','Çalışan':'Staff','Yönetici':'Administrator','{0} kişi':'{0}',
 'VCS hesabı':'VCS account','Çalışanlar vardiyasını bu hesapla başlatır.':'Staff start their shifts with this account.','Apple ile devam et':'Continue with Apple','Çalışansan Apple ekranında "E-postamı Paylaş"ı seç. Yoksa seni tanıyamayız.':'If you are staff, choose "Share My Email" on the Apple screen. Otherwise we cannot recognize you.','ya da e-posta ile':'or with email','Hesap işlemi':'Account action','Hesap oluştur':'Create account','E-posta':'Email','Şifre':'Password','Şifremi unuttum':'Forgot my password',
 'Ad soyad':'Full name','Kullanıcı adı':'Username','ör. gecekosucusu':'e.g. nightrunner','Doğum tarihi':'Date of birth','Yalnızca yaş kontrolü için, kaydedilmez.':'Only to check your age. Not saved.','En az 8 karakter':'At least 8 characters','Vazgeç':'Cancel',
 'Son bir adım':'One last step','Hesabını tamamlamak için birkaç bilgi gerekiyor.':'We need a few details to finish your account.','Hesabı tamamla':'Finish account',
 'Hesabım':'My account','Galeriden seç':'Choose photo','Fotoğraf çek':'Take photo','Fotoğrafı kaldır':'Remove photo','E-posta adresin henüz doğrulanmadı. Çalışan bölümleri doğrulayınca açılır.':'Your email is not verified yet. Staff sections open after you verify it.','E-posta gönder':'Send email','Doğruladım':'I verified it','Çıkış yap':'Log out','Hesabımı sil':'Delete my account','Evet, sil':'Yes, delete',
 'Hesabın, fotoğrafın ve vardiya bilgilerin kalıcı olarak silinecek. Onaylamak için şifreni yaz.':'Your account, photo and shift information will be permanently deleted. Enter your password to confirm.','Hesabın, fotoğrafın ve vardiya bilgilerin kalıcı olarak silinecek. Onaylamak için Apple ile yeniden giriş istenecek.':'Your account, photo and shift information will be permanently deleted. You will be asked to sign in with Apple again to confirm.',
 'Eklediğin kişi, bu e-postayla giriş yapıp adresini doğrulayınca Aktivasyon bölümünü görür.':'The person sees the Check-in section after logging in with this email and verifying it.','calisan@ornek.com':'staff@example.com','Ekle':'Add','Kaldır':'Remove','Henüz çalışan eklenmedi.':'No staff added yet.','{0} kayıtlı hesap':'Registered accounts: {0}',
 'Bir eser yayınlanınca App Store bağlantısını buraya yapıştır. "Çok yakında" yazısının yerine İndir düğmesi gelir.':'When a work is released, paste its App Store link here. The Get button replaces "Coming soon".','Kaydet':'Save','Kaydedildi.':'Saved.','{0}: bağlantı https://apps.apple.com/ ile başlamalı.':'{0}: the link must start with https://apps.apple.com/.',
 /* mesajlar */
 'Bu e-postayla zaten bir hesap var. Giriş yapmayı dene.':'An account with this email already exists. Try logging in.','E-posta ya da şifre hatalı.':'Incorrect email or password.','Geçerli bir e-posta yaz.':'Enter a valid email.','Şifre en az 8 karakter olmalı.':'Password must be at least 8 characters.','Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.':'Too many attempts. Wait a moment and try again.','İnternet bağlantısı yok. Bağlantını kontrol edip tekrar dene.':'No internet connection. Check your connection and try again.','Bu işlem için iznin yok.':'You do not have permission to do this.','Bir sorun oldu. Biraz sonra tekrar dene.':'Something went wrong. Try again in a moment.','Apple ile giriş henüz açılmadı. E-posta ile devam et.':'Sign in with Apple is not available yet. Continue with email.','Bu, hesabının sahibi olan Apple hesabı değil.':'This is not the Apple account that owns this VCS account.',
 'Bu e-postayla şifreli bir hesabın var. Şifrenle giriş yap, Apple hesabını ona bağlayalım.':'You already have an account with this email and a password. Log in with your password and we will link your Apple account.',
 'Lütfen bir fotoğraf seç.':'Please choose a photo.','Fotoğraf kaydedilemedi.':'The photo could not be saved.','Bu fotoğraf açılamadı. Başka bir fotoğraf dene.':'This photo could not be opened. Try another one.',
 'Adını yaz.':'Enter your name.','Kullanıcı adı 3-20 karakter olmalı: harf, rakam, nokta ya da alt çizgi.':'Username must be 3-20 characters: letters a-z, numbers, periods or underscores.','Doğum tarihini seç.':'Choose your date of birth.','Hesap açmak için en az {0} yaşında olmalısın. Eserleri hesapsız görebilirsin.':'You must be at least {0} to create an account. You can see our works without one.','Hesap oluşturmak için kullanım koşullarını ve gizlilik metnini kabul etmelisin.':'To create an account, you must accept the Terms of Use and the Privacy Notice.','Bu kullanıcı adı başka biri tarafından kullanılıyor. Başka bir ad seç.':'This username is taken. Choose another one.',
 'Şifreni yaz.':'Enter your password.','Önce e-posta adresini yaz, sonra "Şifremi unuttum"a dokun.':'Enter your email address first, then tap "Forgot my password".','Şifre yenileme bağlantısı e-postana gönderildi. Gelen kutunu ve gereksiz klasörünü kontrol et.':'A password reset link was sent to your email. Check your inbox and spam folder.',
 'E-posta {0} adresine gönderildi. Gelmezse gereksiz (spam) klasörüne bak.':'The email was sent to {0}. If it does not arrive, check your spam folder.','E-posta henüz doğrulanmamış görünüyor. E-postadaki bağlantıya dokunduktan sonra tekrar dene.':'Your email does not appear to be verified yet. Tap the link in the email, then try again.','Bu e-posta zaten listede.':'This email is already on the list.'
};
let lang=store.get('vcs-lang',null);
if(lang!=='tr'&&lang!=='en')lang=/^tr\b/i.test(navigator.language||'')?'tr':'en';
const T=(s,...a)=>(lang==='en'&&Object.hasOwn(EN,s)?EN[s]:s).replace(/\{(\d)\}/g,(_,i)=>a[i]);
const loc=()=>lang==='en'?'en-US':'tr-TR';
const fixed=[];
{
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let n;n=w.nextNode();){const s=n.data.trim();if(Object.hasOwn(EN,s)&&!n.parentElement.closest('script,style,[data-l]'))fixed.push([s,t=>{n.data=n.data.replace(n.data.trim(),()=>t)}])}
 document.querySelectorAll('[aria-label],[placeholder]').forEach(el=>['aria-label','placeholder'].forEach(k=>{const s=el.getAttribute(k);if(s&&Object.hasOwn(EN,s))fixed.push([s,t=>el.setAttribute(k,t)])}));
}
function applyLang(){
 document.documentElement.lang=lang;
 fixed.forEach(([s,put])=>put(T(s)));
 document.querySelectorAll('[data-l]').forEach(el=>{el.hidden=el.dataset.l!==lang});
 press('langSeg',lang);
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
if(isNative)native('info').then(r=>{appleOn=!!(r&&r.apple);render()}).catch(()=>{});

/* ---------- Görünüm ---------- */
const root=document.documentElement,darkMq=matchMedia('(prefers-color-scheme: dark)');
function applyLook(){
 const t=store.get('vcs-look','light'),d=t==='dark'||(t==='system'&&darkMq.matches);
 root.dataset.look=d?'dark':'light';root.dataset.size=store.get('vcs-size','normal');
 press('themeSeg',t);press('sizeSeg',root.dataset.size);
 if(isNative&&!$('intro'))cap.nativePromise('StatusBar','setStyle',{style:d?'DARK':'LIGHT'}).catch(()=>{});
}
darkMq.addEventListener('change',applyLook);

/* ---------- Zaman ---------- */
const hm=t=>new Date(t).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
const p2=n=>String(n).padStart(2,'0');
const clockTxt=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/3600)+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60)};
const shortTxt=ms=>{const m=Math.max(0,Math.floor(ms/60000));return Math.floor(m/60)+':'+p2(m%60)};
const durTxt=ms=>{const m=Math.max(0,Math.floor(ms/60000)),h=Math.floor(m/60);return h?T('{0} sa {1} dk',h,m%60):T('{0} dk',m)};
const worked=s=>(s.endAt||Date.now())-s.startAt;

/* ---------- Eserler ---------- */
let links=store.get('vcs-links',{});
const goodUrl=u=>/^https:\/\/apps\.apple\.com\/\S+$/.test(u||'');
const urlOf=w=>goodUrl(links[w.id])?links[w.id]:w.url||'';
function renderWorks(){
 const live=WORKS.filter(urlOf),soon=WORKS.filter(w=>!urlOf(w));
 $('live').innerHTML=live.map(w=>`<article class="work"><svg class="art" viewBox="0 0 350 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${w.art||ART_DEFAULT}</svg><img src="img/${w.id}.webp" alt=""><div class="cap"><div><h2>${esc(w.name)}</h2><p>${esc(T(w.desc))}</p></div><a class="get g" href="${esc(urlOf(w))}" target="_blank" rel="noopener" aria-label="${esc(w.name)}: ${T('İndir')}">${T('İndir')}</a></div></article>`).join('');
 $('soonT').hidden=!soon.length;
 $('soon').innerHTML=soon.map(w=>`<article><img src="img/${w.id}.webp" alt=""><div><h2>${esc(w.name)}</h2><p>${esc(T(w.desc))}</p></div><b>${T('Çok yakında')}</b></article>`).join('');
}

/* ---------- Sunucu ---------- */
const F=window.VCSFB,fbApp=F.initializeApp(FIREBASE_CONFIG);
const auth=F.initializeAuth(fbApp,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]});
const db=F.getFirestore(fbApp),D=(...p)=>F.doc(db,...p);
let acct=null,uid=null,isStaff=false,half=null,flow=false;   /* half: girişi var, bilgileri yok; flow: giriş işlemi sürüyor */
let staff=[],profs=[],shifts=[],mine=null,adminErr='',netErr='';
let pendingApple=false;
const verified=()=>!!(auth.currentUser&&auth.currentUser.emailVerified);
const isAdmin=()=>!!acct&&verified()&&ADMIN_EMAILS.includes(acct.email);
/* QR ekranı yalnız bilgisayarda, sitede; telefonda ve uygulamada bu hesap da normal görünür */
const deskMq=matchMedia('(hover:hover) and (pointer:fine)');
const isKiosk=()=>!isNative&&deskMq.matches&&!!acct&&verified()&&acct.email===KIOSK_EMAIL;
const onStaff=()=>!!acct&&!isAdmin()&&!isKiosk()&&isStaff&&verified();
const roleName=()=>isAdmin()?'Yönetici':onStaff()?'Çalışan':'Kullanıcı';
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
const keep=()=>{if(uid)store.set(cacheKey(),{acct,isStaff})};
/* true: hesap hazır; false: girişi var ama bilgileri yok */
async function loadAccount(u){
 if(!u.emailVerified){try{await u.reload();if(verified())await auth.currentUser.getIdToken(true)}catch(e){}}
 let a,p;
 try{[a,p]=await Promise.all([F.getDoc(D('users',u.uid)),F.getDoc(D('profiles',u.uid))])}
 catch(e){const c=store.get('vcs-acct-'+u.uid,null);if(!c)throw e;uid=u.uid;acct=c.acct;isStaff=c.isStaff;return true}
 if(!a.exists())return false;
 const d=a.data();
 if(d.ach||d.days)F.updateDoc(D('users',u.uid),{ach:F.deleteField(),days:F.deleteField()}).catch(()=>{});   /* 1.0'dan kalan başarımlar */
 acct={name:d.name,username:d.username,email:(u.email||d.email||'').toLowerCase()};
 const ph=p.exists()&&p.data().photo;if(ph)acct.photo=ph;
 uid=u.uid;half=null;
 await checkStaff();keep();return true;
}
async function checkStaff(){try{isStaff=(await F.getDoc(D('staff',acct.email))).exists()}catch(e){isStaff=false}}
async function loadLinks(){
 try{const d=await F.getDoc(D('config','links'));if(d.exists()){links=d.data();store.set('vcs-links',links);renderWorks()}}catch(e){}
}
async function loadPeople(){
 try{
  const [s,p]=await Promise.all([F.getDocs(F.collection(db,'staff')),F.getDocs(F.collection(db,'profiles'))]);
  staff=s.docs.map(d=>({email:d.id,name:d.data().name||''})).sort((a,b)=>(a.name||a.email).localeCompare(b.name||b.email,loc()));
  profs=p.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.username).sort((a,b)=>a.username.localeCompare(b.username));
 }catch(e){}
 render();
}
let polling=false;
async function poll(){
 if(polling||document.visibilityState!=='visible'||!acct)return;
 polling=true;const who=uid;
 try{
  if(isAdmin()){const r=await F.getDocs(F.collection(db,'shifts'));if(who===uid){shifts=r.docs.map(d=>({id:d.id,...d.data()}));adminErr=''}}
  else if(onStaff()){const r=await F.getDoc(D('shifts',uid));if(who===uid){mine=r.exists()?r.data():null;netErr=''}}
 }catch(e){const m=T('Vardiyalar alınamadı.')+' '+fbErr(e);if(isAdmin())adminErr=m;else netErr=m}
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
const SUB=['hesap','calisanlar','kullanicilar','baglantilar','kosullar','gizlilik'];
const tabsNow=()=>isKiosk()?['qr']:isAdmin()?['ana',...(waiting().length?['onaylar']:[]),'eserler','ayarlar']:onStaff()?['eserler','vardiya','ayarlar']:['eserler','ayarlar'];
const waiting=()=>shifts.filter(s=>s.state==='start'||s.state==='end').sort((a,b)=>(a.endAt||a.startAt)-(b.endAt||b.startAt));
const active=s=>s.state==='on'||s.state==='end';
const nameOf=s=>{const m=staff.find(x=>x.email===s.email);return m&&m.name||s.name||s.email};
/* Aynı içeriği yeniden çizme: dokunma ve animasyonlar bozulmasın */
const put=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}return false};

let view='eserler',backTo='ayarlar',tabKey='';
function render(){
 root.dataset.kiosk=isKiosk()?'1':'';
 const u=auth.currentUser,ids=tabsNow(),tab=SUB.includes(view)?'ayarlar':view,n=isAdmin()?waiting().length:0;
 /* sekmeler */
 if(tabKey!==ids.join()+lang){
  tabKey=ids.join()+lang;
  $('tabList').innerHTML=ids.map(k=>`<a href="#${k}" data-k="${k}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span>${T(LABEL[k])}</span>${k==='onaylar'?'<b class="bdg" hidden></b>':''}</a>`).join('');
  $('pill').style.width=100/ids.length+'%';
 }
 document.querySelectorAll('#tabs a').forEach(a=>a.dataset.k===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('pill').style.transform=`translateX(${Math.max(0,ids.indexOf(tab))*100}%)`;
 const bd=document.querySelector('.bdg');if(bd){bd.hidden=!n;bd.textContent=n}
 put($('meBtn'),acct&&photoOk(acct.photo)?`<img src="${acct.photo}" alt="">`:'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/></svg>');
 /* ayarlar */
 $('setAcc').textContent=acct?acct.name:T('Giriş yap');$('setRole').textContent=acct?T(roleName()):'';
 $('setAdmin').hidden=!isAdmin();$('setStaff').textContent=T('{0} kişi',staff.length);$('setUsers').textContent=profs.length;
 /* hesap */
 $('authBox').hidden=!!acct;$('profBox').hidden=!acct;
 if(acct){
  put($('pAv'),photoOk(acct.photo)?`<img src="${acct.photo}" alt="">`:esc(initials(acct.name,acct.username)));
  $('pName').textContent=acct.name;$('pUser').textContent='@'+acct.username;$('pMail').textContent=acct.email;$('pRole').textContent=T(roleName());
  $('phDel').hidden=!acct.photo;$('verNote').hidden=verified();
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
 if(isAdmin())renderAdmin();
 tick();sunPos();
}
function renderShift(){
 const s=mine,st=s?s.state:'';let t,d,sm,undo=false;
 if(st==='start'){t='Onay bekleniyor';d=T('İsteğin {0} saatinde yöneticiye gitti.',hm(s.startAt));sm='Beklemek istemezsen isteği geri al ve QR kodu okut.';undo=true}
 else if(st==='on'){t='Vardiyadasın';d=T('Başlangıç: {0}',hm(s.startAt));sm='Çıkarken işyerindeki QR kodu yeniden okut.'}
 else if(st==='end'){t='Bitiş onayı bekleniyor';d=T('Bitirme isteğin {0} saatinde gitti.',hm(s.endAt));sm='Süren durdu. Yönetici onaylayınca vardiyan kapanır.'}
 else{t='Hazır mısın?';d=st==='done'?T('Son vardiyan {0} sürdü.',durTxt(worked(s))):T(isNative?'İşe geldiğinde ekrandaki QR kodu okut.':'İşe geldiğinde ekrandaki QR kodu telefonunun kamerasıyla okut.');sm='Konumun yalnızca QR kodu okuttuğunda, bir kez gönderilir.'}
 if(sending)sm='Konum alınıyor…';
 $('shT').textContent=T(t);$('shD').textContent=d;$('shS').textContent=T(sm);
 $('shUndo').hidden=!undo;$('shScan').hidden=!isNative||sending||st==='end';
 $('shClock').hidden=!(st==='start'||active(s||{}));
 if(netErr&&!$('shE').textContent)$('shE').textContent=netErr;else if(!netErr&&$('shE')._net)$('shE').textContent='';
 $('shE')._net=!!netErr;
}
function renderAdmin(){
 $('anaE').textContent=$('onE').textContent=adminErr;
 /* ana sayfa: listedeki çalışanlar + listeden çıkmış ama vardiyası açık kalanlar */
 const rows=staff.map(m=>({m,s:shifts.find(x=>x.email===m.email)}));
 shifts.filter(s=>(active(s)||s.state==='start')&&!staff.some(m=>m.email===s.email)).forEach(s=>rows.push({m:{email:s.email,name:s.name},s}));
 const rank=r=>r.s?active(r.s)?0:r.s.state==='start'?1:2:2;
 rows.sort((a,b)=>rank(a)-rank(b));
 const on=rows.filter(r=>r.s&&active(r.s)).length;
 $('anaT').textContent=on?T('{0} kişi vardiyada',on):T('Vardiyada kimse yok');
 put($('team'),rows.length?rows.map(({m,s})=>{
  const a=s&&active(s),st=s?s.state:'',nm=m.name||s&&s.name||m.email;
  const note=st==='start'?T('Başlangıç onayını bekliyor'):st==='on'?T('{0} saatinde başladı',hm(s.startAt)):st==='end'?T('Bitiş onayını bekliyor'):st==='done'?T('Son vardiya: {0}',hm(s.startAt)+' – '+hm(s.endAt)+' ('+durTxt(worked(s))+')'):T('Vardiyada değil');
  const pin=(l,k)=>l&&typeof l.lat==='number'&&typeof l.lng==='number'?`<a class="pin" href="https://maps.apple.com/?ll=${l.lat},${l.lng}&amp;q=${encodeURIComponent(nm)}" target="_blank" rel="noopener">${T(k)}</a>`:'',pins=s?pin(s.startLoc,'Giriş konumu')+pin(s.endLoc,'Çıkış konumu'):'';
  return `<li>${avatar(nm,m.email,null,colorOf(m.email))}<div class="tx"><h2>${esc(nm)}</h2><p class="small">${esc(note)}</p>${pins}</div>${a?`<span class="tm" data-tm="${esc(s.id)}"></span>${st==='on'?`<span class="dot" aria-hidden="true"></span><button type="button" class="btn w sm" data-end="${esc(s.id)}">${T('Bitir')}</button>`:''}`:''}</li>`}).join(''):`<li><p>${T('Henüz çalışan yok. Ayarlar > Çalışanlar bölümünden ekleyebilirsin.')}</p></li>`);
 /* onaylar */
 const w=waiting();
 if(view==='onaylar'&&!w.length)go('ana');
 if(put($('reqs'),w.length?w.map(s=>{
  const end=s.state==='end',l=(end?s.endLoc:s.startLoc)||{},nm=nameOf(s),ok=typeof l.lat==='number'&&typeof l.lng==='number';
  const q=ok?`https://maps.apple.com/?ll=${l.lat},${l.lng}&q=${encodeURIComponent(nm)}`:'';
  return `<article class="panel g req">${ok?`<a class="map" href="${esc(q)}" target="_blank" rel="noopener" data-lat="${l.lat}" data-lng="${l.lng}" aria-label="${esc(T('{0} için konumu haritada aç',nm))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>${T('Haritada aç')}</a>`:''}<div class="tx"><h2>${esc(nm)}</h2><p class="small">${esc(end?T('Vardiyayı bitirmek istiyor · {0} · {1}',hm(s.endAt),durTxt(worked(s))):T('Vardiya başlatmak istiyor · {0}',hm(s.startAt)))}</p></div><div class="row"><button type="button" class="btn w" data-no="${esc(s.id)}">${T('Reddet')}</button><button type="button" class="btn" data-ok="${esc(s.id)}">${T(end?'Bitir':'Onayla')}</button></div></article>`}).join(''):`<p class="panel g">${T('Bekleyen istek yok.')}</p>`))drawMaps();
 put($('staffList'),staff.length?staff.map(m=>`<li>${avatar(m.name,m.email,null,colorOf(m.email))}<div class="tx"><h2>${esc(m.name||m.email)}</h2>${m.name?`<p class="small">${esc(m.email)}</p>`:''}</div><button type="button" class="btn w sm" data-rm="${esc(m.email)}">${T('Kaldır')}</button></li>`).join(''):`<li><p>${T('Henüz çalışan eklenmedi.')}</p></li>`);
 $('uCount').textContent=T('{0} kayıtlı hesap',profs.length);
 put($('userGrid'),profs.map(x=>`<li>${avatar('',x.username,x.photo,colorOf(x.username))}@${esc(x.username)}</li>`).join(''));
}
/* Harita görüntüsü iPhone'un kendi haritasından gelir */
function drawMaps(){
 if(!isNative)return;
 document.querySelectorAll('.map').forEach(a=>native('map',{lat:+a.dataset.lat,lng:+a.dataset.lng}).then(r=>{
  if(!r||!/^[A-Za-z0-9+/=]+$/.test(r.jpeg||''))return;
  a.innerHTML=`<img src="data:image/jpeg;base64,${r.jpeg}" alt=""><span>${T('Haritada aç')}</span>`;
 }).catch(()=>{}));
}
function tick(){
 if(mine&&!$('shClock').hidden)$('shClock').textContent=clockTxt(worked(mine));
 document.querySelectorAll('[data-tm]').forEach(e=>{const s=shifts.find(x=>x.id===e.dataset.tm);if(s)e.textContent=shortTxt(worked(s))});
}
function sunPos(){$('sun').dataset.at=view!=='vardiya'?'':!mine||mine.state==='done'||mine.state==='rejected'?'low':mine.state==='start'?'mid':'high'}

/* ---------- Vardiya: çalışan ---------- */
let sending=false;
async function where(){
 let r;
 if(isNative){
  try{r=await native('location')}catch(e){throw say(e&&e.code==='denied'?'Konum izni kapalı. Tarayıcının adres çubuğundaki simgeden bu siteye konum izni ver, sonra tekrar dene.':'Konumun bulunamadı. Açık bir yere geçip tekrar dene.')}
 }else r=await new Promise((ok,no)=>{
  if(!navigator.geolocation)return no(say('Konumun bulunamadı. Açık bir yere geçip tekrar dene.'));
  navigator.geolocation.getCurrentPosition(p=>ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy}),e=>no(say(e.code===1?'Konum izni kapalı. Tarayıcının adres çubuğundaki simgeden bu siteye konum izni ver, sonra tekrar dene.':'Konumun bulunamadı. Açık bir yere geçip tekrar dene.')),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
 });
 return {lat:+r.lat.toFixed(5),lng:+r.lng.toFixed(5),acc:Math.round(r.acc||0)};
}
/* QR okutma: ekrandaki kod siteyi #v=… ile açar. İlk okutma vardiyayı başlatır, sonraki bitirir. */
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
 go('vardiya');sending=true;$('shE').textContent='';render();
 try{
  const at=Date.now(),r=await F.getDoc(D('shifts',uid)),s=r.exists()?r.data():null;mine=s;
  if(s&&s.state==='on'&&at-s.startAt<AGAIN)throw say('Vardiyan az önce başladı. Çıkarken QR kodu yeniden okut.');
  if(s&&s.state==='done'&&at-s.endAt<AGAIN)throw say('Vardiyan az önce bitti.');
  if(s&&s.state==='end')throw say('Bitirme isteğin yöneticide bekliyor.');
  const l=await where();
  if(s&&s.state==='on'){await F.updateDoc(D('shifts',uid),{state:'done',endAt:at,endLoc:l,qr,endRejected:F.deleteField()});mine={...s,state:'done',endAt:at};toast(T('Çıkışın kaydedildi. İyi dinlenmeler.'))}
  else{const d={name:acct.name.slice(0,40),email:acct.email,state:'on',startAt:at,startLoc:l,qr};await F.setDoc(D('shifts',uid),d);mine=d;toast(T('Girişin kaydedildi. Kolay gelsin.'))}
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
const QR_MS=40000,QR_URL='https://victorycitistudios.com/#v=';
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
$('shUndo').addEventListener('click',()=>run($('shUndo'),$('shE'),async()=>{
 const r=await F.getDoc(D('shifts',uid));            /* bu arada onaylanmışsa silme */
 if(r.exists()&&r.data().state!=='start'){mine=r.data();return}
 await F.deleteDoc(D('shifts',uid));mine=null;
}).then(render));

/* ---------- Vardiya: yönetici ---------- */
const X=()=>F.deleteField();
async function decide(id,btn,yes){
 await run(btn,null,async()=>{
  try{
   const r=await F.getDoc(D('shifts',id));if(!r.exists())return;   /* istek geri alınmış olabilir */
   const s=r.data();let f;
   if(s.state==='start')f=yes?{state:'on'}:{state:'rejected',startLoc:X()};
   else if(s.state==='end')f=yes?{state:'done',startLoc:X(),endLoc:X(),endRejected:X()}:{state:'on',endAt:X(),endLoc:X(),endRejected:true};
   else if(s.state==='on'&&yes==='force')f={state:'done',endAt:Date.now(),endLoc:X(),endRejected:X()};
   else return;
   await F.updateDoc(D('shifts',id),f);adminErr='';
  }catch(e){adminErr=fbErr(e);render();throw e}
 });
 polling=false;await poll();
}
/* İki dokunuşla onay: önce "Emin misin?" */
function sure(b,fn){
 if(b.dataset.sure){delete b.dataset.sure;fn();return}
 const t=b.textContent;b.dataset.sure=1;b.textContent=T('Emin misin?');
 setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent=t}},4000);
}
$('reqs').addEventListener('click',e=>{const b=e.target.closest('[data-ok],[data-no]');if(b)decide(b.dataset.ok||b.dataset.no,b,!!b.dataset.ok)});
$('team').addEventListener('click',e=>{const b=e.target.closest('[data-end]');if(b)sure(b,()=>decide(b.dataset.end,b,'force'))});

/* ---------- Giriş ve kayıt ---------- */
function mode(login){$('logForm').hidden=!login;$('regForm').hidden=login;$('tabLog').setAttribute('aria-pressed',login);$('tabReg').setAttribute('aria-pressed',!login)}
$('tabLog').addEventListener('click',()=>mode(true));$('tabReg').addEventListener('click',()=>mode(false));
function clearForms(){['logForm','regForm'].forEach(f=>$(f).reset());document.querySelectorAll('#v-hesap .err').forEach(x=>{x.textContent=''});$('verMsg').textContent='';$('delBox').hidden=true;$('delPass').value=''}
function entered(){clearForms();store.set('vcs-last-id',acct.email);renderWorks();render();if(isAdmin())loadPeople();poll();kiosk(true);go(isKiosk()?'qr':isAdmin()?'ana':onStaff()?'vardiya':verified()?'eserler':'hesap')}
function signedOut(){acct=uid=mine=half=null;qrAt=0;qrCode='';$('qrBox').innerHTML='';isStaff=pendingApple=false;staff=[];profs=[];shifts=[];adminErr=netErr='';clearForms();$('lUser').value=store.get('vcs-last-id','')||'';mode(true);render()}
/* Bir giriş işlemi: bu sırada onAuthStateChanged araya girmesin */
async function during(fn){flow=true;try{return await fn()}finally{flow=false}}
async function opened(u,name){
 if(await loadAccount(u))entered();
 else{half=u;$('rName').value=name||'';render();go('hesap');scrollTop()}
}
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
 await auth.currentUser.getIdToken(true);await checkStaff();keep();render();if(isAdmin())loadPeople();poll();return true;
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
 await F.deleteDoc(D('shifts',u.uid)).catch(()=>{});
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
  try{await F.setDoc(D('profiles',uid),{username:acct.username,photo:data})}catch(e){return err(T('Fotoğraf kaydedilemedi.')+' '+fbErr(e))}
  acct.photo=data;keep();render();
 };
 img.onerror=()=>{URL.revokeObjectURL(url);err(T('Bu fotoğraf açılamadı. Başka bir fotoğraf dene.'))};
 img.src=url;
}
['phGal','phCam'].forEach(id=>$(id).addEventListener('change',e=>{pickPhoto(e.target.files[0]);e.target.value=''}));
$('phDel').addEventListener('click',()=>run($('phDel'),$('phErr'),async()=>{await F.setDoc(D('profiles',uid),{username:acct.username});delete acct.photo;keep();render()}));

/* ---------- Yönetim ---------- */
$('staffForm').addEventListener('submit',e=>{e.preventDefault();run($('sBtn'),$('sErr'),async()=>{
 const n=$('sName').value.trim(),v=$('sMail').value.trim().toLowerCase();
 if(!n)throw say('Adını yaz.');
 if(!mailOk(v))throw say('Geçerli bir e-posta yaz.');
 if(staff.some(x=>x.email===v))throw say('Bu e-posta zaten listede.');
 await F.setDoc(D('staff',v),{name:n,added:Date.now()});$('staffForm').reset();await loadPeople();
})});
$('staffList').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b)sure(b,()=>run(b,$('sErr'),async()=>{await F.deleteDoc(D('staff',b.dataset.rm));await loadPeople()}))});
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
seg('langSeg',v=>{if(v===lang)return;lang=v;store.set('vcs-lang',v);document.querySelectorAll('.err,#verMsg,#kMsg').forEach(x=>{x.textContent=''});applyLang();renderWorks();render()});

/* ---------- Gezinme ---------- */
const scrollTop=()=>{$('scr').scrollTop=0};
function go(v){if(location.hash==='#'+v)route();else location.hash=v}
function route(){
 if(takeScan()){useScan();return}
 let v=location.hash.slice(1);const ok=isKiosk()?['qr']:tabsNow().concat(SUB);
 if(!ok.includes(v)||(['calisanlar','kullanicilar','baglantilar'].includes(v)&&!isAdmin()))v=tabsNow()[0];
 if(v!==view){
  if(['kosullar','gizlilik'].includes(v))backTo=['hesap'].includes(view)?view:'ayarlar';
  else if(SUB.includes(v))backTo='ayarlar';
  view=v;scrollTop();
  if(v==='baglantilar')renderLinks();
  if(v==='kullanicilar'||v==='calisanlar')loadPeople();
  if(v==='vardiya'||v==='ana'||v==='onaylar')poll();
 }
 document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
 render();
}
addEventListener('hashchange',route);
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>go(backTo)));

/* ---------- Açılış ---------- */
$('setVer').textContent=APP_VERSION;if(!matchMedia('(pointer:coarse)').matches)document.querySelector('[for=phCam]').hidden=true;
applyLang();applyLook();renderWorks();mode(true);$('lUser').value=store.get('vcs-last-id','')||'';
takeScan();if(!['ayarlar','hesap','kosullar','gizlilik'].includes(location.hash.slice(1)))history.replaceState(null,'','#eserler');route();loadLinks();
if(!INTRO_MS)$('intro').remove();else setTimeout(()=>{const i=$('intro');i.classList.add('out');setTimeout(()=>{i.remove();applyLook()},460)},INTRO_MS);

let first=true;
F.onAuthStateChanged(auth,async u=>{
 if(flow)return;
 if(u){
  let ok=null;
  if(uid!==u.uid&&!(half&&half.uid===u.uid)){try{ok=await loadAccount(u)}catch(e){}}
  if(flow)return;
  if(ok===false&&!acct&&!half){half=u;$('rName').value=u.displayName||''}
  if(ok){if(isAdmin())loadPeople();poll();if(first&&view==='eserler'&&isAdmin())go('ana')}
 }else if(acct||half)signedOut();
 first=false;route();kiosk();useScan();
});
}
