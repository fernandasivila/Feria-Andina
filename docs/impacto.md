# Medición de Impacto de IA · Feria Andina

## Metodología de medición
Se midieron **5 tareas reales** del desarrollo de Feria Andina ejecutadas con **Antigravity** (adoptado como herramienta principal tras la comparativa inicial de M1 con GitHub Copilot en `docs/comparativa-m1.md`). Para cada tarea se registró el tiempo estimado manual frente al tiempo con IA, la calidad de la primera salida, el retrabajo necesario y una conclusión práctica.

---

## Tabla comparativa de tareas medidas

| # | Tarea | Herramienta y contexto usado | Tiempo estimado manual | Tiempo con IA (incl. revisión) | Calidad 1ra salida | Retrabajo / correcciones | Resultado |
|---|---|---|---|---|---|---|---|
| 1 | Implementación y tests unitarios de `calcularTotal` (M1) | Antigravity + `AGENTS.md` | ~35 min | 10 min | Alta (9/10) | Ajuste menor de mensajes de error a español | **Ahorro ~71%** |
| 2 | Creación de esquema SQL (`schema.sql`), datos (`seed.sql`) y pool PostgreSQL | Antigravity + `docs/api-pedidos.md` + `AGENTS.md` | ~60 min | 15 min | Alta (8.5/10) | Verificación de índices, `ON DELETE RESTRICT` y tipos numéricos | **Ahorro ~75%** |
| 3 | Implementación de endpoints RF1–RF5 (`products`, `orders`, `sales/summary`) | Antigravity + `.agents/skills/nuevo-endpoint` + `docs/api-pedidos.md` | ~180 min | 45 min | Media-Alta (8/10) | Se reforzó la transacción SQL para stock (`409`) y el filtro de productos inactivos para cooperativas | **Ahorro ~75%** |
| 4 | Suite de tests de negocio e integración (`Vitest` + `Supertest`) | Antigravity + `/api/src/` + `AGENTS.md` | ~90 min | 25 min | Alta (8.5/10) | Ajuste en limpieza/aislamiento de datos entre tests para preservar `seed.sql` | **Ahorro ~72%** |
| 5 | Vistas mobile-first en React + TypeScript (`/web`) para comprador y cooperativa | Antigravity + `docs/api-pedidos.md` + `AGENTS.md` | ~210 min | 55 min | Media-Alta (8/10) | Se agregó reactivación de productos pausados y manejo explícito del error `409` en carrito | **Ahorro ~74%** |

---

## Síntesis y conclusiones
- **Reducción global de tiempo:** En las 5 tareas medidas se pasó de ~9,5 horas estimadas de desarrollo manual a ~2,5 horas efectivas con Antigravity (incluyendo revisión, pruebas y correcciones), logrando un **ahorro promedio superior al 70%**.
- **Impacto de `AGENTS.md` y `.agents/skills/`:** Las tareas ejecutadas después de definir `AGENTS.md`, `docs/api-pedidos.md` y las skills en `.agents/skills/` redujeron drásticamente los errores de idioma (mezcla español/inglés) y evitaron el uso de `any` en TypeScript.
- **Dónde fue indispensable la supervisión humana:** En la validación de reglas críticas del negocio —aislamiento estricto entre cooperativas (`403`), atomicidad del descuento de stock (`409`) y visibilidad de productos pausados para su reactivación— la revisión manual permitió detectar casos borde que la primera generación no cubría.