const pad = (n) => String(n).padStart(2, '0');
const toDateInputValue = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function getDaysBetween(sDateStr, eDateStr) {
    const s = new Date(sDateStr);
    const e = new Date(eDateStr);
    s.setHours(0,0,0,0);
    e.setHours(0,0,0,0);
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1;
    return diff >= 1 ? diff : 1;
}

function computeEndDate(startDateStr, desiredDays) {
    const sDate = new Date(startDateStr);
    sDate.setHours(0,0,0,0);
    const newEnd = new Date(sDate);
    newEnd.setDate(sDate.getDate() + (desiredDays - 1));
    return toDateInputValue(newEnd);
}

console.log('--- Testing Calendar Date Math ---');
const testStart = '2026-10-22';
[1, 2, 3, 4, 5, 7, 10, 14, 21, 30].forEach(days => {
    const end = computeEndDate(testStart, days);
    const calculatedDays = getDaysBetween(testStart, end);
    console.log(`Desired: ${days} Day(s) -> Start: ${testStart}, End: ${end} -> Verified Days: ${calculatedDays}`);
    if (calculatedDays !== days) {
        console.error(`FAILED: Expected ${days}, got ${calculatedDays}`);
        process.exit(1);
    }
});

console.log('\n--- Testing 2-Click Interactive Range Math ---');
const ranges = [
    { start: '2026-10-22', end: '2026-10-22', expectedDays: 1 },
    { start: '2026-10-22', end: '2026-10-23', expectedDays: 2 },
    { start: '2026-10-22', end: '2026-10-25', expectedDays: 4 },
    { start: '2026-10-22', end: '2026-10-31', expectedDays: 10 },
    { start: '2026-10-22', end: '2026-11-05', expectedDays: 15 }
];

ranges.forEach(r => {
    const days = getDaysBetween(r.start, r.end);
    console.log(`Range: ${r.start} to ${r.end} -> ${days} Day(s) (Expected: ${r.expectedDays})`);
    if (days !== r.expectedDays) {
        console.error(`FAILED range: Expected ${r.expectedDays}, got ${days}`);
        process.exit(1);
    }
});

console.log('\n✅ All Date Math & Duration Engine Tests Passed 100%!');
