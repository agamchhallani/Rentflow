const Pricelist = require('../models/Pricelist');
const DiscountRule = require('../models/DiscountRule');
const Product = require('../models/Product');
const { calculatePrice, DEFAULT_DURATION_TIERS, SEGMENT_DISCOUNTS } = require('../services/pricingEngine');
const logger = require('../utils/logger');

/**
 * Live Pricing Calculation Preview (For Bento Calculator & Product Configurator)
 */
async function calculatePreview(req, res, next) {
  try {
    const { productId, durationDays = 3, customerSegment = 'Standard', selectedAccessories = [] } = req.body;

    let product = null;
    if (productId && Product.db && Product.db.readyState === 1) {
      if (productId.match(/^[0-9a-fA-F]{24}$/)) {
        product = await Product.findById(productId);
      } else {
        product = await Product.findOne({ sku: productId.toUpperCase() });
      }
    }

    // Default fallback product if not found or demo testing
    if (!product) {
      product = {
        _id: 'prod_preview',
        name: 'Pro Cinema Camera Rig (Sony FX3)',
        category: 'Cinema & Video',
        dailyRate: 3500,
        hourlyRate: 500,
        weeklyRate: 18000,
        monthlyRate: 65000,
        securityDeposit: 5000,
        maintenanceBufferHours: 4
      };
    }

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + Number(durationDays) * 24 * 60 * 60 * 1000);

    const breakdown = await calculatePrice({
      product,
      startDate,
      endDate,
      customerSegment,
      selectedAccessories
    });

    res.json({
      success: true,
      breakdown
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin Overview: Pricelists, duration tiers, and active promotional rules
 */
async function getPricelistsOverview(req, res, next) {
  try {
    let pricelists = [];
    let rules = [];

    if (Pricelist.db && Pricelist.db.readyState === 1) {
      pricelists = await Pricelist.find().sort({ createdAt: -1 });
      rules = await DiscountRule.find().sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      defaultDurationTiers: DEFAULT_DURATION_TIERS,
      segmentBaseDiscounts: SEGMENT_DISCOUNTS,
      pricelists,
      discountRules: rules
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new Customer Segment Pricelist
 */
async function createPricelist(req, res, next) {
  try {
    const { name, segment, discountPercent, validFrom, validTo, durationRules } = req.body;

    const pricelist = await Pricelist.create({
      name,
      segment: segment || 'ALL',
      discountPercent: Number(discountPercent) || 0,
      validFrom: validFrom ? new Date(validFrom) : new Date(),
      validTo: validTo ? new Date(validTo) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      durationRules: durationRules || []
    });

    res.json({
      success: true,
      message: 'Pricelist created successfully.',
      pricelist
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new Promotional Discount Rule
 */
async function createDiscountRule(req, res, next) {
  try {
    const { name, type, value, targetSegment, targetCategory, minDurationDays, startDate, endDate } = req.body;

    const rule = await DiscountRule.create({
      name,
      type: type || 'PERCENTAGE',
      value: Number(value),
      targetSegment: targetSegment || 'ALL',
      targetCategory: targetCategory || 'ALL',
      minDurationDays: Number(minDurationDays) || 1,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
    });

    res.json({
      success: true,
      message: 'Promotional rule created successfully.',
      rule
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  calculatePreview,
  getPricelistsOverview,
  createPricelist,
  createDiscountRule
};
