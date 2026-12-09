const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

const apiKey = process.env.GEMINI_API_KEY;
const rawModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const modelName = rawModel.includes('3.5') ? 'gemini-1.5-flash' : rawModel;

let geminiClient = null;
let generativeModel = null;

if (apiKey && !apiKey.includes('YourGemini')) {
  try {
    geminiClient = new GoogleGenerativeAI(apiKey);
    generativeModel = geminiClient.getGenerativeModel({ model: modelName });
    logger.info(`✅ Google Gemini Client initialized with model: ${modelName}`);
  } catch (err) {
    logger.warn('⚠️ Gemini Client initialization failed:', err.message);
  }
} else {
  logger.warn('⚠️ GEMINI_API_KEY not set in rentflow-secrets/.env.');
  logger.warn('👉 AI Assistant & Basket Builder will utilize built-in intelligent rule heuristics.');
}

module.exports = {
  geminiClient,
  generativeModel,
  hasGeminiKey: () => Boolean(apiKey && !apiKey.includes('YourGemini'))
};
