const http = require('http');

http.get('http://localhost:5000/api/products', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            console.log('Status:', res.statusCode);
            console.log('Count:', json.length || (json.products && json.products.length));
            console.log('Sample:', json[0] ? { name: json[0].name, category: json[0].category, categoryId: json[0].categoryId } : 'None');
        } catch (e) {
            console.log('Raw:', data.slice(0, 300));
        }
    });
}).on('error', err => {
    console.error('Error:', err.message);
});
