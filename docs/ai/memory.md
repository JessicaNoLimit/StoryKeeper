# Memory

## Estado

En desarrollo

---

# Objetivo

Definir que informacion recuerda la inteligencia artificial y como la utiliza para mantener una historia coherente a lo largo del tiempo.

La memoria narrativa no pretende recordar toda la vida del usuario.

Solo conserva el contexto necesario para escribir con continuidad.

---

# Principios

- La memoria nunca inventa recuerdos.
- La memoria solo utiliza informacion real del usuario.
- La memoria debe ser eficiente.
- La memoria evoluciona con la historia.
- La memoria prioriza lo importante sobre la cantidad.

---

# Tipos de memoria

## Memoria permanente

Informacion estable del usuario.

Incluye:

- nombre del protagonista;
- personaje actual;
- avatar;
- relaciones principales;
- preferencias narrativas.

Solo cambia cuando el usuario la modifica.

---

## Memoria anual

Informacion correspondiente al libro del año.

Incluye:

- personaje anual;
- evolucion del protagonista;
- relaciones importantes;
- grandes acontecimientos;
- objetivos relevantes.

Se reinicia al comenzar un nuevo libro.

---

## Memoria mensual

Informacion utilizada para mantener continuidad durante el mes.

Incluye:

- recap del mes anterior;
- personajes relevantes;
- lugares frecuentes;
- objetos importantes;
- temas abiertos.

Se actualiza automaticamente al finalizar cada mes.

---

## Memoria diaria

Informacion correspondiente a un unico dia.

Incluye:

- resumen acumulado del dia;
- escenas narrativas generadas;
- emociones registradas;
- intensidad emocional;
- orden cronologico.

Cada nueva escena utiliza como contexto el resumen acumulado, no todas las escenas anteriores cuando ya existe un resumen diario.

Las escenas ya generadas nunca se modifican.

---

## Memoria inmediata

Informacion utilizada unicamente durante la generacion actual.

Incluye:

- entrada recien escrita;
- emociones seleccionadas;
- intensidad emocional;
- contexto necesario para la generacion.

Se elimina una vez finalizada la generacion.

---

# Que recuerda la IA

- el protagonista;
- el personaje activo;
- relaciones importantes;
- lugares importantes;
- objetos relevantes;
- grandes acontecimientos;
- evolucion del protagonista;
- resumen acumulado del dia;
- recaps mensuales;
- recap anual.

---

# Que NO recuerda

La IA no utilizara automaticamente:

- todo el historial del diario;
- todas las entradas antiguas;
- escenas eliminadas;
- informacion fuera de la memoria definida.

---

# Uso de la memoria

Para generar una nueva escena la IA utilizara, por orden:

1. entrada actual;
2. resumen acumulado del dia anterior a esa entrada;
3. memoria mensual compacta;
4. memoria anual compacta;
5. memoria permanente compacta.

Nunca utilizara informacion fuera de este contexto.

La entrada actual siempre se envia completa dentro de los limites permitidos.

El resumen diario se actualiza despues de completar la nueva narracion.

El resumen actualizado se utilizara para la siguiente entrada del dia.

Cada resumen se actualiza usando el resumen anterior y la nueva informacion.

Solo una operacion excepcional de reparacion expresamente aprobada podra reconstruir un resumen desde datos vigentes.

---

# Entradas

Cada entrada del diario:

- pertenece a un unico dia;
- tiene fecha y hora;
- es privada;
- no puede editarse;
- puede eliminarse;
- genera una unica escena narrativa.

---

# Escenas

Cada escena:

- se genera automaticamente al guardar una entrada;
- mantiene continuidad con la escena previa del dia a traves del resumen diario;
- nunca se regenera cuando ya esta completada;
- nunca se modifica;
- puede eliminarse junto con su entrada.

---

# Historia del dia

La historia del dia esta formada por todas las escenas creadas durante una misma fecha.

Las escenas:

- se muestran en orden cronologico;
- mantienen continuidad narrativa;
- conservan su texto original;
- no se reescriben cuando se añade una nueva escena.

No es una narracion adicional.

---

# Eliminacion de una entrada

Cuando una entrada se elimina:

- se elimina la entrada original;
- se elimina la escena narrativa asociada;
- se elimina la ilustracion asociada;
- se invalidan los resúmenes y memorias derivados que puedan contener informacion procedente de ella.

El contenido visible ya generado no se reescribe.

Antes de una nueva generacion que dependa del resumen invalidado, el sistema debe recomponerlo usando unicamente datos vigentes.

Los recaps ya completados no se modifican.

---

# Reiniciar memoria narrativa

Al reiniciar la memoria:

Se elimina:

- relaciones recordadas;
- contexto narrativo;
- resúmenes internos;
- evolucion narrativa.

Se conserva:

- cuenta;
- usuario;
- libros;
- entradas;
- escenas;
- historias del dia;
- recaps;
- ilustraciones.

Las nuevas escenas comenzaran una nueva continuidad narrativa.

Los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior deben cancelarse.

---

# Personajes

Los personajes permanecen en memoria mientras el usuario no comunique un cambio real.

Solo desaparecen cuando:

- el usuario informa del cambio;
- se reinicia la memoria narrativa.

---

# Limites

La memoria siempre utilizara informacion resumida.

Nunca debera reconstruir una generacion leyendo toda la vida del usuario.

---

# Principio final

La memoria existe para recordar aquello que una persona normalmente recordaria.

No pretende almacenar toda una vida.

Pretende conservar unicamente aquello necesario para que la historia mantenga continuidad, coherencia y significado.
