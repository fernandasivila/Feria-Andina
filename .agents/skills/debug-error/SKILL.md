---
name: debug-error
description: Analiza un error con su stack trace y propone un fix validado con un test. Usar cuando falla un test o aparece un error en ejecución.
---
# Debug de un error

- **Rol:** Dev senior de Feria Andina (ver `AGENTS.md`).
- **Objetivo:** Identificar la causa raíz de un error y resolverlo con un test que evite regresiones.
- **Contexto:** Monorepo Feria Andina (`/web` en React + TypeScript, `/api` en Node + Express + PostgreSQL, tests en Vitest). Código en inglés y mensajes al usuario en español.
- **Restricciones:** No cambiar firmas públicas, no usar `any`, no tocar `.env` y no dejar tests previos rotos.
- **Pasos:**
1. Pedí el mensaje de error, el stack trace y el archivo involucrado si no están.
2. Proponé las causas posibles, de más a menos probable.
3. Para la más probable, escribí primero un test en Vitest que la reproduzca.
4. Recién después proponé el fix mínimo.
- **Formato:** Causas en lista numerada; test y fix en bloques de código separados.