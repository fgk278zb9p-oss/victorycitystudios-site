/* Victory City Studios: bilgisayar oyunlarının ortak reklam katmanı.
   Google onayı gelince REKLAM=true yapılır; reklam yalnız victorycitistudios.com'da açılan oyunda çalışır.
   Reklam kapalıyken ödül doğrudan verilir. */
window.VCS=(()=>{const REKLAM=false,ID='ca-pub-1215151659987854',on=REKLAM&&/(^|\.)victorycitistudios\.com$/.test(location.hostname);
if(on){const s=document.createElement('script');s.async=true;s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ID;s.crossOrigin='anonymous';document.head.append(s);window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=o=>adsbygoogle.push(o);adConfig({preloadAdBreaks:'on',sound:'on'})}
return{reklam:on,odul(ad,ver,yok){if(!on)return void ver();let g=0;adBreak({type:'reward',name:ad,beforeReward:f=>f(),adViewed(){g=1;ver()},adDismissed(){g=1},adBreakDone(){if(!g)yok&&yok()}})},ara(ad,son){if(!on)return void son();adBreak({type:'next',name:ad,adBreakDone:son})}}})();
