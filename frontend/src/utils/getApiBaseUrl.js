import { publicEnv } from '../config/env.js';

export function getApiBaseUrl() {
  return publicEnv.VITE_API_URL.replace(/\/$/, '');
}
