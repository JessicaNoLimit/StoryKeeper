# StoryKeeper

Preparacion tecnica inicial del proyecto.

## Requisitos

- Node.js 20 o superior.
- npm.
- Git.

## Instalacion

```bash
npm install
```

El comando instala dependencias en la raiz y deja configurado Husky.

## Variables de entorno

### Frontend

Crear `frontend/.env` a partir de `frontend/.env.example`.

Variables:

- `VITE_API_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Backend

Crear `backend/.env` a partir de `backend/.env.example`.

Variables:

- `NODE_ENV`
- `PORT`
- `FRONTEND_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Supabase Auth y el perfil básico quedan conectados en esta fase.

## Fase 1

La primera fase cubre:

- registro;
- inicio de sesión;
- recuperación y restablecimiento de contraseña;
- persistencia de sesión con Supabase Auth;
- cierre de sesión;
- rutas privadas;
- perfil básico con nombre y correo.

## Ejecutar frontend

```bash
npm run dev:frontend
```

## Ejecutar backend

```bash
npm run dev:backend
```

## Ejecutar ambos

```bash
npm run dev
```

## Lint

```bash
npm run lint
```

## Formato

```bash
npm run format
```

Comprobacion:

```bash
npm run format:check
```

## Build

```bash
npm run build
```

## Estructura general

```text
/
├── frontend/
├── backend/
├── database/
├── docs/
├── assets/
├── scripts/
├── AGENTS.md
└── README.md
```

## Hooks de Git

Husky se configura automaticamente al instalar dependencias.

Si necesitas reinstalarlo manualmente:

```bash
npm run prepare
```

## Docker

Docker no se ha añadido en esta fase.
## IA narrativa

La fase 4 usa `backend/src/prompts/narrative.js` para construir el prompt y un proveedor narrativo intercambiable.

- `NARRATIVE_PROVIDER=groq` usa Groq de forma real.
- `NARRATIVE_PROVIDER=local` queda disponible solo para tests u offline de forma explicita.
- Las escenas generadas se guardan en `narrative_scenes`.
- Las escenas `completed` existentes no se regeneran automaticamente.
- Las entradas originales del diario no se sobrescriben.
