const fs = require('fs');

const rsc = fs.readFileSync('rsc_dump.txt', 'utf8');

const target = 'crc-the-peridona';
const idx = rsc.indexOf(target);
console.log('Index of crc-the-peridona:', idx);

if (idx !== -1) {
  // Print 500 chars before and 2000 chars after
  const start = Math.max(0, idx - 200);
  const end = Math.min(rsc.length, idx + 3000);
  console.log('Context around target:');
  console.log(rsc.slice(start, end));
}
