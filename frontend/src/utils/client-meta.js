export function getClientTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getClientLocale() {
  if (typeof navigator === 'undefined') {
    return 'es-ES';
  }

  return navigator.language || 'es-ES';
}
