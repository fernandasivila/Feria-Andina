import { HttpError } from '../errors'
import { isRecord } from './common'

export interface CreateProductInput {
  name: string
  description: string
  price: number
  stock: number
  active: boolean
}

export interface UpdateProductInput {
  name?: string
  description?: string
  price?: number
  stock?: number
  active?: boolean
}

const INVALID_PRODUCT_MESSAGE = 'Datos de producto inválidos'

function isValidPrice(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isValidStock(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

/**
 * Validates the payload for creating a product (`POST /products`).
 */
export function validateCreateProduct(body: unknown): CreateProductInput {
  if (!isRecord(body)) {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  const rawName = body.name
  const rawDescription = body.description
  const rawPrice = body.price
  const rawStock = body.stock
  const rawActive = body.active

  if (typeof rawName !== 'string' || rawName.trim().length === 0) {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  if (rawDescription !== undefined && typeof rawDescription !== 'string') {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  if (!isValidPrice(rawPrice) || !isValidStock(rawStock)) {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  if (rawActive !== undefined && typeof rawActive !== 'boolean') {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  return {
    name: rawName.trim(),
    description: rawDescription !== undefined ? rawDescription.trim() : '',
    price: rawPrice,
    stock: rawStock,
    active: rawActive ?? true,
  }
}

/**
 * Validates the partial payload for updating a product (`PATCH /products/:id`).
 */
export function validateUpdateProduct(body: unknown): UpdateProductInput {
  if (!isRecord(body)) {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  const input: UpdateProductInput = {}

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
    }
    input.name = body.name.trim()
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
    }
    input.description = body.description.trim()
  }

  if (body.price !== undefined) {
    if (!isValidPrice(body.price)) {
      throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
    }
    input.price = body.price
  }

  if (body.stock !== undefined) {
    if (!isValidStock(body.stock)) {
      throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
    }
    input.stock = body.stock
  }

  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') {
      throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
    }
    input.active = body.active
  }

  if (Object.keys(input).length === 0) {
    throw new HttpError(400, INVALID_PRODUCT_MESSAGE)
  }

  return input
}
