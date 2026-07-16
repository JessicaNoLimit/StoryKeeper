# Design System

## Estado

🟡 En desarrollo

---

# Objetivo

Definir las reglas visuales comunes de toda la aplicación.

El objetivo es mantener una interfaz coherente, limpia, accesible y fácil de ampliar.

Este documento no define pantallas.

Define el lenguaje visual del proyecto.

---

# Filosofía

La interfaz debe transmitir:

- Calma.
- Cercanía.
- Elegancia.
- Simplicidad.
- Lectura cómoda.

Nunca debe sentirse como una red social.

Debe sentirse como abrir un diario personal.

---

# Principios

- Menos es más.
- Todo elemento debe tener una utilidad.
- La lectura siempre tiene prioridad.
- La navegación debe ser intuitiva.
- Evitar distracciones.
- Animaciones sutiles.
- Diseño consistente.

---

# Grid

La aplicación utilizará una estructura basada en:

- 4 px
- 8 px
- 16 px
- 24 px
- 32 px
- 48 px
- 64 px

No deberán utilizarse valores arbitrarios.

---

# Bordes

Todos los componentes utilizarán radios consistentes.

Ejemplo:

- Pequeño
- Medio
- Grande

Nunca radios distintos sin justificación.

---

# Sombras

Las sombras serán suaves.

Se utilizarán únicamente para:

- Modales.
- Tarjetas.
- Menús.
- Elementos elevados.

Nunca para decoración.

---

# Colores

La aplicación utilizará una única paleta oficial.

La paleta deberá definir:

- Primario.
- Secundario.
- Fondo.
- Superficie.
- Texto principal.
- Texto secundario.
- Éxito.
- Advertencia.
- Error.
- Información.

Los colores se definirán mediante variables reutilizables.

Nunca mediante valores repetidos.

---

# Tipografía

Prioridades:

- Legibilidad.
- Espaciado.
- Lectura prolongada.

Se definirán estilos para:

- Título principal.
- Título.
- Subtítulo.
- Texto.
- Texto pequeño.
- Etiquetas.
- Botones.

No se utilizarán tamaños aleatorios.

---

# Iconografía

Los iconos deberán:

- Tener un único estilo.
- Mantener tamaño consistente.
- Acompañar al texto.
- No sustituir información importante.

---

# Botones

Tipos:

- Primario.
- Secundario.
- Terciario.
- Peligro.
- Icono.

Todos los botones deberán compartir:

- Altura.
- Espaciado.
- Estados.
- Animaciones.

---

# Estados

Todo componente interactivo deberá contemplar:

- Normal.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.

---

# Formularios

Todos los formularios utilizarán los mismos componentes.

Incluyen:

- Input.
- Textarea.
- Select.
- Checkbox.
- Radio.
- Switch.
- Slider.
- Date Picker.

Las validaciones deberán mostrarse de forma consistente.

---

# Tarjetas

Las tarjetas serán el componente principal de la aplicación.

Ejemplos:

- Entrada.
- Escena.
- Libro.
- Recap.
- Estadística.

Todas compartirán la misma estructura visual.

---

# Modales

Los modales deberán utilizarse únicamente cuando sea necesario.

Nunca sustituirán una pantalla completa.

---

# Navegación

La navegación debe ser:

- Clara.
- Consistente.
- Visible.
- Predecible.

El usuario siempre deberá saber dónde está.

---

# Feedback

Toda acción importante deberá ofrecer respuesta visual.

Ejemplos:

- Guardando...
- Generando historia...
- Historia completada.
- Error de generación.

Nunca dejar al usuario esperando sin información.

---

# Estados vacíos

Toda pantalla sin contenido deberá explicar:

- Qué representa.
- Cómo empezar.
- Qué acción realizar.

Nunca mostrar pantallas vacías.

---

# Carga

Las cargas utilizarán Skeletons.

Evitar spinners largos siempre que sea posible.

---

# Responsive

Diseño Mobile First.

La interfaz deberá adaptarse a:

- Móvil.
- Tablet.
- Escritorio.

Sin duplicar componentes.

---

# Accesibilidad

Toda la aplicación deberá:

- Poder utilizarse con teclado.
- Mantener contraste suficiente.
- Tener etiquetas accesibles.
- Mostrar foco visible.
- Evitar depender únicamente del color.

---

# Componentes reutilizables

Todo componente repetido deberá abstraerse.

Nunca duplicar componentes similares.

---

# Animaciones

Las animaciones deberán:

- Ser rápidas.
- Sutiles.
- Coherentes.

Nunca deberán dificultar la lectura.

---

# Tema

La aplicación deberá permitir:

- Modo claro.
- Modo oscuro.

Toda la interfaz deberá funcionar correctamente en ambos.

---

# Tecnología

El sistema de diseño deberá implementarse mediante:

- Tailwind CSS.
- Variables reutilizables.
- Componentes reutilizables.

Nunca mediante estilos duplicados.

---

# Principio final

La interfaz no debe llamar la atención sobre sí misma.

Debe desaparecer para dejar espacio a lo realmente importante:

La historia del usuario.