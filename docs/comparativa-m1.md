Markdown · docs/comparativa-m1.md
# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: Copilot
- Herramienta B: Antigravity

## Comparación
| Criterio | Copilot| Antigrativity|
|---|---|---|
| Tiempo hasta una versión aceptable | 5min aprox | 2m |
| Correcciones necesarias | Si | No |
| Tests (¿pasan? ¿cubren casos borde?) | Pasan los test y cubren los casos planteados | Pasan los test y cubren los casos planteados |
| Duracion de los test | 289ms | 216ms |
| Fidelidad a AGENTS.md | No | Si |
| Cantidad de pasos necesarios para completar la tarea | 21 | 4 |

## Qué acepté, qué corregí y por qué
Me costó bastante usar el copilot, en dos intentos quiso ejecutar todas las instrucciones fuera de la carpeta del projecto (incluso cuando le habia vinculado las carpetas correspondientes), suponiendo que fue error mio me aseguré que el chat este en la ubicacion correcta y ejecute nuevamente todo el prompt. La respuesta que me generó si bien era correcta , no cumplia las convenciones del AGENTS.md que había definido (que todo el codigo este escrito en inglés), tuve que solicitarle que se base en él.
El antigravity apenas inició me consultó si seguía las convenciones del AGENTS.md o si utilizada las nomenclaturas especificadas en el prompt:

![Solictud Antigravity](evidencias-m1/solicitud-antigravity.png)
 
 Su uso fue directo, sencillo y rápido.

## Un caso borde que el prompt no contemplaba
- Cantidad de un producto del carrito invalida (ej. 1000).

## Para qué tarea usaría cada herramienta
Antigravity la usuario para tareas sencillas y superficiales, mientras que Copilot para tareas que requieren un analisis mas profundo del proyecto.