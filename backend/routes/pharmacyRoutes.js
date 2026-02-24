const express = require('express');
const router = express.Router();
const pharmacyController = require('../controllers/pharmacyController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Orders
router.post('/orders', pharmacyController.createOrder);
router.get('/orders', pharmacyController.getOrders);

// Transfers
router.get('/transfers', pharmacyController.getTransfers);
router.get('/transfers/:id', pharmacyController.getTransferById);
router.post('/transfers/verify-qr', pharmacyController.verifyQRCode);
router.put('/transfers/:id/receive', pharmacyController.receiveTransfer);

// Stock
router.get('/stock', pharmacyController.getStock);

// Sales
router.post('/sales', pharmacyController.createSale);
router.get('/sales', pharmacyController.getSales);

// Lookups
router.get('/distributors', pharmacyController.getDistributors);
router.get('/distributors/with-stock', pharmacyController.getDistributorsWithStock);
router.get('/medicines', pharmacyController.getMedicines);

// History
router.get('/history', pharmacyController.getHistory);

module.exports = router;
