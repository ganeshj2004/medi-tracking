const manufacturerService = require('../services/manufacturerService');

const registerMedicine = async (req, res) => {
  try {
    const { name, description } = req.body;
    const manufacturerId = req.user.id;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Medicine name is required' });
    }
    const medicine = await manufacturerService.registerMedicine({ name, description, manufacturerId });
    return res.status(201).json({ success: true, message: 'Medicine registered', data: medicine });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to register medicine' });
  }
};

const getMedicines = async (req, res) => {
  try {
    const medicines = await manufacturerService.getMedicines(req.user.id);
    return res.status(200).json({ success: true, data: medicines });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch medicines' });
  }
};

const createBatch = async (req, res) => {
  try {
    const { medicineId, batchNumber, manufacturingDate, expiryDate, quantity } = req.body;
    const manufacturerId = req.user.id;
    if (!medicineId || !batchNumber || !manufacturingDate || !expiryDate || !quantity) {
      return res.status(400).json({ success: false, message: 'All batch fields are required' });
    }
    const batch = await manufacturerService.createBatch({
      medicineId,
      batchNumber,
      manufacturingDate,
      expiryDate,
      quantity: parseInt(quantity, 10),
      manufacturerId
    });
    return res.status(201).json({ success: true, message: 'Batch created with QR', data: batch });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to create batch' });
  }
};

const getBatches = async (req, res) => {
  try {
    const batches = await manufacturerService.getBatches(req.user.id);
    return res.status(200).json({ success: true, data: batches });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch batches' });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await manufacturerService.getOrders(req.user.id);
    return res.status(200).json({ success: true, data: orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch orders' });
  }
};

const dispatchOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { batchId } = req.body;
    if (!batchId) {
      return res.status(400).json({ success: false, message: 'Batch ID is required' });
    }
    const order = await manufacturerService.dispatchOrder(parseInt(id, 10), parseInt(batchId, 10), req.user.id);
    return res.status(200).json({ success: true, message: 'Order dispatched', data: order });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message || 'Failed to dispatch order' });
  }
};

const getHistory = async (req, res) => {
  try {
    const history = await manufacturerService.getHistory(req.user.id);
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Failed to fetch history' });
  }
};

module.exports = {
  registerMedicine,
  getMedicines,
  createBatch,
  getBatches,
  getOrders,
  dispatchOrder,
  getHistory
};
