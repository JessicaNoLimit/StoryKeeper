function readRequiredEnv(name) {
  const value = import.meta.env[name];

  if (!value) {
    throw new Error(`Falta la variable de entorno pública ${name}`);
  }

  return value;
}

export const publicEnv = {
  VITE_API_URL: readRequiredEnv('VITE_API_URL'),
  VITE_SUPABASE_URL: readRequiredEnv('VITE_SUPABASE_URL'),
  VITE_SUPABASE_ANON_KEY: readRequiredEnv('VITE_SUPABASE_ANON_KEY'),
};
