import { query } from '../db/pool'
import { HttpError } from '../errors'
import type { Product } from '../types'
import type {
  CreateProductInput,
  UpdateProductInput,
} from '../validators/productValidator'

interface ProductRow {
  id: string
  cooperative_id: string
  name: string
  description: string
  price: string | number
  stock: number
  active: boolean
  created_at: Date | string
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    cooperativeId: row.cooperative_id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    stock: Number(row.stock),
    active: row.active,
    createdAt:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
  }
}

export interface ListProductsOptions {
  cooperativeId?: string
  includeInactive?: boolean
}

/**
 * Lists products, optionally filtered by cooperative and including inactive items when allowed.
 */
export async function listProducts(
  options: ListProductsOptions = {},
): Promise<Product[]> {
  const conditions: string[] = []
  const params: unknown[] = []

  if (!options.includeInactive) {
    conditions.push('active = TRUE')
  }

  if (options.cooperativeId) {
    params.push(options.cooperativeId)
    conditions.push(`cooperative_id = $${params.length}`)
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const result = await query<ProductRow>(
    `SELECT id, cooperative_id, name, description, price, stock, active, created_at
     FROM products
     ${whereClause}
     ORDER BY created_at ASC, id ASC`,
    params,
  )

  return result.rows.map(mapProduct)
}

/**
 * Creates a new product associated with the authenticated cooperative.
 */
export async function createProduct(
  cooperativeId: string,
  input: CreateProductInput,
): Promise<Product> {
  const result = await query<ProductRow>(
    `INSERT INTO products (cooperative_id, name, description, price, stock, active)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, cooperative_id, name, description, price, stock, active, created_at`,
    [
      cooperativeId,
      input.name,
      input.description,
      input.price,
      input.stock,
      input.active,
    ],
  )

  const row = result.rows[0]
  if (!row) {
    throw new Error('Failed to create product')
  }

  return mapProduct(row)
}

/**
 * Updates a product owned by the authenticated cooperative.
 */
export async function updateProduct(
  productId: string,
  cooperativeId: string,
  input: UpdateProductInput,
): Promise<Product> {
  const existingResult = await query<ProductRow>(
    `SELECT id, cooperative_id, name, description, price, stock, active, created_at
     FROM products
     WHERE id = $1
     LIMIT 1`,
    [productId],
  )

  const existing = existingResult.rows[0]
  if (!existing) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  if (existing.cooperative_id !== cooperativeId) {
    throw new HttpError(403, 'No podés modificar productos de otra cooperativa')
  }

  const updates: string[] = []
  const params: unknown[] = []

  if (input.name !== undefined) {
    params.push(input.name)
    updates.push(`name = $${params.length}`)
  }

  if (input.description !== undefined) {
    params.push(input.description)
    updates.push(`description = $${params.length}`)
  }

  if (input.price !== undefined) {
    params.push(input.price)
    updates.push(`price = $${params.length}`)
  }

  if (input.stock !== undefined) {
    params.push(input.stock)
    updates.push(`stock = $${params.length}`)
  }

  if (input.active !== undefined) {
    params.push(input.active)
    updates.push(`active = $${params.length}`)
  }

  params.push(productId)
  const idPlaceholder = `$${params.length}`

  const updatedResult = await query<ProductRow>(
    `UPDATE products
     SET ${updates.join(', ')}
     WHERE id = ${idPlaceholder}
     RETURNING id, cooperative_id, name, description, price, stock, active, created_at`,
    params,
  )

  const updated = updatedResult.rows[0]
  if (!updated) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  return mapProduct(updated)
}
