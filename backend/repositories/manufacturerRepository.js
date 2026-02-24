const db = require('../config/database');

const createMedicine = async (data) => {
  try {
    const { name, description, manufacturerId } = data;
    const [result] = await db.execute(
      `INSERT INTO medicines (name, description, manufacturer_id) VALUES (?, ?, ?)`,
      [name, description || null, manufacturerId]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const getMedicinesByManufacturer = async (manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM medicines WHERE manufacturer_id = ? ORDER BY name`,
      [manufacturerId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const createBatch = async (data) => {
  try {
    const { medicineId, batchNumber, manufacturingDate, expiryDate, quantity, qrCodeData, manufacturerId } = data;
    const [result] = await db.execute(
      `INSERT INTO batches (medicine_id, batch_number, manufacturing_date, expiry_date, quantity, qr_code_data, manufacturer_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'CREATED')`,
      [medicineId, batchNumber, manufacturingDate, expiryDate, quantity, qrCodeData, manufacturerId]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const getBatchesByManufacturer = async (manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT b.*, m.name as medicine_name FROM batches b
       INNER JOIN medicines m ON b.medicine_id = m.id
       WHERE b.manufacturer_id = ? ORDER BY b.created_at DESC`,
      [manufacturerId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getBatchById = async (batchId, manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT b.*, m.name as medicine_name FROM batches b
       INNER JOIN medicines m ON b.medicine_id = m.id
       WHERE b.id = ? AND b.manufacturer_id = ?`,
      [batchId, manufacturerId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const getOrdersToManufacturer = async (manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT o.*, m.name as medicine_name, u.username as from_username
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u ON o.from_user_id = u.id
       WHERE o.to_user_id = ? ORDER BY o.created_at DESC`,
      [manufacturerId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getOrderById = async (orderId, manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT o.*, m.name as medicine_name, u.username as from_username
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u ON o.from_user_id = u.id
       WHERE o.id = ? AND o.to_user_id = ?`,
      [orderId, manufacturerId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const updateOrderStatus = async (orderId, status, manufacturerId) => {
  try {
    const [result] = await db.execute(
      `UPDATE orders SET status = ? WHERE id = ? AND to_user_id = ?`,
      [status, orderId, manufacturerId]
    );
    return result.affectedRows > 0;
  } catch (error) {
    throw error;
  }
};

const getUsersByIds = async (userIds) => {
  if (!userIds.length) return [];
  const placeholders = userIds.map(() => '?').join(',');
  const [rows] = await db.execute(
    `SELECT id, username, pharmacy_name, district, state, address, branch_name, service_name
     FROM users WHERE id IN (${placeholders})`,
    userIds
  );
  return rows;
};

const createTransfer = async (data) => {
  try {
    const { transferNumber, batchId, quantity, fromUserId, toUserId, orderId = null, transferQrPayload = null } = data;
    const [result] = await db.execute(
      `INSERT INTO transfers (transfer_number, batch_id, order_id, transfer_qr_payload, quantity, from_user_id, to_user_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'IN_TRANSIT')`,
      [transferNumber, batchId, orderId, transferQrPayload, quantity, fromUserId, toUserId]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const updateBatchStatus = async (batchId, status) => {
  try {
    await db.execute(`UPDATE batches SET status = ? WHERE id = ?`, [status, batchId]);
    return true;
  } catch (error) {
    throw error;
  }
};

const updateBatchQuantityAndStatus = async (batchId, remainingQuantity) => {
  try {
    const status = remainingQuantity > 0 ? 'CREATED' : 'DISPATCHED';
    await db.execute(
      `UPDATE batches SET quantity = ?, status = ? WHERE id = ?`,
      [remainingQuantity, status, batchId]
    );
    return true;
  } catch (error) {
    throw error;
  }
};

const getMedicineById = async (medicineId, manufacturerId) => {
  try {
    const [rows] = await db.execute(
      `SELECT * FROM medicines WHERE id = ? AND manufacturer_id = ?`,
      [medicineId, manufacturerId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const getTransferById = async (transferId) => {
  try {
    const [rows] = await db.execute(
      `SELECT t.*, b.batch_number, b.manufacturing_date, b.expiry_date, m.name as medicine_name
       FROM transfers t
       INNER JOIN batches b ON t.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       WHERE t.id = ?`,
      [transferId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const getHistory = async (manufacturerId) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, m.name as medicine_name, u.username as from_username, 'order_received' as event_type, o.created_at as event_date
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u ON o.from_user_id = u.id
       WHERE o.to_user_id = ?`,
      [manufacturerId]
    );
    const [transfers] = await db.execute(
      `SELECT t.*, m.name as medicine_name, u.username as to_username, 'transfer_sent' as event_type, t.created_at as event_date
       FROM transfers t
       INNER JOIN batches b ON t.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       INNER JOIN users u ON t.to_user_id = u.id
       WHERE t.from_user_id = ?`,
      [manufacturerId]
    );
    const events = [
      ...orders.map((o) => ({ ...o, order_number: o.order_number, from_username: o.from_username })),
      ...transfers.map((t) => ({ ...t, transfer_number: t.transfer_number, to_username: t.to_username }))
    ].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
    return events;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createMedicine,
  getMedicinesByManufacturer,
  createBatch,
  getBatchesByManufacturer,
  getBatchById,
  getOrdersToManufacturer,
  getOrderById,
  updateOrderStatus,
  createTransfer,
  getTransferById,
  getUsersByIds,
  updateBatchStatus,
  getMedicineById,
  getHistory,
  updateBatchQuantityAndStatus
};
