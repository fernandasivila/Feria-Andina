# Medición de Impacto de IA · Feria Andina

## Medición por tarea

| Tarea | Estimado sin IA | Real con IA | Errores encontrados | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|
| 1. Esquema SQL (`schema.sql`), datos iniciales (`seed.sql`) y contrato de API (`docs/api-pedidos.md`, `docs/openapi.yaml`) | 1 h 30 min | 35 min | 1 (faltaba restricción de integridad en ítems al eliminar/referenciar pedidos) | 1 ajuste menor | Sí |
| 2. Endpoints de acceso (`RF1`), catálogo/stock (`RF2`) y pedidos con stock atómico (`RF3`) | 3 h 30 min | 1 h 45 min | 2 (validación de stock fuera de transacción y filtro de pausados aplicado también a la cooperativa dueña) | 2 correcciones | Sí |
| 3. Transición lineal de estados (`RF4`) y panel de ventas por producto y por mes (`RF5`) | 2 h 30 min | 1 h 30 min | 2 (permitía saltar estados no consecutivos y no contemplaba respuesta vacía limpia sin ventas) | 2 correcciones | Sí |
| 4. Suite de tests unitarios e integración con Vitest + Supertest | 2 h 30 min | 1 h 10 min | 1 (interferencia entre datos de prueba y estado inicial de la base) | 1 ajuste en setup de tests | Sí |
| 5. Vistas mobile-first en React + TypeScript (`/web`) para comprador y cooperativa | 4 h | 2 h | 2 (faltaba mostrar productos pausados para reactivar en cooperativa y refinar feedback visual ante `409 Conflict`) | 2 ajustes de UI | Sí |
| 6. Pipeline de CI en GitHub Actions (`.github/workflows/ci.yml`) en `master` | 1 h | 1 h 15 min | 2 (error de caché por ausencia de `package-lock.json` y rama apuntando inicialmente a `main`) | 2 iteraciones | Dudoso |

---

## Resumen de impacto

- **Tiempo total estimado sin IA:** 15 h
- **Tiempo total real con IA (incluyendo revisión y pruebas):** 8 h 35 min
- **Ahorro neto aproximado:** ~6 h 25 min (~42 % menos de tiempo en un proyecto individual)

### Lectura honesta del resultado
- **Dónde rindió más:** En acelerar el andamiaje de rutas Express, tipos estrictos de TypeScript (sin `any`), vistas mobile-first en `/web` y estructura base de tests de integración, permitiendo que una sola persona cubriera todo el MVP (`RF1`–`RF5`) en pocos días.
- **Dónde hubo más fricción:** En reglas de negocio críticas (transacciones SQL atómicas, permisos por cooperativa, transiciones de estado) y en la configuración del entorno de CI en `master`, donde la primera propuesta requirió revisión manual y pruebas reales antes de darla por válida.