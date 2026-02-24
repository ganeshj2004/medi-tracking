const pharmacyRepository = require('../repositories/pharmacyRepository');

const createOrder = async (orderData) => {
  try {
    const orderId = await pharmacyRepository.createOrder(orderData);
    return await pharmacyRepository.getOrders(orderData.fromUserId, 'sent');
  } catch (error) {
    throw error;
  }
};

const getOrders = async (userId, type) => {
  try {
    return await pharmacyRepository.getOrders(userId, type);
  } catch (error) {
    throw error;
  }
};

const getTransfers = async (userId, type) => {
  try {
    return await pharmacyRepository.getTransfers(userId, type);
  } catch (error) {
    throw error;
  }
};

const getTransferById = async (transferId) => {
  try {
    return await pharmacyRepository.getTransferById(transferId);
  } catch (error) {
    throw error;
  }
};

const verifyQRCode = async (qrData, userId) => {
  try {
    const batch = await pharmacyRepository.verifyQRCode(qrData, userId);
    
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
    const transfer = await pharmacyRepository.getTransferById(transferId);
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

    await pharmacyRepository.updateTransferStatus(transferId, 'RECEIVED', userId);
    return await pharmacyRepository.getTransferById(transferId);
  } catch (error) {
    throw error;
  }
};

const getStock = async (userId) => {
  try {
    return await pharmacyRepository.getStock(userId);
  } catch (error) {
    throw error;
  }
};

const createSale = async (saleData) => {
  try {
    const saleId = await pharmacyRepository.createSale(saleData);
    return await pharmacyRepository.getSales(saleData.pharmacyId);
  } catch (error) {
    throw error;
  }
};

const getSales = async (userId) => {
  try {
    return await pharmacyRepository.getSales(userId);
  } catch (error) {
    throw error;
  }
};

const getDistributors = async () => {
  try {
    return await pharmacyRepository.getDistributors();
  } catch (error) {
    throw error;
  }
};

const getDistributorsWithStock = async (medicineId) => {
  try {
    return await pharmacyRepository.getDistributorsWithStock(medicineId);
  } catch (error) {
    throw error;
  }
};

const getMedicines = async () => {
  try {
    return await pharmacyRepository.getMedicines();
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
  receiveTransfer,
  getStock,
  createSale,
  getSales,
  getDistributors,
  getDistributorsWithStock,
  getMedicines,
  getHistory: (userId) => pharmacyRepository.getHistory(userId)
};
