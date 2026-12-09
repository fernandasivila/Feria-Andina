import path from 'node:path'
import dotenv from 'dotenv'
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg'

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required')
}

export const pool = new Pool({
  connectionString,
})

/**
 * Executes a parameterized SQL query against the shared PostgreSQL pool.
 */
export async function query<T extends QueryResultRow>(
  text: string,
  params: readonly unknown[] = [],
): Promise<QueryResult<T>> {
  return pool.query<T>(text, [...params])
}

/**
 * Runs work inside a PostgreSQL transaction, committing on success or rolling back on error.
 */
export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
