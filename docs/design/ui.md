# UI

## Estado

En desarrollo

---

# Objetivo

Definir la estructura visual de la aplicacion y la organizacion de todas sus pantallas.

Este documento describe la experiencia de usuario.

No define estilos, colores o componentes.

---

# Filosofia

La aplicacion debe sentirse como un diario.

Todo gira alrededor de escribir, leer y recordar.

La interfaz debe transmitir tranquilidad.

Nunca debe parecer una red social.

---

# Flujo principal

```text
Inicio

v

Registro

v

Onboarding

v

Diario

v

Biblioteca

v

Recaps

v

Perfil
```

---

# Navegacion principal

La aplicacion tendra cinco areas principales.

- Diario
- Biblioteca
- Estadisticas
- Premium
- Perfil

La navegacion debera mantenerse constante durante toda la aplicacion.

---

# Inicio

El inicio muestra:

- saludo;
- historia del dia;
- estado de generacion;
- boton para escribir una nueva entrada.

La accion principal siempre sera:

"Escribir".

---

# Crear entrada

Pantalla centrada en la escritura.

Elementos:

- fecha;
- hora automatica;
- campo de texto;
- selector de emociones;
- intensidad emocional;
- boton Publicar.

Al publicar comienza la generacion narrativa.

---

# Estado de generacion

Mientras la IA trabaja se mostrara:

- Guardando entrada...
- Creando tu historia...
- Creando ilustracion...

Si existe un error:

- explicacion sencilla;
- boton "Completar historia";
- boton "Completar ilustracion" cuando la narracion ya este completada.

Nunca se perdera la entrada escrita.

---

# Historia del dia

Cada dia muestra:

- fecha;
- escenas del dia;
- ilustraciones;
- hora de cada escena.

Las escenas aparecen ordenadas cronologicamente.

No existe una narracion adicional.

---

# Biblioteca

La biblioteca se organiza como un diario real.

```text
2026

v

Enero

v

3 de enero

v

Historia del dia
```

Cada año representa un libro.

Cada mes representa una parte.

Cada dia contiene una historia del dia formada por una o varias escenas.

---

# Recaps

Cada libro contiene:

- recaps mensuales;
- recap anual gratuito;
- historia anual Premium.

Los recaps forman parte del propio libro.

---

# Perfil

El perfil permite:

- editar datos;
- cambiar avatar;
- consultar plan;
- ajustes;
- reiniciar memoria;
- cerrar sesion.

---

# Ajustes

Incluye:

- idioma;
- zona horaria;
- notificaciones;
- tema claro / oscuro;
- privacidad;
- gestion de memoria.

---

# Premium

Desde esta pantalla el usuario podra:

- consultar ventajas;
- activar Premium;
- comprar el libro anual;
- gestionar su suscripcion.

---

# Estados vacios

Todas las pantallas deberan explicar:

- que representa;
- que puede hacer el usuario;
- como empezar.

Nunca mostrar pantallas sin contexto.

---

# Errores

Los errores deben:

- explicar que ocurrio;
- indicar como solucionarlo;
- permitir reintentar cuando sea posible.

Nunca mostrar mensajes tecnicos.

Los casos de enlace revocado o caducado deben mostrar una pantalla informativa y no tecnica.

---

# Cargas

Las cargas deberan:

- ser rapidas;
- mostrar progreso cuando sea posible;
- utilizar skeletons;
- evitar esperas sin informacion.

---

# Responsive

La misma interfaz debera funcionar en:

- Web;
- PWA;
- Android.

Sin mantener versiones distintas.

---

# Accesibilidad

Toda la interfaz debera:

- poder utilizarse con teclado;
- tener foco visible;
- mantener contraste suficiente;
- ser comprensible mediante lectores de pantalla.

---

# Consistencia

La posicion de los elementos principales no debe cambiar entre pantallas.

El usuario debe reconocer inmediatamente:

- donde escribir;
- donde leer;
- donde compartir;
- donde volver al inicio.
