const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '../../../rental-management-frontend-main');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

console.log('Processing HTML files in:', dir);

let updatedCount = 0;

files.forEach(f => {
  const filePath = path.join(dir, f);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Replace standard nav item
  if (content.includes('<li><a href="basket-builder.html">AI Shopping Bag</a></li>')) {
    content = content.replace(
      '<li><a href="basket-builder.html">AI Shopping Bag</a></li>',
      '<li><a href="basket-builder.html" title="AI Shopping Bag">AI 🛒</a></li>'
    );
    changed = true;
  }

  // Replace active nav item if any
  if (content.includes('<li><a href="basket-builder.html" class="active">AI Shopping Bag</a></li>')) {
    content = content.replace(
      '<li><a href="basket-builder.html" class="active">AI Shopping Bag</a></li>',
      '<li><a href="basket-builder.html" class="active" title="AI Shopping Bag">AI 🛒</a></li>'
    );
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${f}`);
    updatedCount++;
  }
});

console.log(`\nDone! Updated ${updatedCount} files.`);
