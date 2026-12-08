/* Native bridge for the Android build: real AdMob ads and Google Play Billing.
   The game only talks to window.TNLAds and window.TNLBilling; in a browser neither exists,
   so no ads show and the extra shop stays disabled. */
(function () {
  if (!window.Capacitor || !window.Capacitor.isNativePlatform || !window.Capacitor.isNativePlatform()) return;

  // Replace with your own AdMob unit IDs before release (these are Google's official test units).
  var AD = {
    interstitial: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
    testing: true
  };

  /* ---------- ads ---------- */
  var adReady = null;
  function admob() { return window.Capacitor.Plugins.AdMob; }
  function initAds() {
    if (adReady) return adReady;
    adReady = admob().initialize({ initializeForTesting: AD.testing, maxAdContentRating: 'General' })
      .then(function () { return admob().requestConsentInfo(); })
      .then(function (c) { if (c && c.isConsentFormAvailable && c.status === 'REQUIRED') return admob().showConsentForm(); })
      .catch(function () {});
    return adReady;
  }
  window.TNLAds = {
    interstitial: function () {
      return initAds().then(function () { return admob().prepareInterstitial({ adId: AD.interstitial, isTesting: AD.testing }); })
        .then(function () { return admob().showInterstitial(); });
    },
    rewarded: function () {
      return initAds().then(function () { return admob().prepareRewardVideoAd({ adId: AD.rewarded, isTesting: AD.testing }); })
        .then(function () { return admob().showRewardVideoAd(); })
        .then(function (reward) { return !!reward; }, function () { return false; });
    }
  };

  /* ---------- Android back button: close the open sheet first, never quit by accident ---------- */
  window.Capacitor.Plugins.App.addListener('backButton', function () {
    var m = document.getElementById('modal');
    if (m && m.classList.contains('on')) {
      var x = document.getElementById('mclose') || document.getElementById('mok');
      if (x) x.click(); else if (!document.getElementById('mopen') && !document.getElementById('claim')) m.classList.remove('on');
      return;
    }
    var title = document.getElementById('title');
    if (title && title.classList.contains('hidden')) {
      var home = document.getElementById('home');
      if (home) home.click(); // goes to the title when the store is closed; otherwise Lola says to finish the day
      return;
    }
    window.Capacitor.Plugins.App.exitApp();
  });

  /* ---------- billing (cordova-plugin-purchase v13) ---------- */
  var pending = {}, storeReady = null;
  function initStore() {
    if (storeReady) return storeReady;
    storeReady = new Promise(function (resolve) {
      document.addEventListener('deviceready', function () {
        var C = window.CdvPurchase, store = C.store, G = C.Platform.GOOGLE_PLAY;
        store.register([
          { id: 'remove_ads', type: C.ProductType.NON_CONSUMABLE, platform: G },
          { id: 'alkansya_5000', type: C.ProductType.CONSUMABLE, platform: G }
        ]);
        store.when()
          .approved(function (t) { t.verify(); })
          .verified(function (r) { r.finish(); })
          .finished(function (t) {
            (t.products || []).forEach(function (p) {
              if (pending[p.id]) { pending[p.id](true); delete pending[p.id]; }
              else if (p.id === 'remove_ads') window.dispatchEvent(new CustomEvent('tnl-owned', { detail: p.id }));
            });
          });
        store.initialize([G]).then(function () {
          if (store.get('remove_ads', G) && store.get('remove_ads', G).owned) window.dispatchEvent(new CustomEvent('tnl-owned', { detail: 'remove_ads' }));
          resolve(store);
        });
      }, { once: true });
    });
    return storeReady;
  }
  initStore();
  window.TNLBilling = {
    purchase: function (sku) {
      return initStore().then(function (store) {
        var p = store.get(sku), offer = p && p.getOffer();
        if (!offer) return false;
        return new Promise(function (resolve) {
          pending[sku] = resolve;
          offer.order().then(function (err) { if (err && pending[sku]) { delete pending[sku]; resolve(false); } });
        });
      });
    }
  };
})();
