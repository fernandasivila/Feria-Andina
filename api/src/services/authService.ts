import { query } from '../db/pool'
import { HttpError } from '../errors'
import type { AuthenticatedUser, UserRole } from '../types'

interface UserRow {
  id: string
  name: string
  email: string
  role: UserRole
  cooperative_id: string | null
}

/**
 * Authenticates a user by email for the MVP login flow (`POST /auth/login`).
 */
export async function loginByEmail(email: string): Promise<AuthenticatedUser> {
  const normalizedEmail = email.trim().toLowerCase()

  const result = await query<UserRow>(
    `SELECT id, name, email, role, cooperative_id
     FROM users
     WHERE LOWER(email) = $1
     LIMIT 1`,
    [normalizedEmail],
  )

  const row = result.rows[0]
  if (!row) {
    throw new HttpError(404, 'Usuario no encontrado')
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    cooperativeId: row.cooperative_id,
  }
}
