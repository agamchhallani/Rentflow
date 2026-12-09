/**
 * Rentique Master Server Connector
 * Bridges frontend to backend server engine
 */
const path = require('path');
const masterBackendPath = path.resolve(__dirname, '../backend/server.js');

module.exports = require(masterBackendPath);
