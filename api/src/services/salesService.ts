import { query } from '../db/pool'
import type {
  MonthlySalesSummary,
  ProductSalesSummary,
  SalesSummary,
} from '../types'

interface ProductSalesRow {
  product_id: string
  product_name: string
  units_sold: string | number
  revenue: string | number
}

interface MonthlySalesRow {
  month: string
  orders_count: string | number
  revenue: string | number
}

function mapProductSales(row: ProductSalesRow): ProductSalesSummary {
  return {
    productId: row.product_id,
    productName: row.product_name,
    unitsSold: Number(row.units_sold),
    revenue: Number(row.revenue),
  }
}

function mapMonthlySales(row: MonthlySalesRow): MonthlySalesSummary {
  return {
    month: row.month,
    ordersCount: Number(row.orders_count),
    revenue: Number(row.revenue),
  }
}

/**
 * Computes sales aggregations by product and by month for a single cooperative.
 */
export async function getSalesSummary(
  cooperativeId: string,
): Promise<SalesSummary> {
  const [byProductResult, byMonthResult] = await Promise.all([
    query<ProductSalesRow>(
      `SELECT
         p.id AS product_id,
         p.name AS product_name,
         COALESCE(SUM(oi.quantity), 0)::int AS units_sold,
         COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS revenue
       FROM order_items oi
       INNER JOIN orders o ON o.id = oi.order_id
       INNER JOIN products p ON p.id = oi.product_id
       WHERE o.cooperative_id = $1
       GROUP BY p.id, p.name
       ORDER BY revenue DESC, p.name ASC`,
      [cooperativeId],
    ),
    query<MonthlySalesRow>(
      `SELECT
         TO_CHAR(DATE_TRUNC('month', o.created_at), 'YYYY-MM') AS month,
         COUNT(*)::int AS orders_count,
         COALESCE(SUM(o.total), 0) AS revenue
       FROM orders o
       WHERE o.cooperative_id = $1
       GROUP BY DATE_TRUNC('month', o.created_at)
       ORDER BY month DESC`,
      [cooperativeId],
    ),
  ])

  return {
    byProduct: byProductResult.rows.map(mapProductSales),
    byMonth: byMonthResult.rows.map(mapMonthlySales),
  }
}
