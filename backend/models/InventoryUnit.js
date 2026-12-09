const mongoose = require('mongoose');

const InventoryUnitSchema = new mongoose.Schema({
  unitId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['AVAILABLE', 'RESERVED', 'WITH_CUSTOMER', 'MAINTENANCE', 'OVERDUE'],
    default: 'AVAILABLE',
    index: true
  },
  conditionGrade: {
    type: String,
    enum: ['MINT', 'GOOD', 'FAIR', 'DAMAGED'],
    default: 'MINT'
  },
  maintenanceStatus: {
    type: String,
    default: 'Certified & Clean'
  },
  location: {
    type: String,
    default: 'Depot Central Bay 1'
  },
  currentOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null,
    index: true
  }
}, { timestamps: true });

module.exports = mongoose.models.InventoryUnit || mongoose.model('InventoryUnit', InventoryUnitSchema);
