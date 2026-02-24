const bcrypt = require('bcryptjs');
const adminRepository = require('../repositories/adminRepository');

const getAllUsers = async (roleId = null) => {
  try {
    return await adminRepository.getAllUsers(roleId);
  } catch (error) {
    throw error;
  }
};

const getUserById = async (userId) => {
  try {
    return await adminRepository.getUserById(userId);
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
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userId = await adminRepository.createUser({
      username,
      email,
      password: hashedPassword,
      roleId,
      pharmacyName: pharmacyName || null,
      pharmacyId: pharmacyId || null,
      licenceNo: licenceNo || null,
      address: address || null,
      district: district || null,
      state: state || null,
      pincode: pincode || null,
      branchName: branchName || null,
      branchId: branchId || null,
      serviceName: serviceName || null,
      serviceId: serviceId || null
    });
    
    return await adminRepository.getUserById(userId);
  } catch (error) {
    throw error;
  }
};

const activateUser = async (userId) => {
  try {
    await adminRepository.updateUserStatus(userId, true);
    return await adminRepository.getUserById(userId);
  } catch (error) {
    throw error;
  }
};

const deactivateUser = async (userId) => {
  try {
    await adminRepository.updateUserStatus(userId, false);
    return await adminRepository.getUserById(userId);
  } catch (error) {
    throw error;
  }
};

const getDashboardStats = async () => {
  try {
    return await adminRepository.getDashboardStats();
  } catch (error) {
    throw error;
  }
};

const getRoles = async () => {
  try {
    return await adminRepository.getRoles();
  } catch (error) {
    throw error;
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
