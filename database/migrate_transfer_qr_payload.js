/**
 * Migration: Add transfer_qr_payload to transfers table for QR verification.
 * Run from project root: node database/migrate_transfer_qr_payload.js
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

  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'transfers' AND COLUMN_NAME = 'transfer_qr_payload'`,
    [dbName]
  );

  if (cols.length === 0) {
    await pool.execute(
      'ALTER TABLE transfers ADD COLUMN transfer_qr_payload TEXT NULL AFTER order_id'
    );
    console.log('Added transfers.transfer_qr_payload');
  } else {
    console.log('transfers.transfer_qr_payload already exists');
  }

  await pool.end();
  console.log('Migration completed.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
