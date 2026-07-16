# Product Rules

## Objetivo

Definir las reglas funcionales vigentes del producto.

Las decisiones tecnicas pertenecen a la documentacion tecnica.

---

# Diario

- El diario es privado por defecto.
- El plan Free permite un maximo de tres entradas al dia.
- El plan Premium permite entradas diarias ilimitadas.
- Las entradas pueden crearse en cualquier momento del dia.
- La zona horaria determina `entry_date` al crear una entrada.
- Cambiar la zona horaria solo afecta a nuevas entradas.
- Las entradas historicas conservan su fecha de diario original.
- Las fechas tecnicas se almacenan con zona horaria.
- Una entrada nunca puede editarse.
- Una entrada puede eliminarse.
- El contenido eliminado no podra recuperarse.

---

# Intensidad emocional

- La escala valida va de 1 a 5.
- 1 = muy leve.
- 2 = leve.
- 3 = moderada.
- 4 = intensa.
- 5 = muy intensa.
- Solo se aceptan enteros entre 1 y 5.
- Cada emocion tiene su propia intensidad.
- La intensidad no puede modificarse despues de guardar la entrada.
- No es una medicion clinica.
- No debe utilizarse como diagnostico.

---

# Escenas

- Cada entrada del diario genera una escena.
- Una escena pertenece siempre a una unica fecha.
- Una escena genera una unica narracion.
- Una escena completada no puede regenerarse.
- Las escenas nunca se comparten directamente.

---

# Historias del dia

- Todas las escenas de una misma fecha forman la historia del dia.
- La historia del dia se obtiene al agrupar cronologicamente las escenas de esa fecha.
- La historia del dia no genera una narracion adicional.
- La historia del dia no puede regenerarse.
- Si solo existe una escena, esa escena constituye por si sola la historia del dia.
- Si se elimina la ultima entrada de una fecha, la historia del dia deja de existir.
- La fecha desaparece de la biblioteca y del calendario como dia escrito.
- No se conserva un contenedor vacio.

---

# Libros

- Cada año corresponde a un libro.
- Cada mes corresponde a una parte del libro.
- Cada dia corresponde a una historia del dia.
- Al finalizar cada mes se genera un recap mensual.
- Al finalizar el año se genera un recap anual bajo demanda.

---

# Personaje y avatar

- El usuario selecciona un personaje al comenzar un nuevo año.
- El personaje representa unicamente al protagonista.
- El personaje permanece durante todo el libro anual.
- El personaje solo puede cambiar al comenzar un nuevo libro.
- El avatar solo puede modificarse en el libro anual activo.
- Los libros cerrados no permiten cambiar personaje ni avatar.
- El avatar solo afecta a ilustraciones futuras.
- Las ilustraciones completadas permanecen intactas.

---

# Personas y animales

- Las personas mantienen siempre su identidad real.
- Los animales mantienen siempre su identidad real.
- La IA nunca sustituira nombres o relaciones por roles fantasticos permanentes.
- La IA podra describir personas y animales utilizando lenguaje literario.
- Una misma persona podra tener varios alias.
- La aplicacion intentara unificar alias cuando exista suficiente contexto.
- Si existe duda, la IA no asumira que dos nombres pertenecen a la misma persona.

---

# IA

- Nunca inventa hechos.
- Nunca modifica emociones.
- Puede utilizar metaforas.
- Mantiene continuidad narrativa.
- Respeta la Biblia Narrativa.
- La narracion tiene prioridad sobre la ilustracion.
- La IA se ejecuta unicamente desde el backend.

---

# Compartir

- Solo puede compartirse contenido generado.
- Compartir una historia del dia crea un snapshot.
- El snapshot contiene unicamente las escenas generadas existentes en ese momento.
- Las escenas añadidas despues no aparecen en el enlace anterior.
- El snapshot nunca contiene entradas originales.
- Crear una version actualizada requiere que el usuario comparta de nuevo.
- El enlace puede revocarse o caducar.
- Cambios posteriores de avatar, perfil o narrativa no modifican el snapshot.

---

# Recaps anuales

- El recap anual gratuito y la historia anual Premium se generan bajo demanda.
- Al comenzar un nuevo año, la aplicacion informa de que el libro anterior puede cerrarse.
- No se genera contenido anual automaticamente sin accion del usuario.
- El recap gratuito utiliza principalmente recaps mensuales.
- La historia anual Premium utiliza un contexto mas amplio.
- Ambas versiones pueden coexistir.
- Si existe Premium, la biblioteca la muestra como version principal.
- Si no existe, muestra la gratuita.
- El usuario elige expresamente cual compartir.
- Cada version completada es inmutable.

---

# Eliminacion y memoria

- El usuario puede eliminar escenas.
- El usuario puede reiniciar la memoria narrativa.
- Reiniciar la memoria no elimina el diario.
- Reiniciar la memoria elimina unicamente el contexto utilizado por la IA.
- Al eliminar una entrada se invalidan los resumentes y memorias derivados que puedan contener informacion procedente de ella.
- El contenido visible ya generado no se reescribe.
- Los recaps ya completados permanecen inmutables.
- Los futuros recaps no utilizan la entrada eliminada.

---

# Reintentos

- Los fallos permiten reintentos automaticos limitados y reintento manual.
- Los reintentos tecnicos solo intentan completar contenido pendiente.
- Nunca sobrescriben contenido completado.
- La narracion pendiente o fallida usa el boton `Completar historia`.
- La ilustracion pendiente o fallida usa el boton `Completar ilustracion`.
- La ilustracion no se reintenta hasta completar la narracion.

---

# Gamificacion

- La gamificacion nunca castiga al usuario.
