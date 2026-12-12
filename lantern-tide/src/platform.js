/** Yandex integration only; progress remains in this browser, with no cloud/auth calls. */
export function createPlatform({ onPause = () => {}, onLanguage = () => {},
  timeoutMs = 6000, rewardTimeoutMs = 25000 } = {}) {
  const win = globalThis.window;
  const doc = globalThis.document;
  let sdk = null, disposed = false, initPromise = null, cancelInit = null;
  let readyRequested = false, readySent = false;
  let playing = false, playingSent = false, hostPaused = false;
  let cancelReward = null;
  const subscriptions = [];

  // SDK methods may throw synchronously or return rejected promises.
  function safe(call) {
    try { Promise.resolve(call()).catch(() => {}); } catch { /* local game stays usable */ }
  }
  function hostPause(active) {
    if (disposed || hostPaused === active) return;
    hostPaused = active;
    safe(() => onPause('host', active));
  }
  function syncSignals() {
    if (!sdk || disposed) return;
    if (readyRequested && !readySent) {
      readySent = true;
      safe(() => sdk.features?.LoadingAPI?.ready());
    }
    if (playing !== playingSent) {
      playingSent = playing;
      safe(() => sdk.features?.GameplayAPI?.[playing ? 'start' : 'stop']());
    }
  }
  function init() {
    if (initPromise) return initPromise;
    if (disposed || !win) return Promise.resolve(false);
    initPromise = new Promise(resolve => {
      let settled = false, script = null;
      const timer = setTimeout(() => finish(null), timeoutMs);
      function finish(candidate) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cancelInit = null;
        if (script) {
          script.onload = script.onerror = null;
          script.remove();
        }
        if (!disposed && candidate) {
          sdk = candidate;
          const language = sdk.environment?.i18n?.lang;
          if (language) safe(() => onLanguage(language === 'ru' ? 'ru' : 'en'));
          for (const [event, callback] of [
            ['game_api_pause', () => hostPause(true)],
            ['game_api_resume', () => hostPause(false)],
          ]) {
            if (typeof sdk.on === 'function') {
              safe(() => sdk.on(event, callback));
              subscriptions.push([event, callback]);
            }
          }
          syncSignals();
        }
        resolve(Boolean(sdk));
      }
      cancelInit = () => finish(null);
      function connect() {
        if (settled || disposed) return;
        try {
          if (typeof win.YaGames?.init !== 'function') { finish(null); return; }
          Promise.resolve(win.YaGames.init()).then(value => finish(value), () => finish(null));
        } catch { finish(null); }
      }
      if (win.YaGames) { connect(); return; }
      // Never fetch a platform script during an ordinary standalone local session.
      const hostname = win.location?.hostname || '';
      const platformHost = /(^|\.)(yandex\.(ru|com|net)|yandexgames\.(ru|com))$/i.test(hostname);
      if (win.parent === win && !platformHost) { finish(null); return; }
      if (!doc?.createElement || !doc.head) { finish(null); return; }
      try {
        script = doc.createElement('script');
        script.src = '/sdk.js';
        script.async = true;
        script.onload = connect;
        script.onerror = () => finish(null);
        doc.head.appendChild(script);
      } catch { finish(null); }
    });
    return initPromise;
  }
  function ready() {
    if (disposed) return;
    readyRequested = true;
    syncSignals();
  }
  function gameplay(active) {
    if (disposed) return;
    playing = Boolean(active);
    syncSignals();
  }
  // API availability does not guarantee advertising inventory or a completed view.
  function canReward() {
    return !disposed && !cancelReward && typeof sdk?.adv?.showRewardedVideo === 'function';
  }
  function canInterstitial() {
    return !disposed && !cancelReward && typeof sdk?.adv?.showFullscreenAdv === 'function';
  }
  function fullscreen(method, onReward = () => {}) {
    if (disposed || cancelReward || typeof sdk?.adv?.[method] !== 'function') return Promise.resolve(false);
    return new Promise(resolve => {
      let settled = false, closed = false, confirmed = false, opened = false, failed = false;
      // Release waiting UI, but quarantine this native request until a terminal
      // callback. A late overlay still owns pause and cannot overlap another ad.
      const timer = setTimeout(() => {
        if (opened || closed) return;
        settled = true;
        safe(() => onPause('ad', false));
        resolve(false);
      }, rewardTimeoutMs);
      function finish(value) {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        cancelReward = null;
        safe(() => onPause('ad', false));
        if (!settled) resolve(Boolean(value) && !disposed);
        settled = true;
      }
      cancelReward = () => finish(false);
      safe(() => onPause('ad', true));
      const callbacks = {
        onOpen() {
          if (disposed || closed || opened) return;
          opened = true;
          clearTimeout(timer);
          if (settled) safe(() => onPause('ad', true));
        },
        onRewarded() {
          if (closed || disposed || method !== 'showRewardedVideo') return;
          // Confirmation also proves ad occupancy when onOpen is absent or late.
          if (!opened) {
            opened = true;
            clearTimeout(timer);
            if (settled) safe(() => onPause('ad', true));
          }
          if (settled || failed || confirmed) return;
          confirmed = true;
          // The SDK confirmation is the durable grant point, even if closing is late.
          safe(onReward);
        },
        onClose(wasShown) { finish((method === 'showFullscreenAdv' ? wasShown === true : confirmed && wasShown !== false) && !failed); },
        onError() {
          if (closed) return;
          failed = true;
          // An error after opening must not unpause underneath an ad overlay.
          if (!opened) finish(false);
        },
      };
      try {
        const result = sdk.adv[method]({ callbacks });
        Promise.resolve(result).catch(callbacks.onError);
      } catch { callbacks.onError(); }
    });
  }
  function dispose() {
    if (disposed) return;
    if (sdk && playingSent) safe(() => sdk.features?.GameplayAPI?.stop());
    disposed = true;
    cancelInit?.();
    cancelReward?.();
    for (const [event, callback] of subscriptions) safe(() => sdk?.off?.(event, callback));
    subscriptions.length = 0;
    if (hostPaused) safe(() => onPause('host', false));
    sdk = null;
  }
  return { init, ready, gameplay, canReward, canInterstitial,
    reward: onReward => fullscreen('showRewardedVideo', onReward),
    interstitial: () => fullscreen('showFullscreenAdv'), dispose };
}
