import { query, pool, getClient } from '../config/database';

export { query, pool, getClient };

export const testConnection = async (): Promise<boolean> => {
  try {
    const result = await query('SELECT NOW()');
    return result.rows.length > 0;
  } catch (error) {
    return false;
  }
};