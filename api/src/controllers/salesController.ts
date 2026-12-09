import type { Request, Response } from 'express'
import { HttpError } from '../errors'
import { getSalesSummary } from '../services/salesService'

export async function getSummary(req: Request, res: Response): Promise<void> {
  const cooperativeId = req.user?.cooperativeId
  if (!cooperativeId) {
    throw new HttpError(403, 'No tenés permisos para realizar esta acción')
  }

  const summary = await getSalesSummary(cooperativeId)
  res.status(200).json(summary)
}
