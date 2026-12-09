const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    index: true
  },
  gateway: {
    type: String,
    default: 'YOUPI_PG'
  },
  gatewayOrderId: {
    type: String,
    index: true
  },
  gatewayPaymentId: {
    type: String,
    sparse: true,
    index: true
  },
  gatewaySignature: {
    type: String
  },
  amount: {
    type: Number,
    required: true
  },
  amountInPaise: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'INR'
  },
  paymentType: {
    type: String,
    enum: ['FULL_UPFRONT', 'DEPOSIT', 'BALANCE_AT_PICKUP', 'LATE_FEE_SETTLEMENT'],
    required: true
  },
  status: {
    type: String,
    enum: ['CREATED', 'CAPTURED', 'FAILED', 'REFUNDED'],
    default: 'CREATED',
    index: true
  },
  idempotencyKey: {
    type: String,
    sparse: true,
    index: true
  }
}, { timestamps: true });

module.exports = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
