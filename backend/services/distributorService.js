const distributorRepository = require('../repositories/distributorRepository');

const createOrder = async (orderData) => {
  try {
    const orderId = await distributorRepository.createOrder(orderData);
    return await distributorRepository.getOrderById(orderId);
  } catch (error) {
    throw error;
  }
};

const getOrders = async (userId, type) => {
  try {
    return await distributorRepository.getOrders(userId, type);
  } catch (error) {
    throw error;
  }
};

const getOrderById = async (orderId) => {
  try {
    return await distributorRepository.getOrderById(orderId);
  } catch (error) {
    throw error;
  }
};

const getTransfers = async (userId, type) => {
  try {
    return await distributorRepository.getTransfers(userId, type);
  } catch (error) {
    throw error;
  }
};

const getPharmacyOrders = async (distributorId) => {
  try {
    return await distributorRepository.getPharmacyOrders(distributorId);
  } catch (error) {
    throw error;
  }
};

const dispatchPharmacyOrder = async (orderId, distributorId) => {
  try {
    return await distributorRepository.dispatchPharmacyOrder(orderId, distributorId);
  } catch (error) {
    throw error;
  }
};

const getTransferById = async (transferId) => {
  try {
    return await distributorRepository.getTransferById(transferId);
  } catch (error) {
    throw error;
  }
};

const verifyQRCode = async (qrData, userId) => {
  try {
    const batch = await distributorRepository.verifyQRCode(qrData, userId);
    
    if (!batch) {
      throw new Error('Invalid QR code or batch not found');
    }
    
    if (batch.transfer_status !== 'IN_TRANSIT') {
      throw new Error('This batch is not in transit to you');
    }
    
    return batch;
  } catch (error) {
    throw error;
  }
};

const compareQrPayloadWithTransfer = (scanned, transfer) => {
  const keys = ['transfer_number', 'order_number', 'medicine_name', 'batch_number', 'quantity', 'from_user_id', 'to_user_id'];
  const formatDate = (d) => (d ? new Date(d).toISOString().split('T')[0] : '');
  for (const key of keys) {
    if (String(scanned[key] || '') !== String(transfer[key] || '')) return false;
  }
  if (formatDate(scanned.manufacturing_date) !== formatDate(transfer.manufacturing_date)) return false;
  if (formatDate(scanned.expiry_date) !== formatDate(transfer.expiry_date)) return false;
  return true;
};

const receiveTransfer = async (transferId, userId, scannedData) => {
  try {
    const transfer = await distributorRepository.getTransferById(transferId);
    if (!transfer) throw new Error('Transfer not found');
    if (transfer.to_user_id !== userId) throw new Error('Unauthorized');
    if (transfer.status !== 'IN_TRANSIT') throw new Error('Transfer is not in transit');

    if (scannedData) {
      let scanned;
      try {
        scanned = typeof scannedData === 'string' ? JSON.parse(scannedData) : scannedData;
      } catch {
        throw new Error('Invalid QR code data. QR code mismatch. You may raise a complaint.');
      }
      const expected = transfer.transfer_qr_payload ? JSON.parse(transfer.transfer_qr_payload) : null;
      if (!expected || !compareQrPayloadWithTransfer(scanned, { ...transfer, ...expected })) {
        throw new Error('QR code mismatch. You may raise a complaint.');
      }
    }

    await distributorRepository.updateTransferStatus(transferId, 'RECEIVED', userId);
    return await distributorRepository.getTransferById(transferId);
  } catch (error) {
    throw error;
  }
};

const getStock = async (userId) => {
  try {
    return await distributorRepository.getStock(userId);
  } catch (error) {
    throw error;
  }
};

const createTransfer = async (transferData) => {
  try {
    const transferId = await distributorRepository.createTransfer(transferData);
    return await distributorRepository.getTransferById(transferId);
  } catch (error) {
    throw error;
  }
};

const getManufacturers = async () => {
  try {
    return await distributorRepository.getManufacturers();
  } catch (error) {
    throw error;
  }
};

const getManufacturersWithStock = async (medicineId) => {
  try {
    return await distributorRepository.getManufacturersWithStock(medicineId);
  } catch (error) {
    throw error;
  }
};

const getMedicines = async () => {
  try {
    return await distributorRepository.getMedicines();
  } catch (error) {
    throw error;
  }
};

const getPharmacies = async () => {
  try {
    return await distributorRepository.getPharmacies();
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
  receiveTransfer,
  getStock,
  createTransfer,
  getManufacturers,
  getManufacturersWithStock,
  getMedicines,
  getPharmacies,
  getPharmacyOrders,
  dispatchPharmacyOrder,
  getHistory: (userId) => distributorRepository.getHistory(userId)
};
