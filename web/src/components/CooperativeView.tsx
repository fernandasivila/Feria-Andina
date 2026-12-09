import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ORDER_STATUS_LABELS,
  formatCurrency,
  formatShortDate,
  getCooperativeName,
} from '../constants/cooperatives'
import {
  createProduct,
  fetchOrders,
  fetchProducts,
  fetchSalesSummary,
  getErrorMessage,
  updateOrderStatus,
  updateProduct,
} from '../services/api'
import type { Order, OrderStatus, Product, SalesSummary, User } from '../types/api'

interface CooperativeViewProps {
  user: User
}

type CooperativeTab = 'products' | 'orders' | 'sales'

interface EditProductDraft {
  name: string
  description: string
  price: string
  stock: string
  active: boolean
}

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  received: 'prepared',
  prepared: 'delivered',
}

const NEXT_STATUS_ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  received: 'Marcar como preparado',
  prepared: 'Marcar como entregado',
}

export function CooperativeView({ user }: CooperativeViewProps) {
  const [activeTab, setActiveTab] = useState<CooperativeTab>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [salesSummary, setSalesSummary] = useState<SalesSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [newName, setNewName] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [newStock, setNewStock] = useState('')

  const [editingProductId, setEditingProductId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState<EditProductDraft | null>(null)

  const cooperativeId = user.cooperativeId ?? undefined

  const loadAllData = useCallback(async () => {
    setIsLoading(true)
    try {
      const [productList, orderList, summary] = await Promise.all([
        fetchProducts(cooperativeId, { includeInactive: true, user }),
        fetchOrders(user),
        fetchSalesSummary(user),
      ])
      setProducts(productList)
      setOrders(orderList)
      setSalesSummary(summary)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }, [cooperativeId, user])

  useEffect(() => {
    let cancelled = false

    Promise.all([
      fetchProducts(cooperativeId, { includeInactive: true, user }),
      fetchOrders(user),
      fetchSalesSummary(user),
    ])
      .then(([productList, orderList, summary]) => {
        if (!cancelled) {
          setProducts(productList)
          setOrders(orderList)
          setSalesSummary(summary)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [cooperativeId, user])

  const productNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const product of products) {
      map.set(product.id, product.name)
    }
    if (salesSummary) {
      for (const item of salesSummary.byProduct) {
        if (!map.has(item.productId)) {
          map.set(item.productId, item.productName)
        }
      }
    }
    return map
  }, [products, salesSummary])

  const totalSalesRevenue = useMemo(() => {
    if (!salesSummary) {
      return 0
    }
    return salesSummary.byMonth.reduce((sum, item) => sum + item.revenue, 0)
  }, [salesSummary])

  const totalSalesOrders = useMemo(() => {
    if (!salesSummary) {
      return 0
    }
    return salesSummary.byMonth.reduce((sum, item) => sum + item.ordersCount, 0)
  }, [salesSummary])

  async function handleCreateProduct(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault()
    setErrorMessage(null)
    setSuccessMessage(null)

    const parsedPrice = Number(newPrice)
    const parsedStock = Number(newStock)

    if (
      newName.trim().length === 0 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setErrorMessage(
        'Completá nombre, precio válido (>= 0) y stock entero (>= 0).',
      )
      return
    }

    setIsSaving(true)
    try {
      const created = await createProduct(user, {
        name: newName.trim(),
        description: newDescription.trim(),
        price: parsedPrice,
        stock: parsedStock,
      })
      setProducts((prev) => [...prev, created])
      setNewName('')
      setNewDescription('')
      setNewPrice('')
      setNewStock('')
      setSuccessMessage(`Producto "${created.name}" creado correctamente.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  function startEditing(product: Product): void {
    setErrorMessage(null)
    setSuccessMessage(null)
    setEditingProductId(product.id)
    setEditDraft({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      active: product.active,
    })
  }

  async function handleSaveEdit(productId: string): Promise<void> {
    if (!editDraft) {
      return
    }

    const parsedPrice = Number(editDraft.price)
    const parsedStock = Number(editDraft.stock)

    if (
      editDraft.name.trim().length === 0 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setErrorMessage(
        'Revisá los datos: nombre obligatorio, precio >= 0 y stock entero >= 0.',
      )
      return
    }

    setIsSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const updated = await updateProduct(user, productId, {
        name: editDraft.name.trim(),
        description: editDraft.description.trim(),
        price: parsedPrice,
        stock: parsedStock,
        active: editDraft.active,
      })

      const refreshedProducts = await fetchProducts(cooperativeId, {
        includeInactive: true,
        user,
      })
      setProducts(refreshedProducts)
      setEditingProductId(null)
      setEditDraft(null)
      setSuccessMessage(
        updated.active
          ? `Producto "${updated.name}" actualizado.`
          : `Producto "${updated.name}" marcado como inactivo.`,
      )
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggleProductActive(product: Product): Promise<void> {
    setIsSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const updated = await updateProduct(user, product.id, {
        active: !product.active,
      })
      const refreshedProducts = await fetchProducts(cooperativeId, {
        includeInactive: true,
        user,
      })
      setProducts(refreshedProducts)
      setSuccessMessage(
        updated.active
          ? `Producto "${updated.name}" reactivado.`
          : `Producto "${updated.name}" desactivado.`,
      )
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleAdvanceOrderStatus(order: Order): Promise<void> {
    const nextStatus = NEXT_STATUS[order.status]
    if (!nextStatus) {
      return
    }

    setIsSaving(true)
    setErrorMessage(null)
    setSuccessMessage(null)

    try {
      const updated = await updateOrderStatus(user, order.id, nextStatus)
      setOrders((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      )
      setSuccessMessage(
        `Pedido actualizado a "${ORDER_STATUS_LABELS[updated.status]}".`,
      )
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="stack-lg">
      <div className="card stack-sm">
        <span className="eyebrow">Panel de cooperativa</span>
        <h2>{getCooperativeName(user.cooperativeId)}</h2>
        <div className="tabs-grid" role="tablist" aria-label="Secciones">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={`pill-btn ${
              activeTab === 'products' ? 'pill-btn-active' : ''
            }`}
            onClick={() => setActiveTab('products')}
          >
            Productos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`pill-btn ${
              activeTab === 'orders' ? 'pill-btn-active' : ''
            }`}
            onClick={() => setActiveTab('orders')}
          >
            Pedidos ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sales'}
            className={`pill-btn ${
              activeTab === 'sales' ? 'pill-btn-active' : ''
            }`}
            onClick={() => setActiveTab('sales')}
          >
            Ventas
          </button>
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

      {isLoading ? (
        <div className="card muted">Cargando panel de cooperativa...</div>
      ) : activeTab === 'products' ? (
        <div className="stack-lg">
          <form
            className="card stack-md"
            onSubmit={(event) => void handleCreateProduct(event)}
          >
            <h3>Agregar producto</h3>
            <div className="field">
              <label htmlFor="new-product-name">Nombre</label>
              <input
                id="new-product-name"
                type="text"
                placeholder="Ej. Poncho de llama"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                disabled={isSaving}
              />
            </div>

            <div className="field">
              <label htmlFor="new-product-description">Descripción</label>
              <input
                id="new-product-description"
                type="text"
                placeholder="Material, técnica o medidas"
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                disabled={isSaving}
              />
            </div>

            <div className="two-col-grid">
              <div className="field">
                <label htmlFor="new-product-price">Precio (ARS)</label>
                <input
                  id="new-product-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  placeholder="45000"
                  value={newPrice}
                  onChange={(event) => setNewPrice(event.target.value)}
                  disabled={isSaving}
                />
              </div>

              <div className="field">
                <label htmlFor="new-product-stock">Stock</label>
                <input
                  id="new-product-stock"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  placeholder="5"
                  value={newStock}
                  onChange={(event) => setNewStock(event.target.value)}
                  disabled={isSaving}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              {isSaving ? 'Guardando...' : 'Publicar producto'}
            </button>
          </form>

          <div className="stack-sm">
            <h3>Mis productos ({products.length})</h3>
            {products.length === 0 ? (
              <div className="card muted">
                Todavía no tenés productos cargados.
              </div>
            ) : (
              products.map((product) => {
                const isEditing =
                  editingProductId === product.id && editDraft !== null

                if (isEditing && editDraft) {
                  return (
                    <article key={product.id} className="card stack-md">
                      <h3>Editar producto</h3>
                      <div className="field">
                        <label htmlFor={`edit-name-${product.id}`}>Nombre</label>
                        <input
                          id={`edit-name-${product.id}`}
                          type="text"
                          value={editDraft.name}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              name: event.target.value,
                            })
                          }
                          disabled={isSaving}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor={`edit-desc-${product.id}`}>
                          Descripción
                        </label>
                        <input
                          id={`edit-desc-${product.id}`}
                          type="text"
                          value={editDraft.description}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              description: event.target.value,
                            })
                          }
                          disabled={isSaving}
                        />
                      </div>

                      <div className="two-col-grid">
                        <div className="field">
                          <label htmlFor={`edit-price-${product.id}`}>
                            Precio
                          </label>
                          <input
                            id={`edit-price-${product.id}`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            value={editDraft.price}
                            onChange={(event) =>
                              setEditDraft({
                                ...editDraft,
                                price: event.target.value,
                              })
                            }
                            disabled={isSaving}
                          />
                        </div>

                        <div className="field">
                          <label htmlFor={`edit-stock-${product.id}`}>
                            Stock
                          </label>
                          <input
                            id={`edit-stock-${product.id}`}
                            type="number"
                            inputMode="numeric"
                            min="0"
                            step="1"
                            value={editDraft.stock}
                            onChange={(event) =>
                              setEditDraft({
                                ...editDraft,
                                stock: event.target.value,
                              })
                            }
                            disabled={isSaving}
                          />
                        </div>
                      </div>

                      <label className="checkbox-row">
                        <input
                          type="checkbox"
                          checked={editDraft.active}
                          onChange={(event) =>
                            setEditDraft({
                              ...editDraft,
                              active: event.target.checked,
                            })
                          }
                          disabled={isSaving}
                        />
                        <span>Visible en catálogo público</span>
                      </label>

                      <div className="two-col-grid">
                        <button
                          type="button"
                          className="btn btn-secondary"
                          disabled={isSaving}
                          onClick={() => {
                            setEditingProductId(null)
                            setEditDraft(null)
                          }}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={isSaving}
                          onClick={() => void handleSaveEdit(product.id)}
                        >
                          Guardar
                        </button>
                      </div>
                    </article>
                  )
                }

                return (
                  <article
                    key={product.id}
                    className={`card stack-sm ${
                      product.active ? '' : 'card-inactive'
                    }`}
                  >
                    <div className="card-top-row">
                      <h3>{product.name}</h3>
                      <div className="badge-group">
                        <span
                          className={`badge ${
                            product.active ? 'badge-active' : 'badge-inactive'
                          }`}
                        >
                          {product.active ? 'Activo' : 'Inactivo'}
                        </span>
                        <span
                          className={`badge ${
                            product.stock <= 0
                              ? 'badge-danger'
                              : 'badge-neutral'
                          }`}
                        >
                          Stock: {product.stock}
                        </span>
                      </div>
                    </div>

                    {product.description && (
                      <p className="muted-sm">{product.description}</p>
                    )}

                    <div className="card-bottom-row">
                      <strong className="price-text">
                        {formatCurrency(product.price)}
                      </strong>
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-compact"
                          disabled={isSaving}
                          onClick={() => startEditing(product)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-compact"
                          disabled={isSaving}
                          onClick={() => void handleToggleProductActive(product)}
                        >
                          {product.active ? 'Desactivar' : 'Reactivar'}
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </div>
      ) : activeTab === 'orders' ? (
        <div className="stack-sm">
          <div className="section-header">
            <h3>Pedidos recibidos</h3>
            <button
              type="button"
              className="link-btn"
              disabled={isSaving}
              onClick={() => void loadAllData()}
            >
              Actualizar
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="card muted">Todavía no hay pedidos registrados.</div>
          ) : (
            orders.map((order) => {
              const nextActionLabel = NEXT_STATUS_ACTION_LABEL[order.status]

              return (
                <article key={order.id} className="card stack-sm">
                  <div className="card-top-row">
                    <strong>Pedido #{order.id.slice(0, 8)}</strong>
                    <span className={`badge badge-status-${order.status}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <span className="muted-sm">
                    {formatShortDate(order.createdAt)}
                  </span>

                  <ul className="line-list">
                    {order.items.map((item) => (
                      <li key={item.id} className="line-item">
                        <span>
                          {item.quantity} ×{' '}
                          {productNameById.get(item.productId) ?? 'Producto'}
                        </span>
                        <span>
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="total-row">
                    <span>Total del pedido</span>
                    <strong>{formatCurrency(order.total)}</strong>
                  </div>

                  {nextActionLabel ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isSaving}
                      onClick={() => void handleAdvanceOrderStatus(order)}
                    >
                      {nextActionLabel}
                    </button>
                  ) : (
                    <div className="muted-sm">Pedido finalizado y entregado.</div>
                  )}
                </article>
              )
            })
          )}
        </div>
      ) : (
        <div className="stack-md">
          <div className="two-col-grid">
            <div className="card stack-xs">
              <span className="muted-sm">Facturación total</span>
              <strong className="kpi-value">
                {formatCurrency(totalSalesRevenue)}
              </strong>
            </div>
            <div className="card stack-xs">
              <span className="muted-sm">Pedidos totales</span>
              <strong className="kpi-value">{totalSalesOrders}</strong>
            </div>
          </div>

          <div className="stack-sm">
            <h3>Ventas por producto</h3>
            {!salesSummary || salesSummary.byProduct.length === 0 ? (
              <div className="card muted">
                Aún no hay ventas registradas por producto.
              </div>
            ) : (
              salesSummary.byProduct.map((row) => (
                <article key={row.productId} className="card card-bottom-row">
                  <div className="stack-xs">
                    <strong>{row.productName}</strong>
                    <span className="muted-sm">
                      {row.unitsSold}{' '}
                      {row.unitsSold === 1 ? 'unidad vendida' : 'unidades vendidas'}
                    </span>
                  </div>
                  <strong className="price-text">
                    {formatCurrency(row.revenue)}
                  </strong>
                </article>
              ))
            )}
          </div>

          <div className="stack-sm">
            <h3>Ventas por mes</h3>
            {!salesSummary || salesSummary.byMonth.length === 0 ? (
              <div className="card muted">
                Aún no hay ventas registradas por mes.
              </div>
            ) : (
              salesSummary.byMonth.map((row) => (
                <article key={row.month} className="card card-bottom-row">
                  <div className="stack-xs">
                    <strong>{row.month}</strong>
                    <span className="muted-sm">
                      {row.ordersCount}{' '}
                      {row.ordersCount === 1 ? 'pedido' : 'pedidos'}
                    </span>
                  </div>
                  <strong className="price-text">
                    {formatCurrency(row.revenue)}
                  </strong>
                </article>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  )
}
