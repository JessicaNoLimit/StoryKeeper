# Security

## Estado

ðŸŸ¡ En desarrollo

---

# Objetivo

Definir las reglas de seguridad y privacidad que deberÃ¡n respetar todas las partes de la aplicaciÃ³n.

El contenido del diario debe tratarse como informaciÃ³n privada desde su creaciÃ³n hasta su eliminaciÃ³n.

---

# Principios

- Privacidad por defecto.
- Acceso basado en el propietario del recurso.
- MÃ­nimos privilegios.
- MÃ­nimos datos necesarios.
- Defensa en profundidad.
- ValidaciÃ³n en frontend y backend.
- El backend es la autoridad final.
- NingÃºn proveedor externo es confiable por defecto.
- Los errores nunca deben exponer informaciÃ³n sensible.

---

# ClasificaciÃ³n de datos

## Datos privados

- Entradas originales.
- Emociones e intensidades.
- Memorias narrativas.
- ResÃºmenes internos.
- Personas, animales y alias detectados.
- Perfil y preferencias.
- EstadÃ­sticas personales.
- Ilustraciones no compartidas.
- Recaps no compartidos.

## Datos compartibles

Ãšnicamente cuando el usuario lo autorice:

- Escenas narrativas.
- Historias del dÃ­a.
- Ilustraciones.
- Recaps mensuales.
- Recaps anuales.

## Datos secretos

- Claves de proveedores de IA.
- Claves de Supabase.
- Secretos de autenticaciÃ³n.
- Credenciales de correo.
- Secretos de pagos.
- Tokens internos.
- Firmas de webhooks.

Los secretos nunca se almacenan en el repositorio.

---

# AutenticaciÃ³n

La autenticaciÃ³n se gestiona mediante Supabase Auth.

Reglas:

- Las rutas privadas requieren una sesiÃ³n vÃ¡lida.
- El backend valida el token en cada peticiÃ³n protegida.
- El usuario se obtiene desde el token.
- Nunca se confÃ­a en un `user_id` enviado por el frontend.
- Las contraseÃ±as no se almacenan ni procesan manualmente.
- La recuperaciÃ³n de contraseÃ±a no confirma si una cuenta existe.
- Las sesiones invÃ¡lidas o caducadas se rechazan.

---

# AutorizaciÃ³n

Cada operaciÃ³n privada deberÃ¡ comprobar:

```text
resource.user_id = authenticated_user.id

Reglas:

Un usuario nunca accede a recursos de otro.
Conocer un UUID no concede acceso.
La autorizaciÃ³n se valida en backend.
Row Level Security aÃ±ade una segunda barrera.
Las operaciones administrativas requieren permisos especÃ­ficos.
Las URLs privadas no sustituyen la autorizaciÃ³n.
Row Level Security

Las tablas privadas deberÃ¡n utilizar polÃ­ticas RLS cuando sean accesibles mediante Supabase.

Las polÃ­ticas permitirÃ¡n Ãºnicamente:

Leer recursos propios.
Crear recursos asociados al usuario autenticado.
Eliminar recursos propios cuando la regla funcional lo permita.
Modificar Ãºnicamente campos autorizados.

Las credenciales privilegiadas:

Solo se utilizan en backend.
Nunca se envÃ­an al frontend.
No anulan las comprobaciones de propiedad de la aplicaciÃ³n.
Entradas del diario
El texto original nunca es pÃºblico.
No existe endpoint pÃºblico para entradas.
No puede incluirse en enlaces compartidos.
No puede aparecer en logs.
No puede enviarse completo cuando un resumen sea suficiente.
No puede utilizarse despuÃ©s de ser eliminado.
No puede modificarse despuÃ©s de guardarse.
Inteligencia artificial

Toda llamada a proveedores de IA se realiza desde el backend.

Antes de enviar informaciÃ³n:

Seleccionar Ãºnicamente el contexto necesario.
Excluir identificadores tÃ©cnicos.
Evitar datos personales irrelevantes.
Preferir resÃºmenes frente al historial completo.
Aplicar las reglas de memoria y privacidad.

Reglas:

Las claves de IA nunca llegan al frontend.
No se envÃ­a toda la vida del usuario.
No se envÃ­an escenas eliminadas.
Los prompts completos con datos privados no se registran.
Las respuestas se validan antes de guardarse.
El proveedor utilizado debe poder sustituirse.
Los fallos externos no deben borrar la entrada original.
ValidaciÃ³n de datos

Todas las entradas de la API se validan mediante esquemas.

Se validarÃ¡:

Tipo.
Formato.
Longitud.
Valores permitidos.
Identificadores.
Fechas.
Emociones.
Estados.
Propiedad del recurso.

El frontend puede validar para mejorar la experiencia.

El backend siempre realiza la validaciÃ³n definitiva.

ProtecciÃ³n frente a inyecciÃ³n
No construir consultas SQL concatenando texto.
Utilizar consultas parametrizadas.
Escapar contenido cuando se renderice como HTML.
No ejecutar contenido generado por IA.
No interpretar entradas como cÃ³digo.
Sanitizar contenido compartido cuando sea necesario.
Evitar dangerouslySetInnerHTML salvo necesidad justificada y contenido saneado.
LÃ­mites de uso

La API deberÃ¡ aplicar:

Rate limiting por usuario e IP cuando proceda.
LÃ­mites de longitud de entrada.
MÃ¡ximo de reintentos.
Control de trabajos simultÃ¡neos.
LÃ­mites Free y Premium desde backend.
ProtecciÃ³n contra solicitudes duplicadas.
Claves de idempotencia en operaciones crÃ­ticas.

Los lÃ­mites nunca dependerÃ¡n Ãºnicamente del frontend.

Estados y concurrencia

Las operaciones de generaciÃ³n deberÃ¡n evitar:

Generaciones duplicadas.
Reintentos simultÃ¡neos.
Sobrescritura de escenas completadas.
Superar el lÃ­mite diario mediante peticiones concurrentes.
Crear varios recaps del mismo periodo.

Se utilizarÃ¡n:

Restricciones Ãºnicas.
Transacciones.
Estados persistidos.
Operaciones idempotentes.
Bloqueos cuando sean necesarios.
Archivos y almacenamiento

Avatares, ilustraciones, portadas y exportaciones se almacenan de forma privada o controlada.

Reglas:

Utilizar rutas no predecibles.
Validar tipo y tamaÃ±o de archivo.
Utilizar URLs firmadas con caducidad para archivos privados.
No confiar en la extensiÃ³n proporcionada por el usuario.
No permitir ejecuciÃ³n de archivos.
Eliminar archivos asociados cuando corresponda.
Revocar el acceso al eliminar o dejar de compartir contenido.
Contenido compartido

Solo puede compartirse contenido generado.

Cada enlace pÃºblico deberÃ¡:

Utilizar un token impredecible.
Mostrar Ãºnicamente el contenido autorizado.
Poder revocarse.
Respetar la fecha de caducidad.
Evitar identificadores internos innecesarios.
No exponer perfil, memoria ni entrada original.
No permitir navegar hacia otros recursos del usuario.
Reflejar un snapshot inmutable del contenido generado existente en el momento de compartir.
No mostrar contenido añadido despues del enlace original.
Cuando el token no exista debe responder 404.
Cuando el enlace se haya revocado o caducado debe responder 410 y mostrar una pantalla informativa no tecnica.

La ausencia de caducidad no impide su revocaciÃ³n manual.

Logs

Los logs pueden incluir:

Tipo de operaciÃ³n.
Estado.
CÃ³digo de error.
Identificador tÃ©cnico del trabajo.
DuraciÃ³n.
Proveedor utilizado.
NÃºmero de intento.

Los logs nunca incluirÃ¡n:

Texto completo del diario.
Narraciones completas.
Memorias completas.
Prompts con datos personales.
ContraseÃ±as.
Tokens de sesiÃ³n.
Claves privadas.
URLs firmadas completas.
Datos bancarios.
Errores

Los mensajes de error para el usuario deberÃ¡n ser comprensibles y seguros.

No deben revelar:

Consultas SQL.
Trazas internas.
Nombres de tablas.
Rutas del servidor.
Claves.
ConfiguraciÃ³n.
Respuestas privadas del proveedor.
Existencia de recursos ajenos.

Los detalles tÃ©cnicos se registrarÃ¡n Ãºnicamente de forma segura.

Variables de entorno

Los secretos se almacenarÃ¡n en variables de entorno.

El repositorio incluirÃ¡ Ãºnicamente:

.env.example

Reglas:

.env debe estar en .gitignore.
Los ejemplos no contendrÃ¡n valores reales.
Las variables se validarÃ¡n al iniciar la aplicaciÃ³n.
La aplicaciÃ³n deberÃ¡ fallar de forma clara si falta una variable obligatoria.
Los secretos se separarÃ¡n por entorno.
Dependencias

Antes de aÃ±adir una dependencia se comprobarÃ¡:

Necesidad.
Mantenimiento.
Compatibilidad.
Licencia.
Riesgos conocidos.
Alternativas existentes.

Se deberÃ¡n ejecutar auditorÃ­as de dependencias cuando corresponda.

No se ignorarÃ¡n vulnerabilidades crÃ­ticas sin una decisiÃ³n documentada.

CORS y cabeceras

El backend permitirÃ¡ Ãºnicamente los orÃ­genes aprobados.

Se configurarÃ¡n, cuando correspondan:

CORS restrictivo.
Content Security Policy.
ProtecciÃ³n frente a MIME sniffing.
Referrer Policy.
HTTPS obligatorio en producciÃ³n.
Cookies seguras si se utilizan.
ProtecciÃ³n frente a framing.

No se utilizarÃ¡ * en rutas autenticadas.

AplicaciÃ³n Android

En la aplicaciÃ³n empaquetada con Capacitor:

No se incluirÃ¡n secretos.
El almacenamiento local se limitarÃ¡ al mÃ­nimo.
Los tokens deberÃ¡n protegerse mediante mecanismos adecuados.
No se guardarÃ¡n entradas completas sin necesidad.
Los enlaces externos se validarÃ¡n.
Los permisos del dispositivo se solicitarÃ¡n solo cuando sean necesarios.
Cada permiso deberÃ¡ tener una finalidad visible para el usuario.
Copias y recuperaciÃ³n

Las copias de seguridad deberÃ¡n:

Mantener el mismo nivel de privacidad.
Estar restringidas al personal autorizado.
No utilizarse como fuente narrativa.
Respetar los plazos de eliminaciÃ³n aplicables.
Permitir recuperaciÃ³n ante fallos sin exponer datos entre usuarios.
EliminaciÃ³n
Entrada

Al eliminar una entrada:

Se elimina su contenido privado.
Se eliminan sus datos derivados definidos.
Se revocan enlaces relacionados.
Deja de utilizarse en futuras generaciones.
Memoria

Al reiniciar memoria:

Se elimina o invalida el contexto narrativo.
Se conservan los contenidos histÃ³ricos definidos.
Ninguna generaciÃ³n futura utiliza la memoria anterior.
Cuenta

Al eliminar una cuenta:

Se revocan sesiones y enlaces.
Se eliminan archivos y datos asociados.
Se cancela o desvincula la suscripciÃ³n.
Se elimina la cuenta de autenticaciÃ³n.
No permanece contenido accesible.
AdministraciÃ³n

Las funciones administrativas deberÃ¡n:

Estar separadas del acceso normal.
Utilizar roles explÃ­citos.
Aplicar mÃ­nimos privilegios.
Registrar acciones relevantes.
Evitar mostrar entradas privadas salvo necesidad excepcional y autorizada.

La moderaciÃ³n no concede acceso general al diario de los usuarios.

Incidentes

Ante un incidente de seguridad:

Limitar el acceso afectado.
Revocar secretos comprometidos.
Conservar evidencias tÃ©cnicas sin ampliar la exposiciÃ³n.
Identificar datos y usuarios afectados.
Corregir la causa.
Documentar la incidencia.
Cumplir las obligaciones legales de comunicaciÃ³n aplicables.
RevisiÃ³n

La seguridad deberÃ¡ revisarse especialmente cuando cambien:

AutenticaciÃ³n.
Base de datos.
Proveedores de IA.
ComparticiÃ³n.
Pagos.
Almacenamiento.
AplicaciÃ³n Android.
Tratamiento de menores.
Reglas de eliminaciÃ³n.
Fuera del MVP

No se incluirÃ¡n inicialmente:

MensajerÃ­a entre usuarios.
Perfiles pÃºblicos.
Comentarios.
ImportaciÃ³n de archivos externos.
Acceso de terceros mediante API.
PublicaciÃ³n automÃ¡tica.
ModeraciÃ³n del texto privado.

Cualquiera de estas funciones exigirÃ¡ una revisiÃ³n de seguridad previa.

Principio final

La entrada original es el dato mÃ¡s valioso y sensible de la aplicaciÃ³n.

Debe guardarse antes de iniciar cualquier generaciÃ³n, permanecer privada durante toda su existencia y desaparecer cuando el usuario decida eliminarla.

La creatividad nunca tendrÃ¡ prioridad sobre la privacidad.
