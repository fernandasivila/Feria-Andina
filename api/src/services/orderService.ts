import { query, withTransaction } from '../db/pool'
import { HttpError } from '../errors'
import type { AuthenticatedUser, Order, OrderItem, OrderStatus } from '../types'
import {
  assertSufficientStock,
  assertValidOrderStatusTransition,
  type CreateOrderInput,
} from '../validators/orderValidator'

interface CooperativeIdRow {
  id: string
}

interface ProductForOrderRow {
  id: string
  cooperative_id: string
  price: string | number
  stock: number
  active: boolean
}

interface OrderRow {
  id: string
  cooperative_id: string
  buyer_id: string
  status: OrderStatus
  total: string | number
  created_at: Date | string
}

interface OrderItemRow {
  id: string
  order_id: string
  product_id: string
  quantity: number
  unit_price: string | number
}

function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    productId: row.product_id,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
  }
}

function mapOrder(row: OrderRow, items: OrderItem[]): Order {
  return {
    id: row.id,
    cooperativeId: row.cooperative_id,
    buyerId: row.buyer_id,
    status: row.status,
    total: Number(row.total),
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    items,
  }
}

/**
 * Creates a new order in `'received'` status, validating ownership and deducting stock atomically.
 */
export async function createOrder(
  buyerId: string,
  input: CreateOrderInput,
): Promise<Order> {
  return withTransaction(async (client) => {
    const coopResult = await client.query<CooperativeIdRow>(
      `SELECT id FROM cooperatives WHERE id = $1 LIMIT 1`,
      [input.cooperativeId],
    )

    if (!coopResult.rows[0]) {
      throw new HttpError(404, 'Recurso no encontrado')
    }

    const productIds = input.items.map((item) => item.productId)

    const productsResult = await client.query<ProductForOrderRow>(
      `SELECT id, cooperative_id, price, stock, active
       FROM products
       WHERE id = ANY($1::uuid[])
       ORDER BY id ASC
       FOR UPDATE`,
      [productIds],
    )

    const productById = new Map<string, ProductForOrderRow>()
    for (const row of productsResult.rows) {
      productById.set(row.id, row)
    }

    let rawTotal = 0
    const pricedItems: Array<{
      productId: string
      quantity: number
      unitPrice: number
    }> = []

    for (const item of input.items) {
      const product = productById.get(item.productId)

      if (
        !product ||
        !product.active ||
        product.cooperative_id !== input.cooperativeId
      ) {
        throw new HttpError(
          400,
          'Uno o más productos no pertenecen a la cooperativa',
        )
      }

      assertSufficientStock(item.quantity, Number(product.stock))

      const unitPrice = Number(product.price)
      rawTotal += unitPrice * item.quantity
      pricedItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
      })
    }

    const total = Math.round((rawTotal + Number.EPSILON) * 100) / 100

    for (const item of pricedItems) {
      await client.query(
        `UPDATE products
         SET stock = stock - $1
         WHERE id = $2`,
        [item.quantity, item.productId],
      )
    }

    const orderResult = await client.query<OrderRow>(
      `INSERT INTO orders (cooperative_id, buyer_id, status, total)
       VALUES ($1, $2, 'received', $3)
       RETURNING id, cooperative_id, buyer_id, status, total, created_at`,
      [input.cooperativeId, buyerId, total],
    )

    const orderRow = orderResult.rows[0]
    if (!orderRow) {
      throw new Error('Failed to create order')
    }

    const createdItems: OrderItem[] = []
    for (const item of pricedItems) {
      const itemResult = await client.query<OrderItemRow>(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)
         RETURNING id, order_id, product_id, quantity, unit_price`,
        [orderRow.id, item.productId, item.quantity, item.unitPrice],
      )

      const itemRow = itemResult.rows[0]
      if (!itemRow) {
        throw new Error('Failed to create order item')
      }

      createdItems.push(mapOrderItem(itemRow))
    }

    return mapOrder(orderRow, createdItems)
  })
}

/**
 * Lists orders scoped to the authenticated cooperative or buyer, including order items.
 */
export async function listOrdersForUser(
  user: AuthenticatedUser,
): Promise<Order[]> {
  const ordersResult =
    user.role === 'cooperative'
      ? await query<OrderRow>(
          `SELECT id, cooperative_id, buyer_id, status, total, created_at
           FROM orders
           WHERE cooperative_id = $1
           ORDER BY created_at DESC, id DESC`,
          [user.cooperativeId],
        )
      : await query<OrderRow>(
          `SELECT id, cooperative_id, buyer_id, status, total, created_at
           FROM orders
           WHERE buyer_id = $1
           ORDER BY created_at DESC, id DESC`,
          [user.id],
        )

  if (ordersResult.rows.length === 0) {
    return []
  }

  const orderIds = ordersResult.rows.map((row) => row.id)
  const itemsResult = await query<OrderItemRow>(
    `SELECT id, order_id, product_id, quantity, unit_price
     FROM order_items
     WHERE order_id = ANY($1::uuid[])
     ORDER BY id ASC`,
    [orderIds],
  )

  const itemsByOrderId = new Map<string, OrderItem[]>()
  for (const itemRow of itemsResult.rows) {
    const existing = itemsByOrderId.get(itemRow.order_id) ?? []
    existing.push(mapOrderItem(itemRow))
    itemsByOrderId.set(itemRow.order_id, existing)
  }

  return ordersResult.rows.map((orderRow) =>
    mapOrder(orderRow, itemsByOrderId.get(orderRow.id) ?? []),
  )
}

/**
 * Advances an order status (`received -> prepared -> delivered`) for the owning cooperative.
 */
export async function updateOrderStatus(
  orderId: string,
  cooperativeId: string,
  nextStatus: OrderStatus,
): Promise<Order> {
  const existingResult = await query<OrderRow>(
    `SELECT id, cooperative_id, buyer_id, status, total, created_at
     FROM orders
     WHERE id = $1
     LIMIT 1`,
    [orderId],
  )

  const existing = existingResult.rows[0]
  if (!existing) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  if (existing.cooperative_id !== cooperativeId) {
    throw new HttpError(403, 'No podés modificar pedidos de otra cooperativa')
  }

  assertValidOrderStatusTransition(existing.status, nextStatus)

  const updatedResult = await query<OrderRow>(
    `UPDATE orders
     SET status = $1
     WHERE id = $2
     RETURNING id, cooperative_id, buyer_id, status, total, created_at`,
    [nextStatus, orderId],
  )

  const updated = updatedResult.rows[0]
  if (!updated) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  const itemsResult = await query<OrderItemRow>(
    `SELECT id, order_id, product_id, quantity, unit_price
     FROM order_items
     WHERE order_id = $1
     ORDER BY id ASC`,
    [orderId],
  )

  return mapOrder(updated, itemsResult.rows.map(mapOrderItem))
}
