# Context

## Estado

🟡 En desarrollo

---

# Objetivo

Proporcionar a desarrolladores y agentes de IA un contexto rápido y estable sobre el producto, su arquitectura y su terminología.

Este documento no sustituye a la documentación específica.

Cuando una tarea afecte a una funcionalidad concreta, deberán consultarse también los archivos relacionados indicados en `docs/INDEX.md`.

---

# Producto

La aplicación es un diario personal narrativo.

El usuario escribe acontecimientos y sentimientos reales de su día.

Cada entrada:

1. Se guarda de forma privada.
2. Conserva automáticamente su fecha y hora.
3. No puede editarse.
4. Puede eliminarse.
5. Genera una única escena literaria.
6. Puede generar una ilustración que acompaña la lectura.

La intensidad emocional usa una escala de 1 a 5.

La IA transforma la forma de contar los hechos.

Nunca inventa acontecimientos ni modifica las emociones expresadas.

---

# Lema

> Escribe tu día. Vive tu historia.

---

# Conceptos principales

## Entrada

Texto original y privado escrito por el usuario.

- No puede editarse.
- Puede eliminarse.
- Nunca se comparte directamente.
- Genera una única escena.

## Escena

Narración literaria generada a partir de una entrada.

- Es inmutable cuando se completa.
- Puede compartirse.
- Puede tener una ilustración.
- Mantiene continuidad con el contexto disponible.

## Historia del día

Conjunto de escenas creadas durante una misma fecha.

- Se ordenan cronológicamente.
- No genera un texto adicional.
- Puede contener una o varias escenas.

No existe una unidad diaria separada.

## Parte mensual

Agrupación de las historias escritas durante un mes.

Finaliza con un recap mensual.

## Libro anual

Agrupación de todo el contenido de un año.

Incluye:

- Personaje anual.
- Partes mensuales.
- Historias del día.
- Recaps mensuales.
- Recap anual.

## Recap mensual

Narración del mes generada principalmente a partir de resúmenes diarios y acontecimientos importantes.

## Recap anual gratuito

Historia resumida del año generada principalmente a partir de los recaps mensuales.

## Historia anual Premium

Versión más extensa y cohesionada del año, capaz de utilizar más contexto disponible.

---

# Personaje

El usuario selecciona un arquetipo narrativo para cada libro anual.

Ejemplos:

- Princesa.
- Caballero.
- Dragona.
- Mago.
- Villana.
- Exploradora.

Reglas:

- Solo representa al protagonista.
- Permanece durante todo el año.
- Solo cambia al comenzar un nuevo libro.
- Nunca cambia automáticamente.
- No modifica la identidad de personas o animales reales.

---

# Personas y animales

Las personas y animales conservan:

- Su nombre.
- Su relación con el protagonista.
- Su identidad real.

La IA puede describirlos de forma literaria.

Nunca les asigna automáticamente roles fantásticos permanentes.

Los alias pueden relacionarse cuando exista suficiente contexto.

Ante una duda, no se fusionan entidades automáticamente.

---

# Narrador

La IA actúa como narrador invisible del diario.

Nunca actúa como:

- Chatbot.
- Psicólogo.
- Coach.
- Profesor.
- Protagonista.

Reglas esenciales:

- No inventa hechos.
- No altera emociones.
- No juzga.
- No diagnostica.
- No da consejos dentro de la narración.
- Respeta los momentos dolorosos.
- Mantiene continuidad.
- Nunca habla de IA, modelos o prompts.

La referencia completa se encuentra en:

`docs/ai/ai-bible.md`

---

# Estilo

La aplicación utiliza una única voz narrativa como parte de su identidad.

Características:

- Tercera persona.
- Preferencia por el pasado.
- Lenguaje natural, literario y accesible.
- Metáforas comprensibles.
- Tono adaptado a la experiencia real.
- Sin épica artificial.
- Sin estilos seleccionables por el usuario.

La referencia completa se encuentra en:

`docs/ai/style-guide.md`

---

# Ilustraciones

Las imágenes son ilustraciones de apoyo para la lectura.

No son el producto principal.

Reglas:

- Una ilustración por escena.
- Estilo artístico único.
- Apariencia coherente del protagonista.
- Composiciones sencillas.
- No hiperrealistas.
- No regenerables salvo fallo técnico.
- La narración debe estar disponible aunque falle la imagen.

---

# Inmutabilidad

Regla central:

> Un diario no reescribe las páginas ya escritas.

Por tanto:

- Las entradas no se editan.
- Las escenas completadas no se regeneran.
- Las ilustraciones completadas no se regeneran.
- Los recaps completados no se reescriben.
- Una nueva entrada amplía la historia sin modificar las anteriores.

---

# Eliminación

El usuario puede arrancar una página.

Eliminar una entrada elimina también:

- Emociones asociadas.
- Escena.
- Ilustración.
- Trabajos pendientes.
- Referencias utilizables en futuras memorias.
- Enlaces compartidos relacionados.

Los recaps ya generados permanecen inalterables.

---

# Memoria

La IA nunca relee todo el historial.

Utiliza una memoria jerárquica e incremental:

```text
Entrada actual
    ↓
Resumen acumulado del día anterior a esa entrada
    ↓
Resumen mensual
    ↓
Resumen anual
    ↓
Memoria permanente

Cada resumen se actualiza a partir de:

El resumen anterior.
La nueva información relevante.

La memoria conserva únicamente el contexto necesario.

La entrada actual siempre se envía completa dentro de los límites permitidos.
No se envían todas las escenas anteriores del día cuando ya existe un resumen diario.
El resumen diario se actualiza después de completar la nueva narración.
Solo una operación excepcional de reparación expresamente aprobada podrá reconstruir un resumen desde datos vigentes.

Generación

Flujo narrativo:

Guardar entrada
→ Persistir texto original
→ Crear escena con story_status: pending
→ story_status: processing
→ Guardar narración
→ story_status: completed
→ Actualizar resumen diario y memoria necesaria
→ Crear o activar ilustración con image_status: pending
→ image_status: processing
→ Guardar ilustración
→ image_status: completed

Estados permitidos:

pending
processing
completed
failed

La narración y la ilustración mantienen estados independientes.
No existe una bandera booleana paralela.
La ilustración no comienza hasta que la narración está completada.

Si falla la IA:

La entrada permanece guardada.
Se realizan reintentos automáticos limitados.
El usuario puede completar manualmente una generación fallida.
Nunca se crean versiones alternativas.
Si se reinicia la memoria, se cancelan los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior.
Las narraciones ya completadas permanecen.
Las ilustraciones pendientes de escenas completadas pueden continuar usando el snapshot visual.
Ningún trabajo narrativo puede finalizar usando memoria invalidada.

La prioridad de lectura corresponde a la narración.
La ilustración no bloquea la lectura.

Planes
Free
Máximo de tres entradas diarias.
Diario funcional.
Escenas narrativas.
Biblioteca.
Funciones gratuitas definidas en producto.
Premium
Entradas diarias ilimitadas.
Historia anual completa.
Exportaciones y funciones Premium aprobadas.

Los límites se aplican siempre desde el backend.

Privacidad

Todo el diario es privado por defecto.

Puede compartirse únicamente contenido generado y seleccionado expresamente:

Escena.
Historia del día.
Ilustración.
Recap mensual.
Recap anual.

La comparticion crea un snapshot del contenido generado existente en ese momento.
Las escenas añadidas despues no aparecen en el enlace anterior.
Los cambios posteriores de avatar, perfil o narrativa no modifican el snapshot.

Nunca se comparte:

Entrada original.
Memoria interna.
Perfil privado.
Prompts.
Datos técnicos innecesarios.
Arquitectura
Frontend
React.
Vite.
Tailwind CSS.
PWA.
Capacitor para Android.
Diseño mobile first.
Backend
Node.js.
Express.
Zod.
Servicios separados por responsabilidad.
Toda la lógica sensible y de IA se ejecuta aquí.
Datos
PostgreSQL mediante Supabase.
Supabase Auth.
Supabase Storage.
Migraciones SQL versionadas.
Inteligencia artificial
Proveedores intercambiables.
Generación exclusiva desde backend.
Respuestas estructuradas.
Contexto mínimo necesario.
Prioridad a proveedores gratuitos en la versión inicial.
Repositorio
/
├── frontend/
├── backend/
├── database/
├── docs/
├── assets/
├── scripts/
├── AGENTS.md
└── README.md

La estructura interna de frontend y backend será creada conforme a architecture.md.

Metodología

El proyecto sigue una metodología Documentation First.

Orden de autoridad:

Decisiones aprobadas por el equipo humano.
Documentación del proyecto.
Implementación existente.

Si el código contradice la documentación, debe corregirse el código.

Si dos documentos se contradicen, la tarea debe detenerse hasta resolver la decisión.

Idioma y convenciones
Documentación: castellano.
Comentarios de código: castellano.
Nombres técnicos: preferentemente inglés.
Tablas y campos: snake_case.
Componentes React: PascalCase.
Variables y funciones: camelCase.
Identificadores: UUID.
Fechas técnicas: ISO 8601.
Fuera del MVP

No forman parte de la primera versión:

Edición de entradas.
Varias versiones narrativas.
Cambio de estilo narrativo.
Red social.
Comentarios públicos.
Varios protagonistas.
Modo offline completo.
Cola externa.
Redis.
Base de datos vectorial.
Regeneración por preferencia estética.
Panel administrativo completo.
Documentos obligatorios por área
Producto
docs/product/vision.md
docs/product/product-rules.md
docs/product/user-flow.md
docs/product/features.md
docs/product/monetization.md
IA
docs/ai/ai-bible.md
docs/ai/style-guide.md
docs/ai/memory.md
docs/ai/characters.md
docs/ai/generation-rules.md
docs/ai/image-generation.md
docs/ai/prompts.md
Técnica
docs/technical/architecture.md
docs/technical/database.md
docs/technical/api.md
docs/technical/security.md
Diseño
docs/design/ui.md
docs/design/design-system.md
docs/design/illustrations.md
docs/design/animations.md
docs/design/gamification.md
Principio final

La aplicación protege primero el recuerdo real.

Después lo convierte en literatura.

La tecnología, la inteligencia artificial y las ilustraciones existen para acompañar esa experiencia, nunca para sustituirla.
