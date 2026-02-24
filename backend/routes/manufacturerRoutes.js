const express = require('express');
const router = express.Router();
const manufacturerController = require('../controllers/manufacturerController');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

router.use(authenticate);
router.use(checkRole('manufacturer'));

router.post('/medicines', manufacturerController.registerMedicine);
router.get('/medicines', manufacturerController.getMedicines);
router.post('/batches', manufacturerController.createBatch);
router.get('/batches', manufacturerController.getBatches);
router.get('/orders', manufacturerController.getOrders);
router.put('/orders/:id/dispatch', manufacturerController.dispatchOrder);
router.get('/history', manufacturerController.getHistory);

module.exports = router;
