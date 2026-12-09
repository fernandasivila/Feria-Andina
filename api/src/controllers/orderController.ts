import type { Request, Response } from 'express'
import { HttpError } from '../errors'
import {
  createOrder,
  listOrdersForUser,
  updateOrderStatus,
} from '../services/orderService'
import { isValidUuid } from '../validators/common'
import {
  validateCreateOrder,
  validateOrderStatusPayload,
} from '../validators/orderValidator'

export async function postOrder(req: Request, res: Response): Promise<void> {
  const user = req.user
  if (!user) {
    throw new HttpError(401, 'No tenés permisos para realizar esta acción')
  }

  const input = validateCreateOrder(req.body)
  const order = await createOrder(user.id, input)
  res.status(201).json({ order })
}

export async function getOrders(req: Request, res: Response): Promise<void> {
  const user = req.user
  if (!user) {
    throw new HttpError(401, 'No tenés permisos para realizar esta acción')
  }

  const orders = await listOrdersForUser(user)
  res.status(200).json({ orders })
}

export async function patchOrderStatus(
  req: Request,
  res: Response,
): Promise<void> {
  const cooperativeId = req.user?.cooperativeId
  if (!cooperativeId) {
    throw new HttpError(403, 'No tenés permisos para realizar esta acción')
  }

  const orderId = req.params.id
  if (!isValidUuid(orderId)) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  const nextStatus = validateOrderStatusPayload(req.body)
  const order = await updateOrderStatus(
    orderId.trim(),
    cooperativeId,
    nextStatus,
  )
  res.status(200).json({ order })
}
