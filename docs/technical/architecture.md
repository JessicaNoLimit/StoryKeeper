# Architecture

## Estado

ðŸŸ¡ En desarrollo

---

# Objetivo

Definir la arquitectura general de la aplicaciÃ³n y las responsabilidades principales de cada parte del sistema.

La arquitectura debe priorizar:

- Claridad.
- Seguridad.
- Escalabilidad.
- ReutilizaciÃ³n.
- Bajo consumo de recursos.
- Compatibilidad entre web y Android.
- SustituciÃ³n sencilla de proveedores de IA.

---

# Estructura general

El proyecto utiliza un monorepo sencillo:

/
â”œâ”€â”€ frontend/
â”œâ”€â”€ backend/
â”œâ”€â”€ database/
â”œâ”€â”€ docs/
â”œâ”€â”€ assets/
â”œâ”€â”€ scripts/
â”œâ”€â”€ AGENTS.md
â””â”€â”€ README.md

Cada carpeta mantiene una responsabilidad independiente.

# Frontend
TecnologÃ­as
React.
Vite.
Tailwind CSS.
PWA.
Capacitor para Android.
Responsabilidades

El frontend se encarga de:

Interfaz de usuario.
NavegaciÃ³n.
Formularios.
Estados de carga.
VisualizaciÃ³n de entradas, escenas y recaps.
PersonalizaciÃ³n del personaje y avatar.
ComparticiÃ³n de contenido generado.
IntegraciÃ³n con funciones del dispositivo mediante Capacitor.

# Reglas
DiseÃ±o mobile first.
Compatible con web, PWA y Android.
No contiene claves privadas.
No llama directamente a proveedores de IA.
No accede directamente a informaciÃ³n privada sin autorizaciÃ³n.
Toda lÃ³gica sensible se ejecuta en el backend.
Los componentes deben ser reutilizables.
La interfaz debe respetar la documentaciÃ³n de diseÃ±o.

# Backend
TecnologÃ­as
Node.js.
Express.
Zod para validaciÃ³n.
Servicios separados por responsabilidad.
Responsabilidades

El backend se encarga de:

AutenticaciÃ³n y autorizaciÃ³n.
Reglas de negocio.
Acceso seguro a la base de datos.
GeneraciÃ³n narrativa.
GeneraciÃ³n de ilustraciones.
GestiÃ³n de memoria.
Recaps.
Reintentos.
LÃ­mites de uso.
ValidaciÃ³n de planes Free y Premium.
ComparticiÃ³n segura.
GestiÃ³n de errores.

# Reglas
Todas las peticiones deben validarse.
Cada recurso privado debe comprobar la identidad de su propietario.
La generaciÃ³n mediante IA se realiza exclusivamente en el backend.
Los controladores no deben contener lÃ³gica de negocio compleja.
La lÃ³gica debe vivir en servicios especializados.
Los servicios de IA deben estar desacoplados del proveedor concreto.

# OrganizaciÃ³n interna del backend

La estructura exacta podrÃ¡ evolucionar, pero deberÃ¡ separar responsabilidades.

backend/
â””â”€â”€ src/
    â”œâ”€â”€ config/
    â”œâ”€â”€ controllers/
    â”œâ”€â”€ routes/
    â”œâ”€â”€ services/
    â”œâ”€â”€ repositories/
    â”œâ”€â”€ middlewares/
    â”œâ”€â”€ providers/
    â”œâ”€â”€ schemas/
    â”œâ”€â”€ utils/
    â”œâ”€â”€ prompts/
    â””â”€â”€ tests/

# Capas
Routes

Definen rutas y enlazan middleware con controladores.

Controllers

Reciben peticiones y devuelven respuestas.

Services

Contienen reglas de negocio y coordinaciÃ³n de procesos.

Repositories

Centralizan el acceso a datos.

Providers

Encapsulan servicios externos como IA, almacenamiento o correo.

Schemas

Contienen validaciones de entrada y salida.

# Base de datos
Plataforma
PostgreSQL mediante Supabase.
Responsabilidades

La base de datos almacena:

Usuarios.
Perfiles.
Personajes anuales.
Avatares.
Entradas privadas.
Escenas narrativas.
Historias del dÃ­a.
Personas y animales detectados.
Alias.
Memorias resumidas.
Recaps.
Estados de generaciÃ³n.
Suscripciones.
EstadÃ­sticas.
Contenido compartido.

# Reglas
Toda modificaciÃ³n del esquema requiere una migraciÃ³n.
Las migraciones se almacenan en database/migrations/.
Las entradas originales nunca se exponen pÃºblicamente.
Las relaciones deben impedir el acceso entre usuarios.
Los datos eliminados no deben seguir utilizÃ¡ndose en memoria.
Los recaps ya generados permanecen inmutables.

# AutenticaciÃ³n

La autenticaciÃ³n se gestiona mediante Supabase Auth.

El sistema debe permitir:

Registro.
Inicio de sesiÃ³n.
RecuperaciÃ³n de contraseÃ±a.
VerificaciÃ³n de correo.
Cierre de sesiÃ³n.
EliminaciÃ³n de cuenta.

El backend validarÃ¡ la sesiÃ³n antes de acceder a recursos privados.

# Almacenamiento

Supabase Storage podrÃ¡ utilizarse para:

Avatares.
Ilustraciones.
Portadas.
Archivos exportados.
Recursos compartibles.

Los archivos privados deben utilizar acceso restringido o URLs firmadas.

# Proveedores de inteligencia artificial

Los proveedores deberÃ¡n ser intercambiables.

NarrativeProvider
â”œâ”€â”€ GroqProvider
â”œâ”€â”€ GeminiProvider
â””â”€â”€ FutureProvider
ImageProvider
â”œâ”€â”€ FreeImageProvider
â””â”€â”€ FutureImageProvider

# Reglas
El resto de la aplicaciÃ³n no debe depender de un proveedor concreto.
Cada proveedor implementarÃ¡ una interfaz comÃºn.
Los prompts se gestionarÃ¡n de forma centralizada.
Las respuestas narrativas utilizarÃ¡n salida estructurada.
Los errores del proveedor se transformarÃ¡n en errores internos controlados.
Cambiar de proveedor no debe afectar a las reglas narrativas.

#Generación narrativa
Flujo
Guardar entrada
→ Persistir entrada original
→ Crear escena con story_status: pending
→ story_status: processing
→ Guardar narración
→ story_status: completed
→ Actualizar resumen diario y memoria necesaria
→ Crear o activar ilustración con image_status: pending
→ image_status: processing
→ Guardar ilustración
→ image_status: completed

Si falla la narración:

story_status: failed
→ Reintentos automáticos limitados
→ Usuario pulsa "Completar historia"
→ Nuevo intento

Si falla la ilustración:

image_status: failed
→ La narración sigue disponible
→ Usuario pulsa "Completar ilustración"
→ Nuevo intento de imagen

# Reglas
La entrada se guarda antes de cualquier llamada externa.
Nunca se pierde el texto original por un fallo externo.
Una narración completada no puede regenerarse.
Una ilustración completada no puede regenerarse.
Los reintentos solo se permiten en estados pending o failed.
Los reintentos deben ser idempotentes.
No se crearán versiones alternativas.
La ilustración no comienza hasta que la narración esté completada.
El fallo de la ilustración no modifica story_status.

# Estados de generación

Cada proceso mantiene su propio estado.

pending
processing
completed
failed

Campos principales:

story_status
image_status

No se utilizará un único estado para ambos procesos.

# Memoria narrativa

La memoria utiliza una estructura jerárquica e incremental.

Entrada actual
       →
Resumen acumulado del día anterior a esa entrada
       →
Resumen mensual
       →
Resumen anual
       →
Memoria permanente

# Reglas
La IA nunca relee todo el historial.
Cada resumen se actualiza usando el resumen anterior y la nueva información.
Las escenas anteriores del mismo día pueden sustituirse por un resumen acumulado.
El resumen diario se actualiza después de completar la narración.
Solo una operación excepcional de reparación expresamente aprobada podrá reconstruir un resumen desde datos vigentes.
Cada nivel contiene solo información relevante.
Los acontecimientos importantes conservan fecha, tipo, personas y nivel de importancia.
El contexto enviado al modelo debe ser el mínimo necesario.

# Optimización de IA

La versión inicial utilizará proveedores gratuitos.

Por tanto:

Se minimizarán llamadas innecesarias.
Se limitará el contexto.
Se reutilizarán resúmenes.
Se evitará regenerar contenido.
Se separará narración e ilustración.
Se usarán respuestas estructuradas.
Los reintentos serán limitados.
Los procesos no críticos podrán quedar pendientes.
La calidad narrativa no debe depender de enviar todo el historial.

# Planes de usuario
Free
Máximo de tres entradas diarias.
Acceso a funciones gratuitas definidas en producto.
Límites aplicados exclusivamente desde el backend.
Premium
Entradas diarias ilimitadas.
Acceso a funciones Premium.
Validación de suscripción en cada operación protegida.

El frontend nunca será la única barrera para un límite de uso.# API

La comunicaciÃ³n entre frontend y backend utiliza una API HTTP.

La API deberÃ¡:

Usar respuestas JSON.
Validar datos.
Mantener formatos de error consistentes.
Evitar exponer detalles internos.
Aplicar autenticaciÃ³n y autorizaciÃ³n.
Ser versionable si el proyecto lo necesita.
Documentarse en docs/technical/api.md.

# AplicaciÃ³n Android

La aplicaciÃ³n Android se construirÃ¡ con Capacitor a partir del frontend web.

# Reglas
La experiencia principal debe funcionar en mÃ³vil.
La navegaciÃ³n no dependerÃ¡ del escritorio.
Los formularios deberÃ¡n adaptarse al teclado mÃ³vil.
El diseÃ±o debe respetar Ã¡reas seguras del dispositivo.
Las funciones nativas se aÃ±adirÃ¡n mediante adaptadores.
El frontend no debe depender exclusivamente de APIs de navegador no compatibles con Capacitor.

# PWA

La aplicaciÃ³n web podrÃ¡ instalarse como PWA.

La PWA deberÃ¡ permitir:

InstalaciÃ³n.
Icono propio.
Pantalla de inicio.
Experiencia independiente del navegador.
PÃ¡gina offline bÃ¡sica.

El modo offline completo queda fuera del MVP salvo que se apruebe despuÃ©s.

# Seguridad

La arquitectura aplica:

Privacidad por defecto.
MÃ­nimos privilegios.
Variables de entorno.
ValidaciÃ³n de entradas.
AutorizaciÃ³n por recurso.
Acceso privado a almacenamiento.
LimitaciÃ³n de peticiones.
SanitizaciÃ³n cuando corresponda.
Registro tÃ©cnico sin contenido privado innecesario.
GeneraciÃ³n de IA Ãºnicamente desde backend.

# Errores

Los errores deben clasificarse como:

ValidaciÃ³n.
AutenticaciÃ³n.
AutorizaciÃ³n.
Recurso inexistente.
LÃ­mite de plan.
Proveedor externo.
GeneraciÃ³n pendiente.
Error interno.

El frontend recibirÃ¡ mensajes comprensibles sin detalles sensibles.

# Pruebas

La arquitectura debe permitir:

Tests unitarios de servicios.
Tests de integraciÃ³n de API.
Tests de autenticaciÃ³n y autorizaciÃ³n.
Tests de lÃ­mites Free y Premium.
Tests de estados de generaciÃ³n.
Tests de memoria.
Tests de respuestas estructuradas de IA.
Tests del flujo principal.

No se exige cobertura total.

Se priorizan las reglas crÃ­ticas.

# AdministraciÃ³n

El panel de administraciÃ³n no forma parte del MVP.

La arquitectura podrÃ¡ dejar preparados:

Roles.
MÃ©tricas.
GestiÃ³n de incidencias.
ConfiguraciÃ³n global.

No se implementarÃ¡ hasta que exista una necesidad aprobada.

# Escalabilidad

La versiÃ³n inicial no utilizarÃ¡ una cola externa.

Los trabajos pendientes se gestionarÃ¡n mediante:

Estados persistidos en PostgreSQL.
Reintentos controlados desde el backend.
Operaciones idempotentes.

La arquitectura deberÃ¡ permitir aÃ±adir en el futuro:

Cola de trabajos.
Redis.
Procesamiento en segundo plano.
MÃ¡s proveedores.
CachÃ©.
Procesos programados.

# Principio final

La arquitectura debe resolver correctamente la versiÃ³n actual sin aÃ±adir complejidad innecesaria.

Debe ser sencilla para el equipo, segura para el usuario y preparada para evolucionar.

La optimizaciÃ³n nunca podrÃ¡ modificar el comportamiento definido del producto.

# IA narrativa actual

La fase 4 usa un proveedor narrativo explicito:

- `NARRATIVE_PROVIDER=groq` usa Groq de forma real.
- `NARRATIVE_PROVIDER=local` solo se activa de forma explicita para tests u offline.
- El prompt central sigue en `backend/src/prompts/narrative.js`.
- Las escenas narrativas se guardan en `narrative_scenes`.
- Las escenas `completed` existentes no se regeneran automaticamente.
- El sistema conserva compatibilidad con el proveedor OpenAI-compatible para escenarios heredados, pero no lo usa por defecto.
