import type { NextFunction, Request, RequestHandler, Response } from 'express'
import { query } from '../db/pool'
import { HttpError } from '../errors'
import type { AuthenticatedUser, UserRole } from '../types'
import { isValidUuid } from '../validators/common'

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser
  }
}

interface UserRow {
  id: string
  name: string
  email: string
  role: UserRole
  cooperative_id: string | null
}

const UNAUTHORIZED_MESSAGE = 'No tenés permisos para realizar esta acción'

function extractUserId(req: Request): string | null {
  const authHeader = req.header('authorization')
  if (authHeader) {
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim())
    if (match?.[1]) {
      return match[1].trim()
    }
  }

  const headerUserId = req.header('x-user-id')
  if (headerUserId && headerUserId.trim().length > 0) {
    return headerUserId.trim()
  }

  return null
}

async function findAuthenticatedUser(
  userId: string,
): Promise<AuthenticatedUser | null> {
  if (!isValidUuid(userId)) {
    return null
  }

  const result = await query<UserRow>(
    `SELECT id, name, email, role, cooperative_id
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [userId],
  )

  const row = result.rows[0]
  if (!row) {
    return null
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    cooperativeId: row.cooperative_id,
  }
}

/**
 * Loads the authenticated user from `Authorization: Bearer <userId>` or `x-user-id`.
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const userId = extractUserId(req)

  if (!userId) {
    throw new HttpError(401, UNAUTHORIZED_MESSAGE)
  }

  const user = await findAuthenticatedUser(userId)
  if (!user) {
    throw new HttpError(401, UNAUTHORIZED_MESSAGE)
  }

  req.user = user
  next()
}

/**
 * Optionally loads `req.user` when credentials are present; leaves it undefined otherwise.
 */
export async function authenticateOptional(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const userId = extractUserId(req)

  if (!userId) {
    next()
    return
  }

  const user = await findAuthenticatedUser(userId)
  if (!user) {
    throw new HttpError(401, UNAUTHORIZED_MESSAGE)
  }

  req.user = user
  next()
}

/**
 * Ensures the authenticated user holds one of the allowed roles.
 */
export function requireRole(...allowedRoles: readonly UserRole[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new HttpError(401, UNAUTHORIZED_MESSAGE)
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new HttpError(403, UNAUTHORIZED_MESSAGE)
    }

    if (req.user.role === 'cooperative' && !req.user.cooperativeId) {
      throw new HttpError(403, UNAUTHORIZED_MESSAGE)
    }

    next()
  }
}
