const { SEED_PRODUCTS } = require('../seed/seedData');

/**
 * Shared live in-memory order & inventory state store.
 * Ensures purchases immediately reflect in Owner Portal, Operations Kanban,
 * Inventory Gantt Calendar, Reports, and Customer Rentals even without MongoDB.
 */
const liveOrders = [];
const unitStatusOverrides = new Map();

function buildDefaultSeedUnits() {
  const units = [];
  (SEED_PRODUCTS || []).forEach((p, idx) => {
    const baseId = String(p.id || idx + 1);
    const total = Number(p.stockCount || 3);
    const prefix = p.sku ? p.sku.split('-').slice(0, 2).join('-') : `UNIT-${baseId}`;
    for (let u = 1; u <= Math.min(total, 4); u++) {
      const unitId = `${prefix}-U${u}`;
      units.push({
        unitId,
        serialNumber: `SN-${prefix}-${100 + u}`,
        productId: baseId,
        productName: p.name,
        category: p.category,
        dailyRate: Number(p.dailyRate || 3500),
        status: unitStatusOverrides.get(unitId) || 'AVAILABLE',
        conditionGrade: 'MINT',
        location: 'Depot Central Bay 1'
      });
    }
  });
  return units;
}

function recordConfirmedOrder({
  orderNumber,
  quotation,
  paymentOption,
  gatewayOrderId,
  gatewayPaymentId,
  customerDetails,
  items,
  pricing,
  contractSignatureDataUrl
}) {
  const nowIso = new Date().toISOString();
  const primaryItem = (items && items[0]) || {};
  const startDate = quotation?.startDate ? new Date(quotation.startDate).toISOString() : nowIso;
  const endDate = quotation?.endDate ? new Date(quotation.endDate).toISOString() : new Date(Date.now() + 3 * 86400000).toISOString();
  const bufferEndDate = new Date(new Date(endDate).getTime() + 4 * 3600000).toISOString();

  (items || []).forEach((it) => {
    if (it.unitId) {
      unitStatusOverrides.set(String(it.unitId), 'RESERVED');
    }
  });

  const record = {
    _id: orderNumber,
    id: orderNumber,
    orderNumber,
    status: 'RESERVED',
    operationalStage: 'RESERVED',
    customerDetails: {
      name: customerDetails?.name || 'Renter',
      email: (customerDetails?.email || 'customer@rentflow.io').toLowerCase(),
      phone: customerDetails?.phone || ''
    },
    customerName: customerDetails?.name || 'Renter',
    customerEmail: (customerDetails?.email || 'customer@rentflow.io').toLowerCase(),
    items: (items || []).map((it) => ({
      productId: String(it.productId || '1'),
      productName: it.productName || primaryItem.productName || 'Equipment Asset',
      unitId: it.unitId || 'UNIT-FX3-U1',
      serialNumber: it.serialNumber || 'SN-FX3-101',
      quantity: it.quantity || 1
    })),
    productName: primaryItem.productName || 'Equipment Asset',
    quantity: (items || []).reduce((s, i) => s + (i.quantity || 1), 0) || 1,
    startDate,
    endDate,
    bufferEndDate,
    durationDays: quotation?.durationDays || 3,
    pricing: {
      subtotal: Number(pricing?.subtotal || 0),
      discounts: Number(pricing?.discounts || 0),
      securityDeposit: Number(pricing?.securityDeposit || 0),
      totalAmount: Number(pricing?.totalAmount || 0),
      amountPaid: Number(pricing?.amountPaid || 0),
      balanceDue: Number(pricing?.balanceDue || 0),
      lateFeeAccrued: 0,
      damageDeduction: 0,
      depositRefunded: 0
    },
    totalAmount: Number(pricing?.totalAmount || 0),
    amountPaid: Number(pricing?.amountPaid || 0),
    balancePending: Number(pricing?.balanceDue || 0),
    securityDeposit: Number(pricing?.securityDeposit || 0),
    paymentOption: paymentOption || 'FULL_UPFRONT',
    invoiceStatus: Number(pricing?.balanceDue || 0) > 0 ? 'PARTIAL_DEPOSIT' : 'PAID_FULL',
    paymentGateway: 'YouPI-PG Direct UPI',
    paymentReference: gatewayPaymentId,
    gatewayOrderId,
    pickupDocumentId: 'DOC-PK-' + orderNumber.replace('ORD-', ''),
    contractSignatureDataUrl: contractSignatureDataUrl || '',
    contractSignedAt: nowIso,
    createdAt: nowIso
  };

  liveOrders.unshift(record);
  return record;
}

function getOrders() {
  return liveOrders;
}

function findOrderByIdOrNumber(id) {
  const key = String(id || '').toUpperCase();
  return liveOrders.find((o) => String(o.id).toUpperCase() === key || String(o.orderNumber).toUpperCase() === key || String(o._id).toUpperCase() === key) || null;
}

function updateOrderStage(id, updates = {}) {
  const ord = findOrderByIdOrNumber(id);
  if (!ord) return null;
  Object.assign(ord, updates);
  if (updates.status) ord.operationalStage = updates.status;
  return ord;
}

function setUnitStatus(unitId, status) {
  if (unitId) unitStatusOverrides.set(String(unitId).toUpperCase(), status);
}

module.exports = {
  recordConfirmedOrder,
  getOrders,
  findOrderByIdOrNumber,
  updateOrderStage,
  setUnitStatus,
  buildDefaultSeedUnits
};
