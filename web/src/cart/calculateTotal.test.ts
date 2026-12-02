import { describe, expect, it } from 'vitest'
import { calculateTotal } from './calculateTotal'

describe('calculateTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateTotal([])).toBe(0)
  })

  it('applies discount and rounds total to 2 decimal places', () => {
    expect(
      calculateTotal([{ price: 19.99, quantity: 3, discount: 0.15 }]),
    ).toBe(50.97)
  })

  it('throws "Cantidad inválida" when any item has a negative quantity', () => {
    expect(() =>
      calculateTotal([
        { price: 100, quantity: 1 },
        { price: 50, quantity: -2 },
      ]),
    ).toThrow('Cantidad inválida')
  })
})
