const mongoose = require('mongoose');

const DiscountRuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['PERCENTAGE', 'FIXED'],
    required: true
  },
  value: {
    type: Number,
    required: true,
    min: 0
  },
  targetSegment: {
    type: String,
    default: 'ALL',
    index: true
  },
  targetCategory: {
    type: String,
    default: 'ALL',
    index: true
  },
  minDurationDays: {
    type: Number,
    default: 1
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  }
}, { timestamps: true });

module.exports = mongoose.models.DiscountRule || mongoose.model('DiscountRule', DiscountRuleSchema);
