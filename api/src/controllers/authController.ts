import type { Request, Response } from 'express'
import { HttpError } from '../errors'
import { loginByEmail } from '../services/authService'
import { isRecord } from '../validators/common'

export async function login(req: Request, res: Response): Promise<void> {
  if (
    !isRecord(req.body) ||
    typeof req.body.email !== 'string' ||
    req.body.email.trim().length === 0
  ) {
    throw new HttpError(400, 'El email es obligatorio')
  }

  const user = await loginByEmail(req.body.email)
  res.status(200).json({ user })
}
