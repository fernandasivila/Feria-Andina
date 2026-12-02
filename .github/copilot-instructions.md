# Feria Andina · instrucciones para agentes de IA
## Stack
- Front: React + TypeScript (carpeta /web)
- Back: Node + Express + PostgreSQL (carpeta /api)
## Comandos
- Instalar dependencias: npm install
- Correr tests: npm test
- Revisar estilo: npm run lint
## Convenciones
- TypeScript estricto: no usar `any`.
- Todo el código, modelos, rutas de API y esquemas de base de datos (tablas, columnas y valores de estado) van en inglés (por ejemplo: `product`, `order`, `cooperative`).
- Solo la interfaz de usuario (textos visibles, etiquetas, mensajes de retroalimentación y contenido de la página web) va en español (por ejemplo: `pedido`, `orden`, `cooperativa`).
- Commits con Conventional Commits (feat:, fix:, docs:, test:).
## No hacer
- No agregar dependencias nuevas sin avisar.
- No leer ni modificar archivos .env.
- No cambiar la estructura de carpetas.