const db = require('../config/database');

const findByUsername = async (username) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.password, u.role_id, u.is_active, r.role_name 
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.username = ?`,
      [username]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const findByEmail = async (email) => {
  try {
    const [rows] = await db.execute(
      `SELECT u.id, u.username, u.email, u.password, u.role_id, u.is_active, r.role_name 
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.email = ?`,
      [email]
    );
    return rows[0] || null;
  } catch (error) {
    throw error;
  }
};

const getProfileById = async (userId) => {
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

module.exports = {
  findByUsername,
  findByEmail,
  getProfileById
};
