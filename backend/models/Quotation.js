const mongoose = require('mongoose');

const QuotationItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: { type: String },
  quantity: { type: Number, default: 1, min: 1 },
  durationDays: { type: Number, required: true },
  dailyRate: { type: Number, required: true },
  baseAmount: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  depositAmount: { type: Number, default: 0 },
  lineTotal: { type: Number, required: true },
  accessories: [{
    id: String,
    name: String,
    dailyPrice: Number
  }]
}, { _id: false });

const QuotationSchema = new mongoose.Schema({
  quotationNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  customerDetails: {
    name: { type: String, default: 'Guest Renter' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' }
  },
  items: [QuotationItemSchema],
  subtotal: {
    type: Number,
    required: true
  },
  durationDiscount: {
    type: Number,
    default: 0
  },
  segmentDiscount: {
    type: Number,
    default: 0
  },
  ruleDiscount: {
    type: Number,
    default: 0
  },
  securityDeposit: {
    type: Number,
    required: true,
    default: 0
  },
  totalPayable: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['DRAFT', 'CONFIRMED', 'EXPIRED'],
    default: 'DRAFT',
    index: true
  },
  expiresAt: {
    type: Date,
    index: { expires: '24h' }
  }
}, { timestamps: true });

module.exports = mongoose.models.Quotation || mongoose.model('Quotation', QuotationSchema);
