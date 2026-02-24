const distributorService = require('../services/distributorService');

const createOrder = async (req, res) => {
  try {
    const { medicineId, quantity, toUserId } = req.body;
    const userId = req.user.id;
    
    if (!medicineId || !quantity || !toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Medicine ID, quantity, and manufacturer ID are required'
      });
    }
    
    const orderNumber = `ORD-${Date.now()}-${userId}`;
    const order = await distributorService.createOrder({
      orderNumber,
      medicineId,
      quantity,
      fromUserId: userId,
      toUserId
    });
    
    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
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
    const orders = await distributorService.getOrders(userId, type || 'all');
    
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

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await distributorService.getOrderById(parseInt(id));
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch order'
    });
  }
};

const getTransfers = async (req, res) => {
  try {
    const { type } = req.query;
    const userId = req.user.id;
    const transfers = await distributorService.getTransfers(userId, type || 'all');
    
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

const getPharmacyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await distributorService.getPharmacyOrders(userId);
    
    return res.status(200).json({
      success: true,
      data: orders
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch pharmacy orders'
    });
  }
};

const dispatchPharmacyOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const order = await distributorService.dispatchPharmacyOrder(parseInt(id, 10), userId);
    
    return res.status(200).json({
      success: true,
      message: 'Pharmacy order dispatched',
      data: order
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Failed to dispatch pharmacy order'
    });
  }
};

const getTransferById = async (req, res) => {
  try {
    const { id } = req.params;
    const transfer = await distributorService.getTransferById(parseInt(id));
    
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
    
    const batch = await distributorService.verifyQRCode(qrData, userId);
    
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
    const transfer = await distributorService.receiveTransfer(parseInt(id, 10), userId, scannedData);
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
    const stock = await distributorService.getStock(userId);
    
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

const createTransfer = async (req, res) => {
  try {
    const { batchId, quantity, toUserId } = req.body;
    const userId = req.user.id;
    
    if (!batchId || !quantity || !toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Batch ID, quantity, and pharmacy ID are required'
      });
    }
    
    const transferNumber = `TRF-${Date.now()}-${userId}`;
    const transfer = await distributorService.createTransfer({
      transferNumber,
      batchId,
      quantity,
      fromUserId: userId,
      toUserId
    });
    
    return res.status(201).json({
      success: true,
      message: 'Transfer created successfully',
      data: transfer
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to create transfer'
    });
  }
};

const getManufacturers = async (req, res) => {
  try {
    const manufacturers = await distributorService.getManufacturers();
    return res.status(200).json({
      success: true,
      data: manufacturers
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch manufacturers'
    });
  }
};

const getManufacturersWithStock = async (req, res) => {
  try {
    const { medicineId } = req.query;
    if (!medicineId) {
      return res.status(400).json({
        success: false,
        message: 'Medicine ID is required'
      });
    }
    const manufacturers = await distributorService.getManufacturersWithStock(parseInt(medicineId, 10));
    return res.status(200).json({
      success: true,
      data: manufacturers
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch manufacturers'
    });
  }
};

const getMedicines = async (req, res) => {
  try {
    const medicines = await distributorService.getMedicines();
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

const getPharmacies = async (req, res) => {
  try {
    const pharmacies = await distributorService.getPharmacies();
    return res.status(200).json({
      success: true,
      data: pharmacies
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to fetch pharmacies'
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await distributorService.getHistory(req.user.id);
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch history' });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  getTransfers,
  getPharmacyOrders,
  dispatchPharmacyOrder,
  getTransferById,
  verifyQRCode,
  receiveTransfer,
  getStock,
  createTransfer,
  getManufacturers,
  getManufacturersWithStock,
  getMedicines,
  getPharmacies,
  getHistory
};
