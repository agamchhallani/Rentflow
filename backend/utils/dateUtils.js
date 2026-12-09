/**
 * Date arithmetic and interval overlap utilities for RentFlow
 */

function addHours(date, hours) {
  return new Date(new Date(date).getTime() + Number(hours) * 60 * 60 * 1000);
}

function addDays(date, days) {
  return new Date(new Date(date).getTime() + Number(days) * 24 * 60 * 60 * 1000);
}

function calculateDurationInDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return 1;
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return Math.max(1, days);
}

function calculateDurationInHours(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return 1;
  return Math.ceil(diffMs / (1000 * 60 * 60));
}

/**
 * Checks if two intervals overlap: [startA, endA] and [startB, endB]
 * Standard interval overlap: (startA < endB) && (endA > startB)
 */
function isOverlapping(startA, endA, startB, endB) {
  const sA = new Date(startA).getTime();
  const eA = new Date(endA).getTime();
  const sB = new Date(startB).getTime();
  const eB = new Date(endB).getTime();
  return sA < eB && eA > sB;
}

/**
 * Calculate late fee compounding based on return deadline and daily penalty percent
 */
function calculateLateFee(scheduledEndDate, actualReturnDate, dailyRate, lateFeePercentDaily = 15) {
  const scheduled = new Date(scheduledEndDate);
  const actual = actualReturnDate ? new Date(actualReturnDate) : new Date();

  if (actual <= scheduled) return 0;

  const overdueMs = actual.getTime() - scheduled.getTime();
  // If overdue by less than 1 hour grace period
  if (overdueMs <= 60 * 60 * 1000) return 0;

  const overdueDays = Math.ceil(overdueMs / (1000 * 60 * 60 * 24));
  const dailyPenalty = (Number(dailyRate) * Number(lateFeePercentDaily)) / 100;
  return Math.round(overdueDays * dailyPenalty);
}

module.exports = {
  addHours,
  addDays,
  calculateDurationInDays,
  calculateDurationInHours,
  isOverlapping,
  calculateLateFee
};
