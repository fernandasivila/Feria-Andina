import { Router } from 'express'
import { getSummary } from '../controllers/salesController'
import { authenticate, requireRole } from '../middlewares/auth'

export const salesRoutes = Router()

salesRoutes.get(
  '/summary',
  authenticate,
  requireRole('cooperative'),
  getSummary,
)
