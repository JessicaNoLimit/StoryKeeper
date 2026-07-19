import { getApiBaseUrl } from '../utils/getApiBaseUrl.js';
import { supabase } from './supabaseClient.js';

async function getAccessToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function parseResponse(response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Respuesta no válida del servidor',
        details: null,
      },
    };
  }
}

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.auth) {
    const accessToken = await getAccessToken();
    if (!accessToken) {
      const error = new Error('Necesitas iniciar sesión para continuar');
      error.status = 401;
      error.code = 'AUTHENTICATION_REQUIRED';
      throw error;
    }

    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(
      payload?.error?.message ||
        `La petición falló con estado ${response.status}`,
    );
    error.status = response.status;
    error.code = payload?.error?.code || 'INTERNAL_ERROR';
    error.details = payload?.error?.details ?? null;
    error.isUnauthorized = response.status === 401;
    throw error;
  }

  if (payload?.success === false) {
    const error = new Error(payload.error?.message || 'Error inesperado');
    error.status = response.status;
    error.code = payload.error?.code || 'INTERNAL_ERROR';
    error.details = payload.error?.details ?? null;
    throw error;
  }

  return payload;
}

export function getHealth() {
  return request('/api/v1/health').then((payload) => payload?.data ?? null);
}

export function getProfile() {
  return request('/api/v1/profile', { auth: true }).then(
    (payload) => payload?.data ?? null,
  );
}

export function updateProfile(profileData) {
  const body =
    typeof profileData === 'string'
      ? {
          display_name: profileData,
        }
      : profileData;

  return request('/api/v1/profile', {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(body),
  }).then((payload) => payload?.data ?? null);
}

export function getJournalEntries(filters = {}) {
  return request(`/api/v1/entries${buildQueryString(filters)}`, {
    auth: true,
  }).then((payload) => ({
    entries: payload?.data ?? [],
    pagination: payload?.pagination ?? {
      page: 1,
      limit: 20,
      total: 0,
      total_pages: 1,
    },
  }));
}

export function getJournalEntry(entryId) {
  return request(`/api/v1/entries/${entryId}`, {
    auth: true,
  }).then((payload) => payload?.data ?? null);
}

export function createJournalEntry(entryData) {
  return request('/api/v1/entries', {
    method: 'POST',
    auth: true,
    body: JSON.stringify(entryData),
  }).then((payload) => payload?.data ?? null);
}

export function getJournalNarrative(entryId) {
  return request(`/api/v1/entries/${entryId}/narrative`, {
    auth: true,
  }).then((payload) => payload?.data ?? null);
}

export function generateJournalNarrative(entryId) {
  return request(`/api/v1/entries/${entryId}/narrative/generate`, {
    method: 'POST',
    auth: true,
  }).then((payload) => payload?.data ?? null);
}

export function updateJournalEntry(entryId, entryData) {
  return request(`/api/v1/entries/${entryId}`, {
    method: 'PATCH',
    auth: true,
    body: JSON.stringify(entryData),
  }).then((payload) => payload?.data ?? null);
}

export function deleteJournalEntry(entryId) {
  return request(`/api/v1/entries/${entryId}`, {
    method: 'DELETE',
    auth: true,
  }).then(() => null);
}

export function getDailyStory(date) {
  return request(`/api/v1/daily-stories/${date}`, {
    auth: true,
  }).then((payload) => payload?.data ?? null);
}

export function getJournalCalendarDays(filters = {}) {
  return request(`/api/v1/daily-stories${buildQueryString(filters)}`, {
    auth: true,
  }).then((payload) => payload?.data ?? null);
}
