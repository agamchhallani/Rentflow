const mongoose = require('mongoose');

const SystemSettingSchema = new mongoose.Schema({
  notificationLeadTimeDays: {
    type: Number,
    default: 2
  },
  maintenanceBufferHours: {
    type: Number,
    default: 4
  },
  defaultLateFeePercentDaily: {
    type: Number,
    default: 15
  },
  activeCurrency: {
    type: String,
    default: 'INR (₹)'
  }
}, { timestamps: true });

module.exports = mongoose.models.SystemSetting || mongoose.model('SystemSetting', SystemSettingSchema);
