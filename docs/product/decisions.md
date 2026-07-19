# Decisions

## Estado

 En desarrollo

---

# Objetivo

Registrar las decisiones importantes del proyecto y el motivo por el que fueron tomadas.

Este documento evita volver a debatir decisiones ya aprobadas.

Solo se registran decisiones que afectan al producto, la arquitectura o la experiencia de usuario.

---

# Formato

Cada decisiÃ³n seguirÃ¡ esta estructura:

## Fecha

AAAA-MM-DD

### DecisiÃ³n

DescripciÃ³n breve.

### Motivo

Por quÃ© se tomÃ³.

### Consecuencias

QuÃ© implica para el resto del proyecto.

---

# Decisiones

---

## 2026-07-15

### Las entradas del diario no pueden editarse.

#### Motivo

Un diario no reescribe las pÃ¡ginas ya escritas.

Permitir la ediciÃ³n romperÃ­a la continuidad narrativa y obligarÃ­a a regenerar escenas, memorias y recaps.

#### Consecuencias

- Las entradas solo pueden eliminarse.
- Las escenas nunca se regeneran.
- Los recaps permanecen estables.

---

## 2026-07-15

### Una entrada genera una Ãºnica escena.

#### Motivo

Cada momento escrito representa un Ãºnico recuerdo.

Varias versiones romperÃ­an la continuidad del libro.

#### Consecuencias

- No existe botÃ³n "Regenerar".
- Solo existen reintentos tÃ©cnicos.
- La primera generaciÃ³n correcta pasa a ser definitiva.

---

## 2026-07-15

### La historia del dÃ­a estÃ¡ formada por escenas.

#### Motivo

Durante un mismo dÃ­a pueden ocurrir varios acontecimientos importantes.

Cada entrada representa una escena distinta.

#### Consecuencias

- Un dÃ­a puede contener una o varias escenas.
- La biblioteca organiza el contenido por fechas.
- No existe un capÃ­tulo diario adicional.

---

## 2026-07-16

### El plan Free permite un mÃ¡ximo de tres entradas diarias.

#### Motivo

La versiÃ³n gratuita debe seguir siendo Ãºtil sin abrir la puerta a un uso ilimitado.

#### Consecuencias

- El lÃ­mite se valida en backend.
- El plan Premium permite entradas diarias ilimitadas.

---

## 2026-07-16

### La narraciÃ³n y la ilustraciÃ³n tienen estados independientes.

#### Motivo

La imagen no debe bloquear la lectura de la historia.

#### Consecuencias

- `story_status` e `image_status` se gestionan por separado.
- Cada proceso puede fallar y reintentarse de forma independiente.

---

## 2026-07-16

### La entrada se guarda antes de iniciar cualquier generaciÃ³n.

#### Motivo

La privacidad y la integridad del recuerdo tienen prioridad.

#### Consecuencias

- Un fallo externo no borra el texto original.
- Los reintentos solo afectan a la generaciÃ³n.

---

## 2026-07-16

### Los fallos permiten reintentos automÃ¡ticos limitados y reintento manual.

#### Motivo

La recuperaciÃ³n debe ser posible sin crear versiones alternativas.

#### Consecuencias

- Los reintentos automÃ¡ticos son finitos.
- El usuario puede completar manualmente la generaciÃ³n pendiente.

---

## 2026-07-15

### Las personas mantienen siempre su identidad.

#### Motivo

El diario representa la vida real del usuario.

La fantasÃ­a pertenece Ãºnicamente al protagonista.

#### Consecuencias

- No existen roles fantÃ¡sticos para familiares o amigos.
- La IA mantiene nombres, relaciones y continuidad.

---

## 2026-07-15

### El personaje cambia Ãºnicamente al comenzar un nuevo libro anual.

#### Motivo

Las personas evolucionan con el tiempo.

Cada aÃ±o representa una nueva etapa de la vida.

#### Consecuencias

- El personaje permanece estable durante todo el libro.
- El cambio nunca es automÃ¡tico.
- Los libros anteriores permanecen intactos.

---

## 2026-07-15

### La memoria narrativa es incremental.

#### Motivo

Reducir el consumo de tokens y mejorar el rendimiento.

#### Consecuencias

- La IA no relee todo el historial.
- Los resÃºmenes sustituyen al contexto antiguo.
- La memoria permanece ligera y escalable.

---

## 2026-07-15

### La narraciÃ³n tiene prioridad sobre la ilustraciÃ³n.

#### Motivo

La historia es el nÃºcleo del producto.

La imagen solo la acompaÃ±a.

#### Consecuencias

- Una ilustraciÃ³n fallida nunca bloquea la lectura.
- Las imÃ¡genes pueden completarse posteriormente.

---

## 2026-07-15

### Todas las ilustraciones comparten una Ãºnica direcciÃ³n artÃ­stica.

#### Motivo

Construir una identidad visual propia.

#### Consecuencias

- La tecnologÃ­a podrÃ¡ cambiar.
- La identidad visual permanecerÃ¡ constante.

---

## 2026-07-15

### Toda la IA se ejecuta en el backend.

#### Motivo

Proteger las claves, controlar el contexto enviado y mantener una arquitectura segura.

#### Consecuencias

- El frontend nunca accede directamente a proveedores de IA.
- Los prompts permanecen privados.

---

## 2026-07-15

### El contenido original del diario nunca es pÃºblico.

#### Motivo

La privacidad es uno de los pilares del producto.

#### Consecuencias

- Solo puede compartirse contenido generado.
- Las entradas originales nunca tendrÃ¡n enlaces pÃºblicos.

---

## 2026-07-15

### La gamificaciÃ³n nunca castiga al usuario.

#### Motivo

El diario debe acompaÃ±ar, no generar ansiedad.

#### Consecuencias

- No existen mensajes negativos por dejar de escribir.
- La vuelta al diario tambiÃ©n se celebra.

---

## 2026-07-15

### El proyecto sigue la metodologÃ­a Documentation First.

#### Motivo

Reducir decisiones durante el desarrollo y facilitar la colaboraciÃ³n.

#### Consecuencias

- La documentaciÃ³n tiene prioridad sobre la implementaciÃ³n.
- Toda decisiÃ³n importante debe registrarse antes de programarse.

---

---

## 2026-07-16

### La historia del dia es el unico contenedor diario.

#### Motivo

Evitar una entidad diaria adicional que duplicara la misma informacion.

#### Consecuencias

- No existe una unidad diaria separada.
- Una unica escena puede constituir por si sola la historia del dia.
- Las escenas del mismo dia se agrupan cronologicamente.

---

## 2026-07-16

### Compartir crea un snapshot inmutable.

#### Motivo

El enlace compartido debe reflejar solo el contenido existente en el momento de compartir.

#### Consecuencias

- Las escenas añadidas despues no aparecen en el enlace anterior.
- La entrada original no se comparte.
- Cambios posteriores de avatar, perfil o narrativa no alteran el snapshot.

---

## 2026-07-16

### La intensidad emocional usa una escala de 1 a 5.

#### Motivo

La intensidad debe ser simple, consistente y facil de validar.

#### Consecuencias

- Solo se aceptan enteros entre 1 y 5.
- Cada emocion tiene su propia intensidad.
- La intensidad no se modifica despues de guardar la entrada.

---

## 2026-07-16

### El avatar solo puede modificarse en el libro anual activo.

#### Motivo

Las ilustraciones anteriores deben permanecer inmutables.

#### Consecuencias

- Los libros cerrados no permiten cambiar personaje ni avatar.
- Los cambios afectan solo a ilustraciones futuras.
- Cada escena conserva un snapshot visual compacto del avatar aplicable.

---

## 2026-07-16

### Los recaps anuales se generan bajo demanda.

#### Motivo

El usuario debe decidir cuando crear una version anual.

#### Consecuencias

- No se genera contenido anual automaticamente sin accion del usuario.
- La version gratuita usa principalmente recaps mensuales.
- La version Premium puede usar mas contexto.

---

## 2026-07-16

### Cambiar la zona horaria solo afecta a nuevas entradas.

#### Motivo

Las fechas historicas del diario no deben reagruparse retroactivamente.

#### Consecuencias

- Las entradas anteriores conservan su fecha original.
- La biblioteca no reordena historias ya existentes.

---

## 2026-07-16

### Eliminar la ultima entrada de una fecha elimina la historia del dia.

#### Motivo

No debe conservarse un contenedor vacio en la biblioteca.

#### Consecuencias

- La fecha deja de aparecer como dia escrito.
- Los recaps ya completados permanecen inmutables.
- Los recaps futuros no usan la entrada eliminada.

---

## 2026-07-16

### Reiniciar la memoria cancela trabajos narrativos dependientes.

#### Motivo

No deben completarse narraciones usando memoria invalidada.

#### Consecuencias

- Se cancelan los trabajos pendientes o fallidos que dependan de la memoria anterior.
- Las narraciones ya completadas permanecen.
- Las ilustraciones pendientes de escenas completadas pueden continuar con su snapshot visual.

---

## 2026-07-16

### La idempotencia de POST /entries pertenece al usuario autenticado.

#### Motivo

Evitar duplicados y colisiones entre cuentas.

#### Consecuencias

- La primera peticion valida fija el resultado para esa Idempotency-Key.
- Repetir la misma clave con otro cuerpo devuelve conflicto.
- La clave no colisiona entre usuarios distintos.

---

## 2026-07-16

### El perfil se crea automaticamente desde `auth.users`.

#### Motivo

La cuenta no debe depender del frontend para quedar consistente.

#### Consecuencias

- Un trigger crea el perfil al registrarse el usuario.
- El backend puede reconstruir el perfil basico si falta de forma excepcional.
- `profiles` permanece alineada con Supabase Auth.

---

## 2026-07-16

### El frontend usa almacenamiento de sesion controlado por `Recordarme`.

#### Motivo

La persistencia debe tener un efecto real en la duracion de la sesion.

#### Consecuencias

- Con `Recordarme` activo, la sesion persiste en almacenamiento persistente.
- Sin `Recordarme`, la sesion queda limitada a la sesion del navegador.
- El cliente oficial de Supabase sigue gestionando tokens y renovacion.

---

## 2026-07-16

### Las rutas privadas se protegen antes de mostrar contenido sensible.

#### Motivo

Evitar parpadeos de UI y accesos indebidos mientras se valida la sesion.

#### Consecuencias

- La app espera el estado real de autenticacion antes de renderizar zonas privadas.
- Los usuarios autenticados saltan a la zona privada cuando corresponde.
- Los usuarios sin sesion vuelven a login.

---

## 2026-07-17

### El perfil completo del protagonista se concentra en `profiles`.

#### Motivo

La fase 2 necesita una unica fuente de verdad clara para la identidad, la apariencia y las preferencias basicas del protagonista.

Duplicar esos datos entre Supabase Auth y varias tablas habria complicado la edicion y la sincronizacion.

#### Consecuencias

- `GET /profile` devuelve el perfil completo del protagonista.
- `PATCH /profile` actualiza identidad, avatar y preferencias basicas en una sola operacion.
- El avatar visual se deriva de los datos almacenados, sin IA ni subida de archivos.
- Supabase Auth sigue aportando el correo y el estado de verificacion.

---

## 2026-07-18

### La fase 3 del diario se implementa con CRUD puro.

#### Motivo

La funcionalidad principal del producto debe estar disponible sin depender de IA.

#### Consecuencias

- Las entradas se guardan, consultan, editan y eliminan como contenido privado.
- La historia del dia es una agrupacion cronologica sin narracion adicional.
- La implementacion de esta fase no usa IA.

---

## 2026-07-18

### `journal_entries` es la tabla de esta fase para el diario.

#### Motivo

Separar el diario CRUD de las entidades narrativas futuras evita mezclar dos modelos con reglas distintas.

#### Consecuencias

- La API de fase 3 usa `/entries` y `/daily-stories`.
- Las reglas narrativas posteriores pueden seguir usando sus propias tablas sin contradicciones.

---

## 2026-07-18

### Las entradas del diario pueden editarse mientras pertenecen al diario de fase 3.

#### Motivo

La persona usuaria necesita corregir o completar sus entradas antes de que existan transformaciones narrativas posteriores.

#### Consecuencias

- La edición modifica el contenido privado de la entrada actual.
- La historia del dia y la biblioteca reflejan el cambio tras invalidar sus consultas.

---

## 2026-07-18

### La narrativa de fase 4 se guarda en `narrative_scenes` sin sobrescribir el diario.

#### Motivo

La entrada original debe conservarse exactamente como la escribio el usuario.

Separar el diario de la escena narrativa permite reintentos seguros, evita duplicar significado y mantiene claro que la historia generada es una vista derivada.

#### Consecuencias

- `journal_entries` sigue almacenando el texto original.
- `narrative_scenes` guarda la escena generada con `generation_status`.
- Una entrada solo puede tener una escena narrativa activa en esta fase.
- La generacion narrativa puede reintentarse sin tocar el texto original.

---

# Regla final

Si una decisiÃ³n cambia el comportamiento del producto, deberÃ¡ registrarse en este documento antes de implementarse.

Este archivo representa la memoria arquitectÃ³nica y funcional del proyecto.

