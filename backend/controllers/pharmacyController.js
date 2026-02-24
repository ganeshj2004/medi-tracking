const pharmacyService = require('../services/pharmacyService');

const createOrder = async (req, res) => {
  try {
    const { medicineId, quantity, toUserId } = req.body;
    const userId = req.user.id;
    
    if (!medicineId || !quantity || !toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Medicine ID, quantity, and distributor ID are required'
      });
    }
    
    const orderNumber = `ORD-${Date.now()}-${userId}`;
    const orders = await pharmacyService.createOrder({
      orderNumber,
      medicineId,
      quantity,
      fromUserId: userId,
      toUserId
    });
    
    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: orders
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to create order'
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const { type } = req.query;
    const userId = req.user.id;
    const orders = await pharmacyService.getOrders(userId, type || 'all');
    
    return res.status(200).json({
      success: true,
      data: orders
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch orders'
    });
  }
};

const getTransfers = async (req, res) => {
  try {
    const { type } = req.query;
    const userId = req.user.id;
    const transfers = await pharmacyService.getTransfers(userId, type || 'all');
    
    return res.status(200).json({
      success: true,
      data: transfers
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch transfers'
    });
  }
};

const getTransferById = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await pharmacyService.getTransferById(parseInt(id));
    
    if (!transfer) {
      return res.status(404).json({
        success: false,
        message: 'Transfer not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: transfer
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch transfer'
    });
  }
};

const verifyQRCode = async (req, res) => {
  try {
    const { qrData } = req.body;
    const userId = req.user.id;
    
    if (!qrData) {
      return res.status(400).json({
        success: false,
        message: 'QR code data is required'
      });
    }
    
    const batch = await pharmacyService.verifyQRCode(qrData, userId);
    
    return res.status(200).json({
      success: true,
      message: 'QR code verified successfully',
      data: batch
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'QR code verification failed'
    });
  }
};

const receiveTransfer = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const scannedData = req.body?.scannedData || null;
    const transfer = await pharmacyService.receiveTransfer(parseInt(id, 10), userId, scannedData);
    return res.status(200).json({
      success: true,
      message: 'Transfer received successfully',
      data: transfer
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to receive transfer'
    });
  }
};

const getStock = async (req, res) => {
  try {
    const userId = req.user.id;
    const stock = await pharmacyService.getStock(userId);
    
    return res.status(200).json({
      success: true,
      data: stock
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch stock'
    });
  }
};

const createSale = async (req, res) => {
  try {
    const { batchId, quantity } = req.body;
    const userId = req.user.id;
    
    if (!batchId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Batch ID and quantity are required'
      });
    }
    
    const sales = await pharmacyService.createSale({
      batchId,
      quantity,
      pharmacyId: userId
    });
    
    return res.status(201).json({
      success: true,
      message: 'Sale completed successfully',
      data: sales
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to complete sale'
    });
  }
};

const getSales = async (req, res) => {
  try {
    const userId = req.user.id;
    const sales = await pharmacyService.getSales(userId);
    
    return res.status(200).json({
      success: true,
      data: sales
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch sales'
    });
  }
};

const getDistributors = async (req, res) => {
  try {
    const distributors = await pharmacyService.getDistributors();
    return res.status(200).json({
      success: true,
      data: distributors
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch distributors'
    });
  }
};

const getDistributorsWithStock = async (req, res) => {
  try {
    const { medicineId } = req.query;
    if (!medicineId) {
      return res.status(400).json({
        success: false,
        message: 'Medicine ID is required'
      });
    }
    const distributors = await pharmacyService.getDistributorsWithStock(parseInt(medicineId, 10));
    return res.status(200).json({
      success: true,
      data: distributors
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch distributors'
    });
  }
};

const getMedicines = async (req, res) => {
  try {
    const medicines = await pharmacyService.getMedicines();
    return res.status(200).json({
      success: true,
      data: medicines
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch medicines'
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await pharmacyService.getHistory(req.user.id);
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch history' });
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
  getHistory
};
