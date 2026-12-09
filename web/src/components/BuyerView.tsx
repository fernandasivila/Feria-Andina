import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  COOPERATIVES,
  ORDER_STATUS_LABELS,
  formatCurrency,
  formatShortDate,
  getCooperativeName,
} from '../constants/cooperatives'
import {
  createOrder,
  fetchOrders,
  fetchProducts,
  getErrorMessage,
} from '../services/api'
import type { Order, Product, User } from '../types/api'

interface BuyerViewProps {
  user: User
}

export function BuyerView({ user }: BuyerViewProps) {
  const [selectedCooperativeId, setSelectedCooperativeId] = useState(
    COOPERATIVES[0]?.id ?? '',
  )
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [quantitiesByProduct, setQuantitiesByProduct] = useState<
    Record<string, number>
  >({})
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const refreshProducts = useCallback(async (cooperativeId: string) => {
    try {
      const list = await fetchProducts(cooperativeId)
      setProducts(list)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsLoadingProducts(false)
    }
  }, [])

  const refreshOrders = useCallback(async () => {
    try {
      const list = await fetchOrders(user)
      setOrders(list)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsLoadingOrders(false)
    }
  }, [user])

  useEffect(() => {
    if (!selectedCooperativeId) {
      return
    }
    let cancelled = false

    fetchProducts(selectedCooperativeId)
      .then((list) => {
        if (!cancelled) {
          setProducts(list)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingProducts(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [selectedCooperativeId])

  useEffect(() => {
    let cancelled = false

    fetchOrders(user)
      .then((list) => {
        if (!cancelled) {
          setOrders(list)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingOrders(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  function handleSelectCooperative(cooperativeId: string): void {
    if (cooperativeId === selectedCooperativeId) {
      return
    }
    setIsLoadingProducts(true)
    setSelectedCooperativeId(cooperativeId)
    setQuantitiesByProduct({})
    setErrorMessage(null)
    setSuccessMessage(null)
  }

  function setProductQuantity(productId: string, nextQuantity: number): void {
    setErrorMessage(null)
    setSuccessMessage(null)

    setQuantitiesByProduct((prev) => {
      if (nextQuantity <= 0) {
        const next = { ...prev }
        delete next[productId]
        return next
      }
      return { ...prev, [productId]: nextQuantity }
    })
  }

  const cartItems = useMemo(() => {
    return products
      .map((product) => ({
        product,
        quantity: quantitiesByProduct[product.id] ?? 0,
      }))
      .filter((entry) => entry.quantity > 0)
  }, [products, quantitiesByProduct])

  const cartTotal = useMemo(() => {
    const sum = cartItems.reduce(
      (acc, entry) => acc + entry.product.price * entry.quantity,
      0,
    )
    return Math.round((sum + Number.EPSILON) * 100) / 100
  }, [cartItems])

  async function handleConfirmOrder(): Promise<void> {
    if (cartItems.length === 0) {
      setErrorMessage('Agregá al menos un producto para confirmar el pedido.')
      return
    }

    setIsSubmittingOrder(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const created = await createOrder(user, {
        cooperativeId: selectedCooperativeId,
        items: cartItems.map((entry) => ({
          productId: entry.product.id,
          quantity: entry.quantity,
        })),
      })

      setQuantitiesByProduct({})
      setSuccessMessage(
        `Pedido confirmado por ${formatCurrency(created.total)}. Estado: ${ORDER_STATUS_LABELS[created.status]}.`,
      )
      await Promise.all([refreshProducts(selectedCooperativeId), refreshOrders()])
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      await refreshProducts(selectedCooperativeId)
    } finally {
      setIsSubmittingOrder(false)
    }
  }

  return (
    <section className="stack-lg">
      <div className="card stack-sm">
        <h2>Elegí una cooperativa</h2>
        <div className="segmented-grid">
          {COOPERATIVES.map((cooperative) => {
            const isSelected = cooperative.id === selectedCooperativeId
            return (
              <button
                key={cooperative.id}
                type="button"
                className={`pill-btn ${isSelected ? 'pill-btn-active' : ''}`}
                onClick={() => handleSelectCooperative(cooperative.id)}
              >
                {cooperative.name}
              </button>
            )
          })}
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      <div className="stack-md">
        <div className="section-header">
          <h2>Catálogo disponible</h2>
          <span className="muted-sm">
            {getCooperativeName(selectedCooperativeId)}
          </span>
        </div>

        {isLoadingProducts ? (
          <div className="card muted">Cargando productos...</div>
        ) : products.length === 0 ? (
          <div className="card muted">
            Esta cooperativa aún no tiene productos activos.
          </div>
        ) : (
          <div className="stack-sm">
            {products.map((product) => {
              const selectedQty = quantitiesByProduct[product.id] ?? 0
              const outOfStock = product.stock <= 0

              return (
                <article key={product.id} className="card stack-sm">
                  <div className="card-top-row">
                    <h3>{product.name}</h3>
                    <span
                      className={`badge ${
                        outOfStock ? 'badge-danger' : 'badge-neutral'
                      }`}
                    >
                      {outOfStock ? 'Sin stock' : `Stock: ${product.stock}`}
                    </span>
                  </div>

                  {product.description && (
                    <p className="muted-sm">{product.description}</p>
                  )}

                  <div className="card-bottom-row">
                    <strong className="price-text">
                      {formatCurrency(product.price)}
                    </strong>

                    <div className="stepper" aria-label={`Cantidad de ${product.name}`}>
                      <button
                        type="button"
                        className="stepper-btn"
                        aria-label={`Quitar una unidad de ${product.name}`}
                        disabled={selectedQty === 0 || isSubmittingOrder}
                        onClick={() =>
                          setProductQuantity(product.id, selectedQty - 1)
                        }
                      >
                        −
                      </button>
                      <span className="stepper-value">{selectedQty}</span>
                      <button
                        type="button"
                        className="stepper-btn"
                        aria-label={`Agregar una unidad de ${product.name}`}
                        disabled={
                          outOfStock ||
                          selectedQty >= product.stock ||
                          isSubmittingOrder
                        }
                        onClick={() =>
                          setProductQuantity(product.id, selectedQty + 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <div className="card cart-card stack-md">
        <div className="section-header">
          <h2>Tu pedido</h2>
          {cartItems.length > 0 && (
            <button
              type="button"
              className="link-btn"
              disabled={isSubmittingOrder}
              onClick={() => setQuantitiesByProduct({})}
            >
              Vaciar
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <p className="muted-sm">
            Seleccioná uno o más productos del catálogo para armar tu compra.
          </p>
        ) : (
          <>
            <ul className="line-list">
              {cartItems.map(({ product, quantity }) => (
                <li key={product.id} className="line-item">
                  <span>
                    {quantity} × {product.name}
                  </span>
                  <strong>{formatCurrency(product.price * quantity)}</strong>
                </li>
              ))}
            </ul>

            <div className="total-row">
              <span>Total</span>
              <strong>{formatCurrency(cartTotal)}</strong>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={isSubmittingOrder}
              onClick={() => void handleConfirmOrder()}
            >
              {isSubmittingOrder ? 'Confirmando...' : 'Confirmar compra'}
            </button>
          </>
        )}
      </div>

      <div className="stack-md">
        <h2>Mis pedidos</h2>
        {isLoadingOrders ? (
          <div className="card muted">Cargando pedidos...</div>
        ) : orders.length === 0 ? (
          <div className="card muted">Todavía no realizaste pedidos.</div>
        ) : (
          <div className="stack-sm">
            {orders.map((order) => (
              <article key={order.id} className="card stack-sm">
                <div className="card-top-row">
                  <strong>{getCooperativeName(order.cooperativeId)}</strong>
                  <span className={`badge badge-status-${order.status}`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <div className="card-bottom-row">
                  <span className="muted-sm">
                    {formatShortDate(order.createdAt)} · {order.items.length}{' '}
                    {order.items.length === 1 ? 'producto' : 'productos'}
                  </span>
                  <strong>{formatCurrency(order.total)}</strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
