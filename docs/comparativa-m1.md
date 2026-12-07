# Comparativa M1 · calcularTotal

## Herramientas usadas
- Herramienta A: GitHub Copilot
- Herramienta B: Antigravity

## Comparación
| Criterio | GitHub Copilot | Antigravity |
|---|---|---|
| Tiempo hasta una versión aceptable | 5 min aprox. | 2 min aprox. |
| Correcciones necesarias | Sí (contexto de carpeta e idioma del código) | No en la lógica inicial |
| Tests (¿pasan? ¿cubren casos borde?) | Pasan (Vitest); cubren los casos pedidos | Pasan (Vitest); cubren los casos pedidos |
| Duración de los tests | 289 ms | 216 ms |
| Fidelidad a AGENTS.md | Baja al inicio (requirió recordatorio) | Alta desde el inicio |
| Cantidad de pasos necesarios | 21 | 4 |

## Qué acepté, qué corregí y por qué
- **Qué acepté:** La estructura general de la función y los tests base (carrito vacío, producto con descuento y cantidad negativa) cuando cumplieron con las reglas del proyecto.
- **Qué corregí y por qué:** Con Copilot tuve que reubicar el contexto dentro de la carpeta del proyecto (en dos intentos intentó actuar fuera de ella) y exigir explícitamente que aplicara `AGENTS.md` para que el código estuviera en inglés y las mensajes de retroalimentacion en español. Con Antigravity, consultó de entrada por las convenciones y resolvió el flujo en pocos pasos.
- **Evidencia:**
  - Antigravity: ![Consulta de convenciones](evidencias-m1/solicitud-antigravity.png)
                 ![Resultado de antigravity](evidencias-m1/Resualtado-antigravity.png)
  - Copilot: ![Resultado de copilot](evidencias-m1/Resultado-copilot.png)
  - Salida de tests: 
        Copilot: ![Tests Copilot](evidencias-m1/tests-copilot.png)
        Antigravity: ![Tests Antigravity](evidencias-m1/tests-antigravity.png)

## Un caso borde que el prompt no contemplaba
- Qué pasa si un producto tiene cantidad: 0 o descuento: 1 (100 % de descuento). El prompt no pedía probar esos valores límite, pero sirven para comprobar que la función no falle cuando un ítem no suma dinero o queda bonificado por completo. También sirve revisar que los decimales queden bien redondeados a 2 lugares cuando hay descuentos o precios con coma.

## Para qué tarea usaría cada herramienta
- **Antigravity:** Para tareas acotadas, rápidas o prototipos donde busco baja fricción y respuesta ágil.
- **GitHub Copilot:** Para tareas que requieran mayor revisión y contexto del repositorio, verificando siempre que respete las convenciones del proyecto y los tests.