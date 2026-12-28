import { Pool } from "pg"

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value)
}

export function createPool(): Pool | null {
  const host = process.env.POSTGRES_DB_HOST
  const user = process.env.POSTGRES_DB_USER
  const database = process.env.POSTGRES_DB_NAME
  if (!host || !user || !database) return null
  return new Pool({
    host,
    port: Number(process.env.POSTGRES_DB_PORT ?? 5432),
    user,
    password: process.env.POSTGRES_DB_PASSWORD,
    database,
  })
}

export async function ensureSessionSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS class_session_cancellations (
      id text PRIMARY KEY,
      class_id uuid NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      date date NOT NULL,
      start_time text NOT NULL,
      end_time text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (class_id, date, start_time)
    )
  `)
}
