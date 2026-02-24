const express = require('express');
const router = express.Router();
const distributorController = require('../controllers/distributorController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Orders
router.post('/orders', distributorController.createOrder);
router.get('/orders', distributorController.getOrders);
router.get('/orders/:id', distributorController.getOrderById);

// Transfers
router.get('/transfers', distributorController.getTransfers);
router.get('/transfers/:id', distributorController.getTransferById);
router.post('/transfers/verify-qr', distributorController.verifyQRCode);
router.put('/transfers/:id/receive', distributorController.receiveTransfer);
router.post('/transfers', distributorController.createTransfer);

// Pharmacy orders (for distributor)
router.get('/pharmacy-orders', distributorController.getPharmacyOrders);
router.put('/pharmacy-orders/:id/dispatch', distributorController.dispatchPharmacyOrder);

// Stock
router.get('/stock', distributorController.getStock);

// History
router.get('/history', distributorController.getHistory);

// Lookups
router.get('/manufacturers', distributorController.getManufacturers);
router.get('/manufacturers/with-stock', distributorController.getManufacturersWithStock);
router.get('/medicines', distributorController.getMedicines);
router.get('/pharmacies', distributorController.getPharmacies);

module.exports = router;
