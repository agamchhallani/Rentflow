const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getAdminInventory);
router.get('/calendar', productController.getAdminCalendar);

module.exports = router;

