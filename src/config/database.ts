import { Pool, PoolConfig, PoolClient, types } from 'pg';
import { config } from './env';
import { logger } from '../utils/logger';

// ============================================================
// FIX: Paksa pg mengembalikan kolom DATE sebagai plain string
// "YYYY-MM-DD", bukan Date object UTC midnight.
// Tanpa ini: "2025-03-11" → Date UTC → JSON → "2025-03-10T17:00:00.000Z"
// OID 1082 = tipe DATE di PostgreSQL
// ============================================================
types.setTypeParser(1082, (val: string) => val);

const poolConfig: PoolConfig = {
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export const pool = new Pool(poolConfig);

pool.on('connect', () => {
  logger.info('Database connected successfully');
});

pool.on('error', (err) => {
  logger.error('Unexpected database error', err);
  process.exit(-1);
});

export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug('Executed query', { text, duration, rows: result.rowCount });
    return result;
  } catch (error) {
    logger.error('Database query error', { text, error });
    throw error;
  }
};

export const getClient = async () => {
  const client = await pool.connect();
  const originalQuery = client.query.bind(client);
  const originalRelease = client.release.bind(client);
  
  const timeout = setTimeout(() => {
    logger.error('Client has been checked out for more than 5 seconds');
  }, 5000);
  
  client.query = function (this: PoolClient, ...args: Parameters<PoolClient['query']>) {
    return originalQuery(...args);
  } as any;
  
  client.release = () => {
    clearTimeout(timeout);
    client.query = originalQuery;
    client.release = originalRelease;
    return originalRelease();
  };
  
  return client;
};