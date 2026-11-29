const fs = require('fs');

const html = fs.readFileSync('test_properties.html', 'utf8');
console.log('File size:', html.length);
console.log('Has __NEXT_DATA__:', html.includes('__NEXT_DATA__'));

if (html.includes('__NEXT_DATA__')) {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (match) {
    const data = JSON.parse(match[1]);
    console.log('Keys in __NEXT_DATA__:', Object.keys(data));
    console.log('pageProps keys:', Object.keys(data.props?.pageProps || {}));
    fs.writeFileSync('next_data.json', JSON.stringify(data.props?.pageProps, null, 2));
    console.log('Wrote next_data.json');
  }
} else {
  // Check Next.js App Router RSC payloads: self.__next_f.push
  const rscMatches = [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)];
  console.log('RSC chunk matches count:', rscMatches.length);
  
  // Also look for property links: /properties/...
  const propLinks = [...new Set([...html.matchAll(/\/properties\/([a-zA-Z0-9_-]+)/g)].map(m => m[1]))];
  console.log('Found property slugs in links:', propLinks.length, propLinks.slice(0, 10));
  fs.writeFileSync('property_slugs.json', JSON.stringify(propLinks, null, 2));
}
