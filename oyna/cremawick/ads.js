// Capacitor exposes the iOS plugin to the game's plain JavaScript pages.
const ads = window.Capacitor?.Plugins?.AdMob;
const units = {
  end: 'ca-app-pub-1215151659987854/8008493622',
  reward: 'ca-app-pub-1215151659987854/5382330280'
};
const readyAds = new Set();
const loadingAds = new Set();
let adsAllowed = false;
let privacyOptionsRequired = false;
let activeAd = null;

async function preloadAd(kind) {
  if (!adsAllowed || loadingAds.has(kind) || readyAds.has(kind)) return;
  loadingAds.add(kind);
  try {
    const options = { adId: units[kind], npa: true };
    if (kind === 'end') await ads.prepareInterstitial(options);
    else await ads.prepareRewardVideoAd(options);
    if (adsAllowed) readyAds.add(kind);
  } catch (error) {
    console.info('Ad unavailable', kind, error);
  } finally {
    loadingAds.delete(kind);
  }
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
  if (!readyAds.delete(kind)) {
    if (kind === 'end') showDayReport();
    else notify('Şu anda reklam hazır değil. Biraz sonra tekrar deneyebilirsin.');
    void preloadAd(kind);
    return;
  }
  activeAd = { kind, mode, earned: false };
  try {
    if (kind === 'end') await ads.showInterstitial({ adId: units.end });
    else await ads.showRewardVideoAd({ adId: units.reward });
  } catch {
    finishAd(kind);
  }
}

async function configureAds() {
  if (!ads) return;
  try {
    let info = await ads.requestConsentInfo();
    if (info.status === 'REQUIRED' && info.isConsentFormAvailable) info = await ads.showConsentForm();
    privacyOptionsRequired = info.privacyOptionsRequirementStatus === 'REQUIRED';
    if (!info.canRequestAds) return;
    await ads.initialize({});
    adsAllowed = true;
    void preloadAd('end');
    void preloadAd('reward');
  } catch (error) {
    console.info('Ad setup unavailable', error);
  }
}

async function editAdPrivacy() {
  try {
    await ads.showPrivacyOptionsForm();
    location.reload();
  } catch {
    notify('Gizlilik seçenekleri şu anda açılamıyor.');
  }
}

if (ads) {
  ads.addListener('interstitialAdDismissed', () => finishAd('end'));
  ads.addListener('interstitialAdFailedToShow', () => finishAd('end'));
  ads.addListener('onRewardedVideoAdDismissed', () => finishAd('reward'));
  ads.addListener('onRewardedVideoAdFailedToShow', () => finishAd('reward'));
  ads.addListener('onRewardedVideoAdReward', grantReward);
  window.addEventListener('load', configureAds, { once: true });
}
