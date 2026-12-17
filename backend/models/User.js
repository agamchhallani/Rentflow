const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  phone: {
    type: String,
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['CUSTOMER', 'ADMIN', 'STAFF', 'OWNER', 'SELLER'],
    default: 'CUSTOMER',
    index: true
  },
  storefrontName: {
    type: String,
    trim: true,
    default: ''
  },
  createdByOwner: {
    type: String,
    lowercase: true,
    trim: true,
    default: ''
  },
  customerSegment: {
    type: String,
    enum: ['Standard', 'VIP', 'Corporate'],
    default: 'Standard',
    index: true
  },
  passwordHash: {
    type: String
  },
  otpHash: {
    type: String
  },
  otpExpiresAt: {
    type: Date
  },
  otpAttempts: {
    type: Number,
    default: 0
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
