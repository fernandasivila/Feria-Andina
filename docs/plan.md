# Plan de trabajo · Feria Andina

> **Nota sobre modalidad:** Proyecto desarrollado de forma individual (1 integrante asumiendo todos los roles del ciclo de desarrollo).

## Equipo y roles
| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| Fernanda Sivila | Tech Lead, Back, Front, QA, DevOps, Bitácora | Antigravity |

## Backlog priorizado
| # | Historia (link al issue) | Estimación | Responsable | Sprint |
|---|---|---|---|---|
| 1 | [HU-01 (RF1): Acceso por rol (cooperativa y comprador)](https://github.com/fernandasivila/Feria-Andina/issues/1) | S | Fernanda Sivila | Sprint 1 |
| 2 | [HU-02 (RF2): Gestión de catálogo y stock por cooperativa](https://github.com/fernandasivila/Feria-Andina/issues/2) | M | Fernanda Sivila | Sprint 1 |
| 3 | [HU-03 (RF3): Armado y confirmación de pedido con validación de stock (409)](https://github.com/fernandasivila/Feria-Andina/issues/3) | L | Fernanda Sivila | Sprint 1 |
| 4 | [HU-04 (RF4): Seguimiento y cambio de estado de pedidos](https://github.com/fernandasivila/Feria-Andina/issues/4) | M | Fernanda Sivila | Sprint 2 |
| 5 | [HU-05 (RF5): Panel de ventas por producto y por mes](https://github.com/fernandasivila/Feria-Andina/issues/5) | M | Fernanda Sivila | Sprint 2 |

## Sprints
- **Sprint 1 (del viernes 04/12 al domingo 06/12):** Definición de `AGENTS.md`, skills en `.agents/skills/`, diseño de contrato `docs/api-pedidos.md`, esquema PostgreSQL, endpoints de login, productos y pedidos con transacción atómica de stock (`RF1`–`RF3`).
- **Sprint 2 (del lunes 07/12 al miércoles 09/12):** Cambio de estado de pedidos (`RF4`), panel de ventas (`RF5`), suite de tests unitarios e integración, frontend mobile-first en `/web`, pipeline CI en GitHub Actions y documentación final (`bitacora.md`, `impacto.md`, `cheatsheet.md`, `openapi.yaml`).

## Acuerdos del equipo
- **Ramas y commits:** Trabajo ordenado por funcionalidades en español siguiendo Conventional Commits (`feat:`, `test:`, `ci:`, `docs:`) sobre la rama principal `master`.
- **Control de calidad:** Ningún cambio se consolida en `master` sin pasar `npm run lint`, `npm test` y `npm run build` en verde en GitHub Actions.
- **Revisión y seguimiento:** Revisión técnica cruzada asistida por IA (veredictos documentados en `docs/bitacora.md`) antes de cerrar cada historia.

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| Sobrecarga de tareas al trabajar sin equipo | Priorizar estrictamente el alcance del MVP (`RF1`–`RF5`), apoyarse en Antigravity con `AGENTS.md` y skills para acelerar código repetitivo y tests. |
| Inconsistencias entre frontend y backend | Mantener `docs/api-pedidos.md` y `docs/openapi.yaml` como contrato único antes de implementar vistas. |
| Condiciones de carrera en el stock de productos | Resolver el descuento de stock dentro de una transacción SQL atómica en el backend con respuesta `409 Conflict`. |