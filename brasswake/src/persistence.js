import {profile, normalizeProfile, validRun, ROLES} from './core.js';
import {repairExpeditionLayout} from './expedition.js';

export const SAVE_KEY = 'brasswake-save-v1';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const number = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

function validResult(value, meta) {
  return record(value) && typeof value.id === 'string' && meta.settled.includes(value.id)
    && ['secured','cargo','lost','grant','total'].every(key => number(value[key]))
    && ['escaped','boss'].every(key => typeof value[key] === 'boolean')
    && Array.isArray(value.rescued) && value.rescued.length <= ROLES.length
    && value.rescued.every(role => ROLES.includes(role))
    && (value.floors === undefined || Number.isInteger(value.floors) && value.floors >= 1 && value.floors <= 18
      && Number.isInteger(value.cleared) && value.cleared >= 0 && value.cleared <= value.floors);
}

/** The JSON boundary accepts older profiles, never executable/coerced settings. */
export function decodeSave(raw, defaults) {
  const state = {meta:profile(), run:null, result:null, lang:'ru', starter:'none', settings:{...defaults}};
  if (raw == null) return {state, error:''};
  let data;
  try { data = JSON.parse(raw); } catch { return {state, error:'corrupt'}; }
  if (!record(data) || !record(data.meta)) return {state, error:'corrupt'};
  let error = '';
  try { state.meta = normalizeProfile(data.meta); }
  catch { return {state, error:'corrupt'}; }
  if (data.run != null && !state.meta.settled.includes(data.run?.id)) {
    if (validRun(data.run)) { state.run = data.run; repairExpeditionLayout(state.run); }
    else error = 'corrupt';
  }
  state.lang = data.lang === 'en' ? 'en' : 'ru';
  state.starter = state.meta.roles.includes(data.starter) ? data.starter : 'none';
  if (data.settings !== undefined) {
    if (!record(data.settings)) error = 'corrupt';
    else {
      for (const key of ['mute','reduced']) {
        if (data.settings[key] === undefined) continue;
        if (typeof data.settings[key] === 'boolean') state.settings[key] = data.settings[key];
        else error = 'corrupt';
      }
      for (const key of ['musicVolume','sfxVolume']) {
        if (data.settings[key] === undefined) continue;
        if (number(data.settings[key]) && data.settings[key] <= 1) state.settings[key] = data.settings[key];
        else error = 'corrupt';
      }
    }
  }
  if (data.result != null) {
    if (validResult(data.result, state.meta)) state.result = data.result;
    else error = 'corrupt';
  }
  return {state, error};
}

/** Backup must succeed before a damaged record can be replaced by autosave. */
export function loadSave({storage, settings, key=SAVE_KEY, now=Date.now}={}) {
  let target, raw;
  try { target = typeof storage === 'function' ? storage() : storage; raw = target.getItem(key); }
  catch { return {...decodeSave(null, settings), error:'storage', writable:false, recoveryKey:null}; }
  const loaded = decodeSave(raw, settings);
  let recoveryKey = null;
  if (loaded.error === 'corrupt') {
    recoveryKey = `${key}-recovery-${now()}`;
    try { target.setItem(recoveryKey, raw); }
    catch { return {...loaded, error:'storage', writable:false, recoveryKey:null}; }
  }
  return {...loaded, writable:true, recoveryKey};
}

/** One atomic storage write keeps the result and its idempotency ledger together. */
export function writeSave({storage, state, writable=true, key=SAVE_KEY}={}) {
  if (!writable) return false;
  try {
    const serialized = JSON.stringify(state);
    const target = typeof storage === 'function' ? storage() : storage;
    target.setItem(key, serialized); return true;
  } catch { return false; }
}
