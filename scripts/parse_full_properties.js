const fs = require('fs');

const rsc = fs.readFileSync('rsc_dump.txt', 'utf8');

// Find the string '{"initial":['
const searchStr = '{"initial":[';
const startIdx = rsc.indexOf(searchStr);

if (startIdx === -1) {
  console.error('Could not find {"initial":[');
  process.exit(1);
}

// Find the balanced closing bracket for this array
let arrayStart = startIdx + '{"initial":'.length;
let depth = 0;
let inString = false;
let escape = false;
let arrayEnd = -1;

for (let i = arrayStart; i < rsc.length; i++) {
  const char = rsc[i];
  if (escape) {
    escape = false;
    continue;
  }
  if (char === '\\') {
    escape = true;
    continue;
  }
  if (char === '"') {
    inString = !inString;
    continue;
  }
  if (!inString) {
    if (char === '[') depth++;
    if (char === ']') {
      depth--;
      if (depth === 0) {
        arrayEnd = i + 1;
        break;
      }
    }
  }
}

if (arrayEnd === -1) {
  console.error('Could not find closing bracket of initial array');
  process.exit(1);
}

const jsonArrayStr = rsc.slice(arrayStart, arrayEnd);
console.log('Extracted JSON array length:', jsonArrayStr.length);

try {
  const properties = JSON.parse(jsonArrayStr);
  console.log('Successfully parsed properties array!');
  console.log('Total properties count:', properties.length);
  
  fs.writeFileSync('src/data/all_properties.json', JSON.stringify(properties, null, 2));
  console.log('Saved to src/data/all_properties.json');
  
  // Print summary of properties
  console.log('\n--- First 5 Properties ---');
  properties.slice(0, 5).forEach((p, idx) => {
    console.log(`${idx + 1}. [${p.slug}] ${p.name} by ${p.builder?.name || 'N/A'} - ${p.city} (${p.priceRangeLabel})`);
  });

  // Verify unique slugs
  const slugs = properties.map(p => p.slug);
  const uniqueSlugs = new Set(slugs);
  console.log('\nTotal unique slugs:', uniqueSlugs.size);
  if (uniqueSlugs.size !== properties.length) {
    console.warn('WARNING: Duplicate slugs found!');
  }
} catch (err) {
  console.error('JSON parse error:', err.message);
  fs.writeFileSync('failed_chunk.txt', jsonArrayStr.slice(0, 5000));
}
