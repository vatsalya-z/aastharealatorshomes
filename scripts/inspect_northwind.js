const fs = require('fs');

const html = fs.readFileSync('test_northwind.html', 'utf8');

const target = 'Regional Connectivity';
const idx = html.indexOf(target);
console.log('Index of target:', idx);

if (idx !== -1) {
  // Find enclosing section tag
  const sectionStart = html.lastIndexOf('<section', idx);
  const sectionEnd = html.indexOf('</section>', idx);
  console.log('Section start:', sectionStart, 'Section end:', sectionEnd);
  
  if (sectionStart !== -1 && sectionEnd !== -1) {
    const sectionHtml = html.slice(sectionStart, sectionEnd + 10);
    fs.writeFileSync('northwind_section.html', sectionHtml);
    console.log('Saved section HTML, length:', sectionHtml.length);
    console.log(sectionHtml.slice(0, 1500));
  }
} else {
  console.log('Target not found directly in raw HTML. Searching for connectivity...');
  const idx2 = html.indexOf('connectivity');
  console.log('Index of connectivity:', idx2);
}
