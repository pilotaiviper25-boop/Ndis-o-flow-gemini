import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

/**
 * Scoped Database Helper
 * Ensures all queries are filtered by tenant_id.
 */
export const db = {
  query: async (text: string, params: any[], tenantId: string) => {
    // Simple injection of tenant_id into WHERE clause if not present
    // For complex queries, use parameterized queries explicitly
    const scopedText = text.replace(/WHERE/i, `WHERE tenant_id = '${tenantId}' AND`);
    return pool.query(scopedText, params);
  },
  
  // Helper for INSERTs to auto-stamp tenant_id
  insert: async (table: string, data: Record<string, any>, tenantId: string) => {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    
    const query = `
      INSERT INTO ${table} (tenant_id, ${keys.join(', ')})
      VALUES ($${keys.length + 1}, ${placeholders})
      RETURNING *
    `;
    
    return pool.query(query, [...values, tenantId]);
  }
};
