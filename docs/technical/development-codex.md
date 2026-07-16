# Development Codex

## Objetivo

Registro tecnico compacto de los cambios documentales relevantes.

---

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
