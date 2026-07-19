# Database

## Estado

🟡 En desarrollo

---

# Objetivo

Definir el modelo lógico de datos de la aplicación.

La base de datos utilizará PostgreSQL mediante Supabase.

Este documento define:

- Entidades.
- Campos principales.
- Relaciones.
- Restricciones.
- Estados.
- Reglas de privacidad.
- Reglas de eliminación.

El SQL se implementará mediante migraciones en:

`database/migrations/`

---

# Principios

- Cada recurso privado pertenece a un usuario.
- Las entradas originales nunca son públicas.
- Las entradas y escenas completadas son inmutables.
- La fecha del diario se calcula usando la zona horaria del usuario.
- La narración y la ilustración tienen estados independientes.
- El contenido eliminado deja de utilizarse en nuevas generaciones.
- La memoria se almacena de forma resumida.
- Los proveedores de IA no determinan la estructura de datos.
- Toda modificación del esquema requiere una nueva migración.
- Las restricciones críticas deben aplicarse en la base de datos y en el backend.

---

# Convenciones

- Identificadores: UUID.
- Fechas técnicas: `timestamptz`.
- Fechas del diario: `date`.
- Horas del diario: derivadas de `created_at` y la zona horaria.
- Nombres de tablas y campos: `snake_case`.
- Campos de creación: `created_at`.
- Campos modificables: `updated_at`.
- Claves foráneas: `<entity>_id`.
- Contenido estructurado: `jsonb` únicamente cuando su estructura pueda evolucionar.

---

# Modelo general

Usuario
├── Perfil
├── Preferencias
├── Libros anuales
│   ├── Personaje anual
│   ├── Entradas
│   │   └── Escena narrativa
│   │       └── Ilustración
│   ├── Resúmenes diarios
│   ├── Recaps mensuales
│   ├── Recap anual
│   └── Estadísticas anuales
├── Entidades narrativas
│   └── Alias
├── Memorias narrativas
├── Suscripción
├── Contenido compartido
└── Trabajos de generación

# Usuarios y perfiles
profiles

Amplía la cuenta gestionada por Supabase Auth.

Campos:

id
display_name
real_name
protagonist_name
protagonist_description
birth_date
timezone
locale
narrative_tone
symbolic_fantasy_level
skin_tone
hair_style
hair_color
eye_color
clothing_style
onboarding_completed
created_at
updated_at

Reglas:

id coincide con el usuario de Supabase Auth.
Cada usuario tiene un único perfil.
display_name es el nombre mostrado en el perfil básico.
real_name guarda el nombre personal del protagonista.
protagonist_name guarda el nombre narrativo o público.
protagonist_description es opcional y breve.
birth_date es opcional y se almacena como `date`.
timezone se inicializa con el valor enviado por el cliente o con un valor razonable por defecto.
locale se inicializa con el valor enviado por el cliente o con `es-ES`.
Las preferencias básicas de narrativa y avatar se concentran en `profiles` en esta fase.
onboarding_completed permanece en `false` durante esta fase.
El perfil nunca será público por defecto.

Restricciones:

PRIMARY KEY (id)

Creación automática:

- Trigger sobre `auth.users`.
- Inserción idempotente sobre `profiles`.
- RLS activa para lectura y modificación del propio perfil.
- El backend no confía en `user_id` enviado por el frontend.
En esta fase no se introduce una tabla separada para preferencias básicas; la fuente de verdad del protagonista permanece en `profiles`.

---

# Diario CRUD de fase 3

journal_entries

Almacena las entradas privadas de la fase 3.

Campos:

id
user_id
title
content
entry_date
created_at
updated_at

Reglas:

Cada entrada pertenece al usuario autenticado.
title es opcional y puede ser nulo.
content es obligatorio.
entry_date representa la fecha logica de la entrada.
created_at guarda el momento tecnico de creacion.
updated_at se actualiza en cada edicion.
Varias entradas pueden compartir la misma fecha.
La historia del dia se obtiene agrupando cronologicamente estas entradas.
La fase 3 no utiliza IA ni genera escenas.

Restricciones:

PRIMARY KEY (id)
CHECK (char_length(trim(content)) > 0)
CHECK (char_length(trim(content)) <= 12000)
CHECK (title is null or char_length(trim(title)) between 1 and 120)

Indices recomendados:

(user_id, entry_date desc, created_at desc)
(user_id, created_at desc)
(user_id, updated_at desc)

Seguridad:

RLS activa.
Politicas para leer, crear, editar y eliminar solo las propias entradas.
El backend nunca confia en un `user_id` enviado por el frontend.

user_preferences

Configuración general del usuario.

Campos:

id
user_id
daily_reminder_enabled
daily_reminder_time
notifications_enabled
reduced_motion
created_at
updated_at

Reglas:

Cada usuario tiene un único registro.
Las preferencias no modifican libros anteriores.
Las preferencias visuales no alteran contenido ya generado.

Restricciones:

UNIQUE (user_id)

# Escenas narrativas de fase 4
narrative_scenes

Almacena la escena narrativa generada para una entrada del diario.

Campos:

id
user_id
journal_entry_id
title
content
generation_status
provider
model
prompt_version
generation_attempts
last_error_code
generation_started_at
generated_at
created_at
updated_at

Estados de generation_status:

pending
processing
completed
failed

Reglas:

Cada entrada del diario puede tener como maximo una escena narrativa activa.
La escena se genera a partir de la entrada original, pero no la sobrescribe.
La entrada original permanece intacta.
title y content pueden ser nulos mientras la escena esta pendiente o fallida.
Una escena completada no debe regenerarse automaticamente.
Los reintentos tecnicos solo actuan sobre escenas pendientes o fallidas.
provider y model permiten trazabilidad sin acoplar la aplicacion a un proveedor concreto.
prompt_version permite versionar el prompt del backend.

Restricciones:

PRIMARY KEY (id)
UNIQUE (journal_entry_id)
CHECK (generation_status in ('pending', 'processing', 'completed', 'failed'))
CHECK (generation_attempts >= 0)

Indices recomendados:

(journal_entry_id)
(user_id, created_at desc)
(user_id, generation_status, updated_at desc)

Seguridad:

RLS activa.
Politicas para leer, crear, editar y eliminar solo las propias escenas.
El backend nunca confia en un `user_id` enviado por el frontend.

# Libros anuales
books

Representa un año de la vida del usuario.

Campos:

id
user_id
year
title
status
started_at
closed_at
created_at
updated_at

Estados:

active
closed

Reglas:

Solo puede existir un libro por usuario y año.
El libro activo corresponde al año actual del usuario.
Los libros cerrados permanecen accesibles.
Cerrar un libro no modifica su contenido.
El título podrá generarse o asignarse posteriormente.

Restricciones:

UNIQUE (user_id, year)

# Personaje anual
annual_characters

Define el personaje y avatar utilizado durante un libro.

Campos:

id
book_id
user_id
character_type
skin_tone
eye_color
hair_color
hair_style
clothing_color
avatar_prompt
avatar_url
created_at
updated_at

Reglas:

Cada libro tiene un único personaje anual.
El personaje representa exclusivamente al protagonista.
El personaje no cambia automáticamente.
Los cambios de avatar afectan únicamente a ilustraciones futuras.
Los libros e ilustraciones anteriores permanecen inalterables.
avatar_prompt almacena una descripción visual compacta y reutilizable.
La URL debe apuntar a almacenamiento privado o controlado.

Restricciones:

UNIQUE (book_id)

# Entradas del diario
entries

Almacena el texto original y privado escrito por el usuario.

Campos:

id
user_id
book_id
entry_date
original_text
word_count
created_at
deleted_at

Reglas:

entry_date se calcula usando la zona horaria del usuario.
Cambiar la zona horaria solo afecta a nuevas entradas.
Las entradas históricas conservan su fecha de diario original.
Las fechas técnicas continúan almacenándose con zona horaria.
La entrada registra automáticamente fecha y hora.
El texto original no puede editarse.
Una entrada genera una única escena.
Una entrada eliminada no podrá recuperarse desde la aplicación.
El contenido original nunca se utilizará en funciones públicas.
El plan Free permite un máximo de tres entradas diarias.
El plan Premium permite entradas diarias ilimitadas.
El límite debe validarse en el backend dentro de una operación segura.

Inmutabilidad:

No existe updated_at para el contenido.
Solo podrá modificarse información técnica que no altere el texto.
El texto no se sobrescribe después de guardarse.

# Emociones
emotions

Catálogo de emociones disponibles.

Campos:

id
code
name
emoji
is_active
sort_order
created_at
updated_at

Reglas:

code es estable y único.
name puede traducirse.
Desactivar una emoción no elimina registros históricos.

Restricciones:

UNIQUE (code)
entry_emotions

Relaciona entradas con emociones.

Campos:

id
entry_id
emotion_id
intensity
created_at

Reglas:

Una entrada puede tener una o varias emociones.
La intensidad utiliza una escala de 1 a 5 definida por producto.
La IA debe respetar las emociones seleccionadas.
El usuario no podrá modificar las emociones después de guardar la entrada.

Restricciones:

UNIQUE (entry_id, emotion_id)
CHECK (intensity BETWEEN 1 AND 5)

# Escenas narrativas
scenes

Almacena la narración generada para una entrada.

Campos:

id
user_id
book_id
entry_id
title
narrative_text
story_status
provider
model
prompt_version
generation_attempts
last_error_code
generation_started_at
story_completed_at
avatar_snapshot
created_at

Estados de story_status:

pending
processing
completed
failed

Reglas:

Cada entrada tiene una única escena.
La escena se genera automáticamente.
Una escena completada no puede regenerarse.
Los reintentos solo pueden completar una escena pendiente o fallida.
La escena no puede editarse.
El contenido generado puede compartirse únicamente por decisión del usuario.
Los errores técnicos no deben almacenar el texto privado completo.
provider y model permiten trazabilidad sin acoplar la aplicación a un proveedor.
avatar_snapshot almacena un snapshot visual compacto del avatar aplicable a la entrada.

Restricciones:

UNIQUE (entry_id)

# Ilustraciones
illustrations

Almacena la ilustración asociada a una escena.

Campos:

id
user_id
scene_id
image_status
image_url
thumbnail_url
provider
model
prompt_version
generation_attempts
last_error_code
generation_started_at
image_completed_at
avatar_snapshot
created_at

Estados de image_status:

pending
processing
completed
failed

Reglas:

Cada escena tiene como máximo una ilustración.
La ilustración se genera después de la narración.
Su fallo no bloquea la lectura.
Una ilustración completada no puede regenerarse.
Los reintentos solo completan una generación pendiente o fallida.
La imagen debe respetar el avatar y el estilo definidos.
El archivo se almacena con acceso privado o controlado.
avatar_snapshot conserva el snapshot visual usado para la escena.

Restricciones:

UNIQUE (scene_id)

# Historias del día

La historia del día no necesita una tabla propia en el MVP.

Se obtiene agrupando las escenas por:

user_id
entry_date

Orden:

entries.created_at ASC

Reglas:

Cada entrada genera una escena.
Todas las escenas de una fecha forman la historia del día.
Añadir una nueva escena no modifica las anteriores.
Si el usuario solo escribe una vez, la historia del día contiene una escena.
La interfaz mostrará las escenas en orden cronológico.

No existe una unidad diaria adicional.

# Resúmenes diarios
daily_summaries

Mantiene un resumen incremental del día.

Campos:

id
user_id
book_id
summary_date
summary_text
important_events
people_referenced
places_referenced
last_entry_id
prompt_version
created_at
updated_at

Reglas:

Solo existe un resumen por usuario y fecha.
Se actualiza usando el resumen anterior y la nueva escena.
No relee todas las escenas del día salvo proceso de reparación.
Se utiliza para mantener continuidad con bajo consumo de tokens.
No se muestra al usuario.
No sustituye a las entradas ni a las escenas.

Restricciones:

UNIQUE (user_id, summary_date)

# Memorias narrativas
narrative_memories

Almacena memorias compactas por nivel temporal.

Campos:

id
user_id
book_id
memory_type
period_key
summary_text
important_events
open_threads
entities_referenced
prompt_version
created_at
updated_at

Valores de memory_type:

monthly
annual
permanent

Uso de period_key:

monthly   → 2026-07
annual    → 2026
permanent → global

Reglas:

Cada memoria utiliza información resumida.
La memoria mensual mantiene continuidad entre días y meses.
La memoria anual conserva la evolución del libro.
La memoria permanente contiene únicamente información estable.
Reiniciar memoria elimina o desactiva estos registros.
Las memorias no deben contener texto completo innecesario.
Las memorias no son visibles públicamente.

Restricciones:

UNIQUE (user_id, memory_type, period_key)

# Entidades narrativas
narrative_entities

Representa personas y animales reales mencionados por el usuario.

Campos:

id
user_id
entity_type
canonical_name
relationship
description
species
is_active
first_seen_at
last_seen_at
created_at
updated_at

Valores de entity_type:

person
animal

Reglas:

Conservan su identidad real.
No reciben automáticamente roles fantásticos.
canonical_name es el nombre preferido para la narración.
relationship describe la relación expresada por el usuario.
description solo contiene información conocida.
species solo aplica a animales y puede quedar vacío cuando no se conozca.
Una entidad no desaparece por falta de menciones recientes.
Los cambios reales deben proceder de información del usuario.
entity_aliases

Relaciona diferentes formas de nombrar a una misma entidad.

Campos:

id
user_id
entity_id
alias
confidence
confirmed_by_user
created_at

Reglas:

Un alias puede ser un nombre, diminutivo o referencia habitual.
La aplicación solo unificará alias con contexto suficiente.
Las coincidencias dudosas no se fusionan automáticamente.
El usuario podrá confirmar o corregir asociaciones en una versión futura.

Restricciones recomendadas:

UNIQUE (user_id, entity_id, alias)

# Acontecimientos importantes
important_events

Almacena hechos relevantes detectados para los recaps.

Campos:

id
user_id
book_id
entry_id
event_date
event_type
title
summary
importance
entity_ids
place
created_at

Ejemplos de event_type:

achievement
relationship
family
health
work
education
travel
purchase
loss
change
other

Reglas:

Todo acontecimiento procede de una entrada real.
No se crean hechos nuevos.
importance utiliza una escala definida técnicamente.
Los acontecimientos pueden alimentar recaps y memoria.
Eliminar la entrada asociada impide usar el acontecimiento en futuras generaciones.
Los recaps ya generados no se reescriben.

# Recaps mensuales
monthly_recaps

Almacena el recap de un mes.

Campos:

id
user_id
book_id
year
month
recap_text
stats_snapshot
generation_status
provider
model
prompt_version
generation_attempts
generated_at
created_at

Estados de generation_status:

pending
processing
completed
failed

Reglas:

Solo existe un recap por libro y mes.
Se genera usando resúmenes diarios y acontecimientos importantes.
No necesita leer todas las entradas originales.
Una vez completado permanece inmutable.
Puede compartirse.
Puede incluir estadísticas del periodo.

Restricciones:

UNIQUE (book_id, year, month)

# Recaps anuales
yearly_recaps

Almacena las versiones anuales.

Campos:

id
user_id
book_id
recap_type
title
recap_text
stats_snapshot
cover_url
generation_status
provider
model
prompt_version
generation_attempts
generated_at
created_at

Valores de recap_type:

free
premium

Reglas:

El recap gratuito utiliza principalmente los recaps mensuales.
El recap Premium puede utilizar recaps, resúmenes y escenas necesarias.
Ambas versiones pueden coexistir.
Cada tipo se genera una única vez.
Una versión completada no se regenera.
El contenido puede compartirse.
La portada podrá generarse de forma independiente.

Restricciones:

UNIQUE (book_id, recap_type)

# Estadísticas
annual_statistics

Almacena estadísticas agregadas del libro.

Campos:

id
user_id
book_id
days_written
entries_count
words_written
emotion_counts
happy_days
important_events_count
people_counts
current_streak
longest_streak
calculated_at

Reglas:

Las estadísticas se derivan de datos reales.
No se utilizan como diagnóstico emocional.
emotion_counts podrá almacenarse como jsonb.
happy_days se basa en reglas documentadas, no en interpretación clínica.
Los valores pueden recalcularse.

Restricciones:

UNIQUE (book_id)

# Rachas y logros
achievements

Catálogo de logros.

Campos:

id
code
name
description
icon
is_active
created_at
updated_at

Restricciones:

UNIQUE (code)
user_achievements

Logros obtenidos por el usuario.

Campos:

id
user_id
achievement_id
book_id
unlocked_at
metadata

Reglas:

Un logro no altera el contenido narrativo.
metadata conserva el contexto mínimo necesario.
Un mismo logro podrá repetirse por libro si así se define.

# Suscripciones
subscriptions

Representa el plan activo del usuario.

Campos:

id
user_id
plan
status
provider
provider_customer_id
provider_subscription_id
started_at
current_period_end
cancelled_at
created_at
updated_at

Valores de plan:

free
premium

Estados:

active
past_due
cancelled
expired

Reglas:

Cada usuario tiene un único estado de suscripción actual.
El backend valida el plan en cada operación protegida.
El plan Free limita las entradas a tres por día.
El frontend nunca será la única barrera.
Los datos del proveedor de pago no contienen información bancaria sensible.

Restricciones:

UNIQUE (user_id)

# Contenido compartido
shared_content

Permite compartir exclusivamente contenido generado.

Campos:

id
user_id
content_type
content_id
public_token
is_active
expires_at
created_at
revoked_at
snapshot_payload

Valores de content_type:

scene
daily_story
monthly_recap
yearly_recap
illustration

Reglas:

Nunca referencia directamente una entrada privada como contenido visible.
El usuario decide qué compartir.
El enlace puede revocarse.
El token público debe ser impredecible.
El contenido compartido debe limitarse a la versión generada.
El acceso público no expone memoria, perfil privado ni texto original.
snapshot_payload conserva el snapshot generado en el momento de compartir.

Restricciones:

UNIQUE (public_token)

# Trabajos de generación
generation_jobs

Registra procesos pendientes o fallidos.

Campos:

id
user_id
job_type
resource_id
status
attempts
max_attempts
next_retry_at
locked_at
last_error_code
created_at
updated_at
completed_at

Valores de job_type:

scene
illustration
daily_summary
monthly_recap
yearly_recap_free
yearly_recap_premium
annual_cover

Estados:

pending
processing
completed
failed
cancelled

Reglas:

Permite reintentos sin Redis en la versión inicial.
Cada trabajo debe ser idempotente.
No debe crear contenido duplicado.
Solo se reintenta hasta max_attempts.
El usuario puede reactivar trabajos permitidos desde la interfaz.
El contenido privado no se almacena en el mensaje de error.
Si la memoria se reinicia, los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior deben invalidarse o cancelarse.

Restricción recomendada:

UNIQUE (job_type, resource_id)

# Reinicio de memoria

Al reiniciar la memoria narrativa se eliminan o invalidan:

Memorias mensuales.
Memorias anuales.
Memoria permanente.
Resúmenes internos definidos para continuidad.
Relaciones inferidas no necesarias para conservar el diario.

Se conservan:

Cuenta.
Perfil.
Libros.
Personajes anuales.
Entradas.
Emociones.
Escenas.
Ilustraciones.
Recaps.
Estadísticas históricas.
Contenido compartido activo.

Reglas:

Las nuevas generaciones no utilizarán el contexto anterior.
Los contenidos ya generados no se modificarán.
La acción requiere confirmación explícita.
La operación debe quedar registrada técnicamente sin guardar el contenido borrado.

# Eliminación de una entrada

Eliminar una entrada implica eliminar:

Texto original.
Emociones asociadas.
Escena narrativa.
Ilustración.
Trabajo de generación pendiente.
Referencias de memoria vinculadas.
Acontecimientos derivados que no deban conservarse.

Reglas:

La eliminación es irreversible desde la aplicación.
Los recaps ya generados no se modifican.
Los futuros recaps no utilizarán la entrada eliminada.
Si existía contenido compartido asociado, debe revocarse.
La eliminación debe realizarse dentro de una transacción.

# Eliminación de cuenta

Eliminar la cuenta implica:

Revocar contenido compartido.
Eliminar archivos privados.
Eliminar suscripciones o referencias internas.
Eliminar todos los datos asociados.
Solicitar la eliminación de la cuenta de Supabase Auth.

Reglas:

La operación requiere confirmación reforzada.
Debe respetar las obligaciones legales aplicables.
No deben quedar entradas, escenas ni memorias accesibles.
Los datos anónimos únicamente podrán conservarse si no permiten identificar al usuario.

# Seguridad y acceso

Todas las tablas privadas deberán protegerse mediante:

Autenticación.
Autorización por propietario.
Row Level Security cuando corresponda.
Validación desde el backend.
Políticas que impidan acceso cruzado entre usuarios.

Regla general:

resource.user_id = authenticated_user.id

El backend utilizará credenciales privilegiadas únicamente cuando sea necesario y nunca confiará en un user_id enviado por el frontend.

# Índices recomendados
Entradas
(user_id, entry_date)
(user_id, created_at)
(book_id, entry_date)
Escenas
(user_id, story_status)
(book_id, created_at)
Ilustraciones
(user_id, image_status)
Memorias
(user_id, memory_type, period_key)
Entidades
(user_id, canonical_name)
(user_id, entity_type)
Trabajos
(status, next_retry_at)
(user_id, status)
Recaps
(book_id, year, month)
(user_id, generated_at)

Los índices definitivos se validarán según las consultas reales de la API.

# Relaciones principales
auth.users
    1 ─── 1 profiles
    1 ─── 1 user_preferences
    1 ─── N books
    1 ─── N entries
    1 ─── N narrative_entities
    1 ─── N narrative_memories
    1 ─── 1 subscriptions

books
    1 ─── 1 annual_characters
    1 ─── N entries
    1 ─── N daily_summaries
    1 ─── N monthly_recaps
    1 ─── N yearly_recaps
    1 ─── 1 annual_statistics

entries
    1 ─── N entry_emotions
    1 ─── 1 scenes
    1 ─── N important_events

scenes
    1 ─── 0..1 illustrations

narrative_entities
    1 ─── N entity_aliases

# Restricciones críticas

La base de datos deberá impedir:

Más de un libro por usuario y año.
Más de un personaje anual por libro.
Más de una escena por entrada.
Más de una ilustración por escena.
Más de un recap mensual por mes y libro.
Más de un recap anual por tipo y libro.
Acceso entre usuarios.
Sobrescritura accidental de entradas.
Duplicación de trabajos de generación.
Compartición directa del texto original.

El máximo de tres entradas diarias del plan Free se validará desde el backend mediante una operación segura para evitar condiciones de carrera.

# Auditoría técnica

Podrán registrarse eventos técnicos como:

Inicio de generación.
Finalización.
Fallo.
Reintento.
Reinicio de memoria.
Eliminación de cuenta.

Los registros nunca deben contener:

Texto completo de entradas.
Narraciones completas.
Prompts completos con información privada.
Credenciales.
Tokens.

# Fuera del MVP

No se incluyen inicialmente:

Base de datos vectorial.
Embeddings.
Redis.
Cola externa.
Edición colaborativa.
Versionado de entradas.
Comentarios públicos.
Red social.
Modo offline completo.
Varios protagonistas por libro.

Estas capacidades requerirán una decisión documentada antes de añadirse.

# Principio final

La base de datos debe conservar la historia del usuario sin obligar a la inteligencia artificial a releerla completa.

Las entradas guardan la realidad.

Las escenas guardan su narración.

Los resúmenes conservan el contexto.

Cada página permanece inalterable después de ser escrita.
