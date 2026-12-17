const path = require('path');
const catalog = require(path.resolve(__dirname, '../../frontend/js/catalog/rentflow-catalog.js'));

console.log('Testing category filtering on master PRODUCTS:');
const categories = ['all', ...catalog.categories.map(c => c.id)];

categories.forEach(catId => {
    let items = catalog.rawProducts;
    if (catId !== 'all') {
        const cat = catId.toLowerCase();
        items = items.filter(p => {
            const pCatId = (p.categoryId || '').toLowerCase();
            const pCatName = (p.category || '').toLowerCase();
            return pCatId === cat || pCatName === cat || pCatName.replace(/[^a-z0-9]/g, '-').includes(cat) || cat.includes(pCatId);
        });
    }
    console.log(`Category: "${catId}" -> ${items.length} items found`);
});
