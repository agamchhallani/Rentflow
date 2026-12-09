const http = require('http');

http.get('http://localhost:5000/product.html?id=1', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Length:', data.length);
        console.log('Contains cal-duration-display:', data.includes('cal-duration-display'));
        console.log('Contains cal-presets-bar:', data.includes('cal-presets-bar'));
        console.log('Contains sidebar-duration-display:', data.includes('sidebar-duration-display'));
        console.log('Contains setDesiredDuration:', data.includes('setDesiredDuration'));
        console.log('Contains range-hover:', data.includes('range-hover'));
    });
}).on('error', err => {
    console.error('Error:', err.message);
});
