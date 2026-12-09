import { describe, expect, it } from 'vitest'
import { HttpError } from '../src/errors'
import {
  assertSufficientStock,
  assertValidOrderStatusTransition,
  isValidOrderStatusTransition,
  validateCreateOrder,
  validateOrderStatusPayload,
} from '../src/validators/orderValidator'
import {
  validateCreateProduct,
  validateUpdateProduct,
} from '../src/validators/productValidator'

const COOP_ID = 'a0000000-0000-4000-8000-000000000001'
const PRODUCT_ID = 'c0000000-0000-4000-8000-000000000001'

describe('order business rules', () => {
  it('throws 409 when requested quantity exceeds available stock', () => {
    expect.assertions(4)
    expect(() => assertSufficientStock(6, 5)).toThrow(HttpError)
    expect(() => assertSufficientStock(6, 5)).toThrow(
      'Stock insuficiente para completar el pedido',
    )

    try {
      assertSufficientStock(1, 0)
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError)
      if (error instanceof HttpError) {
        expect(error.statusCode).toBe(409)
      }
    }
  })

  it('allows ordering up to the exact available stock', () => {
    expect(() => assertSufficientStock(5, 5)).not.toThrow()
    expect(() => assertSufficientStock(1, 5)).not.toThrow()
  })

  it('rejects orders with empty items', () => {
    expect(() =>
      validateCreateOrder({ cooperativeId: COOP_ID, items: [] }),
    ).toThrow(HttpError)
  })

  it('rejects orders with quantity 0 or negative', () => {
    expect(() =>
      validateCreateOrder({
        cooperativeId: COOP_ID,
        items: [{ productId: PRODUCT_ID, quantity: 0 }],
      }),
    ).toThrow('El pedido debe tener al menos un producto con cantidad válida')

    expect(() =>
      validateCreateOrder({
        cooperativeId: COOP_ID,
        items: [{ productId: PRODUCT_ID, quantity: -2 }],
      }),
    ).toThrow('El pedido debe tener al menos un producto con cantidad válida')

    expect(() =>
      validateCreateOrder({
        cooperativeId: COOP_ID,
        items: [{ productId: PRODUCT_ID, quantity: 1.5 }],
      }),
    ).toThrow('El pedido debe tener al menos un producto con cantidad válida')
  })

  it('consolidates duplicate product entries in an order', () => {
    const parsed = validateCreateOrder({
      cooperativeId: COOP_ID,
      items: [
        { productId: PRODUCT_ID, quantity: 2 },
        { productId: PRODUCT_ID, quantity: 3 },
      ],
    })

    expect(parsed).toEqual({
      cooperativeId: COOP_ID,
      items: [{ productId: PRODUCT_ID, quantity: 5 }],
    })
  })

  it('allows valid transitions (received -> prepared -> delivered) and rejects invalid ones', () => {
    expect(isValidOrderStatusTransition('received', 'prepared')).toBe(true)
    expect(isValidOrderStatusTransition('prepared', 'delivered')).toBe(true)

    expect(isValidOrderStatusTransition('received', 'delivered')).toBe(false)
    expect(isValidOrderStatusTransition('prepared', 'received')).toBe(false)
    expect(isValidOrderStatusTransition('delivered', 'prepared')).toBe(false)
    expect(isValidOrderStatusTransition('received', 'received')).toBe(false)
    expect(isValidOrderStatusTransition('delivered', 'delivered')).toBe(false)

    expect(() =>
      assertValidOrderStatusTransition('received', 'delivered'),
    ).toThrow('Transición de estado inválida')

    expect(() =>
      assertValidOrderStatusTransition('delivered', 'prepared'),
    ).toThrow('Transición de estado inválida')

    expect(() =>
      validateOrderStatusPayload({ status: 'cancelled' }),
    ).toThrow('Transición de estado inválida')
  })
})

describe('productValidator', () => {
  it('rejects invalid product fields on creation', () => {
    expect(() =>
      validateCreateProduct({ name: '   ', price: 100, stock: 2 }),
    ).toThrow('Datos de producto inválidos')

    expect(() =>
      validateCreateProduct({ name: 'Poncho', price: -10, stock: 2 }),
    ).toThrow('Datos de producto inválidos')

    expect(() =>
      validateCreateProduct({ name: 'Poncho', price: 100, stock: 1.5 }),
    ).toThrow('Datos de producto inválidos')
  })

  it('rejects empty update payloads', () => {
    expect(() => validateUpdateProduct({})).toThrow(
      'Datos de producto inválidos',
    )
  })
})
