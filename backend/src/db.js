import pg from 'pg';
// Return DATE columns as plain 'YYYY-MM-DD' strings and NUMERIC columns as numbers
pg.types.setTypeParser(1082, v => v);
pg.types.setTypeParser(1700, v => parseFloat(v));
// Hosted databases (Render, Railway, ...) usually need SSL: set DATABASE_SSL=true there
const ssl = process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
export default new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl });
