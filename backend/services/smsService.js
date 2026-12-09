const https = require('https');
const logger = require('../utils/logger');

/**
 * Format phone number for Fast2SMS (requires 10-digit Indian phone number)
 */
function to10DigitPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

/**
 * Format phone number for Twilio (requires E.164 format, e.g. +91XXXXXXXXXX)
 */
function toE164Phone(phone) {
  const cleaned = phone.trim();
  if (cleaned.startsWith('+')) return cleaned;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}

/**
 * Send SMS OTP via Fast2SMS
 */
function sendFast2SMS(apiKey, phone, otp) {
  return new Promise((resolve) => {
    const targetNumber = to10DigitPhone(phone);
    const postData = JSON.stringify({
      route: 'otp',
      variables_values: otp,
      numbers: targetNumber
    });

    const options = {
      hostname: 'www.fast2sms.com',
      port: 443,
      path: '/dev/bulkV2',
      method: 'POST',
      headers: {
        'authorization': apiKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.return === true || parsed.status_code === 200) {
            logger.info(`📱 Fast2SMS OTP successfully dispatched to ${targetNumber}`);
            resolve({ success: true, provider: 'Fast2SMS', message: 'SMS delivered via Fast2SMS' });
          } else {
            logger.warn(`⚠️ Fast2SMS error: ${parsed.message || body}`);
            resolve({ success: false, provider: 'Fast2SMS', error: parsed.message || body });
          }
        } catch (e) {
          resolve({ success: false, provider: 'Fast2SMS', error: body });
        }
      });
    });

    req.on('error', (err) => {
      logger.error('Fast2SMS Network Error:', err.message);
      resolve({ success: false, provider: 'Fast2SMS', error: err.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ success: false, provider: 'Fast2SMS', error: 'Request Timeout' });
    });

    req.write(postData);
    req.end();
  });
}

/**
 * Send SMS OTP via Twilio REST API
 */
function sendTwilioSMS(accountSid, authToken, fromNumber, phone, otp) {
  return new Promise((resolve) => {
    const targetNumber = toE164Phone(phone);
    const postParams = new URLSearchParams({
      To: targetNumber,
      From: fromNumber,
      Body: `Your Rentique verification code is: ${otp}. Valid for 10 minutes.`
    }).toString();

    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

    const options = {
      hostname: 'api.twilio.com',
      port: 443,
      path: `/2010-04-01/Accounts/${accountSid}/Messages.json`,
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postParams)
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            logger.info(`📱 Twilio SMS OTP dispatched to ${targetNumber} (SID: ${parsed.sid})`);
            resolve({ success: true, provider: 'Twilio', sid: parsed.sid });
          } else {
            logger.warn(`⚠️ Twilio error: ${parsed.message || body}`);
            resolve({ success: false, provider: 'Twilio', error: parsed.message || body });
          }
        } catch (e) {
          resolve({ success: false, provider: 'Twilio', error: body });
        }
      });
    });

    req.on('error', (err) => {
      logger.error('Twilio Network Error:', err.message);
      resolve({ success: false, provider: 'Twilio', error: err.message });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ success: false, provider: 'Twilio', error: 'Request Timeout' });
    });

    req.write(postParams);
    req.end();
  });
}

const { sendMsg91Otp } = require('./msg91');

/**
 * Primary SMS Dispatcher
 */
async function sendOtpSms(phone, otp) {
  const msg91AuthKey = (process.env.MSG91_AUTH_KEY || '').trim();
  const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = (process.env.TWILIO_PHONE_NUMBER || '').trim();

  // 1. Try MSG91 First (Enterprise Delivery)
  if (msg91AuthKey) {
    logger.info(`📲 Attempting MSG91 OTP dispatch to ${phone}...`);
    const res = await sendMsg91Otp(phone, otp);
    if (res.success) return res;
    logger.warn(`⚠️ MSG91 dispatch notice: ${res.error}. Trying next provider.`);
  }

  // 2. Try Fast2SMS
  if (fast2smsKey) {
    logger.info(`📲 Attempting Fast2SMS dispatch to ${phone}...`);
    const res = await sendFast2SMS(fast2smsKey, phone, otp);
    if (res.success) return res;
    
    // If Fast2SMS reported an account verification / KYC notice
    logger.warn(`⚠️ Fast2SMS dispatch notice: ${res.error}. Falling back to preview.`);
    return {
      success: true,
      simulated: true,
      provider: 'Fast2SMS (Pending Account Activation)',
      notice: res.error,
      message: `Fast2SMS API responded: "${res.error}". OTP code is available in verification preview.`
    };
  }

  // 3. Try Twilio
  if (twilioSid && twilioToken && twilioFrom) {
    logger.info(`📲 Attempting Twilio SMS dispatch to ${phone}...`);
    const res = await sendTwilioSMS(twilioSid, twilioToken, twilioFrom, phone, otp);
    if (res.success) return res;
  }

  // Fallback / Simulation
  logger.warn(`⚠️ [SMS SIMULATION] OTP for ${phone}: [${otp}]`);
  return {
    success: true,
    simulated: true,
    provider: 'Simulated',
    message: 'SMS logged to server console (OTP code available in preview)'
  };
}

module.exports = {
  sendOtpSms
};
