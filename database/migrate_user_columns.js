/**
 * Migration: Add role-specific columns to users table.
 * Run from project root: node database/migrate_user_columns.js
 * Requires: backend/.env with DB credentials
 */
const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', 'backend', '.env') });

const NEW_COLUMNS = [
  { name: 'licence_no', spec: 'VARCHAR(100) AFTER state' },
  { name: 'pincode', spec: 'VARCHAR(20) AFTER licence_no' },
  { name: 'branch_name', spec: 'VARCHAR(255) AFTER pincode' },
  { name: 'branch_id', spec: 'VARCHAR(100) AFTER branch_name' },
  { name: 'service_name', spec: 'VARCHAR(255) AFTER branch_id' },
  { name: 'service_id', spec: 'VARCHAR(100) AFTER service_name' },
  { name: 'pharmacy_id', spec: 'VARCHAR(100) AFTER pharmacy_name' }
];

async function run() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'medicotracking'
  });

  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
    [process.env.DB_NAME || 'medicotracking']
  );
  const existing = new Set(cols.map((c) => c.COLUMN_NAME));

  for (const { name, spec } of NEW_COLUMNS) {
    if (existing.has(name)) {
      console.log(`Column users.${name} already exists, skipping.`);
      continue;
    }
    await pool.execute(`ALTER TABLE users ADD COLUMN ${name} ${spec}`);
    console.log(`Added column users.${name}`);
  }

  await pool.end();
  console.log('Migration completed.');
}

run().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
