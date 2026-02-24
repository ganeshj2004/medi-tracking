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
      SELECT o.*, o.from_user_id, o.to_user_id, m.name as medicine_name, 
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
        // Stock is tracked per-user in `stock`; receipt should not mutate global batch status.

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

const createSale = async (saleData) => {
  try {
    const { batchId, quantity, pharmacyId } = saleData;
    
    // Check if batch is expired
    const [batchRows] = await db.execute(
      'SELECT expiry_date FROM batches WHERE id = ?',
      [batchId]
    );
    
    if (batchRows.length === 0) {
      throw new Error('Batch not found');
    }
    
    const expiryDate = new Date(batchRows[0].expiry_date);
    if (expiryDate < new Date()) {
      throw new Error('Cannot sell expired medicine');
    }
    
    // Create sale record
    const [result] = await db.execute(
      `INSERT INTO sales (batch_id, pharmacy_id, quantity) 
       VALUES (?, ?, ?)`,
      [batchId, pharmacyId, quantity]
    );
    
    // Update stock
    await db.execute(
      `UPDATE stock SET available_quantity = available_quantity - ? 
       WHERE batch_id = ? AND user_id = ?`,
      [quantity, batchId, pharmacyId]
    );
    
    // Update batch status if all sold
    const [stockRows] = await db.execute(
      'SELECT available_quantity FROM stock WHERE batch_id = ? AND user_id = ?',
      [batchId, pharmacyId]
    );
    
    if (stockRows.length > 0 && stockRows[0].available_quantity === 0) {
      await db.execute(
        'UPDATE batches SET status = ? WHERE id = ?',
        ['SOLD', batchId]
      );
    }
    
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const getSales = async (userId) => {
  try {
    const [rows] = await db.execute(
      `SELECT s.*, b.batch_number, b.expiry_date, m.name as medicine_name
       FROM sales s
       INNER JOIN batches b ON s.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       WHERE s.pharmacy_id = ?
       ORDER BY s.sale_date DESC`,
      [userId]
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getDistributors = async () => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.district, u.state FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE r.role_name = 'distributor' AND u.is_active = TRUE`
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

const getDistributorsWithStock = async (medicineId) => {
  try {
    const [rows] = await db.execute(
      `SELECT DISTINCT u.id, u.username, u.email, u.district, u.state,
              COUNT(DISTINCT s.id) as stock_count,
              SUM(s.available_quantity) as total_stock
       FROM users u
       INNER JOIN roles r ON u.role_id = r.id
       INNER JOIN stock s ON s.user_id = u.id
       INNER JOIN batches b ON b.id = s.batch_id
       WHERE r.role_name = 'distributor' AND u.is_active = TRUE AND b.medicine_id = ?
       GROUP BY u.id, u.username, u.email, u.district, u.state
       HAVING total_stock > 0
       ORDER BY u.district, u.state`,
      [medicineId]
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

const getHistory = async (userId) => {
  try {
    const [orders] = await db.execute(
      `SELECT o.*, m.name as medicine_name, u.username as to_username, o.created_at as event_date
       FROM orders o
       INNER JOIN medicines m ON o.medicine_id = m.id
       INNER JOIN users u ON o.to_user_id = u.id
       WHERE o.from_user_id = ?`,
      [userId]
    );
    const [transfers] = await db.execute(
      `SELECT t.*, b.batch_number, m.name as medicine_name, u.username as from_username, t.created_at as event_date
       FROM transfers t
       INNER JOIN batches b ON t.batch_id = b.id
       INNER JOIN medicines m ON b.medicine_id = m.id
       INNER JOIN users u ON t.from_user_id = u.id
       WHERE t.to_user_id = ?`,
      [userId]
    );
    const orderEvents = orders.map((o) => ({ ...o, event_type: 'order_sent' }));
    const transferEvents = transfers.map((t) => ({ ...t, event_type: 'transfer_received' }));
    const events = [...orderEvents, ...transferEvents].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
    return events;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createOrder,
  getOrders,
  getTransfers,
  getTransferById,
  verifyQRCode,
  updateTransferStatus,
  getStock,
  createSale,
  getSales,
  getDistributors,
  getDistributorsWithStock,
  getMedicines,
  getHistory
};
