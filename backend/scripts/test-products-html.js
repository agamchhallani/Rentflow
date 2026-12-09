const http = require('http');

http.get('http://localhost:5000/products.html', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Length:', data.length);
        console.log('Contains filterProductsSync:', data.includes('filterProductsSync'));
        console.log('Contains 16 Categories:', data.includes('16 Categories'));
    });
}).on('error', err => {
    console.error('Error:', err.message);
});
