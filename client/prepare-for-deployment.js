import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, 'src');

console.log('Preparing client files for production deployment...');

function walk(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);
    if (stat.isDirectory()) {
      walk(filepath, callback);
    } else if (file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.tsx') || file.endsWith('.ts')) {
      callback(filepath);
    }
  }
}

let updatedCount = 0;

walk(srcDir, (filepath) => {
  let content = fs.readFileSync(filepath, 'utf8');
  const original = content;

  // Pattern 1: 'http://localhost:5000/...' -> `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/...`
  content = content.replace(/'http:\/\/localhost:5000([^']*)'/g, (_, path) => {
    return `\`\${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${path}\``;
  });

  // Pattern 2: "http://localhost:5000/..." -> `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/...`
  content = content.replace(/"http:\/\/localhost:5000([^"]*)"/g, (_, path) => {
    return `\`\${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${path}\``;
  });

  // Pattern 3: `http://localhost:5000/...` -> `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/...`
  content = content.replace(/`http:\/\/localhost:5000([^`]*)`/g, (_, path) => {
    return `\`\${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${path}\``;
  });

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Updated: ${path.relative(srcDir, filepath)}`);
    updatedCount++;
  }
});

console.log(`Successfully updated ${updatedCount} files to use dynamic API URLs!`);
