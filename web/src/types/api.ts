export type UserRole = 'cooperative' | 'buyer'

export type OrderStatus = 'received' | 'prepared' | 'delivered'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  cooperativeId: string | null
}

export interface Cooperative {
  id: string
  name: string
  slug: string
}

export interface Product {
  id: string
  cooperativeId: string
  name: string
  description: string
  price: number
  stock: number
  active: boolean
  createdAt: string
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  unitPrice: number
}

export interface Order {
  id: string
  cooperativeId: string
  buyerId: string
  status: OrderStatus
  total: number
  createdAt: string
  items: OrderItem[]
}

export interface ProductSalesSummary {
  productId: string
  productName: string
  unitsSold: number
  revenue: number
}

export interface MonthlySalesSummary {
  month: string
  ordersCount: number
  revenue: number
}

export interface SalesSummary {
  byProduct: ProductSalesSummary[]
  byMonth: MonthlySalesSummary[]
}

export interface CreateProductPayload {
  name: string
  description?: string
  price: number
  stock: number
  active?: boolean
}

export interface UpdateProductPayload {
  name?: string
  description?: string
  price?: number
  stock?: number
  active?: boolean
}

export interface CreateOrderItemPayload {
  productId: string
  quantity: number
}

export interface CreateOrderPayload {
  cooperativeId: string
  items: CreateOrderItemPayload[]
}
