const axios = require('axios');
const logger = require('../utils/logger');

const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY || '';
const MSG91_OTP_URL = 'https://control.msg91.com/api/v5/otp';

/**
 * Format phone number to countryCode + 10 digits (e.g. 919876543210)
 */
function formatMobileNumber(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) {
    return '91' + digits;
  }
  return digits;
}

/**
 * Send an OTP to mobile using MSG91 OTP API
 * @param {string} phone - Mobile number
 * @param {string} otp - 6-digit OTP code
 * @param {string} [templateId] - Optional MSG91 Template ID
 */
async function sendMsg91Otp(phone, otp, templateId) {
  const mobile = formatMobileNumber(phone);
  const authKey = process.env.MSG91_AUTH_KEY || MSG91_AUTH_KEY;

  try {
    const payload = {
      mobile,
      otp
    };

    if (templateId || process.env.MSG91_TEMPLATE_ID) {
      payload.template_id = templateId || process.env.MSG91_TEMPLATE_ID;
    }

    const response = await axios.post(MSG91_OTP_URL, payload, {
      headers: {
        'authkey': authKey,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    if (response.data && (response.data.type === 'success' || response.data.request_id)) {
      logger.info(`📱 [MSG91] OTP dispatched to ${mobile} (Request ID: ${response.data.request_id})`);
      return {
        success: true,
        provider: 'MSG91',
        requestId: response.data.request_id,
        message: 'OTP delivered via MSG91'
      };
    }

    logger.warn(`⚠️ [MSG91] Unexpected response: ${JSON.stringify(response.data)}`);
    return {
      success: false,
      provider: 'MSG91',
      error: response.data?.message || 'Failed to dispatch via MSG91'
    };
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.response?.data?.msg || error.message;
    logger.error(`❌ [MSG91] Error sending OTP to ${mobile}:`, errorMsg);
    return {
      success: false,
      provider: 'MSG91',
      error: errorMsg
    };
  }
}

/**
 * Verify OTP with MSG91 verify endpoint
 * @param {string} phone - Mobile number
 * @param {string} otp - Entered OTP code
 */
async function verifyMsg91Otp(phone, otp) {
  const mobile = formatMobileNumber(phone);
  const authKey = process.env.MSG91_AUTH_KEY || MSG91_AUTH_KEY;

  try {
    const response = await axios.get(`${MSG91_OTP_URL}/verify`, {
      params: {
        mobile,
        otp
      },
      headers: {
        'authkey': authKey
      },
      timeout: 10000
    });

    if (response.data && response.data.type === 'success') {
      logger.info(`✅ [MSG91] OTP verified successfully for ${mobile}`);
      return {
        success: true,
        verified: true,
        message: response.data.message || 'OTP verified'
      };
    }

    return {
      success: false,
      verified: false,
      error: response.data?.message || 'Invalid OTP'
    };
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.response?.data?.msg || error.message;
    logger.warn(`⚠️ [MSG91] OTP verification failed for ${mobile}:`, errorMsg);
    return {
      success: false,
      verified: false,
      error: errorMsg
    };
  }
}

/**
 * Retry / Resend OTP using MSG91
 * @param {string} phone - Mobile number
 * @param {string} [retryType='text'] - 'text' or 'voice'
 */
async function retryMsg91Otp(phone, retryType = 'text') {
  const mobile = formatMobileNumber(phone);
  const authKey = process.env.MSG91_AUTH_KEY || MSG91_AUTH_KEY;

  try {
    const response = await axios.get(`${MSG91_OTP_URL}/retry`, {
      params: {
        mobile,
        retrytype: retryType
      },
      headers: {
        'authkey': authKey
      },
      timeout: 10000
    });

    return {
      success: response.data?.type === 'success',
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.message || error.message
    };
  }
}

module.exports = {
  sendMsg91Otp,
  verifyMsg91Otp,
  retryMsg91Otp,
  formatMobileNumber
};
