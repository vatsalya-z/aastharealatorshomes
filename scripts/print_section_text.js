const fs = require('fs');

const section = fs.readFileSync('northwind_section.html', 'utf8');

// Find headings, p tags, spans
const textChunks = [...section.matchAll(/<([a-z0-9]+)[^>]*>([^<]{2,})<\/\1>/gi)]
  .map(m => `[${m[1]}] ${m[2].trim()}`)
  .filter(t => !t.includes('{') && !t.includes('jsx'));

console.log('Text elements inside section:');
console.log(textChunks.slice(0, 40).join('\n'));
