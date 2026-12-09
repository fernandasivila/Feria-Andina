# Changelog · Feria Andina

Todos los cambios relevantes del MVP se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y Conventional Commits.

## [1.0.0] - 2026-12-09

### Agregado
- **RF1 · Acceso por rol:** Endpoint `POST /auth/login` y selector de perfil en `/web` para operar como cooperativa o comprador.
- **RF2 · Gestión de catálogo y stock:** Endpoints `GET /products`, `POST /products` y `PATCH /products/:id` con aislamiento por cooperativa (`403 Forbidden`) y opción de pausar/reactivar productos.
- **RF3 · Pedidos con stock atómico:** Endpoint `POST /orders` con transacción SQL que descuenta stock de forma atómica y devuelve `409 Conflict` ante stock insuficiente.
- **RF4 · Seguimiento de pedidos:** Endpoints `GET /orders` y `PATCH /orders/:id/status` con transición lineal obligatoria (`received` -> `prepared` -> `delivered`).
- **RF5 · Panel de ventas:** Endpoint `GET /sales/summary` y vista mobile-first con totales agrupados por producto y por mes.
- **Calidad y CI:** Suite de tests unitarios y de integración en Vitest + Supertest y workflow de GitHub Actions (`.github/workflows/ci.yml`) ejecutando `lint`, `test` y `build` con PostgreSQL.
- **Documentación e IA:** `AGENTS.md`, skills en `.agents/skills/`, `docs/plan.md`, `docs/api-pedidos.md`, `docs/openapi.yaml`, `docs/bitacora.md`, `docs/impacto.md`, `docs/cheatsheet.md` y `README.md`.