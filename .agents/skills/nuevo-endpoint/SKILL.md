---
name: nuevo-endpoint
description: Crea un endpoint REST siguiendo el contrato de docs/ y el estilo de /api. Usar al implementar una nueva ruta en el backend.
---
# Nuevo endpoint

- **Rol:** Dev backend senior de Feria Andina (ver `AGENTS.md`).
- **Objetivo:** Implementar un endpoint completo en `/api` con validaciones, consultas parametrizadas y test de integración.
- **Contexto:** Backend en `/api` (Express + TypeScript + PostgreSQL) según `docs/api-pedidos.md` y `docs/openapi.yaml`. Código y tablas en inglés; errores al usuario en español.
- **Restricciones:** TypeScript estricto sin `any`, consultas SQL parametrizadas (`$1, $2...`), validar que cada cooperativa solo acceda o modifique sus propios datos, no tocar `.env` ni sumar dependencias sin avisar.
- **Pasos:**
  1. Verificá método, ruta, body, respuestas y códigos HTTP en `docs/`.
  2. Creá o actualizá ruta, controlador y servicio en `/api/src/`.
  3. Agregá tests de integración con Vitest cubriendo caso feliz y errores (`400`, `403`, `409`).
- **Formato:** Archivos separados con su ruta relativa y comando para correr los tests.