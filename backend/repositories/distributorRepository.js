const db = require('../config/database');

const createOrder = async (orderData) => {
  try {
    const { orderNumber, medicineId, quantity, fromUserId, toUserId } = orderData;
    const [result] = await db.execute(
      `INSERT INTO orders (order_number, medicine_id, quantity, from_user_id, to_user_id, status) 
       VALUES (?, ?, ?, ?, ?, 'PENDING')`,
      [orderNumber, medicineId, quantity, fromUserId, toUserId]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const getOrders = async (userId, type = 'all') => {
  try {
    let query = `
      SELECT o.*, m.name as medicine_name, 
             u1.username as from_username, u2.username as to_username
      FROM orders o
      INNER JOIN medicines m ON o.medicine_id = m.id
      INNER JOIN users u1 ON o.from_user_id = u1.id
      INNER JOIN users u2 ON o.to_user_id = u2.id
    `;
    const params = [];
    
    if (type === 'sent') {
      query += ' WHERE o.from_user_id = ?';
      params.push(userId);
    } else if (type === 'received') {
      query += ' WHERE o.to_user_id = ?';
      params.push(userId);
    } else {
      query += ' WHERE (o.from_user_id = ? OR o.to_user_id = ?)';
      params.push(userId, userId);
    }
    
    query += ' ORDER BY o.created_at DESC';
    
    const [rows] = await db.execute(query, params);
    return rows;
  } catch (error) {
    throw error;
  }
};

const getPharmacyOrders = async (distributorId) => {
  try {
    const [rows] = await db.execute(
      `SELECT o.*, m.name as medicine_name,
              up.username as pharmacy_username, up.pharmacy_name
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users up ON o.from_user_id = up.id
       INNER JOIN roles rp ON up.role_id = rp.id
       WHERE o.to_user_id = ?
         AND rp.role_name = 'pharmacy'
         AND o.status IN ('PENDING', 'APPROVED')
       ORDER BY o.created_at ASC`,
      [distributorId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const dispatchPharmacyOrder = async (orderId, distributorId) => {
  try {
    const [orderRows] = await db.execute(
      `SELECT o.* FROM orders o
       WHERE o.id = ? AND o.to_user_id = ? AND o.status IN ('PENDING', 'APPROVED')`,
      [orderId, distributorId]
    );
    const order = orderRows[0];
    if (!order) throw new Error('Order not found or not dispatchable');

    const [stockRows] = await db.execute(
      `SELECT s.*, b.expiry_date, b.medicine_id
       FROM stock s INNER JOIN batches b ON s.batch_id = b.id
       WHERE s.user_id = ? AND b.medicine_id = ? AND s.available_quantity >= ?
       ORDER BY b.expiry_date ASC LIMIT 1`,
      [distributorId, order.medicine_id, order.quantity]
    );
    const stockRow = stockRows[0];
    if (!stockRow) throw new Error('Insufficient stock to dispatch this order');

    const batchInfo = await getBatchAndMedicine(stockRow.batch_id);
    if (!batchInfo) throw new Error('Batch not found');

    const users = await getUsersByIds([distributorId, order.from_user_id]);
    const fromUser = users.find((u) => u.id === distributorId) || {};
    const toUser = users.find((u) => u.id === order.from_user_id) || {};
    const fromPlace = [fromUser.username, fromUser.district, fromUser.state].filter(Boolean).join(', ');
    const toPlace = [toUser.pharmacy_name || toUser.username, toUser.district, toUser.state].filter(Boolean).join(', ');

    const transferNumber = `TRF-${Date.now()}-${distributorId}`;
    const transferQrPayload = JSON.stringify({
      order_number: order.order_number,
      transfer_number: transferNumber,
      medicine_name: batchInfo.medicine_name,
      batch_number: batchInfo.batch_number,
      manufacturing_date: batchInfo.manufacturing_date,
      expiry_date: batchInfo.expiry_date,
      quantity: order.quantity,
      from_place: fromPlace,
      to_place: toPlace,
      from_user_id: distributorId,
      to_user_id: order.from_user_id,
      batch_id: stockRow.batch_id,
      order_id: order.id
    });

    const transferId = await createTransfer({
      transferNumber,
      batchId: stockRow.batch_id,
      orderId: order.id,
      quantity: order.quantity,
      fromUserId: distributorId,
      toUserId: order.from_user_id,
      transferQrPayload
    });

    await db.execute(`UPDATE orders SET status = 'DISPATCHED' WHERE id = ?`, [order.id]);

    const transfer = await getTransferById(transferId);
    return { order: await getOrderById(order.id), transfer };
  } catch (error) {
    throw error;
  }
};

const getOrderById = async (orderId) => {
  try {
    const [rows] = await db.execute(
      `SELECT o.*, m.name as medicine_name, 
              u1.username as from_username, u2.username as to_username
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u1 ON o.from_user_id = u1.id
       INNER JOIN users u2 ON o.to_user_id = u2.id
       WHERE o.id = ?`,
      [orderId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const getTransfers = async (userId, type = 'all') => {
  try {
    let query = `
      SELECT t.*, b.batch_number, b.expiry_date, m.name as medicine_name,
             u1.username as from_username, u2.username as to_username,
             t.from_user_id, t.to_user_id
      FROM transfers t
      INNER JOIN batches b ON t.batch_id = b.id
      INNER JOIN medicines m ON b.medicine_id = m.id
      INNER JOIN users u1 ON t.from_user_id = u1.id
      INNER JOIN users u2 ON t.to_user_id = u2.id
    `;
    const params = [];
    
    if (type === 'sent') {
      query += ' WHERE t.from_user_id = ?';
      params.push(userId);
    } else if (type === 'received') {
      query += ' WHERE t.to_user_id = ?';
      params.push(userId);
    } else {
      query += ' WHERE (t.from_user_id = ? OR t.to_user_id = ?)';
      params.push(userId, userId);
    }
    
    query += ' ORDER BY t.created_at DESC';
    
    const [rows] = await db.execute(query, params);
    return rows;
  } catch (error) {
    throw error;
  }
};

const getTransferById = async (transferId) => {
  try {
    const [rows] = await db.execute(
      `SELECT t.*, b.batch_number, b.expiry_date, b.qr_code_data, m.name as medicine_name,
              u1.username as from_username, u2.username as to_username
       FROM transfers t
       INNER JOIN batches b ON t.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       INNER JOIN users u1 ON t.from_user_id = u1.id
       INNER JOIN users u2 ON t.to_user_id = u2.id
       WHERE t.id = ?`,
      [transferId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const verifyQRCode = async (qrData, userId) => {
  try {
    const [rows] = await db.execute(
      `SELECT b.*, m.name as medicine_name, t.id as transfer_id, t.status as transfer_status
       FROM batches b
       INNER JOIN medicines m ON b.medicine_id = m.id
       LEFT JOIN transfers t ON t.batch_id = b.id AND t.to_user_id = ? AND t.status = 'IN_TRANSIT'
       WHERE b.qr_code_data = ?`,
      [userId, qrData]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const updateTransferStatus = async (transferId, status, userId) => {
  try {
    await db.execute(
      `UPDATE transfers SET status = ?, qr_verified = TRUE, verified_at = NOW() 
       WHERE id = ? AND to_user_id = ?`,
      [status, transferId, userId]
    );
    
    // If received, update stock and mark related order (if any) as RECEIVED
    if (status === 'RECEIVED') {
      const transfer = await getTransferById(transferId);
      if (transfer) {
        // Check if stock exists
        const [stockRows] = await db.execute(
          'SELECT * FROM stock WHERE batch_id = ? AND user_id = ?',
          [transfer.batch_id, userId]
        );
        
        if (stockRows.length > 0) {
          await db.execute(
            `UPDATE stock SET quantity = quantity + ?, available_quantity = available_quantity + ? 
             WHERE batch_id = ? AND user_id = ?`,
            [transfer.quantity, transfer.quantity, transfer.batch_id, userId]
          );
        } else {
          await db.execute(
            `INSERT INTO stock (batch_id, user_id, quantity, available_quantity) 
             VALUES (?, ?, ?, ?)`,
            [transfer.batch_id, userId, transfer.quantity, transfer.quantity]
          );
        }
        
        // Do not update batch status here.
        // A single batch can be dispatched in parts; stock is tracked per-user in `stock`,
        // and transfer receipt should not change the manufacturer batch's remaining availability.

        // If this transfer is linked to an order, mark that order as RECEIVED
        if (transfer.order_id) {
          await db.execute(
            `UPDATE orders SET status = 'RECEIVED' WHERE id = ?`,
            [transfer.order_id]
          );
        }
      }
    }
    
    return true;
  } catch (error) {
    throw error;
  }
};

const getStock = async (userId) => {
  try {
    const [rows] = await db.execute(
      `SELECT s.*, b.batch_number, b.expiry_date, b.manufacturing_date, b.medicine_id, m.name as medicine_name
       FROM stock s
       INNER JOIN batches b ON s.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       WHERE s.user_id = ? AND s.available_quantity > 0
       ORDER BY b.expiry_date ASC`,
      [userId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const createTransfer = async (transferData) => {
  try {
    const { transferNumber, batchId, quantity, fromUserId, toUserId, orderId = null, transferQrPayload = null } = transferData;
    const [result] = await db.execute(
      `INSERT INTO transfers (transfer_number, batch_id, order_id, transfer_qr_payload, quantity, from_user_id, to_user_id, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'IN_TRANSIT')`,
      [transferNumber, batchId, orderId, transferQrPayload, quantity, fromUserId, toUserId]
    );
    
    // Update stock
    await db.execute(
      `UPDATE stock SET available_quantity = available_quantity - ? 
       WHERE batch_id = ? AND user_id = ?`,
      [quantity, batchId, fromUserId]
    );
    
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const getManufacturers = async () => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.district, u.state FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE r.role_name = 'manufacturer' AND u.is_active = TRUE`
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getManufacturersWithStock = async (medicineId) => {
  try {
    const [rows] = await db.execute(
      `SELECT DISTINCT u.id, u.username, u.email, u.district, u.state,
              COUNT(DISTINCT b.id) as batch_count,
              SUM(b.quantity) as total_stock
       FROM users u
       INNER JOIN roles r ON u.role_id = r.id
       INNER JOIN medicines m ON m.manufacturer_id = u.id
       LEFT JOIN batches b ON b.medicine_id = m.id AND b.medicine_id = ? AND b.status = 'CREATED'
       WHERE r.role_name = 'manufacturer' AND u.is_active = TRUE AND m.id = ?
       GROUP BY u.id, u.username, u.email, u.district, u.state
       HAVING total_stock > 0 OR batch_count > 0
       ORDER BY u.district, u.state`,
      [medicineId, medicineId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getMedicines = async () => {
  try {
    const [rows] = await db.execute(
      `SELECT m.*, u.username as manufacturer_name 
       FROM medicines m
       INNER JOIN users u ON m.manufacturer_id = u.id
       ORDER BY m.name`
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getPharmacies = async () => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.district, u.state, u.pharmacy_name FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE r.role_name = 'pharmacy' AND u.is_active = TRUE
       ORDER BY u.district, u.state`
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getBatchAndMedicine = async (batchId) => {
  try {
    const [rows] = await db.execute(
      `SELECT b.id, b.batch_number, b.manufacturing_date, b.expiry_date, m.name as medicine_name
       FROM batches b INNER JOIN medicines m ON b.medicine_id = m.id WHERE b.id = ?`,
      [batchId]
    );
    return rows[0] || null;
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

const getHistory = async (userId) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, m.name as medicine_name, u1.username as from_username, u2.username as to_username, o.created_at as event_date
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u1 ON o.from_user_id = u1.id
       INNER JOIN users u2 ON o.to_user_id = u2.id
       WHERE o.from_user_id = ? OR o.to_user_id = ?`,
      [userId, userId]
    );
    const [transfers] = await db.execute(
      `SELECT t.*, b.batch_number, m.name as medicine_name,
              u1.username as from_username, u2.username as to_username,
              r1.role_name AS from_role_name, r2.role_name AS to_role_name,
              t.created_at as event_date
       FROM transfers t
       INNER JOIN batches b ON t.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       INNER JOIN users u1 ON t.from_user_id = u1.id
       INNER JOIN roles r1 ON u1.role_id = r1.id
       INNER JOIN users u2 ON t.to_user_id = u2.id
       INNER JOIN roles r2 ON u2.role_id = r2.id
       WHERE t.from_user_id = ? OR t.to_user_id = ?`,
      [userId, userId]
    );
    const orderEvents = orders.map((o) => ({ ...o, event_type: o.from_user_id === userId ? 'order_sent' : 'order_received' }));
    const transferEvents = transfers.map((t) => ({ ...t, event_type: t.from_user_id === userId ? 'transfer_sent' : 'transfer_received' }));
    const events = [...orderEvents, ...transferEvents].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
    return events;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  getTransfers,
  getTransferById,
  verifyQRCode,
  updateTransferStatus,
  getStock,
  createTransfer,
  getManufacturers,
  getManufacturersWithStock,
  getMedicines,
  getPharmacies,
  getPharmacyOrders,
  dispatchPharmacyOrder,
  getBatchAndMedicine,
  getUsersByIds,
  getHistory
};
