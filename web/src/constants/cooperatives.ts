import type { Cooperative, OrderStatus, UserRole } from '../types/api'

export interface QuickLoginAccount {
  label: string
  roleLabel: string
  email: string
  role: UserRole
}

export const COOPERATIVES: readonly Cooperative[] = [
  {
    id: 'a0000000-0000-4000-8000-000000000001',
    name: 'Manos de la Quebrada',
    slug: 'manos-de-la-quebrada',
  },
  {
    id: 'a0000000-0000-4000-8000-000000000002',
    name: 'Tejedoras del Valle',
    slug: 'tejedoras-del-valle',
  },
]

export const QUICK_LOGIN_ACCOUNTS: readonly QuickLoginAccount[] = [
  {
    label: 'Lucía Fernández',
    roleLabel: 'Comprador',
    email: 'buyer@feriaandina.org',
    role: 'buyer',
  },
  {
    label: 'Rosa Vilte · Manos de la Quebrada',
    roleLabel: 'Cooperativa',
    email: 'rosa@manosdelaquebrada.org',
    role: 'cooperative',
  },
  {
    label: 'Clara Mamani · Tejedoras del Valle',
    roleLabel: 'Cooperativa',
    email: 'clara@tejedorasdelvalle.org',
    role: 'cooperative',
  },
]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  received: 'Recibido',
  prepared: 'Preparado',
  delivered: 'Entregado',
}

export const ROLE_LABELS: Record<UserRole, string> = {
  buyer: 'Comprador',
  cooperative: 'Cooperativa',
}

export function getCooperativeName(cooperativeId: string | null): string {
  if (!cooperativeId) {
    return 'Sin cooperativa'
  }
  const found = COOPERATIVES.find((coop) => coop.id === cooperativeId)
  return found ? found.name : cooperativeId
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return isoDate
  }
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
