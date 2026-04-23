import { Pool } from 'pg';

const poolConfig = process.env.INSTANCE_CONNECTION_NAME 
  ? {
      host: `/cloudsql/${process.env.INSTANCE_CONNECTION_NAME}`,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
    }
  : { 
      connectionString: process.env.DATABASE_URL 
    };

if (poolConfig.host && poolConfig.host.includes('base')) {
  throw new Error('Invalid INSTANCE_CONNECTION_NAME detected: ' + poolConfig.host);
}

export const pool = new Pool(poolConfig);

export async function executeTenantQuery(tenantId: string, query: string, params: any[]) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
    const result = await client.query(query, params);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}
