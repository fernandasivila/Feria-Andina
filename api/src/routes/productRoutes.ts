import { Router } from 'express'
import {
  getProducts,
  patchProduct,
  postProduct,
} from '../controllers/productController'
import { authenticate, requireRole } from '../middlewares/auth'

export const productRoutes = Router()

productRoutes.get('/', getProducts)
productRoutes.post('/', authenticate, requireRole('cooperative'), postProduct)
productRoutes.patch(
  '/:id',
  authenticate,
  requireRole('cooperative'),
  patchProduct,
)
