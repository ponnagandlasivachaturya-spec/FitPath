// Creates the tables on any database (safe to run again). Usage: npm run migrate
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import pool from './db.js';

const sql = readFileSync(new URL('../schema.sql', import.meta.url), 'utf8');
try {
  await pool.query(sql);
  console.log('Database tables are ready.');
} finally {
  await pool.end();
}
