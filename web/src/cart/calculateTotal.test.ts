import { describe, expect, it } from 'vitest'
import { calculateTotal } from './calculateTotal'

describe('calculateTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateTotal([])).toBe(0)
  })

  it('applies discount and rounds total to 2 decimal places', () => {
    expect(
      calculateTotal([{ price: 10.99, quantity: 2, discount: 0.15 }]),
    ).toBe(18.68)
  })

  it('throws "Cantidad inválida" when any item has a negative quantity', () => {
    expect(() =>
      calculateTotal([{ price: 10, quantity: -1 }]),
    ).toThrow(new Error('Cantidad inválida'))
  })
})
