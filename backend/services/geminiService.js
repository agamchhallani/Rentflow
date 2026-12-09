const { generativeModel, hasGeminiKey } = require('../config/gemini');
const Product = require('../models/Product');
const logger = require('../utils/logger');

const DEFAULT_FLEET = [
  { id: 'prod-1', sku: 'CAM-FX3-001', name: 'Pro Cinema Camera Rig (Sony FX3)', category: 'Cinema & Video', dailyRate: 3500 },
  { id: 'prod-2', sku: 'GLAMP-YURT-002', name: 'Luxury 4-Person Glamping Canvas Yurt', category: 'Glamping & Outdoors', dailyRate: 4800 },
  { id: 'prod-3', sku: 'CAMP-FEAST-003', name: 'Campfire Artisan Cast Iron Cooking Kit', category: 'Glamping & Outdoors', dailyRate: 2200 },
  { id: 'prod-4', sku: 'SND-L1PRO-004', name: 'Bose L1 Pro32 Portable Line Array System', category: 'Audio & Acoustics', dailyRate: 4200 },
  { id: 'prod-5', sku: 'LGT-DMX-006', name: 'DMX Party & Concert Lighting Rig', category: 'Party & Lighting', dailyRate: 3200 },
  { id: 'prod-6', sku: 'WTR-CANOE-005', name: 'Twin Cedar Strip Touring Canoes', category: 'Watercraft & Adventure', dailyRate: 5200 }
];

/**
 * Intelligent fallback heuristic bundle builder when Gemini API key is absent or offline
 */
function buildFallbackBasket(prompt, targetBudget = 15000, durationDays = 2, products = []) {
  const catalog = (products && products.length > 0) ? products : DEFAULT_FLEET;
  const lower = (prompt || '').toLowerCase();
  const selectedItems = [];
  let currentCost = 0;

  // Keyword to product matches
  const keywordMatches = [
    { words: ['party', 'birthday', 'event', 'music', 'dj'], cat: 'Audio & Acoustics', sku: 'SND-L1PRO-004' },
    { words: ['party', 'light', 'laser', 'lighting', 'dance'], cat: 'Party & Lighting', sku: 'LGT-DMX-006' },
    { words: ['video', 'film', 'shoot', 'camera', 'photo'], cat: 'Cinema & Video', sku: 'CAM-FX3-001' },
    { words: ['camp', 'tent', 'outdoor', 'hike', 'nature'], cat: 'Glamping & Outdoors', sku: 'GLAMP-YURT-002' },
    { words: ['cooking', 'bbq', 'food', 'grill', 'feast'], cat: 'Glamping & Outdoors', sku: 'CAMP-FEAST-003' },
    { words: ['boat', 'kayak', 'canoe', 'lake', 'water'], cat: 'Watercraft & Adventure', sku: 'WTR-CANOE-005' }
  ];

  for (const match of keywordMatches) {
    if (match.words.some(w => lower.includes(w))) {
      const prod = catalog.find(p => p.sku === match.sku || p.category === match.cat);
      if (prod && !selectedItems.some(i => i.productId === String(prod._id || prod.id))) {
        const lineTotal = (prod.dailyRate || 1000) * durationDays;
        if (currentCost + lineTotal <= targetBudget * 1.25) {
          selectedItems.push({
            productId: String(prod._id || prod.id),
            productName: prod.name,
            sku: prod.sku,
            dailyRate: prod.dailyRate,
            quantity: 1,
            days: durationDays,
            lineTotal,
            reason: `Matches event requirement: "${match.words[0]}"`
          });
          currentCost += lineTotal;
        }
      }
    }
  }

  // If no items matched, pick top 2 available catalog products within budget
  if (selectedItems.length === 0 && products.length > 0) {
    for (const prod of products.slice(0, 2)) {
      const lineTotal = (prod.dailyRate || 1000) * durationDays;
      selectedItems.push({
        productId: String(prod._id || prod.id),
        productName: prod.name,
        sku: prod.sku,
        dailyRate: prod.dailyRate,
        quantity: 1,
        days: durationDays,
        lineTotal,
        reason: 'Recommended core essentials for your booking.'
      });
      currentCost += lineTotal;
    }
  }

  return {
    source: 'intelligent_heuristic_engine',
    prompt,
    targetBudget,
    durationDays,
    items: selectedItems,
    estimatedSubtotal: currentCost,
    budgetVariance: currentCost - targetBudget,
    rationale: `Assembled ${selectedItems.length} complementary equipment lines optimized for a ${durationDays}-day schedule under ₹${targetBudget.toLocaleString('en-IN')}.`
  };
}

/**
 * AI Rental Basket Builder using Google Gemini 1.5 Flash with live catalog grounding
 */
async function buildBasketWithAI({ prompt, targetBudget = 15000, durationDays = 2 }) {
  // Fetch active products for catalog grounding
  let products = [];
  try {
    if (Product.db && Product.db.readyState === 1) {
      products = await Product.find({ isRentable: true }).limit(20);
    }
  } catch (e) {
    logger.warn('Could not query products for AI grounding:', e.message);
  }

  if (!hasGeminiKey() || !generativeModel) {
    return buildFallbackBasket(prompt, targetBudget, durationDays, products);
  }

  try {
    const catalogContext = products.map(p => ({
      id: String(p._id),
      sku: p.sku,
      name: p.name,
      category: p.category,
      dailyRate: p.dailyRate,
      securityDeposit: p.securityDeposit,
      stockCount: p.stockCount
    }));

    const systemPrompt = `
You are the AI Equipment Concierge for RentFlow Luxe.
A customer has requested gear for their event or project with the prompt: "${prompt}".
Budget: ₹${targetBudget} INR.
Rental Duration: ${durationDays} days.

AVAILABLE LIVE CATALOG (You MUST select ONLY from this list):
${JSON.stringify(catalogContext, null, 2)}

INSTRUCTIONS:
1. Select complementary equipment items that fit the customer's scenario without exceeding the budget.
2. Return ONLY a valid JSON object matching this schema (no markdown fences, no explanatory pre-amble):
{
  "items": [
    {
      "productId": "id from catalog",
      "productName": "name from catalog",
      "sku": "sku from catalog",
      "dailyRate": number,
      "quantity": 1,
      "days": ${durationDays},
      "lineTotal": number,
      "reason": "short explanation why this item is recommended"
    }
  ],
  "estimatedSubtotal": number,
  "budgetVariance": number,
  "rationale": "2-3 sentence overview explaining how this bundle accomplishes their goal within budget."
}
`;

    const result = await generativeModel.generateContent(systemPrompt);
    const responseText = result.response.text().trim();
    
    // Clean potential markdown wrap
    const cleanedJson = responseText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    const parsed = JSON.parse(cleanedJson);

    return {
      source: 'gemini-1.5-flash',
      prompt,
      targetBudget,
      durationDays,
      ...parsed
    };
  } catch (err) {
    logger.warn('Gemini Basket Builder error, falling back to heuristics:', err.message);
    return buildFallbackBasket(prompt, targetBudget, durationDays, products);
  }
}

/**
 * Conversational AI Assistant grounded on catalog inventory
 */
async function chatWithAssistant(userMessage, conversationHistory = []) {
  let products = [];
  try {
    if (Product.db && Product.db.readyState === 1) {
      products = await Product.find({ isRentable: true }).select('name category dailyRate securityDeposit maintenanceBufferHours specifications').limit(15);
    }
  } catch (e) {}

  if (!hasGeminiKey() || !generativeModel) {
    return {
      reply: `I can help you select from our fleet of cinema rigs, luxury glamping gear, and adventure equipment! For instance, our Sony FX3 Cinema Rig is ₹3,500/day, and our Canvas Yurt is ₹4,800/day with a 4-hour turnaround maintenance buffer. Feel free to use the AI Basket Builder for automated packages!`,
      source: 'offline_knowledge_base'
    };
  }

  try {
    const prompt = `
You are RentFlow's concierge. Answer the user question accurately and concisely.
RentFlow Policies:
- Rates: Hourly, Daily, Weekly (saver tier 18% off), Monthly (25% off).
- Security deposits are fully refundable and held in escrow.
- Mandatory 4-hour turnaround buffer after every rental for maintenance and inspection.
- Late returns accrue 15% daily fee.

Catalog Preview:
${JSON.stringify(products, null, 2)}

User Question: "${userMessage}"
`;

    const result = await generativeModel.generateContent(prompt);
    return {
      reply: result.response.text().trim(),
      source: 'gemini-1.5-flash'
    };
  } catch (err) {
    logger.warn('Gemini chat error:', err.message);
    return {
      reply: 'RentFlow offers premium cinema cameras, glamping kits, and watercraft with automated 4-hour maintenance buffers and duration savings. How can I assist your booking today?',
      source: 'heuristic_fallback'
    };
  }
}

module.exports = {
  buildBasketWithAI,
  chatWithAssistant,
  buildFallbackBasket
};
