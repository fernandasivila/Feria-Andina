# Diseño de la API · Feria Andina (`docs/api-pedidos.md`)

## 1. Modelo de datos (PostgreSQL)

Todas las tablas, columnas y estados están en inglés (`AGENTS.md`).

### `cooperatives`
- `id` (`UUID`, PK)
- `name` (`VARCHAR(120)`, NOT NULL)
- `slug` (`VARCHAR(120)`, UNIQUE, NOT NULL)
- `created_at` (`TIMESTAMPTZ`, DEFAULT `NOW()`)

### `users`
- `id` (`UUID`, PK)
- `email` (`VARCHAR(150)`, UNIQUE, NOT NULL)
- `name` (`VARCHAR(120)`, NOT NULL)
- `role` (`VARCHAR(20)`, CHECK `role IN ('cooperative', 'buyer')`, NOT NULL)
- `cooperative_id` (`UUID`, FK -> `cooperatives.id`, NULL si `role = 'buyer'`)
- `created_at` (`TIMESTAMPTZ`, DEFAULT `NOW()`)

### `products`
- `id` (`UUID`, PK)
- `cooperative_id` (`UUID`, FK -> `cooperatives.id`, NOT NULL)
- `name` (`VARCHAR(150)`, NOT NULL)
- `description` (`TEXT`, DEFAULT `''`)
- `price` (`NUMERIC(10, 2)`, CHECK `price >= 0`, NOT NULL)
- `stock` (`INTEGER`, CHECK `stock >= 0`, NOT NULL)
- `active` (`BOOLEAN`, DEFAULT `TRUE`, NOT NULL)
- `created_at` (`TIMESTAMPTZ`, DEFAULT `NOW()`)

### `orders`
- `id` (`UUID`, PK)
- `cooperative_id` (`UUID`, FK -> `cooperatives.id`, NOT NULL)
- `buyer_id` (`UUID`, FK -> `users.id`, NOT NULL)
- `status` (`VARCHAR(20)`, CHECK `status IN ('received', 'prepared', 'delivered')`, DEFAULT `'received'`, NOT NULL)
- `total` (`NUMERIC(10, 2)`, CHECK `total >= 0`, NOT NULL)
- `created_at` (`TIMESTAMPTZ`, DEFAULT `NOW()`)

### `order_items`
- `id` (`UUID`, PK)
- `order_id` (`UUID`, FK -> `orders.id` ON DELETE CASCADE, NOT NULL)
- `product_id` (`UUID`, FK -> `products.id`, NOT NULL)
- `quantity` (`INTEGER`, CHECK `quantity > 0`, NOT NULL)
- `unit_price` (`NUMERIC(10, 2)`, CHECK `unit_price >= 0`, NOT NULL)

**Relaciones:**
- Una `cooperative` tiene muchos `users` (sus operadores) y muchos `products`.
- Un `order` pertenece a una única `cooperative` y a un `buyer` (`users`).
- Un `order` tiene muchos `order_items`, cada uno vinculado a un `product` de esa misma cooperativa.

---

## 2. Contrato de endpoints (RF1 a RF5)

Autenticación simple por headers o token de sesión (`Authorization: Bearer <userId>` o `x-user-id` para el MVP) que identifica `userId`, `role` y `cooperativeId`.

### RF1 · Autenticación
- **`POST /auth/login`**
  - **Body:** `{ "email": "rosa@manosdelaquebrada.org" }`
  - **200 OK:** `{ "user": { "id": "...", "name": "Rosa Vilte", "email": "...", "role": "cooperative", "cooperativeId": "..." } }`
  - **404 Not Found:** `{ "error": "Usuario no encontrado" }`

### RF2 · Productos (ABM y catálogo)
- **`GET /products?cooperativeId=<uuid>`** (público / comprador o cooperativa)
  - **200 OK:** lista de productos activos de la cooperativa indicada.
- **`POST /products`** (solo `role = 'cooperative'`)
  - **Body:** `{ "name": "Poncho de llama", "description": "...", "price": 45000, "stock": 5 }`
  - **201 Created:** producto creado asociado automáticamente al `cooperativeId` del usuario autenticado.
- **`PATCH /products/:id`** (solo `role = 'cooperative'` dueña del producto)
  - **Body:** `{ "name"?: string, "description"?: string, "price"?: number, "stock"?: number, "active"?: boolean }`
  - **200 OK:** producto actualizado.

### RF3 · Crear pedido
- **`POST /orders`** (solo `role = 'buyer'`)
  - **Body:**
    ```json
    {
      "cooperativeId": "uuid-cooperativa",
      "items": [
        { "productId": "uuid-producto", "quantity": 2 }
      ]
    }
    ```
  - **201 Created:** pedido creado en estado `"received"`, con `total` calculado en el servidor y `stock` descontado dentro de una transacción SQL.
  - **409 Conflict:** `{ "error": "Stock insuficiente para el producto solicitado" }` (si `quantity > stock` actual).

### RF4 · Consultar pedidos y cambiar estado
- **`GET /orders`**
  - Si `role = 'cooperative'`: devuelve solo los pedidos de su `cooperativeId`.
  - Si `role = 'buyer'`: devuelve solo los pedidos creados por su `buyerId`.
  - **200 OK:** lista de pedidos con sus ítems.
- **`PATCH /orders/:id/status`** (solo `role = 'cooperative'` dueña del pedido)
  - **Body:** `{ "status": "prepared" }` (transiciones válidas: `received` -> `prepared` -> `delivered`).
  - **200 OK:** pedido con el nuevo estado.

### RF5 · Panel de ventas
- **`GET /sales/summary`** (solo `role = 'cooperative'`)
  - **200 OK:**
    ```json
    {
      "byProduct": [
        { "productId": "...", "productName": "Poncho de llama", "unitsSold": 4, "revenue": 180000 }
      ],
      "byMonth": [
        { "month": "2026-12", "ordersCount": 6, "revenue": 320000 }
      ]
    }
    ```

---

## 3. Estructura de carpetas en `/api`

```text
api/
├── src/
│   ├── app.ts                  # Configuración de Express, middlewares y rutas
│   ├── server.ts               # Arranque del servidor HTTP
│   ├── db/
│   │   ├── pool.ts             # Conexión pg con consultas parametrizadas ($1, $2...)
│   │   ├── schema.sql          # Creación de tablas
│   │   └── seed.sql            # Datos iniciales (2 cooperativas, usuarios y productos)
│   ├── middlewares/
│   │   └── auth.ts             # Lectura de usuario/rol y guardas requireRole()
│   ├── validators/
│   │   ├── productValidator.ts # Validación de tipos, precio >= 0 y stock >= 0
│   │   └── orderValidator.ts   # Validación de items no vacíos, cantidades > 0 y transiciones
│   ├── services/
│   │   ├── authService.ts
│   │   ├── productService.ts
│   │   ├── orderService.ts     # Transacción de pedido + control de stock + aislamiento
│   │   └── salesService.ts     # Agregaciones SQL por producto y por mes
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── productController.ts
│   │   ├── orderController.ts
│   │   └── salesController.ts
│   └── routes/
│       ├── authRoutes.ts
│       ├── productRoutes.ts
│       ├── orderRoutes.ts
│       └── salesRoutes.ts
└── tests/
    ├── orderRules.test.ts      # Unit tests de reglas de negocio y casos borde
    └── ordersApi.test.ts       # Integration tests de endpoints (201, 400, 403, 409)
```

--- 

## 4. Validaciones y códigos HTTP de error

Todos los mensajes de error (`"error"`) van en español para que el frontend pueda mostrarlos directamente al usuario.

| Endpoint | Validación | Código HTTP | Mensaje de error |
|---|---|---|---|
| Todos (protegidos) | Falta usuario o rol no autorizado | `401` / `403` | `"No tenés permisos para realizar esta acción"` |
| `POST /products` / `PATCH /products/:id` | Nombre vacío, `price < 0` o `stock < 0` | `400` | `"Datos de producto inválidos"` |
| `PATCH /products/:id` | El producto pertenece a otra cooperativa | `403` | `"No podés modificar productos de otra cooperativa"` |
| `POST /orders` | `items` vacío o `quantity <= 0` | `400` | `"El pedido debe tener al menos un producto con cantidad válida"` |
| `POST /orders` | Producto inexistente o de otra cooperativa | `400` | `"Uno o más productos no pertenecen a la cooperativa"` |
| `POST /orders` | `quantity > product.stock` | `409` | `"Stock insuficiente para completar el pedido"` |
| `PATCH /orders/:id/status` | El pedido pertenece a otra cooperativa | `403` | `"No podés modificar pedidos de otra cooperativa"` |
| `PATCH /orders/:id/status` | Salto de estado inválido (ej. `received` -> `delivered`) | `400` | `"Transición de estado inválida"` |
| `GET / PATCH` por `:id` | Recurso inexistente | `404` | `"Recurso no encontrado"` |