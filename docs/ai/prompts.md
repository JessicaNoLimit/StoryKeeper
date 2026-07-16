# Prompts

## Estado

En desarrollo

---

# Objetivo

Definir las reglas generales para construir los prompts utilizados por la inteligencia artificial.

Los prompts reales forman parte del backend.

Este documento define unicamente la filosofia y las normas comunes.

---

# Principios

Todo prompt debe ser:

- claro;
- determinista;
- modular;
- reutilizable;
- facil de mantener;
- independiente del proveedor.

Nunca debe depender del comportamiento especifico de un modelo concreto.

---

# Organizacion

Los prompts deben almacenarse en el backend.

Cada proceso tiene su propio prompt.

Ejemplos:

- escena narrativa;
- ilustracion;
- resumen diario;
- recap mensual;
- recap anual;
- historia anual Premium;
- avatar;

Nunca existe un unico prompt gigante.

---

# Construccion

Todo prompt debe construirse mediante bloques.

Cada bloque tiene una unica responsabilidad:

- sistema;
- reglas generales;
- reglas del proceso;
- contexto;
- solicitud;
- formato esperado.

---

# Contexto

La IA recibira solo el contexto necesario.

Para generar una nueva escena el orden debe ser:

1. entrada actual;
2. resumen acumulado del dia anterior a esa entrada;
3. memoria mensual compacta;
4. memoria anual compacta;
5. memoria permanente compacta.

Nunca se enviara todo el historial del usuario.

La entrada actual siempre se envia completa dentro de los limites permitidos.

No se envian todas las escenas anteriores del dia cuando ya existe un resumen diario.

El resumen diario se actualiza despues de completar la nueva narracion.

El resumen actualizado se utilizara para la siguiente entrada del dia.

Cada resumen se actualiza usando el resumen anterior y la nueva informacion.

Solo una operacion excepcional de reparacion expresamente aprobada podra reconstruir un resumen desde datos vigentes.

---

# Informacion enviada

Los prompts solo utilizaran:

- informacion necesaria;
- datos relevantes;
- contexto resumido.

Nunca incluiran informacion innecesaria.

---

# Salida

Siempre que sea posible se solicitara una respuesta estructurada.

Ejemplos:

- JSON;
- texto estructurado;
- campos definidos.

Nunca depender de texto libre cuando una estructura sea suficiente.

---

# Versionado

Todo prompt debe tener una version.

La version utilizada debe almacenarse junto al contenido generado.

---

# Reutilizacion

Las instrucciones comunes no deben repetirse.

Los bloques compartidos deben reutilizarse entre prompts.

---

# Proveedor

Los prompts deben funcionar con cualquier proveedor compatible.

Nunca incluir instrucciones especificas para un modelo concreto.

---

# Idioma

Los prompts pueden escribirse en el idioma que ofrezca mejores resultados.

El idioma del prompt es independiente del idioma generado para el usuario.

---

# Seguridad

Los prompts nunca incluiran:

- claves;
- tokens;
- informacion privada innecesaria;
- datos eliminados;
- recursos no autorizados.

---

# Memoria

La memoria utilizada debe seguir las reglas definidas en `docs/ai/memory.md`.

Nunca puede ignorarlas.

---

# Narracion

Las reglas narrativas deben seguir `docs/ai/ai-bible.md`.

---

# Estilo

El estilo literario debe seguir `docs/ai/style-guide.md`.

---

# Personajes

La representacion del protagonista debe seguir `docs/ai/characters.md`.

---

# Generacion

Cada proceso debe respetar `docs/ai/generation-rules.md`.

---

# Optimizacion

Todo prompt debe minimizar:

- tokens enviados;
- tokens generados;
- llamadas innecesarias;
- informacion duplicada.

La calidad nunca debe depender de enviar mas contexto del necesario.

---

# Errores

Si un proveedor devuelve una respuesta invalida:

- no debe guardarse;
- se registra el error tecnico;
- se permite un reintento;
- nunca se pierde la entrada original.

---

# Mantenimiento

Modificar un prompt nunca debe requerir modificar la logica de negocio.

La logica pertenece al backend.

El prompt unicamente describe la tarea.
