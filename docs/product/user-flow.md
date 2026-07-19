# User Flow

## Objetivo

Definir los recorridos principales del usuario dentro de la aplicacion.

---

## Fase 1

Landing
-> Registro o inicio de sesion
-> Verificacion de correo si Supabase la requiere
-> Acceso a zona privada
-> Consultar perfil basico
-> Editar nombre
-> Cerrar sesion

En esta fase no se implementa onboarding narrativo, personaje ni avatar.

---

## Fase 2

Landing
-> Registro o inicio de sesion
-> Verificacion de correo si Supabase la requiere
-> Acceso a zona privada
-> Abrir el perfil completo del protagonista
-> Completar identidad, avatar y preferencias basicas
-> Guardar cambios
-> Consultar perfil basico y completo
-> Cerrar sesion

En esta fase el perfil del protagonista vive en `/app/profile` y no utiliza IA.

---

## 1. Primera visita

Landing
-> Registro o inicio de sesion
-> Aceptacion de privacidad y condiciones
-> Onboarding inicial

---

## 2. Onboarding inicial

Crear cuenta
-> Introducir nombre del protagonista
-> Seleccionar tipo de personaje
-> Personalizar avatar
-> Definir apariencia y colores
-> Confirmar personaje
-> Abrir el diario
-> Crear primera entrada

El personaje seleccionado queda asociado al libro del año actual.

---

## 3. Fase 3 - Diario CRUD

Acceso a zona privada
-> Abrir diario
-> Ver biblioteca
-> Crear entrada
-> Consultar entrada
-> Editar entrada
-> Eliminar entrada
-> Abrir calendario
-> Seleccionar dia
-> Abrir historia del dia

En esta fase:

- no existe IA;
- la historia del dia solo agrupa entradas de una fecha;
- varias entradas pueden compartir el mismo dia;
- el usuario puede volver a cualquier entrada desde la biblioteca o el calendario.

---

## 4. Fase 4 - Diario con IA narrativa

Acceso a zona privada
-> Abrir diario
-> Crear una entrada
-> Guardar el diario original sin modificarlo
-> Iniciar la generacion de la escena narrativa
-> Leer la entrada original y la escena generada
-> Reintentar la generacion si falla

En esta fase:

- la entrada escrita por el usuario se conserva intacta;
- la narrativa se guarda en una entidad separada;
- la historia del dia muestra las escenas generadas de cada entrada en orden cronologico;
- no se combinan varias escenas en una nueva llamada a IA;
- el usuario puede reintentar la generacion sin perder la entrada original.

---

## 4. Inicio de sesion

Inicio de sesion
-> Comprobacion del onboarding
-> Si esta incompleto: continuar onboarding
-> Si esta completo: abrir inicio

---

## 5. Inicio

El inicio muestra:

- saludo del diario;
- fecha actual;
- personaje y avatar activos;
- estado de la historia del dia;
- acceso para escribir una nueva entrada;
- acceso a la historia del dia actual;
- acceso a la biblioteca;
- progreso y recompensas disponibles.

---

## 6. Crear una entrada

Inicio
-> Nueva entrada
-> Escribir la entrada personal
-> Seleccionar una o varias emociones
-> Indicar intensidad emocional
-> Guardar

Al guardar:

1. La entrada original queda almacenada de forma privada.
2. La entrada deja de poder editarse.
3. Se crea una escena asociada a la fecha de la entrada.
4. La narracion comienza con `story_status: pending` y pasa a `processing`.
5. Si la narracion termina correctamente, se guarda y pasa a `completed`.
6. Al completar la narracion se actualiza el resumen diario y la memoria necesaria.
7. Despues se crea o activa la ilustracion con `image_status: pending`.
8. La ilustracion pasa a `processing` y luego a `completed`.

---

## 7. Varias entradas en un mismo dia

El usuario puede escribir varias veces durante el dia.

Cada nueva entrada:

- se guarda como una escena independiente;
- conserva su fecha y hora;
- se añade a la historia del dia correspondiente;
- genera su propia narracion e ilustracion;
- mantiene continuidad con las escenas anteriores.

No se regenera ni se modifica el contenido ya creado.

---

## 8. Error durante la generacion

Si la entrada se guarda pero falla la narracion:

- la entrada original permanece guardada;
- la escena aparece como pendiente o fallida;
- el sistema puede reintentar automaticamente de forma limitada;
- el usuario puede pulsar `Completar historia`.

Ese boton reintenta unicamente la narracion.

Si la narracion queda completada y solo falla la ilustracion:

- la narracion sigue disponible;
- el usuario puede pulsar `Completar ilustracion`;
- el reintento afecta unicamente a la imagen.

Si ambos procesos estan pendientes o fallidos, la narracion tiene prioridad.

---

## 9. Leer la historia del dia

Inicio o biblioteca
-> Seleccionar dia
-> Abrir historia del dia
-> Leer las escenas en orden cronologico

Cada escena muestra:

- hora;
- emociones registradas;
- narracion generada;
- ilustracion;
- opcion de compartir el contenido generado;
- opcion de arrancar la pagina.

La entrada original permanece privada y separada del contenido compartible.

---

## 10. Arrancar una pagina

Abrir escena
-> Arrancar pagina
-> Mostrar advertencia
-> Confirmar eliminacion
-> Eliminar permanentemente

La eliminacion afecta a:

- entrada original;
- narracion generada;
- ilustracion;
- referencias narrativas asociadas a esa escena.

Si era la unica entrada del dia, la historia del dia desaparece.

La fecha deja de aparecer como dia escrito.

---

## 11. Biblioteca

Biblioteca
-> Seleccionar año
-> Seleccionar mes
-> Consultar historias del dia
-> Abrir una historia del dia o recap

Estructura:

- biblioteca;
- libro anual;
- parte mensual;
- historia del dia;
- escenas del dia;
- recap mensual;
- historia anual.

Las historias del dia se ordenan cronologicamente.

---

## 12. Recap mensual

Al finalizar un mes:

1. Se analizan sus escenas e historias del dia.
2. Se identifican hechos, emociones y personajes relevantes.
3. Se genera el recap mensual.
4. Se añade al final de la parte correspondiente.
5. Se actualiza la memoria narrativa.

El usuario puede:

- leerlo;
- compartirlo;
- consultar sus estadisticas.

---

## 13. Cambio de año

Al comenzar un nuevo año:

Inicio
-> Mostrar cierre del libro anterior
-> Informar de que puede cerrarse
-> Preguntar quien es ahora el protagonista
-> Mantener o cambiar tipo de personaje
-> Personalizar el nuevo avatar
-> Confirmar evolucion
-> Crear el nuevo libro
-> Escribir la primera entrada del año

Los libros anteriores permanecen disponibles en la biblioteca.

---

## 14. Recap anual gratuito

Biblioteca o aviso de año nuevo
-> Abrir recap anual
-> Generar historia utilizando principalmente recaps mensuales
-> Mostrar estadisticas generales
-> Guardar en el libro del año

La version gratuita se genera bajo demanda.

---

## 15. Historia anual Premium

Biblioteca
-> Seleccionar libro
-> Solicitar historia anual completa
-> Confirmar compra o acceso premium
-> Generar historia utilizando un contexto mas amplio
-> Crear portada anual
-> Guardar resultado

La version Premium se genera bajo demanda.

Si existe Premium, la biblioteca la muestra como version principal.

---

## 16. Compartir

Abrir escena, historia del dia o recap
-> Compartir
-> Elegir formato
-> Generar snapshot compartible
-> Abrir opciones del dispositivo

Puede compartirse:

- narracion de una escena;
- ilustracion;
- historia del dia;
- recap mensual;
- recap anual.

El snapshot nunca incluye la entrada original.

---

## 17. Cambiar avatar

Perfil
-> Personaje actual
-> Editar avatar
-> Modificar apariencia permitida
-> Guardar cambios

Cambiar el avatar:

- no modifica el tipo de personaje;
- no reescribe escenas anteriores;
- solo puede hacerse en el libro anual activo;
- los libros cerrados no permiten cambiar personaje ni avatar;
- se aplica a las nuevas ilustraciones;
- mantiene la continuidad narrativa del año.

---

## 18. Reiniciar memoria narrativa

Ajustes
-> Borrar memoria
-> Mostrar advertencia
-> Confirmar de nuevo
-> Borrar contexto narrativo
-> Comenzar una nueva etapa

El reinicio:

- no elimina las entradas;
- no elimina historias del dia ni libros;
- no elimina recaps ya generados;
- cancela los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior;
- elimina el contexto recordado por la IA;
- obliga a pulsar `Completar historia` para iniciar una nueva generacion con la nueva memoria.

---

## 19. Cerrar sesion

Perfil o ajustes
-> Cerrar sesion
-> Volver a la landing o acceso

La informacion del diario permanece guardada y privada.
