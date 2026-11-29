const fs = require('fs');

const html = fs.readFileSync('test_properties.html', 'utf8');

// App router encodes chunks in self.__next_f.push([1, "..."])
const rscMatches = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)];

let fullRsc = '';
for (const match of rscMatches) {
  try {
    // Unescape JSON string
    const unescaped = JSON.parse('"' + match[1] + '"');
    fullRsc += unescaped;
  } catch (e) {
    fullRsc += match[1];
  }
}

fs.writeFileSync('rsc_dump.txt', fullRsc);
console.log('RSC dump written, length:', fullRsc.length);

// Let's search for property objects or arrays in fullRsc
// Often there is an array of property objects or data
const propRegex = /"projectName":"([^"]+)"/g;
const propNames = [...fullRsc.matchAll(propRegex)].map(m => m[1]);
console.log('Matches for projectName:', propNames.length);

const idRegex = /"slug":"([^"]+)"/g;
const slugs = [...new Set([...fullRsc.matchAll(idRegex)].map(m => m[1]))];
console.log('Matches for slug:', slugs.length, slugs.slice(0, 10));
