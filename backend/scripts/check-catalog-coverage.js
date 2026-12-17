const path = require('path');

const dataFilePath = path.resolve(__dirname, '../../frontend/js/catalog/catalog-data.js');
const catalogData = require(dataFilePath);

const categories = catalogData.CATEGORIES || catalogData.categories || [];
const products = catalogData.PRODUCTS || catalogData.rawProducts || [];

console.log('Categories count:', categories.length);
console.log('Master products count:', products.length);

const catCounts = {};
categories.forEach((c) => {
  catCounts[c.id] = 0;
});

products.forEach((p) => {
  if (catCounts[p.categoryId] !== undefined) {
    catCounts[p.categoryId]++;
  } else {
    console.log('Product with unmapped categoryId:', p.id, p.name, p.categoryId);
  }
});

console.log('Category item counts:', JSON.stringify(catCounts, null, 2));
