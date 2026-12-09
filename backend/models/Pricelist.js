const mongoose = require('mongoose');

const DurationRuleSchema = new mongoose.Schema({
  minDays: { type: Number, required: true },
  maxDays: { type: Number, required: true },
  discountPercent: { type: Number, required: true, min: 0, max: 100 },
  label: { type: String, required: true }
}, { _id: false });

const PricelistSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  segment: {
    type: String,
    enum: ['Standard', 'VIP', 'Corporate', 'ALL'],
    default: 'ALL',
    index: true
  },
  discountPercent: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  validFrom: {
    type: Date,
    required: true
  },
  validTo: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  durationRules: [DurationRuleSchema]
}, { timestamps: true });

module.exports = mongoose.models.Pricelist || mongoose.model('Pricelist', PricelistSchema);
