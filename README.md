# Feria Andina · Plataforma de Catálogo y Pedidos para Cooperativas

Aplicación web **mobile-first** y API REST para que cooperativas de artesanas gestionen su catálogo en tiempo real, reciban pedidos con validación atómica de stock y visualicen su resumen de ventas durante la feria.

---

## Arquitectura y Stack Tecnológico

```text
feria-andina/
├── api/                 # Backend Node.js + Express + TypeScript + PostgreSQL
│   ├── src/
│   │   ├── db/          # schema.sql, seed.sql y conexión pg
│   │   ├── middlewares/ # Autenticación simple por rol y manejo de errores
│   │   ├── validators/  # Validación de entradas y transiciones de estado
│   │   ├── services/    # Reglas de negocio y transacciones SQL
│   │   ├── controllers/ # Controladores HTTP
│   │   └── routes/      # Rutas REST (/auth, /products, /orders, /sales)
│   └── tests/           # Tests unitarios y de integración (Vitest + Supertest)
├── web/                 # Frontend React + TypeScript (diseño mobile-first)
├── docs/                # Diseño de API, OpenAPI, bitácora, impacto y cheatsheet
├── .agents/skills/      # Skills reutilizables para Antigravity
└── AGENTS.md            # Convenciones técnicas del repositorio

## Requisitos Previos
- **Node.js** 20+
- **PostgreSQL** 15+
```

---

## Cómo ejecutar el proyecto localmente

### 1. Configurar la base de datos PostgreSQL
```bash
createdb feria_andina
psql -d feria_andina -f api/src/db/schema.sql
psql -d feria_andina -f api/src/db/seed.sql
```

### 2. Levantar el Backend (`/api`)
```bash
cd api
cp .env.example .env   # Configurá DATABASE_URL y PORT (ej. 3000)
npm install
npm run dev
```

Para ejecutar verificaciones y tests en `/api`:
```bash
npm run lint
npm test
```

### 3. Levantar el Frontend (`/web`)
En otra terminal:
```bash
cd web
npm install
npm run dev

```
Abrí la URL local en el navegador.

---

## Requerimientos del MVP Cubiertos (`RF1` a `RF5`)
- **RF1 · Acceso por rol:** Inicio de sesión simplificado para alternar entre cooperativas y comprador.
- **RF2 · Gestión de productos:** Alta, edición de precio/stock y activación/pausa de productos aislados por cooperativa (`403` ante accesos cruzados).
- **RF3 · Pedidos con stock atómico:** Validación y descuento de stock dentro de transacción SQL (`409 Conflict` si el stock es insuficiente).
- **RF4 · Seguimiento de pedidos:** Control lineal de estados (`received` -> `prepared` -> `delivered`) exclusivo de la cooperativa dueña.
- **RF5 · Panel de ventas:** Resumen de ventas por producto y por mes (`GET /sales/summary`).

---

## Supuestos y Alcance Fuera del MVP
- **Autenticación simplificada:** El login opera por selección/email de perfil de prueba sin contraseñas ni JWT complejo, priorizando la velocidad de operación en feria.
- **Fuera del alcance del MVP (próximos pasos):** Pasarela de pagos en línea, cálculo de envíos y notificaciones por correo o WhatsApp.

---

## Documentación del Proyecto
- [`docs/api-pedidos.md`](docs/api-pedidos.md) · Diseño incremental y contrato de endpoints.
- [`docs/openapi.yaml`](docs/openapi.yaml) · Especificación OpenAPI 3.0.
- [`docs/bitacora.md`](docs/bitacora.md) · Decisiones técnicas, veredictos y revisión crítica del uso de IA.
- [`docs/impacto.md`](docs/impacto.md) · Medición de tiempo, calidad y retrabajo en 5 tareas con Antigravity.
- [`docs/cheatsheet.md`](docs/cheatsheet.md) · Guía rápida de convenciones, comandos y prompts.