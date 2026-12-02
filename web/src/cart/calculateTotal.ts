export interface CartItem {
  price: number
  quantity: number
  /** Discount ratio between 0 and 1. */
  discount?: number
}

/**
 * Calculates the cart total rounded to 2 decimal places.
 * Throws an Error ("Cantidad inválida") if any item has a negative quantity.
 */
export function calculateTotal(items: readonly CartItem[]): number {
  let total = 0

  for (const item of items) {
    if (item.quantity < 0) {
      throw new Error('Cantidad inválida')
    }

    const discount = item.discount ?? 0
    total += item.price * item.quantity * (1 - discount)
  }

  return Math.round((total + Number.EPSILON) * 100) / 100
}

