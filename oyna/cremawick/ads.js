// Capacitor exposes the iOS plugin to the game's plain JavaScript pages.
const ads = window.Capacitor?.Plugins?.AdMob;
const units = {
  end: 'ca-app-pub-1215151659987854/8008493622',
  reward: 'ca-app-pub-1215151659987854/5382330280'
};
const readyAds = new Map();           // kind -> time it was loaded
const loadingAds = new Map();         // kind -> promise of the running request
const failures = { end: 0, reward: 0 };
let adsAllowed = false;
let setupRunning = null;
let lastAdError = '';
let privacyOptionsRequired = false;
let activeAd = null;
const AD_LIFETIME = 55 * 60 * 1000;   // Google drops a loaded ad after an hour
const isReady = kind => readyAds.has(kind) && Date.now() - readyAds.get(kind) < AD_LIFETIME;

// Loads one ad. A failure is never final: it is tried again with growing pauses.
function preloadAd(kind) {
  if (!adsAllowed || isReady(kind)) return Promise.resolve(isReady(kind));
  if (loadingAds.has(kind)) return loadingAds.get(kind);
  const run = (async () => {
    try {
      const options = { adId: units[kind], npa: true };
      if (kind === 'end') await ads.prepareInterstitial(options);
      else await ads.prepareRewardVideoAd(options);
      readyAds.set(kind, Date.now());
      failures[kind] = 0;
      return true;
    } catch (error) {
      lastAdError = String(error?.code ?? error?.message ?? '');
      failures[kind]++;
      setTimeout(() => preloadAd(kind), Math.min(300, 10 * 2 ** failures[kind]) * 1000);
      return false;
    } finally {
      loadingAds.delete(kind);
    }
  })();
  loadingAds.set(kind, run);
  return run;
}

function finishAd(kind) {
  if (activeAd?.kind !== kind) return;
  activeAd = null;
  if (kind === 'end') showDayReport();
  void preloadAd(kind);
}

function grantReward() {
  if (activeAd?.kind !== 'reward' || activeAd.earned) return;
  activeAd.earned = true;
  if (activeAd.mode === 'cash') {
    state.money += 10;
    state.adIncome = (state.adIncome || 0) + 10;
    update();
    openPurchases();
  } else if (activeAd.mode === 'fix:espresso' || activeAd.mode === 'fix:ice') {
    state.maintenance[activeAd.mode.slice(4)] = state.day;
    update();
    openMaintenance();
    notify(L('Makine onarıldı.'));
  } else if (activeAd.mode === 'wall') {
    state.wallDiscount = true;
    update();
    openMyShop();
  } else {
    state.hints = 2;
    update();
    openHints();
  }
}

async function showAd(mode) {
  if (activeAd) return;
  const kind = mode === 'end' ? 'end' : 'reward';
  if (!isReady(kind)) {
    if (kind === 'end') { showDayReport(); void prepareAds(); return; }
    // The player asked for this ad: load it now and wait a moment instead of giving up.
    activeAd = { kind, mode, earned: false, waiting: true };
    notify(L('Reklam yükleniyor…'));
    const limit = new Promise(done => setTimeout(done, 9000, false));
    await Promise.race([prepareAds().then(() => preloadAd(kind)), limit]);
    activeAd = null;
    if (!isReady(kind)) {
      notify(L('Şu anda reklam hazır değil. Biraz sonra tekrar deneyebilirsin.') + (lastAdError ? ' (' + lastAdError.slice(0, 40) + ')' : ''));
      return;
    }
  }
  readyAds.delete(kind);
  activeAd = { kind, mode, earned: false };
  try {
    if (kind === 'end') await ads.showInterstitial({ adId: units.end });
    else await ads.showRewardVideoAd({ adId: units.reward });
  } catch {
    finishAd(kind);
  }
}

// Countries where Google needs a consent answer before any ad (EEA, UK, Switzerland).
function needsConsent() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (/^(Atlantic\/(Azores|Madeira|Canary|Reykjavik|Faroe)|Arctic\/|Asia\/Nicosia|Asia\/Famagusta|Africa\/Ceuta)/.test(zone)) return true;
  return zone.startsWith('Europe/') && !/(Istanbul|Moscow|Minsk|Kiev|Kyiv|Samara|Saratov|Volgograd|Kaliningrad|Astrakhan|Ulyanovsk|Kirov|Simferopol|Belgrade|Sarajevo|Skopje|Podgorica|Tirane|Chisinau)$/.test(zone);
}

// Asks for consent, starts the ad service and loads both ads. Safe to call again after a failure.
function prepareAds() {
  if (!ads) return Promise.resolve();
  if (adsAllowed) { void preloadAd('end'); void preloadAd('reward'); return Promise.resolve(); }
  setupRunning ??= (async () => {
    let allowed;
    try {
      let info = await ads.requestConsentInfo();
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) info = await ads.showConsentForm();
      privacyOptionsRequired = info.privacyOptionsRequirementStatus === 'REQUIRED';
      allowed = info.canRequestAds || (info.status !== 'REQUIRED' && !needsConsent());
    } catch (error) {
      // The consent service also fails when no message is set up in AdMob. Where no consent
      // is needed, the (non-personalised) ads may still run.
      lastAdError = String(error?.message ?? '');
      allowed = !needsConsent();
    }
    if (!allowed) return;
    try {
      await ads.initialize({});
      adsAllowed = true;
      void preloadAd('end');
      void preloadAd('reward');
    } catch (error) {
      lastAdError = String(error?.message ?? '');
    }
  })().finally(() => { setupRunning = null; if (!adsAllowed) setTimeout(prepareAds, 60000); });
  return setupRunning;
}

async function editAdPrivacy() {
  try {
    await ads.showPrivacyOptionsForm();
    location.reload();
  } catch {
    notify(L('Gizlilik seçenekleri şu anda açılamıyor.'));
  }
}

if (ads) {
  ads.addListener('interstitialAdDismissed', () => finishAd('end'));
  ads.addListener('interstitialAdFailedToShow', () => finishAd('end'));
  ads.addListener('onRewardedVideoAdDismissed', () => finishAd('reward'));
  ads.addListener('onRewardedVideoAdFailedToShow', () => finishAd('reward'));
  ads.addListener('onRewardedVideoAdReward', grantReward);
  window.addEventListener('gameready', prepareAds, { once: true });
  // Back in the app: replace ads that expired meanwhile.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && adsAllowed) void prepareAds(); });
}
