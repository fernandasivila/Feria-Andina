import { Router } from 'express'
import {
  getOrders,
  patchOrderStatus,
  postOrder,
} from '../controllers/orderController'
import { authenticate, requireRole } from '../middlewares/auth'

export const orderRoutes = Router()

orderRoutes.post('/', authenticate, requireRole('buyer'), postOrder)
orderRoutes.get('/', authenticate, requireRole('cooperative', 'buyer'), getOrders)
orderRoutes.patch(
  '/:id/status',
  authenticate,
  requireRole('cooperative'),
  patchOrderStatus,
)
