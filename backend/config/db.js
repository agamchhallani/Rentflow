const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const logger = require('../utils/logger');

// Load environment variables with fallback priority:
// 1. ../../../API_KEYS_VAULT/.env
// 2. ../../rentflow-secrets/.env
// 3. ../.env
dotenv.config({ path: path.resolve(__dirname, '../../../API_KEYS_VAULT/.env') });
dotenv.config({ path: path.resolve(__dirname, '../../rentflow-secrets/.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Disable command buffering so queries fail immediately or check connection rather than hanging 10s
mongoose.set('bufferCommands', false);

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    logger.warn('⚠️ MONGODB_URI is not defined in rentflow-secrets/.env or rentflow-backend/.env.');
    logger.warn('👉 To connect live MongoDB Atlas: Add your connection string to rentflow-secrets/.env');
    logger.warn('ℹ️ Running in memory / mock fallback state for endpoints where applicable.');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    });

    isConnected = true;
    logger.info(`✅ MongoDB Atlas Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return true;
  } catch (error) {
    logger.error('❌ MongoDB Atlas Connection Error:', error.message);
    logger.warn('👉 Check your Atlas IP Whitelist (allow 0.0.0.0/0) and credentials in rentflow-secrets/.env');
    return false;
  }
}

function getIsConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  getIsConnected
};
