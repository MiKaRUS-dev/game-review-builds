/**
 * Local-first platform boundary; importing this file never loads a script or calls a service.
 * Pass an already initialized, explicitly authorized Yandex SDK as `sdk` to enable it.
 *
 * Integration: ready() after usable assets/UI; setGameplayActive(true) only in a raid;
 * tick(simulatedSeconds) once per frame; recordRaidComplete(uniqueRaidId) after saving
 * the base result. Call requestInterstitial({raidId}) directly from Result -> Continue.
 * Always continue after its returned promise, including skipped/error/timeout results.
 * Reward buttons must describe a cosmetic and have a free decline path. Invoke
 * requestRewarded({offerId, optIn:true, onReward}) directly from that button. onReward
 * MUST synchronously persist an idempotent cosmetic grant keyed by offerId. Hide an
 * already-owned offer using the game's save; adapter deduplication lasts this page only.
 * onPauseChange(paused, reasons) must gate BOTH simulation and audio; independently
 * forward user, visibility and blur reasons via setPauseReason. Never unmute on resume.
 *
 * Reviewed 2026-11-08 (SDK mock tests are not native platform verification):
 * https://yandex.ru/dev/games/doc/ru/sdk/sdk-adv
 * https://yandex.ru/dev/games/doc/ru/sdk/sdk-events
 * https://yandex.ru/dev/games/doc/ru/sdk/sdk-game-events
 * https://yandex.ru/dev/games/doc/ru/requirements/4/4
 * 180 active seconds / two completed raids are our pacing hypotheses, not SDK rules.
 * Native display latency cannot be guaranteed by synchronous local SDK invocation.
 */
export class PlatformAdapter {
  constructor({ sdk = null, onPauseChange = () => {}, onError = () => {},
    waitTimeoutMs = 1800, intervalSeconds = 180, graceRaids = 2, raidSpacing = 2,
    setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
    this.sdk = sdk;
    this.onPauseChange = onPauseChange;
    this.onError = onError;
    this.waitTimeoutMs = waitTimeoutMs;
    this.intervalSeconds = intervalSeconds;
    this.graceRaids = graceRaids;
    this.raidSpacing = raidSpacing;
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;
    this._reasons = new Set();
    this._raids = new Set();
    this._consumedResults = new Set();
    this._rewardedOffers = new Set();
    this._latestRaid = null;
    this._active = false;
    this._signaledActive = false;
    this._ready = false;
    this._disposed = false;
    this._activeSeconds = 0;
    this._lastAdSeconds = 0;
    this._lastAdRaid = 0;
    this._request = null;
    this._hostPause = () => this.setPauseReason('host', true);
    this._hostResume = () => this.setPauseReason('host', false);
    this._safe(() => sdk?.on?.('game_api_pause', this._hostPause));
    this._safe(() => sdk?.on?.('game_api_resume', this._hostResume));
  }

  get paused() { return this._reasons.size > 0; }
  get pauseReasons() { return [...this._reasons]; }
  get activeSeconds() { return this._activeSeconds; }
  get completedRaids() { return this._raids.size; }
  get canReward() {
    return !this._disposed && !this._active && !this.paused && !this._request
      && typeof this.sdk?.adv?.showRewardedVideo === 'function';
  }

  _safe(fn) {
    try { return fn(); } catch (error) {
      try { this.onError(error); } catch { /* Diagnostics must never block recovery. */ }
    }
  }

  ready() {
    if (this._disposed || this._ready) return;
    this._ready = true;
    this._safe(() => this.sdk?.features?.LoadingAPI?.ready?.());
    this._syncGameplay();
  }

  setGameplayActive(active) {
    if (this._disposed) return;
    this._active = Boolean(active);
    this._syncGameplay();
  }

  setPauseReason(reason, paused) {
    if (this._disposed || typeof reason !== 'string' || !reason) return;
    const changed = paused ? !this._reasons.has(reason) : this._reasons.has(reason);
    if (!changed) return;
    if (paused) this._reasons.add(reason); else this._reasons.delete(reason);
    this._syncGameplay();
    this._safe(() => this.onPauseChange(this.paused, this.pauseReasons));
  }

  _syncGameplay() {
    const active = this._ready && this._active && !this.paused && !this._disposed;
    if (active === this._signaledActive) return;
    this._signaledActive = active;
    this._safe(() => this.sdk?.features?.GameplayAPI?.[active ? 'start' : 'stop']?.());
  }

  tick(seconds) {
    if (this._ready && this._active && !this.paused && !this._disposed
      && Number.isFinite(seconds) && seconds > 0) this._activeSeconds += seconds;
  }

  recordRaidComplete(raidId) {
    if (this._disposed || typeof raidId !== 'string' || !raidId || this._raids.has(raidId)) return false;
    this._raids.add(raidId);
    this._latestRaid = raidId;
    this.setGameplayActive(false);
    return true;
  }

  requestInterstitial({ raidId } = {}) {
    if (this._disposed) return Promise.resolve({ status: 'disposed' });
    if (this._active || !raidId || raidId !== this._latestRaid) return Promise.resolve({ status: 'unsafe' });
    if (this._consumedResults.has(raidId)) return Promise.resolve({ status: 'already-used' });
    // Consume this continuation even on no-fill or unavailable SDK: no retry spam.
    this._consumedResults.add(raidId);
    if (this._raids.size <= this.graceRaids
      || this._raids.size - this._lastAdRaid < this.raidSpacing
      || this._activeSeconds - this._lastAdSeconds < this.intervalSeconds) {
      return Promise.resolve({ status: 'paced' });
    }
    return this._show('interstitial');
  }

  requestRewarded({ offerId, optIn = false, onReward } = {}) {
    if (this._disposed) return Promise.resolve({ status: 'disposed' });
    // Declining a result offer cannot trigger an automatic ad on the same result.
    if (this._latestRaid) this._consumedResults.add(this._latestRaid);
    if (optIn !== true) return Promise.resolve({ status: 'declined' });
    if (this._active) return Promise.resolve({ status: 'unsafe' });
    if (typeof offerId !== 'string' || !offerId || typeof onReward !== 'function') {
      return Promise.resolve({ status: 'invalid-offer' });
    }
    if (this._rewardedOffers.has(offerId)) return Promise.resolve({ status: 'already-rewarded' });
    return this._show('rewarded', { offerId, onReward });
  }

  _show(kind, offer = {}) {
    if (this._request) return Promise.resolve({ status: 'busy' });
    if (this.paused) return Promise.resolve({ status: 'paused' });
    const method = kind === 'rewarded' ? 'showRewardedVideo' : 'showFullscreenAdv';
    if (typeof this.sdk?.adv?.[method] !== 'function') return Promise.resolve({ status: 'unavailable' });
    // Every real attempt shares spacing, including no-fill/error/cancelled rewarded.
    this._lastAdSeconds = this._activeSeconds;
    this._lastAdRaid = this._raids.size;
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    const req = { kind, ...offer, resolve, opened: false, terminal: false,
      expired: false, rewarded: false, settled: false, timer: null, rewardError: false };
    this._request = req;
    this.setPauseReason('ad', true);
    req.timer = this.setTimer(() => this._expire(req, 'timeout'), this.waitTimeoutMs);
    const callbacks = {
      onOpen: () => {
        if (req.terminal || this._disposed) return;
        req.opened = true;
        this._clearWait(req);
        // Expired offers stay expired, but the actual overlay still owns its pause.
        this.setPauseReason('ad', true);
      },
      onRewarded: () => {
        if (kind !== 'rewarded' || req.terminal || req.expired || req.rewarded || this._disposed) return;
        req.rewarded = true;
        this._rewardedOffers.add(req.offerId);
        this._clearWait(req); // A confirmation before onOpen is valid too.
        try { req.onReward(req.offerId); }
        catch (error) { req.rewardError = true; this._safe(() => { throw error; }); }
      },
      onClose: wasShown => this._finish(req,
        req.rewardError ? 'reward-error' : req.rewarded ? 'rewarded'
          : kind === 'rewarded' ? 'cancelled' : wasShown ? 'shown' : 'no-fill'),
      onError: error => {
        if (req.terminal || this._disposed) return;
        this._safe(() => { throw error; });
        this._finish(req, req.rewarded ? (req.rewardError ? 'reward-error' : 'rewarded') : 'error');
      }
    };
    // Deliberately synchronous: no init/save await or delayed queued placement.
    try {
      const returned = this.sdk.adv[method]({ callbacks });
      // Official API is callback-based; tolerate a rejected promise from wrappers.
      returned?.catch?.(callbacks.onError);
    } catch (error) { callbacks.onError(error); }
    return promise;
  }

  _clearWait(req) {
    if (req.timer !== null) this.clearTimer(req.timer);
    req.timer = null;
  }

  _settle(req, status) {
    if (req.settled) return;
    req.settled = true;
    req.resolve({ status, rewarded: req.rewarded && !req.rewardError });
  }

  _expire(req, status) {
    if (req.terminal || req.expired || req.rewarded) return;
    req.expired = true;
    this._clearWait(req);
    if (!req.opened) this.setPauseReason('ad', false);
    this._settle(req, status);
    // Keep the unresolved native request locked: another request could overlap it.
  }

  _finish(req, status) {
    if (req.terminal || this._disposed) return;
    req.terminal = true;
    this._clearWait(req);
    if (this._request === req) this._request = null;
    this.setPauseReason('ad', false);
    this._settle(req, status);
  }

  /** Cancels the local offer/wait, never claims to dismiss native ad UI. */
  cancelPending() {
    if (this._request) this._expire(this._request, 'cancelled');
  }

  /** Use only when tearing the game down, not as a way to bypass an ad pause. */
  dispose() {
    if (this._disposed) return;
    this.setGameplayActive(false);
    this._safe(() => this.sdk?.off?.('game_api_pause', this._hostPause));
    this._safe(() => this.sdk?.off?.('game_api_resume', this._hostResume));
    if (this._request) {
      this._clearWait(this._request);
      this._request.expired = true;
      this._settle(this._request, 'disposed');
    }
    this._disposed = true;
  }
}
