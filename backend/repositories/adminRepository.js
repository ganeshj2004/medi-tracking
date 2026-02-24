const db = require('../config/database');

const getAllUsers = async (roleId = null) => {
  try {
    let query = `
      SELECT u.id, u.username, u.email, u.role_id, u.pharmacy_name, u.pharmacy_id, u.address, u.branch, u.district, u.state,
             u.licence_no, u.pincode, u.branch_name, u.branch_id, u.service_name, u.service_id, u.is_active, u.created_at, r.role_name 
      FROM users u 
      INNER JOIN roles r ON u.role_id = r.id
    `;
    const params = [];
    
    if (roleId) {
      query += ' WHERE u.role_id = ?';
      params.push(roleId);
    }
    
    query += ' ORDER BY u.created_at DESC';
    
    const [rows] = await db.execute(query, params);
    return rows;
  } catch (error) {
    throw error;
  }
};

const getUserById = async (userId) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.role_id, u.pharmacy_name, u.pharmacy_id, u.address, u.branch, u.district, u.state,
              u.licence_no, u.pincode, u.branch_name, u.branch_id, u.service_name, u.service_id, u.is_active, u.created_at, r.role_name
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.id = ?`,
      [userId]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const createUser = async (userData) => {
  try {
    const {
      username, email, password, roleId,
      pharmacyName, pharmacyId, licenceNo, address, district, state, pincode,
      branchName, branchId, serviceName, serviceId
    } = userData;
    const [result] = await db.execute(
      `INSERT INTO users (username, email, password, role_id, pharmacy_name, pharmacy_id, licence_no, address, district, state, pincode, branch_name, branch_id, service_name, service_id, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [
        username, email, password, roleId,
        pharmacyName || null, pharmacyId || null, licenceNo || null, address || null, district || null, state || null, pincode || null,
        branchName || null, branchId || null, serviceName || null, serviceId || null
      ]
    );
    return result.insertId;
  } catch (error) {
    throw error;
  }
};

const updateUserStatus = async (userId, isActive) => {
  try {
    await db.execute(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [isActive, userId]
    );
    return true;
  } catch (error) {
    throw error;
  }
};

const getDashboardStats = async () => {
  try {
    const [orders] = await db.execute(
      `SELECT status, COUNT(*) as count FROM orders GROUP BY status`
    );
    
    const [transfers] = await db.execute(
      `SELECT status, COUNT(*) as count FROM transfers GROUP BY status`
    );
    
    const [expiringBatches] = await db.execute(
      `SELECT COUNT(*) as count FROM batches 
       WHERE expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY) 
       AND status != 'SOLD'`
    );
    
    const [totalStock] = await db.execute(
      `SELECT SUM(available_quantity) as total FROM stock`
    );
    
    const [recentLogs] = await db.execute(
      `SELECT al.*, u.username, b.batch_number 
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       LEFT JOIN batches b ON al.batch_id = b.id
       ORDER BY al.created_at DESC LIMIT 50`
    );
    
    return {
      orders: orders.reduce((acc, item) => ({ ...acc, [item.status]: item.count }), {}),
      transfers: transfers.reduce((acc, item) => ({ ...acc, [item.status]: item.count }), {}),
      expiringBatches: expiringBatches[0]?.count || 0,
      totalStock: totalStock[0]?.total || 0,
      recentLogs
    };
  } catch (error) {
    throw error;
  }
};

const getRoles = async () => {
  try {
    const [rows] = await db.execute(
      'SELECT id, role_name FROM roles WHERE role_name != "admin" ORDER BY id'
    );
    return rows;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUserStatus,
  getDashboardStats,
  getRoles
};
