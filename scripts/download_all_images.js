const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');
const { URL } = require('url');

const properties = JSON.parse(fs.readFileSync('src/data/all_properties.json', 'utf8'));
const outputDir = path.join(process.cwd(), 'public', 'images', 'properties');
fs.mkdirSync(outputDir, { recursive: true });

// Collect all unique image URLs and assign deterministic local filenames
const urlToLocalMap = new Map();

function registerUrl(url, prefix) {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) return url;
  if (urlToLocalMap.has(url)) return urlToLocalMap.get(url);

  try {
    const parsed = new URL(url);
    const basename = path.basename(parsed.pathname);
    // Sanitize filename
    const ext = path.extname(basename) || '.jpg';
    const nameWithoutExt = path.basename(basename, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const localName = `${prefix}_${nameWithoutExt}${ext}`;
    const localPath = `/images/properties/${localName}`;
    urlToLocalMap.set(url, { localName, localPath, url });
    return localPath;
  } catch (e) {
    return url;
  }
}

// 1. Map all property URLs
for (const p of properties) {
  if (p.image) registerUrl(p.image, `${p.slug}_cover`);
  if (p.layout) registerUrl(p.layout, `${p.slug}_layout`);
  if (Array.isArray(p.gallery)) {
    p.gallery.forEach((g, idx) => registerUrl(g, `${p.slug}_gal_${idx}`));
  }
  if (Array.isArray(p.floorPlans)) {
    p.floorPlans.forEach((fp, idx) => {
      if (fp.image) registerUrl(fp.image, `${p.slug}_fp_${idx}`);
    });
  }
}

console.log(`Total unique images to download: ${urlToLocalMap.size}`);

// Download helper with retry
function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 1000) {
      return resolve({ cached: true });
    }

    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // Handle redirect
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }

      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close(() => resolve({ cached: false }));
      });
      fileStream.on('error', (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    });

    req.on('error', (err) => {
      fs.unlink(destPath, () => {});
      reject(err);
    });

    req.setTimeout(15000, () => {
      req.destroy();
      fs.unlink(destPath, () => {});
      reject(new Error(`Timeout downloading ${url}`));
    });
  });
}

// Worker queue with concurrency = 10
async function runDownloadQueue() {
  const items = Array.from(urlToLocalMap.values());
  let completed = 0;
  let failed = 0;
  const CONCURRENCY = 10;
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const current = items[index++];
      const destPath = path.join(outputDir, current.localName);
      
      let attempts = 0;
      let success = false;
      while (attempts < 3 && !success) {
        attempts++;
        try {
          await downloadFile(current.url, destPath);
          success = true;
          completed++;
        } catch (err) {
          if (attempts >= 3) {
            failed++;
            console.error(`[FAIL] ${current.url}: ${err.message}`);
          } else {
            await new Promise(r => setTimeout(r, 500 * attempts));
          }
        }
      }

      if ((completed + failed) % 25 === 0 || (completed + failed) === items.length) {
        console.log(`Progress: ${completed + failed}/${items.length} (Success: ${completed}, Failed: ${failed})`);
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);

  console.log(`\nFinished downloading. Success: ${completed}, Failed: ${failed}`);

  // Now update properties with local paths where downloaded successfully
  const updatedProperties = properties.map(p => {
    const copy = { ...p };
    
    // Map main image
    if (copy.image && urlToLocalMap.has(copy.image)) {
      const info = urlToLocalMap.get(copy.image);
      const filePath = path.join(outputDir, info.localName);
      if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
        copy.image = info.localPath;
      }
    }

    // Map layout
    if (copy.layout && urlToLocalMap.has(copy.layout)) {
      const info = urlToLocalMap.get(copy.layout);
      const filePath = path.join(outputDir, info.localName);
      if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
        copy.layout = info.localPath;
      }
    }

    // Map gallery
    if (Array.isArray(copy.gallery)) {
      copy.gallery = copy.gallery.map(g => {
        if (urlToLocalMap.has(g)) {
          const info = urlToLocalMap.get(g);
          const filePath = path.join(outputDir, info.localName);
          if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
            return info.localPath;
          }
        }
        return g;
      });
    }

    // Map floor plans
    if (Array.isArray(copy.floorPlans)) {
      copy.floorPlans = copy.floorPlans.map(fp => {
        const fpCopy = { ...fp };
        if (fpCopy.image && urlToLocalMap.has(fpCopy.image)) {
          const info = urlToLocalMap.get(fpCopy.image);
          const filePath = path.join(outputDir, info.localName);
          if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
            fpCopy.image = info.localPath;
          }
        }
        return fpCopy;
      });
    }

    return copy;
  });

  fs.writeFileSync('src/data/all_properties.json', JSON.stringify(updatedProperties, null, 2));
  console.log('Updated src/data/all_properties.json with local image paths!');
}

runDownloadQueue();
