# Cheatsheet de Feria Andina

## 1. Los 5 prompts / skills más usados en el proyecto
1. **Crear endpoint con reglas del repo:**
   `Aplicando AGENTS.md, docs/api-pedidos.md y .agents/skills/nuevo-endpoint/SKILL.md, implementá [MÉTODO /ruta] con consultas parametrizadas, mensajes en español y sin any.`
2. **Diagnosticar error con test reproductor:**
   `Aplicando .agents/skills/debug-error/SKILL.md, analizá este error: [pegar traza]. Indicá la causa raíz, escribí un test en Vitest que lo reproduzca y aplicá el fix mínimo.`
3. **Refactorizar vista mobile-first sin romper contratos:**
   `Aplicando .agents/skills/refactor-seguro/SKILL.md, ajustá [componente] en /web/src/ manteniendo textos en español, tipos estrictos y lectura cómoda en 375px.`
4. **Generar casos borde antes de escribir tests:**
   `Listá los casos borde de [regla de negocio o endpoint]: permisos cruzados, datos inválidos y límites de stock. No escribas código todavía.`
5. **Auditar consistencia entre código y documentación:**
   `Compará docs/openapi.yaml con las rutas reales de api/src/routes/ y listá cualquier diferencia en métodos, parámetros o códigos HTTP.`

---

## 2. Comandos del proyecto (`npm` y base de datos)
| Carpeta | Acción | Comando |
|---|---|---|
| `/` (raíz) | Cargar esquema y datos iniciales | `psql "$DATABASE_URL" -f api/src/db/schema.sql && psql "$DATABASE_URL" -f api/src/db/seed.sql` |
| `/api` | Levantar servidor en desarrollo | `npm run dev` |
| `/api` | Verificar tipos TypeScript (`lint`) | `npm run lint` |
| `/api` | Correr tests (Vitest + Supertest) | `npm test` |
| `/web` | Levantar frontend mobile-first | `npm run dev` |
| `/web` | Compilar y validar tipos | `npm run build` |

---

## 3. Reglas clave de `AGENTS.md`
- **Idioma:** Código, variables, tipos, rutas HTTP y columnas SQL en **inglés**; interfaz, labels y mensajes de error en **español**.
- **TypeScript estricto:** Prohibido usar `any`; validar tipos con `npm run lint` y `npm run build` antes de commitear.
- **Seguridad y negocio:** SQL parametrizado (`$1, $2...`), aislamiento por `cooperative_id` (`403 Forbidden`) y descuento atómico de stock en transacción (`409 Conflict`).
- **Git:** Commits en español siguiendo Conventional Commits (`feat:`, `fix:`, `test:`, `ci:`, `docs:`) sobre `master`.

---

## 4. Errores típicos de la IA en este proyecto y cómo detectarlos
- **Validar stock fuera de transacción SQL:** Revisar siempre que `POST /orders` use `BEGIN / COMMIT / ROLLBACK` y probar con el test de stock insuficiente (`409`).
- **Ocultar productos pausados a la cooperativa dueña:** Verificar en `GET /products` que `is_active = false` se filtre solo para compradores.
- **Mezclar español/inglés o colar `any`:** Ejecutar `npm run lint` en `/api` y `npm run build` en `/web` antes de cada `git push`.

---

## 5. Cuándo NO conviene usar la IA
- **Definir prioridades o inventar alcance:** La IA tiende a agregar funcionalidades fuera del MVP (pagos, envíos, notificaciones) que el cliente no pidió.
- **Configuración específica de entorno local o ramas:** En ajustes puntuales de credenciales `.env`, puertos locales o nombres de rama (`master`), es más rápido editar directamente que iterar prompts.
- **Dar por válida una regla crítica sin test:** Nunca confiar en la primera salida para permisos (`403`) o integridad de stock (`409`) sin correr tests reales contra PostgreSQL.