const defaultBaseUrl = 'http://localhost:3000';

export function getApiBaseUrl() {
  const viteBaseUrl = import.meta?.env?.VITE_API_URL;
  const nodeBaseUrl = globalThis.process?.env?.VITE_API_URL;

  return (viteBaseUrl || nodeBaseUrl || defaultBaseUrl).replace(/\/$/, '');
}
