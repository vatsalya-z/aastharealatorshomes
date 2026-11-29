const fs = require('fs');

const section = fs.readFileSync('northwind_section.html', 'utf8');

console.log('Section HTML length:', section.length);

// Check child divs/elements
console.log('Contains radar/orbit:', section.includes('rounded-full'));
console.log('Contains spin animation:', section.includes('animate-[spin'));

// Look for cards below or around the radar
const cardsMatches = [...section.matchAll(/<div[^>]*class="[^"]*rounded-[^"]*"[^>]*>/g)];
console.log('Rounded divs count:', cardsMatches.length);

// Print main structural chunks
const h2Match = section.match(/<h2[^>]*>(.*?)<\/h2>/);
console.log('Heading:', h2Match ? h2Match[1] : 'None');

// Save pretty view of structure
fs.writeFileSync('northwind_section_pretty.html', section.replace(/></g, '>\n<'));
console.log('Wrote pretty HTML');
