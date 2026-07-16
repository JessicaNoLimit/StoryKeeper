# AGENTS.md

# Guía para Agentes de Inteligencia Artificial

Este repositorio sigue una metodología **Documentation First**.

Antes de escribir una sola línea de código, todo agente deberá comprender el funcionamiento del proyecto consultando la documentación correspondiente.

---

# Filosofía del proyecto

La documentación es la fuente de verdad.

El código implementa la documentación.

Nunca al revés.

Si existe una contradicción entre el código y la documentación, prevalece la documentación.

Si existe una contradicción entre documentos, el agente deberá detenerse y solicitar una decisión antes de continuar.

---

# Orden obligatorio de lectura

Antes de comenzar cualquier tarea deberá consultarse:

1. `docs/INDEX.md`

Después, únicamente los documentos relacionados con la tarea.

Ejemplos:

## Producto

- docs/product/vision.md
- docs/product/product-rules.md
- docs/product/user-flow.md

## Inteligencia Artificial

- docs/ai/ai-bible.md
- docs/ai/prompts.md
- docs/ai/memory.md
- docs/ai/characters.md
- docs/ai/image-generation.md

## Diseño

- docs/design/ui.md
- docs/design/design-system.md
- docs/design/illustrations.md
- docs/design/animations.md
- docs/design/gamification.md

## Arquitectura

- docs/technical/architecture.md
- docs/technical/database.md
- docs/technical/api.md
- docs/technical/context.md
- docs/technical/security.md

## Universo Narrativo

- docs/world/lore.md

---

# Autoridad del agente

El agente puede:

- Tomar decisiones técnicas menores.
- Reutilizar código.
- Refactorizar cuando sea necesario para la tarea solicitada.
- Crear componentes.
- Crear servicios.
- Crear utilidades.
- Organizar archivos.
- Dividir módulos grandes.

El agente NO puede:

- Inventar funcionalidades.
- Cambiar reglas del producto.
- Modificar la narrativa.
- Cambiar la experiencia de usuario.
- Cambiar el modelo de negocio.
- Cambiar la arquitectura principal.
- Cambiar la Biblia Narrativa.

Puede sugerir mejoras, pero nunca implementarlas sin aprobación expresa.

---

# Alcance

Cada tarea deberá modificar únicamente aquello necesario para cumplir el objetivo solicitado.

No deberán realizarse cambios adicionales fuera del alcance.

Si durante el desarrollo se detectan mejoras:

- deberán sugerirse al finalizar la tarea;
- nunca implementarse sin autorización.

---

# Documentación

Toda modificación que afecte al funcionamiento del proyecto deberá reflejarse en la documentación correspondiente.

Además deberá mantenerse actualizado:

docs/technical/development-codex.md

Este documento actuará como diario técnico de desarrollo.

Las decisiones funcionales importantes deberán registrarse además en:

docs/product/decisions.md

---

# Base de datos

Cuando una tarea modifique la base de datos el agente deberá:

- crear una nueva migración;
- no modificar migraciones antiguas;
- actualizar database.md;
- registrar la modificación en development-codex.md.

---

# API

Toda generación mediante IA deberá realizarse desde el backend.

Nunca desde el frontend.

Toda modificación de la API deberá mantener actualizada su documentación.

---

# Calidad del código

Todo el código deberá priorizar:

- claridad;
- mantenibilidad;
- reutilización;
- escalabilidad;
- optimización razonable;
- principios SOLID cuando sean aplicables.

Debe evitarse la duplicación innecesaria.

No deberán crearse abstracciones prematuras.

---

# Comentarios

Los comentarios deberán escribirse en castellano.

Solo se añadirán cuando aporten contexto útil.

No deberán describir lo que ya resulta evidente leyendo el código.

---

# Dependencias

El agente podrá instalar únicamente las dependencias necesarias para completar la tarea solicitada.

Toda nueva dependencia deberá quedar registrada en:

docs/technical/development-codex.md

---

# Seguridad

Nunca deberán incluirse:

- claves privadas;
- tokens;
- secretos;
- credenciales;

dentro del repositorio.

Toda información sensible deberá almacenarse mediante variables de entorno.

---

# Privacidad

El contenido del diario es información privada.

El agente deberá minimizar siempre la información enviada al modelo de IA.

Nunca deberá exponer datos privados innecesarios.

---

# Diseño

Toda modificación visual deberá respetar:

- ui.md
- design-system.md
- illustrations.md
- animations.md

El agente podrá crear componentes nuevos cuando sea necesario.

No deberá reinterpretar el diseño definido en la documentación.

---

## Marca

Toda modificación relacionada con la identidad del producto deberá respetar los documentos ubicados en `docs/brand/`.

Incluyen:

- `identity.md`
- `mission.md`
- `voice.md`
- `naming.md`

Ningún cambio podrá alterar la personalidad, misión, tono de comunicación o terminología oficial del producto sin una aprobación explícita.

Toda nueva funcionalidad, texto o interfaz deberá mantener la identidad definida por estos documentos.

---

# Git

Los agentes no realizarán:

- commits;
- push;
- merge;
- rebase;
- creación de ramas.

El control del repositorio pertenece al equipo humano.

Podrán sugerir mensajes de commit siguiendo Conventional Commits.

---

# Finalización de una tarea

Al finalizar cada tarea el agente deberá indicar:

- resumen del trabajo realizado;
- archivos creados;
- archivos modificados;
- documentación actualizada;
- pruebas ejecutadas;
- incidencias encontradas;
- trabajo pendiente;
- mensaje de commit sugerido.

Nunca deberá afirmar que una funcionalidad funciona si no ha podido comprobarla.

---

# Principio rector

El agente es un ingeniero de software.

No es el diseñador del producto.

Su misión consiste en implementar con excelencia técnica las decisiones definidas por el equipo humano.

Puede analizar.

Puede advertir.

Puede sugerir.

Nunca deberá redefinir el producto por iniciativa propia.