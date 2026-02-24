const adminService = require('../services/adminService');

const getAllUsers = async (req, res) => {
  try {
    const { roleId } = req.query;
    const users = await adminService.getAllUsers(roleId ? parseInt(roleId) : null);
    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch users'
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.getUserById(parseInt(id));
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch user'
    });
  }
};

const createUser = async (req, res) => {
  try {
    const {
      username, email, password, roleId,
      pharmacyName, pharmacyId, licenceNo, address, district, state, pincode,
      branchName, branchId, serviceName, serviceId
    } = req.body;
    
    if (!username || !email || !password || !roleId) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, password, and role are required'
      });
    }
    
    const user = await adminService.createUser({
      username,
      email,
      password,
      roleId,
      pharmacyName,
      pharmacyId,
      licenceNo,
      address,
      district,
      state,
      pincode,
      branchName,
      branchId,
      serviceName,
      serviceId
    });
    
    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists'
      });
    }
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to create user'
    });
  }
};

const activateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.activateUser(parseInt(id));
    
    return res.status(200).json({
      success: true,
      message: 'User activated successfully',
      data: user
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to activate user'
    });
  }
};

const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await adminService.deactivateUser(parseInt(id));
    
    return res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
      data: user
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to deactivate user'
    });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    return res.status(200).json({
      success: true,
      data: stats
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch dashboard stats'
    });
  }
};

const getRoles = async (req, res) => {
  try {
    const roles = await adminService.getRoles();
    return res.status(200).json({
      success: true,
      data: roles
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch roles'
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  activateUser,
  deactivateUser,
  getDashboardStats,
  getRoles
};
