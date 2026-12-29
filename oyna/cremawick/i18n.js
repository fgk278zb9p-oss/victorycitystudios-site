// Two languages. Turkish is the source text; EN holds the English for each piece.
// Default: Turkish on Turkish phones, English everywhere else. Settings can override it.
const EN = {
'Normal süt':'Regular milk','Laktozsuz süt':'Lactose-free milk','Süt köpüğü':'Milk foam','Sıcak su':'Hot water','Çikolata':'Chocolate','Karamel':'Caramel','Buz':'Ice','Karton bardak':'Paper cup',
'Espresso bardağı':'Espresso cup','Sıcak · küçük':'Hot · small','Sıcak · orta':'Hot · medium','Sıcak · büyük':'Hot · large','Soğuk · orta':'Cold · medium','Soğuk · büyük':'Cold · large','Kapak':'Lid',
'Buz makinesi':'Ice machine','ARIZALI':'BROKEN','bakıma ':'service in ',' gün':' days','Gün ':'Day ','Müşteri: ':'Customers: ','Günü başlat':'Start the day','Gün sonu hesabı':'End of day','Sonraki gün →':'Next day →',
'GÜN ':'DAY ',' · YENİ KAHVE':' · NEW COFFEE','İlk kez hazırlarken tarif yanında kalacak. İlk doğru servisten sonra yalnızca ipucundan bakabilirsin.':'The recipe stays beside you the first time. After your first correct serve, you can only see it through a hint.','Barı aç →':'Open the bar →',
'İki arkadaş geldi. Baloncuğa dokunarak servis edeceğin kişiyi seç.':'Two friends are here. Tap the bubble to choose who to serve.','Yeni müşteri geldi. Önce karton bardağa dokun.':'A new customer is here. Tap the paper cups first.',
'✓ Teslim edildi':'✓ Served','Öğrenme · süresiz':'Learning · no timer',' sn':' s','Birlikte geldik ☺':'We came together ☺','Merhaba!':'Hello!',' için hazırlanıyor. Eldeki bardak korunur.':' is next. You keep the cup in your hand.',
'İlk hazırlama · ':'First time · ',' → Kapak':' → Lid','Boş':'Empty',' · Kapak ✓':' · Lid ✓','Önce bardak standına dokun':'Tap the cup stand first','Önce eldeki bardağı servis et veya at.':'Serve or discard the cup in your hand first.',
'Bardak seç':'Choose a cup','Sipariş: ':'Order: ',' adet':' pcs',' önüne geldi. Altında tepsi yok.':' is ready in front of you.','Önce bardak seç.':'Choose a cup first.',' bitti. Laptop marketini aç.':' has run out. Open the market on the laptop.',
'Soğuk bardağa sleeve takılmaz.':'Cold cups don’t take a sleeve.','Önce bardak standından uygun boy seç.':'Choose the right size from the cup stand first.','Kapak kapalı. Servis et veya yeni bardak hazırla.':'The lid is on. Serve it or start a new cup.','Bardak doldu.':'The cup is full.',
'Makine arızalı. Laptop → Haftalık bakım bölümünden bakım yaptır.':'The machine is broken. Repair it under Laptop → Weekly service.',' bitti. Laptop → Market.':' has run out. Laptop → Market.','Bu malzeme ileride açılacak.':'This ingredient unlocks later.',' bardağa eklendi.':' added to the cup.',
'Kullanılmış bardak ve malzemeler atıldı.':'The cup and its contents were thrown away.','Yanlış servis: tarif, boy, sıcak/soğuk bardak, kapak ve sleeve kontrol et. −0,6 puan.':'Wrong order: check the recipe, size, hot/cold cup, lid and sleeve. −0.6 rating.',': Teşekkürler! +':': Thank you! +',' · +0,2 puan':' · +0.2 rating',
' beklemekten vazgeçti. −0,4 puan.':' got tired of waiting. −0.4 rating.','Temizlikçi bir masayı temizledi.':'The cleaner wiped a table.','İpucu · ':'Hints · ','Bir kullanım, seçili siparişin tarifini gösterir. Öğrenme sırasında ücretsiz görünen ilk tarif hakkını tüketmez.':'One hint shows the recipe of the selected order. The free recipe you see while learning doesn’t use a hint.',
'Sipariş':'Order',' tarifini göster · 1 hak':' recipe · use 1 hint','İpucu hakkın bitti.':'You have no hints left.','Reklam izle · 2 hakkı yenile':'Watch an ad · refill 2 hints','Reklam izle · 2 hak yenile':'Watch an ad · refill 2 hints','Kalan ipucu: ':'Hints left: ','Bara dön':'Back to the bar',
'Kafe bilgisayarı':'Café computer','Market · Stok al':'Market · Buy stock','Personel · Temizlikçi':'Staff · Cleaner','Haftalık ekipman bakımı':'Weekly equipment service','Reklam izle · 10 $ kazan':'Watch an ad · Earn $10','Mağazam · Duvar ve tavan':'My café · Walls and ceiling','Puan: ':'Rating: ','/10 · Kirli masa: ':'/10 · Dirty tables: ',
'Personel':'Staff','Temizlikçi: günlük 3 $. İşe alındığında gün sonunda ücret kesilir; masaları oyun sırasında düzenli temizler.':'Cleaner: $3 a day, paid when the day ends. Keeps wiping the tables while you work.','Kirli masa: ':'Dirty tables: ','Temizlikçiyi işten çıkar':'Let the cleaner go','Temizlikçi işe al · Günlük 3 $':'Hire a cleaner · $3 a day','Temizlikçi yoksa kirli masalar birikir; talep azalır.':'Without a cleaner, dirty tables pile up and fewer customers come.',
'Haftalık bakım':'Weekly service','Her makineye 7 günde bir bakım gerekir. Süre aşılırsa makine çalışmaz.':'Each machine needs a service every 7 days. After that it stops working.','Espresso makinesi':'Espresso machine',' gün kaldı':' days left','Reklam izle · Ücretsiz onar':'Watch an ad · Free repair','Bakım / Onarım · 5 $':'Service / Repair · $5',
'Para kazan':'Earn money','Kısa bir reklam izle, kasana 10 $ eklensin.':'Watch a short ad and $10 goes into your till.','Bakiye: ':'Balance: ','Adaçayı':'Sage','Krem':'Cream','Yeşil':'Green','Bordo':'Burgundy','Antrasit':'Anthracite','Ceviz':'Walnut','Fildişi':'Ivory','Koyu yeşil':'Dark green',
'Mağazam':'My café','Duvar rengi değişimi: ':'New wall colour: ',' · Bakiye: ':' · Balance: ','Reklam indirimi hazır. Bir duvar değişiminde kullanılır.':'Your ad discount is ready. It applies to one wall change.','Reklam izle · Duvar rengini 20 $ yap':'Watch an ad · Wall colour for $20','Duvar rengi · ':'Wall colour · ','Tavan rengi · Ücretsiz':'Ceiling colour · Free',
'Yetersiz bakiye. Duvar rengi için ':'Not enough money. A wall colour costs ',' $ gerekiyor.':' $.','Stoklar porsiyon/adet cinsindendir. Bakiye: ':'Stock is counted in portions or pieces. Balance: ','Stok: ':'Stock: ',' · Paket: ':' · Pack: ',' $ · Al':' $ · Buy',' stoğu yenilendi.':' restocked.',
'Kahve satışları (':'Coffee sales (','Reklam geliri':'Ad income','Market alımları':'Market purchases','Günlük kira ':'Daily rent ','(kapanışta)':'(at closing)','Faturalar ':'Bills ','Personel ücreti':'Staff wages','Net nakit akışı':'Net cash flow','Günlük gelir / gider':'Daily income / expenses','Bakiyen: ':'Your balance: ',
' $. Günlük kira 6 $, faturalar 1,75 $. Gün kapanırken kesilir.':' $. Rent $6 and bills $1.75 are paid when the day closes.','Stok giderleri satın alındığı gün kaydedilir. Gün sonu ek para ödülü yoktur.':'Stock is recorded on the day you buy it. There is no extra end-of-day bonus.',' $ net nakit akışı':' $ net cash flow',
'Ayarlar':'Settings','Kafen: ':'Your café: ','Mağaza adını düzenle':'Edit café name','Reklam gizliliği':'Ad privacy','İlerleme bu cihazda otomatik kaydedilir.':'Progress is saved automatically on this device.','Kafene hoş geldin.':'Welcome to your café.','Kapıları açmadan önce kafene bir isim ver.':'Give your café a name before you open the doors.','Yeni ismini aşağıya yaz.':'Type the new name below.',
'Kafe adı':'Café name','Kafenin adı':'Name of your café','Kafeyi aç →':'Open the café →','İsmi kaydet':'Save name','Kafenin adı: ':'Café name: ','GÜN KAPANDI':'DAY CLOSED','Kasayı kontrol edelim.':'Let’s check the till.','Kira ve faturalar kesildi. Bakiye: ':'Rent and bills are paid. Balance: ','Oyun duraklatıldı.':'Game paused.','Bar tekrar açık.':'The bar is open again.',
'Reklam yükleniyor…':'Loading the ad…','Makine onarıldı.':'Machine repaired.','Şu anda reklam hazır değil. Biraz sonra tekrar deneyebilirsin.':'No ad is ready right now. Try again in a moment.','Gizlilik seçenekleri şu anda açılamıyor.':'Privacy options can’t be opened right now.',
// 3D labels
'ÇEKİRDEK':'BEANS','NORMAL SÜT':'REGULAR MILK','LAKTOZSUZ':'LACTOSE-FREE','KÖPÜK':'MILK FOAM','SICAK SU MUSLUĞU':'HOT WATER','ÇİKOLATA':'CHOCOLATE','KARAMEL':'CARAMEL','BARDAK':'CUPS','BUZ MAKİNESİ':'ICE MACHINE','BİLGİSAYAR':'COMPUTER','KAPAK':'LID','KAFE YÖNETİMİ':'CAFÉ OFFICE','FİLTRE':'FILTER',
'Aç':'Open','Ekle':'Add','Bırak':'Leave','Market ve kafe yönetimi':'Market and café office',' doz çekirdek':' doses of beans','Sıcak veya soğuk bardak seç':'Choose a hot or cold cup','adet':'pcs','doz':'doses',
// opening and page
'Makineler kontrol ediliyor…':'Checking the machines…','Çekirdekler öğütülüyor…':'Grinding the beans…','Süt köpürtülüyor…':'Frothing the milk…','Bardaklar diziliyor…':'Stacking the cups…','Kapılar açılıyor…':'Opening the doors…','Oyna':'Play','Bu bir':'An','eseridir':'creation',
'Telefonunu yatay çevir ↻':'Turn your phone sideways ↻','Barın arkasında seni bekliyoruz.':'We’re waiting for you behind the bar.','Tarif':'Recipe','Bardağı at':'Discard','Servis et →':'Serve →','Önce karton bardak al':'Take a paper cup first','Ürüne dokun, bardağa eklensin. Barı gezmek için ekranı sürükle.':'Tap a product to add it to the cup. Drag to look around the bar.','Gelir ve gider':'Income and expenses','Kafe çalışma alanı':'Café work area'
};
const LANG = (() => {
  let saved = null; try { saved = localStorage.getItem('cremawick-lang'); } catch {}
  return saved === 'tr' || saved === 'en' ? saved : /^tr\b/i.test(navigator.language || '') ? 'tr' : 'en';
})();
/* Bilgisayar: reklam kapalıyken düğmelerde "Reklam izle" yazmaz. */
const REKLAMSIZ = {
'Kısa bir reklam izle, kasana 10 $ eklensin.': ['Düğmeye bas, kasana 10 $ eklensin. 5 dakikada bir alabilirsin.', 'Press the button and $10 goes into your till. Once every 5 minutes.'],
'Reklam geliri': ['Ek gelir', 'Extra income'],
'Reklam indirimi hazır. Bir duvar değişiminde kullanılır.': ['İndirimin hazır. Bir duvar değişiminde kullanılır.', 'Your discount is ready. It applies to one wall change.']
};
const L = s => {
  if (!VCS.reklam && REKLAMSIZ[s]) return REKLAMSIZ[s][LANG === 'tr' ? 0 : 1];
  const t = LANG === 'tr' ? s : EN[s] ?? s;
  if (VCS.reklam || !/^(Reklam izle|Watch an ad) · /.test(t)) return t;
  const k = t.replace(/^[^·]*· /, ''); return k[0].toUpperCase() + k.slice(1);
};
function setLanguage(lang) { try { localStorage.setItem('cremawick-lang', lang); } catch {} location.reload(); }
document.documentElement.lang = LANG;
// The page's own fixed texts.
if (LANG !== 'tr') document.addEventListener('DOMContentLoaded', () => {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const n = walk.currentNode, k = n.data.trim(); if (EN[k]) n.data = n.data.replace(k, EN[k]); }
  document.querySelectorAll('[aria-label]').forEach(e => e.setAttribute('aria-label', L(e.getAttribute('aria-label'))));
});
