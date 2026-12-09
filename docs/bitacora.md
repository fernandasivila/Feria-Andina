# Bitácora de Prompts y Decisiones · Feria Andina

> **Modalidad de trabajo:** Proyecto desarrollado de forma individual por Fernanda Sivila (asumiendo los roles de Tech Lead, Back, Front, QA, DevOps y Bitácora) entre el **04/12/2026** y el **09/12/2026**, sobre la rama principal `master` y utilizando **Antigravity** como herramienta principal de IA.

---

## 2026-12-04 · Convenciones técnicas (`AGENTS.md`), skills y diseño de API (`RF1`–`RF5`)
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** Definición de `AGENTS.md`, creación de skills en `.agents/skills/` y diseño incremental del contrato en `docs/api-pedidos.md` y `docs/openapi.yaml` para `RF1` a `RF5`.
- **Qué propuso la IA:** Propuso un esquema REST con autenticación por rol (`POST /auth/login`), gestión de productos (`GET/POST /products`, `PATCH /products/:id`), pedidos (`POST /orders`, `GET /orders`, `PATCH /orders/:id/status`) y panel de ventas (`GET /sales/summary`), además de sugerir endpoints extra de reportes y notificaciones por mensaje.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se mantuvo el diseño base de endpoints para `RF1`–`RF5`, pero se descartó el agregado de endpoints/funcionalidades fuera del MVP para respetar el alcance acordado y evitar complejidad innecesaria en el desarrollo individual.
- **Cómo lo verificamos:** Revisión manual del contrato contra el brief de Feria Andina y validación de consistencia con `docs/openapi.yaml`.

---

## 2026-12-04 · Propuesta de incluir librería de notificaciones / pagos en el MVP
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** Consulta inicial sobre arquitectura del MVP y próximos pasos en `/api` y `/web`.
- **Qué propuso la IA:** Sugirió incorporar flujos de checkout con pasarela de pagos y envío de avisos/notificaciones al confirmar cada pedido.
- **Decisión:** 🔴 descartado
- **Por qué:** El brief define explícitamente que pagos en línea, envíos y notificaciones quedan fuera del alcance del MVP; agregarlos hubiera desviado el foco y el tiempo disponible entre el 04/12 y el 09/12.
- **Cómo lo verificamos:** Contraste directo con la sección de alcance y exclusiones del brief y registro como próximos pasos en `README.md`.

---

## 2026-12-05 · Esquema PostgreSQL y descuento atómico de stock en pedidos (`RF3`)
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** `.agents/skills/nuevo-endpoint/SKILL.md` aplicando `AGENTS.md` y `docs/api-pedidos.md` para `schema.sql`, `seed.sql` y `POST /orders`.
- **Qué propuso la IA:** Validar el stock disponible con un `SELECT` previo y luego ejecutar un `UPDATE` por cada ítem fuera de una transacción explícita.
- **Decisión:** 🟡 ajustado
- **Por qué:** Consultar y actualizar por separado expone el stock a condiciones de carrera y puede dejar pedidos parciales o stock inconsistente ante concurrencia; se encerró toda la operación en una transacción SQL atómica (`BEGIN` / `COMMIT` / `ROLLBACK`) devolviendo `409 Conflict` cuando no alcanza el stock.
- **Cómo lo verificamos:** Tests de integración con Vitest + Supertest intentando comprar por encima del stock disponible y verificando que la base no altere cantidades.

---

## 2026-12-06 · Control de permisos por cooperativa y transición lineal de estados (`RF2` y `RF4`)
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** `.agents/skills/nuevo-endpoint/SKILL.md` aplicando `AGENTS.md` para `PATCH /products/:id` y `PATCH /orders/:id/status`.
- **Qué propuso la IA:** Generar las rutas de actualización con validación de campos básicos y cambio de estado del pedido.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se reforzó el aislamiento estricto por `cooperative_id` para bloquear modificaciones sobre productos o pedidos de otra cooperativa (`403 Forbidden`) y se restringió el flujo de estados a la secuencia lineal `received -> prepared -> delivered` (`400 Bad Request` ante saltos o retrocesos).
- **Cómo lo verificamos:** Suite de tests de integración cubriendo accesos cruzados entre cooperativas, roles no autorizados y transiciones de estado válidas e inválidas.

---

## 2026-12-07 · Consulta SQL de resumen de ventas por producto y por mes (`RF5`)
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** Implementación de `GET /sales/summary` siguiendo `AGENTS.md` y reglas SQL parametrizadas.
- **Qué propuso la IA:** Agrupar ventas directamente por fecha sin normalizar el formato mensual y sin contemplar el caso de cooperativas sin ventas registradas.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se ajustó la agregación para devolver totales claros por producto y por mes filtrados por la cooperativa autenticada, garantizando una respuesta `200 OK` limpia cuando no hay ventas cargadas.
- **Cómo lo verificamos:** Test de integración en `/api` con datos sembrados y con cooperativa sin ventas, además de prueba visual en el panel de ventas.

---

## 2026-12-08 · Vistas mobile-first en React + TypeScript y reactivación de productos (`RF1`–`RF5`)
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity
- **Prompt (resumido o link a la skill):** `.agents/skills/refactor-seguro/SKILL.md` aplicando `AGENTS.md` para las vistas mobile-first en `/web`.
- **Qué propuso la IA:** Construir las pantallas para comprador y cooperativa con diseño adaptable a celular y conexión a los endpoints de la API, filtrando por defecto solo productos activos.
- **Decisión:** 🟡 ajustado
- **Por qué:** Se aceptó la base mobile-first en español y TypeScript estricto (sin `any`), pero se incorporó la posibilidad de ver y reactivar productos pausados desde la vista de la cooperativa y el manejo explícito del error `409 Conflict` al intentar superar el stock.
- **Cómo lo verificamos:** Recorrido manual completo en navegador con vista móvil (utilizando la extension Phone Simulator) y `npm run build` sin errores de tipos.

---

## 2026-12-09 · Workflow de GitHub Actions (`.github/workflows/ci.yml`) en `master`
- **Quién:** Fernanda Sivila
- **Herramienta:** Antigravity + ajuste directo de configuración
- **Prompt (resumido o link a la skill):** `.agents/skills/debug-error/SKILL.md` para diagnosticar el fallo de caché y rama en GitHub Actions.
- **Qué propuso la IA:** Configurar el workflow con caché de `package-lock.json` apuntando inicialmente a la rama `main`.
- **Decisión:** 🟡 ajustado
- **Por qué:** El repositorio utiliza la rama `master` y no tenía `package-lock.json` trackeado, lo que hacía fallar el paso de caché; se actualizó el workflow a `master` (y `main`), se levantó el servicio PostgreSQL para los tests y se ajustó la instalación de dependencias.
- **Cómo lo verificamos:** Ejecución real en GitHub Actions confirmando los jobs de `/api` (`lint` + `test`) y `/web` (`build`) en verde.