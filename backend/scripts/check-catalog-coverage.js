const fs = require('fs');
const catalogFile = fs.readFileSync('e:/WIT project/f2/rental-management-frontend-main/js/rentflow-catalog.js', 'utf8');

// Evaluate the catalog factory
const factoryMatch = catalogFile.match(/function\s*\(\)\s*\{([\s\S]*)\}\)\);/);
if (!factoryMatch) {
    console.error('Could not extract factory');
    process.exit(1);
}

// Safer: run in vm or require
const catalog = require('e:/WIT project/f2/rental-management-frontend-main/js/rentflow-catalog.js');
console.log('Categories count:', catalog.categories.length);
console.log('Master products count:', catalog.rawProducts.length);

const catCounts = {};
catalog.categories.forEach(c => {
    catCounts[c.id] = 0;
});

catalog.rawProducts.forEach(p => {
    if (catCounts[p.categoryId] !== undefined) {
        catCounts[p.categoryId]++;
    } else {
        console.log('Product with unmapped categoryId:', p.id, p.name, p.categoryId);
    }
});

console.log('Category item counts:', JSON.stringify(catCounts, null, 2));
