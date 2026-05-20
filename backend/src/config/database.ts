import { Pool } from 'pg';
import { env } from './env';
import { logger } from '../utils/logger';

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on('connect', () => logger.info('Database connected'));
pool.on('error', (err: Error) => logger.error('Database error', err));

export const query = async (text: string, params?: unknown[]) => {
  const res = await pool.query(text, params);
  return res;
};
