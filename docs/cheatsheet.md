# Cheatsheet de Desarrollo con IA · Feria Andina

## 1. Convenciones clave del repositorio (`AGENTS.md`)
- **Idioma:** Código, variables, tipos, rutas HTTP y columnas SQL en **inglés**; interfaz de usuario, labels y mensajes de error en **español**.
- **TypeScript:** Modo estricto (`strict: true`), prohibido el uso de `any`.
- **Seguridad y negocio:** Consultas SQL parametrizadas (`$1, $2...`), aislamiento por `cooperative_id` (`403 Forbidden`) y validación atómica de stock en transacción (`409 Conflict`).
- **Commits:** Conventional Commits en español (`feat: ...`, `test: ...`, `docs: ...`).

---

## 2. Comandos esenciales del monorepo

| Carpeta | Acción | Comando |
|---|---|---|
| `/api` | Levantar servidor en desarrollo | `npm run dev` |
| `/api` | Verificar tipos TypeScript | `npm run lint` |
| `/api` | Ejecutar tests (Vitest + Supertest) | `npm test` |
| `/api` | Cargar esquema y datos iniciales | `psql feria_andina -f src/db/schema.sql && psql feria_andina -f src/db/seed.sql` |
| `/web` | Levantar frontend mobile-first | `npm run dev` |
| `/web` | Compilar y verificar tipos | `npm run build` |

---

## 3. Prompts efectivos usados en Antigravity

- **Crear un endpoint con reglas del proyecto:**
  > Aplicando `AGENTS.md`, `docs/api-pedidos.md` y `.agents/skills/nuevo-endpoint/SKILL.md`, implementá `[MÉTODO /ruta]` en `/api/src/` con validación de entrada, consultas parametrizadas, mensajes en español y sin `any`.

- **Diagnosticar y corregir un error con test:**
  > Aplicando `.agents/skills/debug-error/SKILL.md`, analizá este error: `[pegar error]`. Indicá causa probable, escribí un test en Vitest que lo reproduzca y aplicá el fix mínimo.

- **Refactorizar o ajustar UI mobile-first:**
  > Aplicando `.agents/skills/refactor-seguro/SKILL.md`, ajustá `[componente]` en `/web/src/` manteniendo textos en español, tipos estrictos sin `any` y diseño legible en pantalla de 375px.

---

## 4. Errores frecuentes y cómo evitarlos
- **Mezcla de idiomas o uso de `any`:** Referenciar siempre `AGENTS.md` al iniciar un prompt nuevo y correr `npm run lint` antes de commitear.
- **Stock negativo por pedidos simultáneos:** Nunca validar stock con un `SELECT` suelto; encerrar lectura, descuento e inserción del pedido en una transacción SQL.
- **Productos inactivos imposibles de reactivar:** Filtrar `is_active = true` solo para compradores; devolver todos los productos cuando consulta la cooperativa dueña.