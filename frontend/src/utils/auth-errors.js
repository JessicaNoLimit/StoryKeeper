const NETWORK_MESSAGES = ['failed to fetch', 'network', 'fetch'];

export function getFriendlyAuthError(error, fallbackMessage) {
  const message = String(error?.message || '').toLowerCase();
  const code = String(error?.code || '').toLowerCase();

  if (NETWORK_MESSAGES.some((snippet) => message.includes(snippet))) {
    return 'No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.';
  }

  if (
    code === 'invalid_credentials' ||
    message.includes('invalid login credentials') ||
    message.includes('correo o contraseña incorrectos')
  ) {
    return 'Correo o contraseña incorrectos.';
  }

  if (
    code === 'email_not_verified' ||
    message.includes('email not confirmed') ||
    message.includes('email not verified')
  ) {
    return 'Revisa tu correo para verificar tu cuenta antes de entrar.';
  }

  if (
    message.includes('user already registered') ||
    message.includes('already registered') ||
    code === 'resource_conflict'
  ) {
    return 'Ya existe una cuenta con ese correo.';
  }

  if (code === 'authentication_required') {
    return 'Necesitas iniciar sesión para continuar.';
  }

  if (code === 'validation_error') {
    return 'Revisa los campos marcados e inténtalo otra vez.';
  }

  if (code === 'service_unavailable') {
    return 'Ahora mismo no podemos completar la acción. Inténtalo en unos minutos.';
  }

  if (code === 'rate_limit_exceeded') {
    return 'Has hecho demasiadas peticiones. Espera un momento e inténtalo otra vez.';
  }

  return fallbackMessage;
}

export function getPasswordHelpMessage() {
  return 'Usa al menos 8 caracteres, con una letra y un número.';
}
