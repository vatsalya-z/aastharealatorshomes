const fs = require('fs');

const html = fs.readFileSync('test_detail.html', 'utf8');
const rscMatches = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)];

let fullRsc = '';
for (const match of rscMatches) {
  try {
    const unescaped = JSON.parse('"' + match[1] + '"');
    fullRsc += unescaped;
  } catch (e) {
    fullRsc += match[1];
  }
}

fs.writeFileSync('detail_rsc_dump.txt', fullRsc);
console.log('Detail RSC dump written, length:', fullRsc.length);

// Check if there is a property object
const idx = fullRsc.indexOf('"slug":"crc-the-peridona"');
console.log('Index of slug in detail:', idx);
if (idx !== -1) {
  console.log(fullRsc.slice(Math.max(0, idx - 100), Math.min(fullRsc.length, idx + 2000)));
}
