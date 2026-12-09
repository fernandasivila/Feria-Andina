import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OrderStatus, UserRole } from '../src/types'

interface DbUser {
  id: string
  name: string
  email: string
  role: UserRole
  cooperative_id: string | null
}

interface DbProduct {
  id: string
  cooperative_id: string
  name: string
  description: string
  price: number
  stock: number
  active: boolean
  created_at: Date
}

interface DbOrder {
  id: string
  cooperative_id: string
  buyer_id: string
  status: OrderStatus
  total: number
  created_at: Date
}

interface DbOrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: number
}

interface MockState {
  cooperatives: Set<string>
  users: DbUser[]
  products: DbProduct[]
  orders: DbOrder[]
  orderItems: DbOrderItem[]
  nextIdCounter: number
}

const COOP_1 = 'a0000000-0000-4000-8000-000000000001'
const COOP_2 = 'a0000000-0000-4000-8000-000000000002'
const USER_COOP_1 = 'b0000000-0000-4000-8000-000000000001'
const USER_COOP_2 = 'b0000000-0000-4000-8000-000000000002'
const USER_BUYER = 'b0000000-0000-4000-8000-000000000003'
const PROD_COOP_1 = 'c0000000-0000-4000-8000-000000000001'
const PROD_COOP_1_B = 'c0000000-0000-4000-8000-000000000003'
const PROD_COOP_1_INACTIVE = 'c0000000-0000-4000-8000-000000000004'
const PROD_COOP_2 = 'c0000000-0000-4000-8000-000000000002'

function createInitialState(): MockState {
  return {
    cooperatives: new Set([COOP_1, COOP_2]),
    users: [
      {
        id: USER_COOP_1,
        name: 'Rosa Vilte',
        email: 'rosa@manosdelaquebrada.org',
        role: 'cooperative',
        cooperative_id: COOP_1,
      },
      {
        id: USER_COOP_2,
        name: 'Clara Mamani',
        email: 'clara@tejedorasdelvalle.org',
        role: 'cooperative',
        cooperative_id: COOP_2,
      },
      {
        id: USER_BUYER,
        name: 'Lucía Fernández',
        email: 'buyer@feriaandina.org',
        role: 'buyer',
        cooperative_id: null,
      },
    ],
    products: [
      {
        id: PROD_COOP_1,
        cooperative_id: COOP_1,
        name: 'Poncho de llama',
        description: 'Poncho tejido a mano.',
        price: 45000,
        stock: 5,
        active: true,
        created_at: new Date('2026-12-01T10:00:00.000Z'),
      },
      {
        id: PROD_COOP_1_B,
        cooperative_id: COOP_1,
        name: 'Manta andina multicolor',
        description: 'Manta de lana de oveja.',
        price: 32000,
        stock: 2,
        active: true,
        created_at: new Date('2026-12-01T10:30:00.000Z'),
      },
      {
        id: PROD_COOP_1_INACTIVE,
        cooperative_id: COOP_1,
        name: 'Tapiz discontinuado',
        description: 'No disponible.',
        price: 20000,
        stock: 3,
        active: false,
        created_at: new Date('2026-12-01T10:45:00.000Z'),
      },
      {
        id: PROD_COOP_2,
        cooperative_id: COOP_2,
        name: 'Chal de alpaca natural',
        description: 'Chal liviano.',
        price: 38000,
        stock: 4,
        active: true,
        created_at: new Date('2026-12-01T11:00:00.000Z'),
      },
    ],
    orders: [],
    orderItems: [],
    nextIdCounter: 1,
  }
}

let state: MockState = createInitialState()

function nextUuid(prefix: string): string {
  const suffix = String(state.nextIdCounter).padStart(12, '0')
  state.nextIdCounter += 1
  return `${prefix}-0000-4000-8000-${suffix}`
}

function runMockSql(
  currentState: MockState,
  sql: string,
  params: readonly unknown[] = [],
): { rows: Record<string, unknown>[] } {
  const normalized = sql.replace(/\s+/g, ' ').trim()

  if (
    normalized === 'BEGIN' ||
    normalized === 'COMMIT' ||
    normalized === 'ROLLBACK'
  ) {
    return { rows: [] }
  }

  if (normalized.includes('FROM users WHERE LOWER(email) = $1')) {
    const email = String(params[0])
    const found = currentState.users.find(
      (u) => u.email.toLowerCase() === email,
    )
    return { rows: found ? [{ ...found }] : [] }
  }

  if (normalized.includes('FROM users WHERE id = $1')) {
    const id = String(params[0])
    const found = currentState.users.find((u) => u.id === id)
    return { rows: found ? [{ ...found }] : [] }
  }

  if (normalized.includes('FROM cooperatives WHERE id = $1')) {
    const id = String(params[0])
    return { rows: currentState.cooperatives.has(id) ? [{ id }] : [] }
  }

  if (normalized.includes('FROM products WHERE active = TRUE AND cooperative_id = $1')) {
    const cooperativeId = String(params[0])
    return {
      rows: currentState.products
        .filter((p) => p.active && p.cooperative_id === cooperativeId)
        .map((p) => ({ ...p })),
    }
  }

  if (normalized.includes('FROM products WHERE cooperative_id = $1')) {
    const cooperativeId = String(params[0])
    return {
      rows: currentState.products
        .filter((p) => p.cooperative_id === cooperativeId)
        .map((p) => ({ ...p })),
    }
  }

  if (normalized.includes('FROM products WHERE active = TRUE ORDER BY')) {
    return {
      rows: currentState.products
        .filter((p) => p.active)
        .map((p) => ({ ...p })),
    }
  }

  if (normalized.startsWith('INSERT INTO products')) {
    const product: DbProduct = {
      id: nextUuid('c0000001'),
      cooperative_id: String(params[0]),
      name: String(params[1]),
      description: String(params[2]),
      price: Number(params[3]),
      stock: Number(params[4]),
      active: Boolean(params[5]),
      created_at: new Date('2026-12-09T12:00:00.000Z'),
    }
    currentState.products.push(product)
    return { rows: [{ ...product }] }
  }

  if (normalized.includes('FROM products WHERE id = $1 LIMIT 1')) {
    const id = String(params[0])
    const found = currentState.products.find((p) => p.id === id)
    return { rows: found ? [{ ...found }] : [] }
  }

  if (normalized.startsWith('UPDATE products SET stock = stock - $1 WHERE id = $2')) {
    const qty = Number(params[0])
    const id = String(params[1])
    const found = currentState.products.find((p) => p.id === id)
    if (found) {
      found.stock -= qty
    }
    return { rows: [] }
  }

  if (normalized.startsWith('UPDATE products SET')) {
    const id = String(params[params.length - 1])
    const found = currentState.products.find((p) => p.id === id)
    if (!found) {
      return { rows: [] }
    }
    const setSection = normalized
      .slice(normalized.indexOf('SET ') + 4, normalized.indexOf(' WHERE id ='))
      .split(',')
      .map((part) => part.trim())

    setSection.forEach((assignment, idx) => {
      const column = assignment.split('=')[0]?.trim()
      const value = params[idx]
      if (column === 'name') found.name = String(value)
      if (column === 'description') found.description = String(value)
      if (column === 'price') found.price = Number(value)
      if (column === 'stock') found.stock = Number(value)
      if (column === 'active') found.active = Boolean(value)
    })

    return { rows: [{ ...found }] }
  }

  if (normalized.includes('FROM products WHERE id = ANY($1::uuid[])')) {
    const ids = params[0] as string[]
    return {
      rows: currentState.products
        .filter((p) => ids.includes(p.id))
        .map((p) => ({ ...p })),
    }
  }

  if (normalized.startsWith('INSERT INTO orders')) {
    const order: DbOrder = {
      id: nextUuid('d0000001'),
      cooperative_id: String(params[0]),
      buyer_id: String(params[1]),
      status: 'received',
      total: Number(params[2]),
      created_at: new Date('2026-12-09T12:00:00.000Z'),
    }
    currentState.orders.push(order)
    return { rows: [{ ...order }] }
  }

  if (normalized.startsWith('INSERT INTO order_items')) {
    const item: DbOrderItem = {
      id: nextUuid('e0000001'),
      order_id: String(params[0]),
      product_id: String(params[1]),
      quantity: Number(params[2]),
      unit_price: Number(params[3]),
    }
    currentState.orderItems.push(item)
    return { rows: [{ ...item }] }
  }

  if (normalized.includes('FROM orders WHERE cooperative_id = $1')) {
    const cooperativeId = String(params[0])
    return {
      rows: currentState.orders
        .filter((o) => o.cooperative_id === cooperativeId)
        .map((o) => ({ ...o })),
    }
  }

  if (normalized.includes('FROM orders WHERE buyer_id = $1')) {
    const buyerId = String(params[0])
    return {
      rows: currentState.orders
        .filter((o) => o.buyer_id === buyerId)
        .map((o) => ({ ...o })),
    }
  }

  if (normalized.includes('FROM orders WHERE id = $1 LIMIT 1')) {
    const id = String(params[0])
    const found = currentState.orders.find((o) => o.id === id)
    return { rows: found ? [{ ...found }] : [] }
  }

  if (normalized.startsWith('UPDATE orders SET status = $1 WHERE id = $2')) {
    const status = params[0] as OrderStatus
    const id = String(params[1])
    const found = currentState.orders.find((o) => o.id === id)
    if (!found) {
      return { rows: [] }
    }
    found.status = status
    return { rows: [{ ...found }] }
  }

  if (normalized.includes('FROM order_items WHERE order_id = ANY($1::uuid[])')) {
    const orderIds = params[0] as string[]
    return {
      rows: currentState.orderItems
        .filter((oi) => orderIds.includes(oi.order_id))
        .map((oi) => ({ ...oi })),
    }
  }

  if (normalized.includes('FROM order_items WHERE order_id = $1')) {
    const orderId = String(params[0])
    return {
      rows: currentState.orderItems
        .filter((oi) => oi.order_id === orderId)
        .map((oi) => ({ ...oi })),
    }
  }

  if (normalized.includes('FROM order_items oi INNER JOIN orders o')) {
    const cooperativeId = String(params[0])
    const grouped = new Map<
      string,
      { product_id: string; product_name: string; units_sold: number; revenue: number }
    >()

    for (const item of currentState.orderItems) {
      const order = currentState.orders.find((o) => o.id === item.order_id)
      const product = currentState.products.find((p) => p.id === item.product_id)
      if (!order || !product || order.cooperative_id !== cooperativeId) {
        continue
      }
      const prev = grouped.get(product.id) ?? {
        product_id: product.id,
        product_name: product.name,
        units_sold: 0,
        revenue: 0,
      }
      prev.units_sold += item.quantity
      prev.revenue += item.quantity * item.unit_price
      grouped.set(product.id, prev)
    }

    return { rows: Array.from(grouped.values()) }
  }

  if (normalized.includes("TO_CHAR(DATE_TRUNC('month', o.created_at), 'YYYY-MM')")) {
    const cooperativeId = String(params[0])
    const grouped = new Map<
      string,
      { month: string; orders_count: number; revenue: number }
    >()

    for (const order of currentState.orders) {
      if (order.cooperative_id !== cooperativeId) {
        continue
      }
      const month = order.created_at.toISOString().slice(0, 7)
      const prev = grouped.get(month) ?? {
        month,
        orders_count: 0,
        revenue: 0,
      }
      prev.orders_count += 1
      prev.revenue += order.total
      grouped.set(month, prev)
    }

    return { rows: Array.from(grouped.values()) }
  }

  throw new Error(`Unhandled mock SQL: ${normalized}`)
}

vi.mock('../src/db/pool', () => {
  return {
    pool: {
      end: vi.fn(),
    },
    query: vi.fn(async (sql: string, params: readonly unknown[] = []) =>
      runMockSql(state, sql, params),
    ),
    withTransaction: vi.fn(
      async <T>(
        callback: (client: {
          query: (sql: string, params?: readonly unknown[]) => Promise<{ rows: Record<string, unknown>[] }>
        }) => Promise<T>,
      ): Promise<T> => {
        const snapshot: MockState = {
          cooperatives: new Set(state.cooperatives),
          users: state.users.map((u) => ({ ...u })),
          products: state.products.map((p) => ({ ...p, created_at: new Date(p.created_at) })),
          orders: state.orders.map((o) => ({ ...o, created_at: new Date(o.created_at) })),
          orderItems: state.orderItems.map((oi) => ({ ...oi })),
          nextIdCounter: state.nextIdCounter,
        }

        const client = {
          query: async (sql: string, params: readonly unknown[] = []) =>
            runMockSql(snapshot, sql, params),
        }

        const result = await callback(client)
        state = snapshot
        return result
      },
    ),
  }
})

import { app } from '../src/app'

describe('Feria Andina API (RF1 - RF5)', () => {
  beforeEach(() => {
    state = createInitialState()
  })

  it('POST /auth/login authenticates existing user, rejects missing email (400), and returns 404 for unknown email', async () => {
    const okRes = await request(app)
      .post('/auth/login')
      .send({ email: '  ROSA@manosdelaquebrada.org  ' })

    expect(okRes.status).toBe(200)
    expect(okRes.body.user).toEqual({
      id: USER_COOP_1,
      name: 'Rosa Vilte',
      email: 'rosa@manosdelaquebrada.org',
      role: 'cooperative',
      cooperativeId: COOP_1,
    })

    const missingEmailRes = await request(app).post('/auth/login').send({})
    expect(missingEmailRes.status).toBe(400)

    const notFoundRes = await request(app)
      .post('/auth/login')
      .send({ email: 'missing@feriaandina.org' })

    expect(notFoundRes.status).toBe(404)
    expect(notFoundRes.body).toEqual({ error: 'Usuario no encontrado' })
  })

  it('GET /products lists only active products for buyers/public, and includes inactive for owning cooperative', async () => {
    const publicListRes = await request(app)
      .get('/products')
      .query({ cooperativeId: COOP_1 })

    expect(publicListRes.status).toBe(200)
    expect(publicListRes.body.products).toHaveLength(2)
    expect(
      publicListRes.body.products.every((p: { active: boolean }) => p.active),
    ).toBe(true)

    const unauthInactiveRes = await request(app)
      .get('/products')
      .query({ cooperativeId: COOP_1, includeInactive: 'true' })
    expect(unauthInactiveRes.status).toBe(401)

    const buyerInactiveRes = await request(app)
      .get('/products')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .query({ cooperativeId: COOP_1, includeInactive: 'true' })
    expect(buyerInactiveRes.status).toBe(403)

    const otherCoopInactiveRes = await request(app)
      .get('/products')
      .set('Authorization', `Bearer ${USER_COOP_2}`)
      .query({ cooperativeId: COOP_1, includeInactive: 'true' })
    expect(otherCoopInactiveRes.status).toBe(403)

    const ownInactiveRes = await request(app)
      .get('/products')
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .query({ cooperativeId: COOP_1, includeInactive: 'true' })

    expect(ownInactiveRes.status).toBe(200)
    expect(ownInactiveRes.body.products).toHaveLength(3)
    expect(
      ownInactiveRes.body.products.some((p: { active: boolean }) => !p.active),
    ).toBe(true)

    const deactivateRes = await request(app)
      .patch(`/products/${PROD_COOP_1}`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ active: false })
    expect(deactivateRes.status).toBe(200)
    expect(deactivateRes.body.product.active).toBe(false)

    const buyerAfterDeactivateRes = await request(app)
      .get('/products')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .query({ cooperativeId: COOP_1 })
    expect(buyerAfterDeactivateRes.status).toBe(200)
    expect(buyerAfterDeactivateRes.body.products).toHaveLength(1)

    const reactivateRes = await request(app)
      .patch(`/products/${PROD_COOP_1}`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ active: true })
    expect(reactivateRes.status).toBe(200)
    expect(reactivateRes.body.product.active).toBe(true)
  })

  it('POST /products and PATCH /products/:id enforce role, validation, and cooperative ownership (401/400/403/404)', async () => {
    const unauthRes = await request(app)
      .post('/products')
      .send({ name: 'Manta', price: 15000, stock: 3 })
    expect(unauthRes.status).toBe(401)

    const buyerCreateRes = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .send({ name: 'Manta', price: 15000, stock: 3 })

    expect(buyerCreateRes.status).toBe(403)
    expect(buyerCreateRes.body).toEqual({
      error: 'No tenés permisos para realizar esta acción',
    })

    const invalidCreateRes = await request(app)
      .post('/products')
      .set('x-user-id', USER_COOP_1)
      .send({ name: 'Manta', price: -5, stock: 3 })

    expect(invalidCreateRes.status).toBe(400)
    expect(invalidCreateRes.body).toEqual({
      error: 'Datos de producto inválidos',
    })

    const createdRes = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ name: 'Manta tejida', description: 'Lana natural', price: 32000, stock: 4 })

    expect(createdRes.status).toBe(201)
    expect(createdRes.body.product.cooperativeId).toBe(COOP_1)

    const crossCoopPatchRes = await request(app)
      .patch(`/products/${PROD_COOP_1}`)
      .set('Authorization', `Bearer ${USER_COOP_2}`)
      .send({ price: 50000 })

    expect(crossCoopPatchRes.status).toBe(403)
    expect(crossCoopPatchRes.body).toEqual({
      error: 'No podés modificar productos de otra cooperativa',
    })

    const missingProductRes = await request(app)
      .patch('/products/c0000000-0000-4000-8000-999999999999')
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ stock: 10 })
    expect(missingProductRes.status).toBe(404)

    const ownPatchRes = await request(app)
      .patch(`/products/${PROD_COOP_1}`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ stock: 10 })

    expect(ownPatchRes.status).toBe(200)
    expect(ownPatchRes.body.product.stock).toBe(10)
  })

  it('POST /orders creates order (201) with stock deduction, and rolls back on 409/400/403', async () => {
    const coopOrderRes = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({
        cooperativeId: COOP_1,
        items: [{ productId: PROD_COOP_1, quantity: 1 }],
      })
    expect(coopOrderRes.status).toBe(403)

    const conflictRes = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .send({
        cooperativeId: COOP_1,
        items: [
          { productId: PROD_COOP_1, quantity: 2 },
          { productId: PROD_COOP_1_B, quantity: 99 },
        ],
      })

    expect(conflictRes.status).toBe(409)
    expect(conflictRes.body).toEqual({
      error: 'Stock insuficiente para completar el pedido',
    })
    expect(state.products.find((p) => p.id === PROD_COOP_1)?.stock).toBe(5)
    expect(state.products.find((p) => p.id === PROD_COOP_1_B)?.stock).toBe(2)

    const crossProductRes = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .send({
        cooperativeId: COOP_1,
        items: [{ productId: PROD_COOP_2, quantity: 1 }],
      })

    expect(crossProductRes.status).toBe(400)
    expect(crossProductRes.body).toEqual({
      error: 'Uno o más productos no pertenecen a la cooperativa',
    })

    const createRes = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .send({
        cooperativeId: COOP_1,
        items: [
          { productId: PROD_COOP_1, quantity: 2 },
          { productId: PROD_COOP_1_B, quantity: 1 },
        ],
      })

    expect(createRes.status).toBe(201)
    expect(createRes.body.order.status).toBe('received')
    expect(createRes.body.order.total).toBe(122000)
    expect(createRes.body.order.items).toHaveLength(2)
    expect(state.products.find((p) => p.id === PROD_COOP_1)?.stock).toBe(3)
    expect(state.products.find((p) => p.id === PROD_COOP_1_B)?.stock).toBe(1)
  })

  it('handles GET /orders, PATCH /orders/:id/status transitions, and GET /sales/summary', async () => {
    const unauthOrdersRes = await request(app).get('/orders')
    expect(unauthOrdersRes.status).toBe(401)

    const createRes = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${USER_BUYER}`)
      .send({
        cooperativeId: COOP_1,
        items: [
          { productId: PROD_COOP_1, quantity: 2 },
          { productId: PROD_COOP_1_B, quantity: 1 },
        ],
      })

    const orderId = createRes.body.order.id as string

    const buyerOrdersRes = await request(app)
      .get('/orders')
      .set('Authorization', `Bearer ${USER_BUYER}`)

    expect(buyerOrdersRes.status).toBe(200)
    expect(buyerOrdersRes.body.orders).toHaveLength(1)

    const ownerOrdersRes = await request(app)
      .get('/orders')
      .set('Authorization', `Bearer ${USER_COOP_1}`)

    expect(ownerOrdersRes.status).toBe(200)
    expect(ownerOrdersRes.body.orders).toHaveLength(1)

    const otherCoopOrdersRes = await request(app)
      .get('/orders')
      .set('Authorization', `Bearer ${USER_COOP_2}`)

    expect(otherCoopOrdersRes.status).toBe(200)
    expect(otherCoopOrdersRes.body.orders).toHaveLength(0)

    const otherCoopStatusRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${USER_COOP_2}`)
      .send({ status: 'prepared' })

    expect(otherCoopStatusRes.status).toBe(403)
    expect(otherCoopStatusRes.body).toEqual({
      error: 'No podés modificar pedidos de otra cooperativa',
    })

    const invalidTransitionRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ status: 'delivered' })

    expect(invalidTransitionRes.status).toBe(400)
    expect(invalidTransitionRes.body).toEqual({
      error: 'Transición de estado inválida',
    })

    const preparedRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ status: 'prepared' })

    expect(preparedRes.status).toBe(200)
    expect(preparedRes.body.order.status).toBe('prepared')

    const deliveredRes = await request(app)
      .patch(`/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${USER_COOP_1}`)
      .send({ status: 'delivered' })

    expect(deliveredRes.status).toBe(200)
    expect(deliveredRes.body.order.status).toBe('delivered')

    const buyerSummaryRes = await request(app)
      .get('/sales/summary')
      .set('Authorization', `Bearer ${USER_BUYER}`)

    expect(buyerSummaryRes.status).toBe(403)

    const summaryRes = await request(app)
      .get('/sales/summary')
      .set('Authorization', `Bearer ${USER_COOP_1}`)

    expect(summaryRes.status).toBe(200)
    expect(summaryRes.body).toEqual({
      byProduct: [
        {
          productId: PROD_COOP_1,
          productName: 'Poncho de llama',
          unitsSold: 2,
          revenue: 90000,
        },
        {
          productId: PROD_COOP_1_B,
          productName: 'Manta andina multicolor',
          unitsSold: 1,
          revenue: 32000,
        },
      ],
      byMonth: [
        {
          month: '2026-12',
          ordersCount: 1,
          revenue: 122000,
        },
      ],
    })

    const otherCoopSummaryRes = await request(app)
      .get('/sales/summary')
      .set('Authorization', `Bearer ${USER_COOP_2}`)

    expect(otherCoopSummaryRes.status).toBe(200)
    expect(otherCoopSummaryRes.body).toEqual({
      byProduct: [],
      byMonth: [],
    })
  })
})
