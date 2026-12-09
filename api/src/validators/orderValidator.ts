import { HttpError } from '../errors'
import type { OrderStatus } from '../types'
import { isRecord, isValidUuid } from './common'

export interface CreateOrderItemInput {
  productId: string
  quantity: number
}

export interface CreateOrderInput {
  cooperativeId: string
  items: CreateOrderItemInput[]
}

const INVALID_ORDER_MESSAGE =
  'El pedido debe tener al menos un producto con cantidad válida'
const INVALID_TRANSITION_MESSAGE = 'Transición de estado inválida'

const VALID_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  received: ['prepared'],
  prepared: ['delivered'],
  delivered: [],
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return value === 'received' || value === 'prepared' || value === 'delivered'
}

/**
 * Validates `POST /orders` input and consolidates duplicate product entries.
 */
export function validateCreateOrder(body: unknown): CreateOrderInput {
  if (!isRecord(body)) {
    throw new HttpError(400, INVALID_ORDER_MESSAGE)
  }

  const rawCooperativeId = body.cooperativeId
  const rawItems = body.items

  if (!isValidUuid(rawCooperativeId)) {
    throw new HttpError(400, INVALID_ORDER_MESSAGE)
  }

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, INVALID_ORDER_MESSAGE)
  }

  const quantityByProduct = new Map<string, number>()

  for (const rawItem of rawItems) {
    if (!isRecord(rawItem)) {
      throw new HttpError(400, INVALID_ORDER_MESSAGE)
    }

    const { productId, quantity } = rawItem

    if (
      !isValidUuid(productId) ||
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      throw new HttpError(400, INVALID_ORDER_MESSAGE)
    }

    const normalizedProductId = productId.trim()
    quantityByProduct.set(
      normalizedProductId,
      (quantityByProduct.get(normalizedProductId) ?? 0) + quantity,
    )
  }

  const items: CreateOrderItemInput[] = Array.from(
    quantityByProduct.entries(),
    ([productId, quantity]) => ({ productId, quantity }),
  )

  return {
    cooperativeId: rawCooperativeId.trim(),
    items,
  }
}

/**
 * Validates the target status in `PATCH /orders/:id/status`.
 */
export function validateOrderStatusPayload(body: unknown): OrderStatus {
  if (!isRecord(body) || !isOrderStatus(body.status)) {
    throw new HttpError(400, INVALID_TRANSITION_MESSAGE)
  }

  return body.status
}

/**
 * Checks whether an order status transition is allowed (`received -> prepared -> delivered`).
 */
export function isValidOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  return VALID_TRANSITIONS[currentStatus].includes(nextStatus)
}

export function assertValidOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): void {
  if (!isValidOrderStatusTransition(currentStatus, nextStatus)) {
    throw new HttpError(400, INVALID_TRANSITION_MESSAGE)
  }
}

/**
 * Ensures requested quantity does not exceed available product stock.
 */
export function assertSufficientStock(
  requestedQuantity: number,
  availableStock: number,
): void {
  if (requestedQuantity > availableStock) {
    throw new HttpError(409, 'Stock insuficiente para completar el pedido')
  }
}
