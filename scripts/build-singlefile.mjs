import fs from 'fs';
import path from 'path';

const root = process.cwd();
const builtHtmlPath = path.join(root, 'dist-single', 'index.html');
const mp3Path = path.join(root, 'public', 'assets', 'aistudio', 'lv_0_20261128233720_fdedb827.mp3');
const outHtmlPath = path.join(root, 'public', 'pakpay-app.html');

let html = fs.readFileSync(builtHtmlPath, 'utf8');

if (fs.existsSync(mp3Path)) {
  const base64 = fs.readFileSync(mp3Path).toString('base64');
  const dataUri = `data:audio/mpeg;base64,${base64}`;
  html = html.replaceAll('/assets/aistudio/lv_0_20261128233720_fdedb827.mp3', dataUri);
}

// Mark single-file runtime so the inner "HTML File" download button stays hidden when running offline
html = html.replace(
  '<head>',
  '<head>\n    <script>window.__PAKPAY_SINGLEFILE__ = true;</script>'
);

fs.writeFileSync(outHtmlPath, html, 'utf8');
fs.rmSync(path.join(root, 'dist-single'), { recursive: true, force: true });

const sizeKb = (fs.statSync(outHtmlPath).size / 1024).toFixed(1);
console.log(`Generated ${outHtmlPath} (${sizeKb} KB)`);
