const fs = require('fs');

const properties = JSON.parse(fs.readFileSync('src/data/all_properties.json', 'utf8'));

console.log('Total properties:', properties.length);

let totalImages = 0;
let missingImages = 0;
let totalFloorPlans = 0;
const imageSet = new Set();

const builders = new Set();
const cities = new Set();
const categories = new Set();
const kinds = new Set();
const possessions = new Set();

for (const p of properties) {
  if (p.image) {
    totalImages++;
    imageSet.add(p.image);
  } else {
    missingImages++;
    console.log('Missing main image:', p.slug);
  }
  if (p.gallery && Array.isArray(p.gallery)) {
    p.gallery.forEach(img => imageSet.add(img));
  }
  if (p.layout) {
    imageSet.add(p.layout);
  }
  if (p.floorPlans && Array.isArray(p.floorPlans)) {
    totalFloorPlans += p.floorPlans.length;
    p.floorPlans.forEach(fp => {
      if (fp.image) imageSet.add(fp.image);
    });
  }
  if (p.builder?.name) builders.add(p.builder.name);
  if (p.city) cities.add(p.city);
  if (p.category) categories.add(p.category);
  if (p.kind) kinds.add(p.kind);
  if (p.possession) possessions.add(p.possession);
}

console.log('\n--- Summary ---');
console.log('Properties with main image:', totalImages, 'Missing:', missingImages);
console.log('Total unique images across all fields:', imageSet.size);
console.log('Total floor plans across all properties:', totalFloorPlans);
console.log('Unique builders (' + builders.size + '):', [...builders].join(', '));
console.log('Unique cities (' + cities.size + '):', [...cities].join(', '));
console.log('Unique categories:', [...categories].join(', '));
console.log('Unique property kinds:', [...kinds].join(', '));
console.log('Unique possession statuses:', [...possessions].join(', '));
