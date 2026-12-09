# Bitácora de Desarrollo con IA · Feria Andina

## Herramientas de IA utilizadas
- **GitHub Copilot y Antigravity (etapa inicial M1):** Se compararon ambas herramientas sobre la función `calcularTotal` para evaluar cuál respetaba mejor la estructura del repositorio y las convenciones del proyecto (`docs/comparativa-m1.md`).
- **Antigravity (desde M2 hasta el MVP completo):** Tras la comparativa inicial, se adoptó Antigravity como única herramienta para crear las skills en `.agents/skills/`, diseñar la API en `docs/api-pedidos.md`, generar el código de `/api` y `/web`, escribir los tests en Vitest y armar la documentación técnica.

---

## Registro de decisiones técnicas y uso de IA

### Decisión 1 · Elección de Antigravity y definición de convenciones (`AGENTS.md`)
- **Contexto:** En la primera tarea del proyecto (`calcularTotal`), probamos el mismo prompt en GitHub Copilot y en Antigravity sin reglas previas del repositorio, generando inconsistencias de idioma (mezcla de español e inglés) y de ubicación de archivos.
- **Qué propuso la IA:** Ambas herramientas resolvieron la lógica matemática, pero sin reglas explícitas variaron los nombres de identificadores y la estructura de carpetas. Antigravity respondió mejor al trabajar con contexto multipaso del repositorio.
- **Qué aceptamos:** La lógica base del cálculo con validación de cantidades negativas y redondeo a 2 decimales, y la adopción de Antigravity como herramienta principal del equipo.
- **Qué descartamos / corregimos:** Descartamos seguir alternando herramientas sin un estándar único y descartamos las versiones con nombres en español. Creamos `AGENTS.md` (y `.github/copilot-instructions.md`) fijando inglés para código, tablas y rutas, español para mensajes al usuario y TypeScript estricto sin `any`.
- **Veredicto:** **Aprobado: Antigravity como herramienta principal guiada por `AGENTS.md`.**
- **Cómo se verificó:** Comparando las salidas de ambas herramientas en `docs/comparativa-m1.md` y verificando que `calcularTotal` pasara `npm test` (Vitest) y `npm run lint` (`tsc --noEmit`).