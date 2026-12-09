const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const reportController = require('../controllers/reportController');
const { optionalAuth } = require('../middleware/auth');

router.get('/customer/dashboard', optionalAuth, orderController.getCustomerDashboard);
router.get('/customer/rentals', optionalAuth, orderController.getCustomerDashboard);
router.get('/admin/stats', reportController.getAdminStats);
router.post('/orders/:id/extend', orderController.extendOrder);
router.get('/orders/:id/contract-pdf', orderController.getOrderContract);
router.get('/orders/:id/handover-slip', orderController.getOrderHandoverSlip);

module.exports = router;

