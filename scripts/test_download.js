const fs = require('fs');
const https = require('https');
const path = require('path');

const sampleUrl = 'https://res.cloudinary.com/aymh4xev/image/upload/v1785478037/properties/properties-peridona-cover.jpg';

fs.mkdirSync('public/images/properties', { recursive: true });
const dest = path.join('public/images/properties', 'test-peridona.jpg');
const file = fs.createWriteStream(dest);

https.get(sampleUrl, (res) => {
  console.log('Status code:', res.statusCode);
  console.log('Content-Type:', res.headers['content-type']);
  res.pipe(file);
  file.on('finish', () => {
    file.close();
    console.log('Downloaded file size:', fs.statSync(dest).size);
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
