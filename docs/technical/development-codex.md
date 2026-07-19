# Development Codex

## Objetivo

Registro tecnico compacto de los cambios documentales relevantes.

---

## 2026-07-18

### Objetivo

Implementar la fase 4 de StoryKeeper con IA narrativa, separando el diario original de la escena generada y permitiendo reintentos seguros.

### Archivos modificados

- backend/.env.example
- backend/src/config/env.js
- backend/src/controllers/journal.controller.js
- backend/src/controllers/narrative.controller.js
- backend/src/prompts/narrative.js
- backend/src/providers/ai/local-narrative-provider.js
- backend/src/providers/ai/narrative-provider.js
- backend/src/providers/ai/openai-compatible-narrative-provider.js
- backend/src/routes/index.js
- backend/src/routes/journal.routes.js
- backend/src/schemas/journal.schema.js
- backend/src/schemas/narrative.schema.js
- backend/src/services/narrative.service.js
- backend/tests/narrative.test.js
- database/migrations/0004_narrative_scenes.sql
- docs/product/decisions.md
- docs/product/features.md
- docs/product/product-rules.md
- docs/product/user-flow.md
- docs/technical/api.md
- docs/technical/database.md
- frontend/src/components/journal/JournalNarrativeCard.jsx
- frontend/src/features/journal/useJournalGenerateNarrativeMutation.js
- frontend/src/features/journal/useJournalNarrativeQuery.js
- frontend/src/pages/journal/JournalDayPage.jsx
- frontend/src/pages/journal/JournalEntryPage.jsx
- frontend/src/pages/journal/JournalNewEntryPage.jsx
- frontend/src/services/httpClient.js

### Correcciones aplicadas

- Se creo `narrative_scenes` como tabla separada para guardar la escena generada sin sobrescribir `journal_entries`.
- Se implemento una abstraccion de proveedor narrativo con adaptadores local y OpenAI-compatible.
- Se añadieron endpoints para consultar y regenerar la escena asociada a una entrada.
- Se integro la narrativa en la vista de entrada y en la historia del dia sin perder el acceso al diario original.
- Se incorporo un flujo de reintento seguro para escenas pendientes o fallidas.
- Se amplió la respuesta de creacion de entradas para informar del estado narrativo cuando aplica.

### Decisiones documentadas

- El diario original y la narrativa generada son entidades separadas.
- Solo puede existir una escena narrativa activa por entrada en esta fase.
- La generacion narrativa se inicia tras guardar la entrada y nunca sobrescribe el texto original.
- La historia del dia presenta escenas generadas en orden cronologico, sin una nueva llamada de IA.

### Pruebas realizadas

- `npm.cmd run format`
- `npm.cmd run lint --prefix frontend`
- `npm.cmd run lint --prefix backend`
- `npm.cmd test --prefix backend`
- `npm.cmd run build`

### Resultado

- Validacion completada.
- El lint de frontend y backend paso sin errores.
- Los tests backend pasaron con los proveedores de IA mockeados.
- El build completo termino correctamente.
- Vite emitio un aviso de tamanio de chunk en frontend, sin bloquear la compilacion.

### Limitaciones

- Aun no se ha verificado el comportamiento contra un proyecto Supabase real.

### Trabajo pendiente

- Verificar en un proyecto Supabase real la migracion `0004_narrative_scenes.sql`.
- Configurar manualmente el proveedor narrativo si se quiere usar uno distinto del adaptador local.

---

## 2026-07-18

### Objetivo

Implementar la fase 3 de StoryKeeper con diario CRUD, biblioteca, calendario y Historia del dia sin IA.

### Archivos modificados

- backend/src/controllers/journal.controller.js
- backend/src/controllers/profile.controller.js
- backend/src/routes/index.js
- backend/src/routes/journal.routes.js
- backend/src/schemas/journal.schema.js
- backend/src/services/journal.service.js
- backend/src/middlewares/error-handler.js
- backend/src/utils/date.js
- backend/tests/journal.test.js
- database/migrations/0003_journal_entries.sql
- docs/product/decisions.md
- docs/product/features.md
- docs/product/product-rules.md
- docs/product/user-flow.md
- docs/technical/api.md
- docs/technical/database.md
- docs/technical/development-codex.md
- frontend/src/components/journal/JournalConfirmDialog.jsx
- frontend/src/components/journal/JournalEmptyState.jsx
- frontend/src/components/journal/JournalEntryCard.jsx
- frontend/src/components/journal/JournalEntryFields.jsx
- frontend/src/components/journal/JournalSection.jsx
- frontend/src/contexts/AuthContext.jsx
- frontend/src/features/journal/useDailyStoryQuery.js
- frontend/src/features/journal/useJournalCalendarDaysQuery.js
- frontend/src/features/journal/useJournalCreateEntryMutation.js
- frontend/src/features/journal/useJournalDeleteEntryMutation.js
- frontend/src/features/journal/useJournalEntriesQuery.js
- frontend/src/features/journal/useJournalEntryQuery.js
- frontend/src/features/journal/useJournalUpdateEntryMutation.js
- frontend/src/layouts/AppLayout.jsx
- frontend/src/pages/LoginPage.jsx
- frontend/src/pages/RegisterPage.jsx
- frontend/src/pages/ResetPasswordPage.jsx
- frontend/src/pages/ForgotPasswordPage.jsx
- frontend/src/pages/journal/JournalCalendarPage.jsx
- frontend/src/pages/journal/JournalDayPage.jsx
- frontend/src/pages/journal/JournalEntryPage.jsx
- frontend/src/pages/journal/JournalLibraryPage.jsx
- frontend/src/pages/journal/JournalNewEntryPage.jsx
- frontend/src/routes/AppRouter.jsx
- frontend/src/routes/PublicRoute.jsx
- frontend/src/services/httpClient.js
- frontend/src/utils/journal-dates.js

### Correcciones aplicadas

- Se creo la tabla `journal_entries` para almacenar las entradas privadas de la fase 3.
- Se implemento el CRUD de entradas con autenticacion, validacion Zod y control de propiedad por usuario.
- Se añadio la consulta de `Historia del dia` como agrupacion cronologica sin IA.
- Se creo la vista de biblioteca con paginacion y agrupacion por dia.
- Se creo la vista de calendario con navegacion mensual y dias con actividad.
- Se integro la navegacion protegida del diario como area principal de la aplicacion.
- Se normalizaron las marcas temporales devueltas por la base de datos antes de validar la respuesta del alta de entradas.
- Se expusieron detalles de validacion Zod en desarrollo sin enviarlos en produccion.
- Se actualizaron la documentacion funcional, tecnica y de decisiones para la fase 3.

### Decisiones documentadas

- La fase 3 usa CRUD puro y no IA.
- `journal_entries` es la tabla de esta fase.
- La historia del dia no genera narracion adicional.
- Las entradas del diario pueden editarse mientras permanezcan en el diario.

### Pruebas realizadas

- Pendiente de ejecutar `npm.cmd run format`
- Pendiente de ejecutar `npm.cmd run lint`
- Pendiente de ejecutar `npm.cmd test --prefix backend`
- Pendiente de ejecutar `npm.cmd run build`

### Resultado

- Diario funcional preparado para pruebas.

### Limitaciones

- No se valido todavia contra un proyecto Supabase real en esta sesion.

### Trabajo pendiente

- Ejecutar formateo, lint, tests y build.
- Aplicar la migracion `0003_journal_entries.sql` en Supabase.

## 2026-07-17

### Objetivo

Sustituir la pantalla temporal de registro por un formulario funcional reutilizando la capa existente de autenticación, validación y estilos del frontend.

### Archivos modificados

- frontend/src/pages/RegisterPage.jsx
- frontend/src/pages/ProfilePage.jsx
- docs/technical/development-codex.md

### Correcciones aplicadas

- Se implemento el formulario real de registro con nombre, correo, contrasena y confirmacion de contrasena.
- Se reutilizo `useAuth().signUp` para registrar la cuenta sin acceder directamente a Supabase desde la pagina.
- Se mantuvo la validacion con React Hook Form y validaciones inline ya coherentes con el resto de la app.
- Se mostro un mensaje de confirmacion cuando Supabase exige verificacion de correo.
- Se añadio una confirmacion visual en perfil cuando el registro inicia sesion automaticamente.

### Decisiones documentadas

- El nombre del usuario se envía en los metadatos de autenticacion y en la informacion del perfil, siguiendo la implementacion existente.
- Si el registro activa sesion de forma inmediata, la navegacion lleva a `/app/profile`.

### Pruebas realizadas

- Pendiente de ejecutar `npm.cmd run format`
- Pendiente de ejecutar `npm.cmd run lint`
- Pendiente de ejecutar `npm.cmd run build`

### Resultado

- Registro funcional conectado a la capa actual de autenticacion.

### Limitaciones

- No se valido el flujo contra un proyecto Supabase real en esta sesion.

### Trabajo pendiente

- Confirmar el comportamiento final con el backend y el proyecto Supabase configurado.

---

## 2026-07-16 - Fase 1

### Objetivo

Implementar autenticacion y perfil basico con Supabase Auth, rutas privadas y la base de perfiles automatica.

### Archivos modificados

- README.md
- backend/.env.example
- backend/package-lock.json
- backend/package.json
- backend/src/app.js
- backend/src/config/env.js
- backend/src/controllers/profile.controller.js
- backend/src/middlewares/auth.js
- backend/src/middlewares/error-handler.js
- backend/src/providers/auth/supabase-auth.js
- backend/src/providers/database/supabase-client.js
- backend/src/routes/index.js
- backend/src/routes/profile.routes.js
- backend/src/schemas/profile.schema.js
- backend/src/services/profile.service.js
- backend/tests/health.test.js
- backend/tests/profile.test.js
- database/migrations/0001_profiles.sql
- docs/product/decisions.md
- docs/product/features.md
- docs/technical/api.md
- docs/technical/database.md
- frontend/.env.example
- frontend/package-lock.json
- frontend/package.json
- frontend/src/App.jsx
- frontend/src/app/queryClient.js
- frontend/src/components/LoadingScreen.jsx
- frontend/src/components/forms/FormCheckbox.jsx
- frontend/src/components/forms/FormField.jsx
- frontend/src/contexts/AuthContext.jsx
- frontend/src/features/health/useBackendHealth.js
- frontend/src/features/profile/useProfileQuery.js
- frontend/src/hooks/useTechnicalForm.js
- frontend/src/layouts/AppLayout.jsx
- frontend/src/main.jsx
- frontend/src/pages/ForgotPasswordPage.jsx
- frontend/src/pages/HomePage.jsx
- frontend/src/pages/LandingPage.jsx
- frontend/src/pages/LoginPage.jsx
- frontend/src/pages/ProfilePage.jsx
- frontend/src/pages/RegisterPage.jsx
- frontend/src/pages/ResetPasswordPage.jsx
- frontend/src/routes/AppRouter.jsx
- frontend/src/routes/ProtectedRoute.jsx
- frontend/src/routes/PublicRoute.jsx
- frontend/src/services/httpClient.js
- frontend/src/services/supabaseClient.js
- frontend/src/utils/auth-errors.js
- frontend/src/utils/client-meta.js
- frontend/src/utils/getApiBaseUrl.js

### Correcciones aplicadas

- Se conecto Supabase Auth en el frontend con cliente publico y almacenamiento persistente controlado por la opcion `Recordarme`.
- Se añadio validacion y lectura segura del perfil basico desde backend.
- Se implementaron rutas publicas y privadas con carga controlada.
- Se creo la tabla `profiles` con trigger automatico, RLS y politica de acceso propio.
- Se alinearon las variables de entorno necesarias para frontend y backend.

### Decisiones documentadas

- Supabase Auth gestiona registro, login, recuperacion y persistencia de sesion.
- El backend valida el token de Supabase en rutas privadas.
- El perfil se crea automaticamente desde `auth.users`.
- El nombre editable en esta fase es solo `display_name`.

### Pruebas realizadas

- `npm.cmd run lint`
- `npm.cmd test --prefix backend`
- `npm.cmd run build`
- `npm.cmd run format`
- `npm.cmd run format:check`

### Resultado

- El backend protege `/api/v1/profile` con autenticacion.
- El frontend compila con las rutas y formularios de auth.
- La migracion de `profiles` queda preparada para Supabase.

### Limitaciones

- No se pudo validar contra un proyecto Supabase real en esta sesion.
- La verificacion real de correo depende de la configuracion del proyecto Supabase.

### Trabajo pendiente

- Ejecutar la migracion en Supabase.
- Configurar `Site URL` y `Redirect URLs`.
- Probar el flujo completo con credenciales reales de Supabase.

## 2026-07-16

### Objetivo

Cerrar las correcciones pendientes de documentacion sin cambiar la arquitectura aprobada.

### Archivos modificados

- docs/INDEX.md
- docs/product/features.md
- docs/product/roadmap.md
- docs/product/product-rules.md
- docs/product/user-flow.md
- docs/product/decisions.md
- docs/design/ui.md
- docs/ai/generation-rules.md
- docs/ai/prompts.md
- docs/ai/style-guide.md
- docs/ai/memory.md
- docs/ai/characters.md
- docs/ai/image-generation.md
- docs/technical/architecture.md
- docs/technical/api.md
- docs/technical/context.md
- docs/technical/database.md
- docs/technical/security.md

### Correcciones aplicadas

- Se elimino la bandera global de finalizacion compartida y se normalizaron `story_status` e `image_status`.
- Se fijo el flujo unico de generacion con save-first, narracion, memoria e ilustracion.
- Se alineo el contrato de memoria jerarquica e incremental.
- Se retiro la equivalencia fija entre casa y reino.
- Se documentaron snapshots de comparticion.
- Se documento la idempotencia de `POST /entries`.
- Se reforzo la semantica de reintentos visibles.
- Se fijo el comportamiento del avatar en libros abiertos y cerrados.
- Se normalizo la escala de intensidad emocional.
- Se aclararon los recaps anuales bajo demanda.
- Se actualizaron `INDEX.md`, `features.md` y `roadmap.md` con responsabilidades separadas.

### Decisiones documentadas

- Historia del dia como unico contenedor diario.
- Snapshot de comparticion.
- Escala emocional de 1 a 5.
- Avatar solo editable en el libro anual activo.
- Recaps anuales bajo demanda.
- Zona horaria historica inmutable.
- Invalidacion de memoria tras eliminar una entrada.
- Cancelacion de trabajos narrativos al reiniciar memoria.

### Comprobaciones realizadas

- Se verifico la presencia de `story_status` e `image_status` en IA, arquitectura, base de datos, API y contexto.
- Se verifico la ausencia de la bandera global de finalizacion compartida en la documentacion funcional actualizada.
- Se verifico que `docs/INDEX.md` enumera los documentos reales del proyecto.
- Se verifico que la historia del dia sigue siendo una agrupacion cronologica y no una narracion adicional.

### Incidencias pendientes

- Revisar manualmente `docs/technical/api.md` y `docs/technical/database.md` para confirmar que no quedan referencias residuales a estados o campos antiguos fuera de los bloques actualizados.

---

## 2026-07-16 - Fase 0

### Objetivo

Preparar la base tecnica inicial del proyecto con frontend, backend y herramientas de desarrollo verificables.

### Archivos creados

- package.json
- package-lock.json
- .gitignore
- .husky/pre-commit
- frontend/.env.example
- frontend/.prettierrc.json
- frontend/.prettierignore
- frontend/eslint.config.js
- frontend/index.html
- frontend/package.json
- frontend/postcss.config.cjs
- frontend/tailwind.config.cjs
- frontend/vite.config.js
- frontend/public/.gitkeep
- frontend/src/App.jsx
- frontend/src/app/queryClient.js
- frontend/src/components/StatusCard.jsx
- frontend/src/features/health/useBackendHealth.js
- frontend/src/hooks/useTechnicalForm.js
- frontend/src/layouts/AppLayout.jsx
- frontend/src/pages/HomePage.jsx
- frontend/src/routes/AppRouter.jsx
- frontend/src/services/httpClient.js
- frontend/src/stores/useAppStore.js
- frontend/src/styles/index.css
- frontend/src/utils/getApiBaseUrl.js
- backend/.env.example
- backend/.prettierrc.json
- backend/.prettierignore
- backend/eslint.config.js
- backend/package.json
- backend/src/app.js
- backend/src/config/cors.js
- backend/src/config/env.js
- backend/src/controllers/health.controller.js
- backend/src/middlewares/error-handler.js
- backend/src/middlewares/not-found.js
- backend/src/providers/ai/image-provider.js
- backend/src/providers/ai/narrative-provider.js
- backend/src/providers/auth/supabase-auth.js
- backend/src/providers/database/supabase-client.js
- backend/src/providers/storage/supabase-storage.js
- backend/src/routes/health.routes.js
- backend/src/routes/index.js
- backend/src/schemas/health.schema.js
- backend/src/server.js
- backend/src/services/health.service.js
- backend/src/utils/http-error.js
- backend/tests/health.test.js

### Archivos modificados

- README.md
- docs/product/features.md
- frontend/package.json

### Dependencias añadidas

- Root: concurrently, husky
- Frontend: react, react-dom, react-router-dom, @tanstack/react-query, zustand, react-hook-form, vite, tailwindcss, postcss, autoprefixer, eslint, prettier y soporte de lint/formato
- Backend: express, cors, helmet, zod, dotenv, eslint, prettier y soporte de lint/formato

### Decisiones tecnicas menores

- Se eligio JavaScript para la fase inicial para mantener el arranque simple.
- Se uso Vite con `configLoader: native` para evitar el fallo de bundling de la config en este entorno Windows.
- Se preparo Supabase e IA como contratos desacoplados, sin conexion funcional.
- Se mantuvo el flujo tecnico minimo con un endpoint de salud sin acceso a datos ni servicios externos.

### Pruebas ejecutadas

- `npm.cmd install`
- `npm.cmd run lint`
- `npm.cmd run format:check`
- `npm.cmd run build`
- `npm.cmd test --prefix backend`
- Verificacion manual de `GET /api/v1/health`
- Verificacion manual del frontend servido por Vite
- Verificacion manual de la comunicacion frontend-backend mediante el cliente HTTP centralizado

### Resultado

- Frontend y backend arrancan.
- El endpoint tecnico responde correctamente.
- Lint, formato y build terminan correctamente.
- La comunicacion base frontend-backend queda comprobada.

### Limitaciones

- No se implementaron funcionalidades de producto.
- No se conecto Supabase de forma funcional.
- No se integro ningun proveedor de IA.
- No se añadió Docker.

### Trabajo pendiente

- Implementar funcionalidades de producto en fases posteriores.
- Conectar Supabase y autenticacion cuando la fase lo requiera.
- Integrar proveedores de IA cuando exista trabajo funcional de narracion e ilustracion.
## 2026-07-19

### Objetivo

Ajustar la fase 4 para que la generacion narrativa use Groq de forma real sin perder el proveedor local explicito para tests.

### Archivos modificados

- README.md
- backend/.env.example
- backend/src/providers/ai/groq-narrative-provider.js
- backend/src/providers/ai/narrative-provider.js
- backend/src/providers/ai/openai-compatible-narrative-provider.js
- backend/tests/narrative.test.js
- docs/technical/architecture.md

### Correcciones aplicadas

- Se cambio el proveedor por defecto a Groq y se elimino el fallback silencioso a local.
- Se anadio un proveedor Groq real sobre la API OpenAI-compatible de Groq.
- Se mantuvo el proveedor local solo como opcion explicita.
- Se reforzo el parseo de respuestas estructuradas.
- Se anadieron logs seguros de proveedor y modelo en desarrollo.
- Se verifico que el prompt central sigue reutilizandose y que el proveedor recibe los mensajes construidos.

### Pruebas realizadas

- `npm.cmd run lint --prefix backend`
- `npm.cmd test --prefix backend`
- `npm.cmd run build --prefix backend`

### Limitaciones

- No se ha hecho una llamada real a Groq desde los tests.
- `backend/.env` real no se ha modificado.

### Trabajo pendiente

- Hacer una prueba manual con una entrada nueva usando `NARRATIVE_PROVIDER=groq`.
