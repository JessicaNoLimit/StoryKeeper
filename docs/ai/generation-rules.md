# Generation Rules

## Estados de generacion

La narracion y la ilustracion usan estados independientes:

```text
story_status:
pending
processing
completed
failed

image_status:
pending
processing
completed
failed
```

No existe una bandera booleana paralela.
No se utiliza una bandera global de finalizacion compartida.

Reglas:

- Una narracion completada no puede regenerarse.
- Una ilustracion completada no puede regenerarse.
- Los reintentos solo se permiten en `pending` o `failed`.
- Si la narracion falla, la entrada original permanece guardada.
- La ilustracion no comienza hasta que la narracion esta completada.
- El fallo de la ilustracion no modifica `story_status`.

## Flujo unico de generacion

```text
Guardar entrada original
-> crear escena con story_status: pending
-> iniciar narracion
-> story_status: processing
-> guardar narracion
-> story_status: completed
-> actualizar resumen diario y memoria necesaria
-> crear o activar ilustracion con image_status: pending
-> iniciar ilustracion
-> image_status: processing
-> guardar ilustracion
-> image_status: completed
```

Si falla la narracion:

```text
story_status: failed
-> reintentos automáticos limitados
-> boton "Completar historia"
-> nuevo intento
```

Si falla la ilustracion:

```text
image_status: failed
-> la narracion sigue disponible
-> boton "Completar ilustracion"
-> nuevo intento de imagen
```

Reglas del flujo:

- La entrada se guarda antes de cualquier llamada externa.
- Narracion, actualizacion de memoria e ilustracion no forman una operacion inseparable.
- La ilustracion nunca bloquea la lectura.
- No se crean versiones alternativas.
- Un reintento tecnico intenta completar el contenido pendiente.
- Nunca sobrescribe contenido completado.

## Reglas de reintento y memoria

- Los reintentos automáticos son limitados.
- El usuario puede reintentar manualmente el contenido pendiente.
- Si se reinicia la memoria, se cancelan los trabajos narrativos pendientes o fallidos que dependan de la memoria anterior.
- Las narraciones ya completadas permanecen.
- Las ilustraciones pendientes de escenas completadas pueden continuar usando el snapshot visual.
- Ningun trabajo narrativo puede finalizar usando memoria invalidada.

## Generaciones por periodo

Al finalizar un mes:

- generar el recap mensual;
- actualizar la memoria anual;
- detectar acontecimientos importantes.

Al comenzar un año:

- generar el recap anual;
- iniciar un nuevo libro;
- mantener continuidad narrativa.
