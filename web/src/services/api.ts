import type {
  CreateOrderPayload,
  CreateProductPayload,
  Order,
  OrderStatus,
  Product,
  SalesSummary,
  UpdateProductPayload,
  User,
} from '../types/api'

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  readonly statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function fallbackErrorMessage(statusCode: number): string {
  if (statusCode === 401) {
    return 'Necesitás iniciar sesión para realizar esta acción.'
  }
  if (statusCode === 403) {
    return 'No tenés permisos para realizar esta acción.'
  }
  if (statusCode === 404) {
    return 'No encontramos el recurso solicitado.'
  }
  if (statusCode === 409) {
    return 'Stock insuficiente para completar el pedido.'
  }
  if (statusCode >= 500) {
    return 'Ocurrió un error en el servidor. Intentá nuevamente.'
  }
  return 'No se pudo completar la operación.'
}

function extractErrorMessage(statusCode: number, body: unknown): string {
  if (
    isRecord(body) &&
    typeof body.error === 'string' &&
    body.error.trim().length > 0
  ) {
    return body.error
  }
  return fallbackErrorMessage(statusCode)
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH'
  user?: User
  body?: unknown
}

async function requestJson<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {}

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (options.user) {
    headers.Authorization = `Bearer ${options.user.id}`
    headers['x-user-id'] = options.user.id
    headers['x-user-role'] = options.user.role
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError(
      0,
      'No pudimos conectarnos con el servidor. Verificá que la API esté activa.',
    )
  }

  const rawText = await response.text()
  let parsedBody: unknown = null

  if (rawText.length > 0) {
    try {
      parsedBody = JSON.parse(rawText) as unknown
    } catch {
      parsedBody = null
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      extractErrorMessage(response.status, parsedBody),
    )
  }

  return parsedBody as T
}

export async function loginByEmail(email: string): Promise<User> {
  const data = await requestJson<{ user: User }>('/auth/login', {
    method: 'POST',
    body: { email },
  })
  return data.user
}

export interface FetchProductsOptions {
  includeInactive?: boolean
  user?: User
}

export async function fetchProducts(
  cooperativeId?: string,
  options: FetchProductsOptions = {},
): Promise<Product[]> {
  const searchParams = new URLSearchParams()
  if (cooperativeId) {
    searchParams.set('cooperativeId', cooperativeId)
  }
  if (options.includeInactive) {
    searchParams.set('includeInactive', 'true')
  }

  const queryString = searchParams.toString()
  const path = queryString ? `/products?${queryString}` : '/products'
  const data = await requestJson<{ products: Product[] }>(
    path,
    options.user ? { user: options.user } : {},
  )
  return data.products
}

export async function createProduct(
  user: User,
  payload: CreateProductPayload,
): Promise<Product> {
  const data = await requestJson<{ product: Product }>('/products', {
    method: 'POST',
    user,
    body: payload,
  })
  return data.product
}

export async function updateProduct(
  user: User,
  productId: string,
  payload: UpdateProductPayload,
): Promise<Product> {
  const data = await requestJson<{ product: Product }>(
    `/products/${encodeURIComponent(productId)}`,
    {
      method: 'PATCH',
      user,
      body: payload,
    },
  )
  return data.product
}

export async function createOrder(
  user: User,
  payload: CreateOrderPayload,
): Promise<Order> {
  const data = await requestJson<{ order: Order }>('/orders', {
    method: 'POST',
    user,
    body: payload,
  })
  return data.order
}

export async function fetchOrders(user: User): Promise<Order[]> {
  const data = await requestJson<{ orders: Order[] }>('/orders', {
    user,
  })
  return data.orders
}

export async function updateOrderStatus(
  user: User,
  orderId: string,
  status: OrderStatus,
): Promise<Order> {
  const data = await requestJson<{ order: Order }>(
    `/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      user,
      body: { status },
    },
  )
  return data.order
}

export async function fetchSalesSummary(user: User): Promise<SalesSummary> {
  return requestJson<SalesSummary>('/sales/summary', {
    user,
  })
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message
  }
  return 'Ocurrió un error inesperado.'
}
