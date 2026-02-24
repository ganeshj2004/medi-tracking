/**
 * Migration: Add order_id column to transfers table and link to orders.
 * Run from project root:
 *   node database/migrate_transfer_order_id.js
 *
 * Requires backend/.env for DB credentials.
 */
const mysql = require('mysql2/promise');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', 'backend', '.env') });

async function run() {
  const dbName = process.env.DB_NAME || 'medicotracking';

  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: dbName
  });

  // Check if order_id column already exists
  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'transfers' AND COLUMN_NAME = 'order_id'`,
    [dbName]
  );

  if (cols.length === 0) {
    console.log('Adding transfers.order_id column...');
    await pool.execute(
      'ALTER TABLE transfers ADD COLUMN order_id INT NULL AFTER batch_id'
    );
    await pool.execute(
      'ALTER TABLE transfers ADD INDEX idx_order_id (order_id)'
    );
    // Foreign key is optional for now to avoid migration issues if data is inconsistent.
    // You can enable it later if desired:
    // await pool.execute(
    //   'ALTER TABLE transfers ADD CONSTRAINT fk_transfers_order FOREIGN KEY (order_id) REFERENCES orders(id)'
    // );
    console.log('transfers.order_id column added.');
  } else {
    console.log('transfers.order_id already exists, skipping column add.');
  }

  await pool.end();
  console.log('Migration migrate_transfer_order_id completed.');
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});

