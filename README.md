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

### Backend

Crear `backend/.env` a partir de `backend/.env.example`.

Variables:

- `NODE_ENV`
- `PORT`
- `FRONTEND_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Supabase queda preparado pero no conectado de forma funcional en esta fase.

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
