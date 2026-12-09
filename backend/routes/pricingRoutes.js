const express = require('express');
const router = express.Router();
const pricingController = require('../controllers/pricingController');

router.post('/pricing/calculate', pricingController.calculatePreview);
router.post('/admin/pricing/calculate-preview', pricingController.calculatePreview);
router.get('/admin/pricelists/overview', pricingController.getPricelistsOverview);
router.post('/admin/pricelists', pricingController.createPricelist);
router.post('/admin/rules', pricingController.createDiscountRule);

module.exports = router;

