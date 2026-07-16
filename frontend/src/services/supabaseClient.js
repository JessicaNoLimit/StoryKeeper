import { createClient } from '@supabase/supabase-js';
import { publicEnv } from '../config/env.js';

const AUTH_STORAGE_KEY = 'storykeeper.auth.token';
const REMEMBER_ME_KEY = 'storykeeper.auth.remember';

const memoryStorage = {
  getItem() {
    return null;
  },
  setItem() {},
  removeItem() {},
};

function canUseBrowserStorage() {
  return typeof window !== 'undefined';
}

function getRememberMePreference() {
  if (!canUseBrowserStorage()) {
    return true;
  }

  return window.localStorage.getItem(REMEMBER_ME_KEY) !== 'false';
}

function getStorageTarget() {
  if (!canUseBrowserStorage()) {
    return memoryStorage;
  }

  return getRememberMePreference()
    ? window.localStorage
    : window.sessionStorage;
}

const authStorage = {
  getItem(key) {
    return getStorageTarget().getItem(key);
  },
  setItem(key, value) {
    getStorageTarget().setItem(key, value);
  },
  removeItem(key) {
    if (!canUseBrowserStorage()) {
      return;
    }

    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export function setRememberSession(rememberMe) {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.localStorage.setItem(REMEMBER_ME_KEY, rememberMe ? 'true' : 'false');
}

export function clearStoredSession() {
  if (!canUseBrowserStorage()) {
    return;
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

export const supabase = createClient(
  publicEnv.VITE_SUPABASE_URL,
  publicEnv.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: authStorage,
      storageKey: AUTH_STORAGE_KEY,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  },
);
