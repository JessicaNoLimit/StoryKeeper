# API

## Estado

ðŸŸ¡ En desarrollo

---

# Objetivo

Definir los recursos, endpoints, reglas de acceso y formatos generales de la API.

La API conecta el frontend con:

- AutenticaciÃ³n.
- Diario.
- Narrativa.
- Ilustraciones.
- Memoria.
- Biblioteca.
- Recaps.
- Personajes.
- Suscripciones.
- Contenido compartido.

Toda generaciÃ³n mediante inteligencia artificial se ejecuta exclusivamente desde el backend.

---

# Convenciones generales

## Ruta base


/api/v1
Formato
Peticiones y respuestas en JSON.
Fechas tÃ©cnicas en formato ISO 8601.
Fechas del diario en formato YYYY-MM-DD.
Identificadores UUID.
Nombres de campos en snake_case.

AutenticaciÃ³n

Las rutas privadas requieren:

Authorization: Bearer <access_token>

El backend obtiene el usuario desde el token.

Nunca confÃ­a en un user_id enviado por el frontend.

Respuesta correcta
{
  "success": true,
  "data": {}
}

Cuando exista paginaciÃ³n:

{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "total_pages": 5
  }
}
Respuesta de error
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensaje comprensible para el usuario",
    "details": null
  }
}

details solo se incluirÃ¡ cuando no exponga informaciÃ³n sensible.

CÃ³digos HTTP
200 OK
201 Created
202 Accepted
204 No Content
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
429 Too Many Requests
500 Internal Server Error
502 External Provider Error
503 Service Unavailable
CÃ³digos de error principales
VALIDATION_ERROR
AUTHENTICATION_REQUIRED
INVALID_CREDENTIALS
EMAIL_NOT_VERIFIED
FORBIDDEN
RESOURCE_NOT_FOUND
RESOURCE_CONFLICT
FREE_DAILY_LIMIT_REACHED
PREMIUM_REQUIRED
ENTRY_IMMUTABLE
SCENE_ALREADY_COMPLETED
ILLUSTRATION_ALREADY_COMPLETED
GENERATION_IN_PROGRESS
GENERATION_NOT_RETRYABLE
GENERATION_FAILED
IDEMPOTENCY_KEY_REUSED
AI_PROVIDER_UNAVAILABLE
RATE_LIMIT_EXCEEDED
INVALID_SHARE_TOKEN
SHARED_CONTENT_REVOKED
INTERNAL_ERROR

AutenticaciÃ³n

La autenticaciÃ³n principal se gestiona mediante Supabase Auth.

La API podrÃ¡ coordinar operaciones complementarias.

POST /auth/register

Crea una cuenta.

Entrada:

{
  "email": "usuario@email.com",
  "password": "contraseÃ±a_segura",
  "display_name": "Nombre"
}

Respuesta:

{
  "success": true,
  "data": {
    "requires_email_verification": true
  }
}
POST /auth/login

Inicia sesiÃ³n cuando el flujo no se gestione directamente mediante el cliente oficial de Supabase.

Entrada:

{
  "email": "usuario@email.com",
  "password": "contraseÃ±a"
}
POST /auth/forgot-password

Solicita recuperaciÃ³n de contraseÃ±a.

Entrada:

{
  "email": "usuario@email.com"
}

La respuesta no confirma si el correo existe.

DELETE /auth/account

Elimina la cuenta y todos sus datos.

Requiere:

SesiÃ³n vÃ¡lida.
ConfirmaciÃ³n reforzada.
Frase de confirmaciÃ³n o contraseÃ±a cuando corresponda.

Entrada:

{
  "confirmation": "ELIMINAR MI CUENTA"
}
Perfil
GET /profile

Devuelve el perfil del usuario autenticado.

Respuesta de fase 2:

{
  "success": true,
  "data": {
    "id": "uuid",
    "display_name": "Nombre",
    "real_name": "Nombre real",
    "protagonist_name": "Nombre narrativo",
    "protagonist_description": "Descripción breve",
    "birth_date": "1992-05-12",
    "timezone": "Europe/Madrid",
    "locale": "es-ES",
    "narrative_tone": "calido",
    "symbolic_fantasy_level": "sutil",
    "skin_tone": "clara",
    "hair_style": "media_melena",
    "hair_color": "castano",
    "eye_color": "marron",
    "clothing_style": "casual",
    "email": "usuario@email.com",
    "email_verified": true,
    "onboarding_completed": false
  }
}

PATCH /profile

Modifica únicamente el perfil del usuario autenticado.

Entrada posible:

{
  "display_name": "Nombre",
  "real_name": "Nombre real",
  "protagonist_name": "Nombre narrativo",
  "protagonist_description": "Descripción breve",
  "birth_date": "1992-05-12",
  "timezone": "Europe/Madrid",
  "locale": "es-ES",
  "narrative_tone": "calido",
  "symbolic_fantasy_level": "sutil",
  "skin_tone": "clara",
  "hair_style": "media_melena",
  "hair_color": "castano",
  "eye_color": "marron",
  "clothing_style": "casual"
}

No modifica entradas ni contenido histórico.
No utiliza IA.
No permite modificar perfiles ajenos.
Rechaza campos desconocidos o manipulados.
Las preferencias de esta fase se guardan junto al perfil para mantener una única fuente de verdad.

GET /profile/preferences

Reservado para una fase posterior.

PATCH /profile/preferences

Reservado para una fase posterior.

---

Onboarding
GET /onboarding

Devuelve el estado actual.

Respuesta:

{
  "success": true,
  "data": {
    "completed": false,
    "current_step": "character"
  }
}
POST /onboarding/complete

Completa el onboarding inicial.

Entrada:

{
  "display_name": "Jesica",
  "timezone": "Europe/Madrid",
  "locale": "es-ES",
  "character": {
    "character_type": "dragona",
    "skin_tone": "claro",
    "eye_color": "verde",
    "hair_color": "pelirrojo",
    "hair_style": "largo",
    "clothing_color": "negro"
  }
}

Acciones:

Actualizar perfil.
Crear libro del aÃ±o actual.
Crear personaje anual.
Marcar onboarding como completado.

La operaciÃ³n debe ser transaccional.

Libros anuales
GET /books

Devuelve los libros del usuario.

Filtros opcionales:

status
year
GET /books/:book_id

Devuelve informaciÃ³n general del libro.

Incluye:

AÃ±o.
TÃ­tulo.
Estado.
Personaje anual.
EstadÃ­sticas resumidas.
Meses con contenido.
Disponibilidad de recaps.
POST /books

Crea el libro del aÃ±o actual cuando no exista.

Entrada:

{
  "year": 2027,
  "character": {
    "character_type": "caballera",
    "skin_tone": "claro",
    "eye_color": "verde",
    "hair_color": "pelirrojo",
    "hair_style": "largo",
    "clothing_color": "negro"
  }
}

Reglas:

Solo un libro por usuario y aÃ±o.
No permite crear aÃ±os arbitrarios sin una regla aprobada.
El personaje queda asociado al nuevo libro.
POST /books/:book_id/close

Cierra el libro anual.

Normalmente se ejecuta mediante el proceso de cambio de aÃ±o.

No elimina ni modifica contenido.

Personaje anual
GET /books/:book_id/character

Devuelve personaje y avatar del libro.

PATCH /books/:book_id/character/avatar

Modifica la apariencia para futuras ilustraciones.

Entrada posible:

{
  "skin_tone": "medio",
  "eye_color": "marrÃ³n",
  "hair_color": "negro",
  "hair_style": "corto",
  "clothing_color": "azul"
}

Reglas:

No cambia el tipo de personaje.
No modifica ilustraciones anteriores.
Solo puede aplicarse al libro anual activo.
Los libros cerrados no permiten cambiar personaje ni avatar.
POST /books/:book_id/character/avatar/generate

Genera el avatar cuando corresponda.

Respuesta asÃ­ncrona:

{
  "success": true,
  "data": {
    "status": "pending"
  }
}
Emociones
GET /emotions

Devuelve el catÃ¡logo activo de emociones.

Respuesta:

{
  "success": true,
  "data": [
    {
      "code": "happy",
      "name": "Feliz",
      "emoji": "ðŸ˜Š"
    }
  ]
}
Entradas del diario
POST /entries

Guarda una entrada privada.

Entrada:

{
  "title": "Un comienzo tranquilo",
  "content": "Hoy he vuelto a escribir con calma.",
  "entry_date": "2026-07-18"
}

Reglas:

Validar sesión.
Obtener siempre el usuario desde el token.
Guardar la entrada asociada al usuario autenticado.
title es opcional.
content es obligatorio.
entry_date es la fecha lógica de la entrada.
No se confía en `user_id` enviado por el frontend.
La fase 3 no usa IA.

Respuesta:

{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "title": "Un comienzo tranquilo",
    "content": "Hoy he vuelto a escribir con calma.",
    "entry_date": "2026-07-18",
    "created_at": "2026-07-18T08:15:00Z",
    "updated_at": "2026-07-18T08:15:00Z",
    "narrative_status": "completed",
    "narrative_error_code": null
  }
}

Cuando la narrativa se inicia al guardar la entrada, la respuesta puede incluir:

- `narrative_status`: `pending`, `processing`, `completed` o `failed`.
- `narrative_error_code`: codigo tecnico resumido cuando la generacion falla.

GET /entries

Devuelve las entradas privadas del usuario autenticado.

Filtros:

date
start_date
end_date
page
limit

Reglas:

El orden por defecto es cronologico inverso.
Si se usa `date`, devuelve solo las entradas de ese dia.
Si se usa rango, filtra entre `start_date` y `end_date`.
La respuesta incluye paginacion.

Respuesta:

{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "title": "Un comienzo tranquilo",
      "content": "Hoy he vuelto a escribir con calma.",
      "entry_date": "2026-07-18",
      "created_at": "2026-07-18T08:15:00Z",
      "updated_at": "2026-07-18T08:15:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "total_pages": 1
  }
}

GET /entries/:entry_id

Devuelve una entrada privada concreta.

Reglas:

La entrada debe pertenecer al usuario autenticado.
Conocer el UUID no concede acceso.

GET /entries/:entry_id/narrative

Devuelve la escena narrativa asociada a una entrada.

Respuesta:

{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "journal_entry_id": "uuid",
    "title": "Titulo narrativo",
    "content": "Narracion completa",
    "generation_status": "completed",
    "provider": "local",
    "model": "local-narrative-v1",
    "prompt_version": "narrative-v1",
    "generation_attempts": 1,
    "last_error_code": null,
    "generation_started_at": "2026-07-18T08:15:00Z",
    "generated_at": "2026-07-18T08:15:02Z",
    "created_at": "2026-07-18T08:15:00Z",
    "updated_at": "2026-07-18T08:15:02Z"
  }
}

Si aun no existe escena, `data` puede ser `null`.

POST /entries/:entry_id/narrative/generate

Genera o reintenta la escena narrativa de una entrada.

Reglas:

- Requiere autenticacion.
- Verifica que la entrada pertenece al usuario autenticado.
- No modifica `journal_entries`.
- Si ya existe una escena `completed`, la devuelve sin volver a llamar al proveedor.
- Si la generacion falla, la entrada original permanece guardada y la escena queda en `failed`.
- Los reintentos operan sobre la escena existente.

Respuesta:

{
  "success": true,
  "data": {
    "generation_status": "completed"
  }
}

DELETE /entries/:entry_id

Elimina una entrada privada.

Reglas:

La eliminacion es irreversible desde la aplicacion.
No elimina otras entradas del mismo dia.
La historia del dia y la biblioteca se actualizan al invalidar sus consultas.

Respuesta:

204 No Content

Historias del dia
GET /daily-stories/:date

Devuelve las entradas de una fecha en orden cronologico.

La historia del dia se interpreta como la agrupacion cronologica de esas entradas, no como una narracion adicional.
Las escenas narrativas asociadas se consultan por separado mediante `GET /entries/:entry_id/narrative`.

Ejemplo:

GET /daily-stories/2026-07-18

Respuesta:

{
  "success": true,
  "data": {
    "date": "2026-07-18",
    "entries_count": 2,
    "entries": []
  }
}

Reglas:

No genera un texto adicional.
Agrupa las entradas del dia.
Cada entrada conserva su hora y contenido.
GET /daily-stories

Devuelve los dias con actividad.

Filtros:

year
month

Pensado para calendario y biblioteca.

Escenas narrativas
GET /scenes/:scene_id

Devuelve:

TÃ­tulo.
NarraciÃ³n.
Fecha y hora.
Emociones.
Estado.
IlustraciÃ³n.
Opciones de comparticiÃ³n.

No expone memoria interna ni prompts.

POST /scenes/:scene_id/retry

Reintenta una narraciÃ³n pendiente o fallida.

Condiciones:

story_status debe ser pending o failed.
No debe existir una narraciÃ³n completada.
No debe haber otro proceso activo.
Debe respetar el nÃºmero mÃ¡ximo de reintentos.
La narraciÃ³n tiene prioridad sobre la ilustraciÃ³n.

Respuesta:

{
  "success": true,
  "data": {
    "story_status": "processing"
  }
}
GET /scenes/:scene_id/status

Devuelve el estado actualizado.

Respuesta:

{
  "success": true,
  "data": {
    "story_status": "completed",
    "image_status": "processing"
  }
}

Puede utilizarse mediante polling en la versiÃ³n inicial.

Ilustraciones
GET /scenes/:scene_id/illustration

Devuelve informaciÃ³n de la ilustraciÃ³n.

POST /scenes/:scene_id/illustration/retry

Reintenta Ãºnicamente una ilustraciÃ³n pendiente o fallida.

No regenera la narraciÃ³n.
La ilustraciÃ³n no se reintenta hasta completar la narraciÃ³n.

GET /scenes/:scene_id/illustration/status

Devuelve:

{
  "success": true,
  "data": {
    "image_status": "completed",
    "image_url": "signed-or-controlled-url"
  }
}
Biblioteca
GET /library

Devuelve una visiÃ³n general de la biblioteca.

Incluye:

AÃ±os disponibles.
Libro activo.
NÃºmero de dÃ­as escritos.
Recaps disponibles.
Portadas.
GET /library/:year

Devuelve la estructura del libro anual.

Incluye:

Datos del libro.
Personaje.
Meses.
DÃ­as con contenido.
Recaps mensuales.
Recap anual.
GET /library/:year/:month

Devuelve:

DÃ­as escritos.
NÃºmero de escenas por dÃ­a.
Recap mensual.
EstadÃ­sticas del mes.
Recaps mensuales
GET /books/:book_id/monthly-recaps

Devuelve los recaps disponibles.

GET /books/:book_id/monthly-recaps/:month

Devuelve el recap de un mes.

POST /books/:book_id/monthly-recaps/:month/generate

Genera un recap cuando corresponda.

Reglas:

No genera meses futuros.
No genera duplicados.
Utiliza resÃºmenes diarios y acontecimientos importantes.
No relee todo el diario salvo recuperaciÃ³n excepcional.
Un recap completado es inmutable.

Respuesta:

{
  "success": true,
  "data": {
    "generation_status": "processing"
  }
}
POST /books/:book_id/monthly-recaps/:month/retry

Reintenta un recap pendiente o fallido.

Recaps anuales
GET /books/:book_id/yearly-recaps

Devuelve versiones disponibles.

POST /books/:book_id/yearly-recaps/free/generate

Genera la versiÃ³n gratuita utilizando principalmente recaps mensuales.

POST /books/:book_id/yearly-recaps/premium/generate

Genera la historia anual completa.

Reglas:

Requiere plan o compra vÃ¡lida.
No genera duplicados.
Puede utilizar mÃ¡s contexto que la versiÃ³n gratuita.
Mantiene las reglas de privacidad y eficiencia.
GET /books/:book_id/yearly-recaps/:type

type:

free
premium

Devuelve el recap solicitado.

POST /books/:book_id/yearly-recaps/:type/retry

Reintenta una generaciÃ³n pendiente o fallida.

EstadÃ­sticas
GET /books/:book_id/statistics

Devuelve estadÃ­sticas anuales.

Ejemplo:

{
  "success": true,
  "data": {
    "days_written": 230,
    "entries_count": 412,
    "words_written": 82750,
    "happy_days": 123,
    "current_streak": 7,
    "longest_streak": 31,
    "emotion_counts": {}
  }
}

Las estadÃ­sticas no deben presentarse como diagnÃ³stico.

GET /books/:book_id/statistics/months/:month

Devuelve estadÃ­sticas mensuales cuando estÃ©n disponibles.

Personas, animales y alias
GET /entities

Devuelve entidades narrativas detectadas.

Filtros:

type
active
search
GET /entities/:entity_id

Devuelve:

Nombre canÃ³nico.
Tipo.
RelaciÃ³n.
DescripciÃ³n conocida.
Alias.
Fechas de apariciÃ³n.
PATCH /entities/:entity_id

Permite corregir informaciÃ³n cuando la funcionalidad estÃ© habilitada.

Entrada posible:

{
  "canonical_name": "Alejandro",
  "relationship": "amigo"
}

No modifica automÃ¡ticamente contenido ya generado.

POST /entities/:entity_id/aliases

AÃ±ade o confirma un alias.

Entrada:

{
  "alias": "Jandro"
}
POST /entities/merge

Fusiona entidades cuando el usuario confirma que son la misma.

Entrada:

{
  "source_entity_id": "uuid",
  "target_entity_id": "uuid"
}

Esta funcionalidad puede quedar fuera del MVP visual, aunque la API quede prevista.

Memoria narrativa
GET /memory/status

Devuelve informaciÃ³n no sensible sobre la memoria.

Ejemplo:

{
  "success": true,
  "data": {
    "has_active_memory": true,
    "last_updated_at": "2026-07-15T18:00:00Z"
  }
}

No devuelve resÃºmenes internos completos salvo necesidad aprobada.

DELETE /memory

Reinicia la memoria narrativa.

Entrada:

{
  "confirmation": "BORRAR MI HISTORIA"
}

Acciones:

Invalidar memoria permanente.
Invalidar memorias mensuales y anuales.
Eliminar resúmenes internos necesarios.
Cancelar los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior.
Mantener entradas, escenas, ilustraciones y recaps.

Respuesta:

204 No Content
Compartir contenido
POST /shares

Crea un enlace compartible.

Entrada:

{
  "content_type": "scene",
  "content_id": "uuid",
  "expires_at": null
}

Tipos permitidos:

scene
daily_story
monthly_recap
yearly_recap
illustration

`daily_story` representa la agrupaciÃ³n cronolÃ³gica de escenas de una misma fecha.

La comparticion crea un snapshot del contenido generado existente en ese momento.
Las escenas añadidas despues no aparecen en el enlace anterior.
Los cambios posteriores de avatar, perfil o narrativa no modifican el snapshot.

Nunca permite compartir una entrada original.

GET /shares

Devuelve contenido compartido por el usuario.

DELETE /shares/:share_id

Revoca el enlace.

GET /public/shares/:token

Ruta pÃºblica.

Devuelve únicamente contenido generado y autorizado.

Si el token no existe devuelve 404 Not Found.
Si el enlace fue revocado o caducó devuelve 410 Gone.
Los casos 410 muestran una pantalla informativa y no tecnica.
Nunca redirige a recursos privados.

No expone:

Texto original.
Perfil privado.
Memoria.
Identificadores internos innecesarios.
Datos no incluidos en el contenido compartido.
SuscripciÃ³n y plan
GET /subscription

Devuelve el plan actual.

POST /subscription/checkout

Crea el proceso de compra cuando exista proveedor de pago.

POST /subscription/cancel

Solicita la cancelaciÃ³n.

POST /subscription/webhook

Recibe eventos del proveedor de pago.

Reglas:

Verificar firma.
Ser idempotente.
No confiar en datos enviados por el frontend.
No exponer la ruta como operaciÃ³n de usuario normal.
GamificaciÃ³n
GET /achievements

Devuelve el catÃ¡logo de logros y los obtenidos.

GET /streaks

Devuelve:

Racha actual.
Racha mÃ¡s larga.
Ãšltimo dÃ­a escrito.
GET /progress/:year

Devuelve el progreso anual.

La gamificaciÃ³n no debe presionar emocionalmente ni castigar al usuario por dejar de escribir.

Trabajos de generaciÃ³n
GET /generation-jobs

Devuelve trabajos del usuario.

Filtros:

status
type
resource_id
GET /generation-jobs/:job_id

Devuelve estado, intentos y error comprensible.

No devuelve prompts ni contenido privado tÃ©cnico.

POST /generation-jobs/:job_id/retry

Reintenta un trabajo permitido.

POST /generation-jobs/:job_id/cancel

Cancela un trabajo pendiente cuando sea posible.

No elimina la entrada original.

LÃ­mites y protecciÃ³n

La API deberÃ¡ aplicar:

Rate limiting.
ValidaciÃ³n con Zod.
LÃ­mites de longitud.
Control de propiedad por recurso.
Idempotencia en operaciones crÃ­ticas.
Reintentos limitados.
ProtecciÃ³n frente a duplicados.
SanitizaciÃ³n cuando sea necesaria.
Restricciones Free y Premium desde backend.
Longitud de entradas

La entrada podrÃ¡ admitir textos extensos.

El lÃ­mite tÃ©cnico exacto se definirÃ¡ segÃºn:

Proveedor gratuito utilizado.
Coste de tokens.
Experiencia mÃ³vil.
Seguridad y almacenamiento.

El frontend deberÃ¡ mostrar el lÃ­mite cuando exista.

El backend siempre realizarÃ¡ la validaciÃ³n definitiva.

Procesos automÃ¡ticos

La versiÃ³n inicial podrÃ¡ utilizar tareas programadas para:

Detectar recaps mensuales pendientes.
Detectar recaps anuales pendientes.
Reintentar trabajos fallidos permitidos.
Cerrar libros anteriores.
Crear el libro del nuevo aÃ±o cuando corresponda.

Todo proceso automÃ¡tico debe ser idempotente.

Privacidad

La API nunca debe registrar en logs:

Texto completo de entradas.
Narraciones completas.
Memorias completas.
Prompts con informaciÃ³n personal.
Tokens de sesiÃ³n.
Credenciales.

Los errores enviados al frontend no deben contener informaciÃ³n privada ni detalles internos del proveedor.

Fuera del MVP

No se incluyen inicialmente:

WebSockets.
EdiciÃ³n de entradas.
RegeneraciÃ³n de escenas completadas.
Varias versiones narrativas.
Red social.
Comentarios pÃºblicos.
API pÃºblica para terceros.
ImportaciÃ³n masiva de diarios.
ColaboraciÃ³n entre usuarios.
Modo offline completo.

Fase 2 de autenticación y perfil

- El frontend usa Supabase Auth para registro, inicio de sesión, recuperación y restablecimiento de contraseña.
- El backend protege `GET /api/v1/profile` y `PATCH /api/v1/profile` con el token de Supabase.
- `PATCH /api/v1/profile` actualiza el perfil completo del protagonista en esta fase.
- El correo se lee desde Supabase Auth y no se almacena duplicado en `profiles`.

Principio final

La API debe proteger primero la entrada original.

La generaciÃ³n narrativa puede esperar, reintentarse o fallar.

El recuerdo escrito por el usuario nunca debe perderse por depender de un proveedor externo.







