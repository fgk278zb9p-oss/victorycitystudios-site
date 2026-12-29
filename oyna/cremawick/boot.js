// Opening sequence: studio film -> loading screen -> "Oyna" -> the café.
(() => {
  const $ = id => document.getElementById(id);
  const boot = $('boot'), film = $('studioFilm'), cup = $('cupLoop');
  const steps = [L('Makineler kontrol ediliyor…'), L('Çekirdekler öğütülüyor…'), L('Süt köpürtülüyor…'), L('Bardaklar diziliyor…'), L('Kapılar açılıyor…')];
  const SHOW_FOR = 4200;               // long enough to read the steps, even on a fast phone
  let filmOver = false, sceneReady = false, value = 0, last = 0;
  function endFilm() {
    if (filmOver) return;
    filmOver = true; last = performance.now();
    film.classList.add('done');
    setTimeout(() => film.remove(), 500);
    cup.play().catch(() => {});
    requestAnimationFrame(tick);
  }
  // The bar runs at a steady pace and waits at 90 % until the café is really built.
  function tick(now) {
    value = Math.min(sceneReady ? 1 : .9, value + Math.min(100, now - last) / SHOW_FOR);
    last = now;
    $('loadFill').style.transform = `scaleX(${value})`;
    $('loadPercent').textContent = LANG === 'tr' ? '%' + Math.floor(value * 100) : Math.floor(value * 100) + '%';
    $('loadText').textContent = steps[Math.min(steps.length - 1, Math.floor(value * steps.length))];
    if (value < 1) requestAnimationFrame(tick);
    else setTimeout(() => boot.classList.add('ready'), 250);
  }
  window.addEventListener('sceneready', () => { sceneReady = true; }, { once: true });
  $('playButton').addEventListener('click', () => {
    boot.classList.add('leaving');
    window.dispatchEvent(new Event('gameready'));
    setTimeout(() => boot.remove(), 650);
  }, { once: true });
  film.addEventListener('ended', endFilm);
  film.addEventListener('error', endFilm);
  boot.addEventListener('pointerdown', endFilm);
  film.play().catch(endFilm);           // e.g. Low Power Mode blocks autoplay
  setTimeout(endFilm, 9000);            // never get stuck on the film
})();
