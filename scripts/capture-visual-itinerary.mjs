import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import aiChatHandler from '../api/ai-chat.ts';
import aiPhotoStudioHandler from '../api/ai-photo-studio.ts';

const ARTIFACT_DIR = process.env.ARTIFACT_DIR || '/Volumes/AI/ApplicationData/Antigravity2/Home/.gemini/antigravity/brain/fa2d2054-dd94-4181-bb22-e975b6cb013e';
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

const previewPort = 4456;
const distDir = path.resolve('dist');

// Unified ephemeral server: Serves dist/ SPA + API endpoints
const server = http.createServer(async (req, res) => {
  const url = (req.url || '/').split('?')[0];

  if (url === '/api/ai-chat') {
    try {
      await aiChatHandler(req, res);
    } catch (e) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }
  if (url === '/api/ai-photo-studio') {
    try {
      await aiPhotoStudioHandler(req, res);
    } catch (e) {
      res.statusCode = 500;
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  // Static files from dist
  let reqPath = url;
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(distDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp',
      '.ico': 'image/x-icon'
    };
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
  } else {
    // SPA fallback
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
  }
});

await new Promise((resolve) => server.listen(previewPort, '127.0.0.1', resolve));
console.log(`Ephemeral Test Preview Server running at http://127.0.0.1:${previewPort}`);

// Launch headless Chrome
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const cdpPort = 9360;
const tmpProfile = `/tmp/mte-qa-visual-${Date.now()}`;
fs.mkdirSync(tmpProfile, { recursive: true });

const chromeProc = spawn(chromePath, [
  '--headless=new',
  `--remote-debugging-port=${cdpPort}`,
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${tmpProfile}`
], { stdio: 'ignore' });

await new Promise((r) => setTimeout(r, 1500));

// Connect to CDP
const cdpPut = (p) =>
  new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: cdpPort, method: 'PUT', path: p }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.end();
  });

const target = await cdpPut('/json/new?about:blank');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));

let reqId = 1;
const callbacks = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && callbacks.has(msg.id)) {
    const cb = callbacks.get(msg.id);
    callbacks.delete(msg.id);
    if (msg.error) cb.reject(new Error(msg.error.message));
    else cb.resolve(msg.result);
  }
};

const send = (m, p = {}) =>
  new Promise((resolve, reject) => {
    const i = reqId++;
    callbacks.set(i, { resolve, reject });
    ws.send(JSON.stringify({ id: i, method: m, params: p }));
  });

await send('Page.enable');
await send('Runtime.enable');
console.log(`Navigating to http://127.0.0.1:${previewPort}...`);
await send('Page.navigate', { url: `http://127.0.0.1:${previewPort}` });
await new Promise((r) => setTimeout(r, 3500));

async function evalPage(code) {
  const r = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
  return r.result?.value;
}

// 1. Open Concierge Dialog
console.log('Opening Concierge Communication Desk...');
await evalPage(`
  (function() {
    const btn = document.querySelector('button[aria-label="Open MyTravelExpert communication desk"]');
    if (btn) btn.click();
  })()
`);
await new Promise((r) => setTimeout(r, 1500));

// 2. Send Itinerary Request
console.log('Sending query: "Plan 5 nights 6 days Sikkim and Darjeeling"...');
await evalPage(`
  (function() {
    const input = document.querySelector('input[placeholder*="Ask about Sikkim"]');
    if (input) {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      nativeSetter.call(input, "Plan 5 nights 6 days Sikkim and Darjeeling");
      input.dispatchEvent(new Event('input', { bubbles: true }));
      document.querySelector('button[aria-label="Send message"]')?.click();
    }
  })()
`);

// Wait for AI response and visual card to render
await new Promise((r) => setTimeout(r, 4500));

// Check if ItineraryCardView rendered in DOM
const cardCheck = await evalPage(`
  (function() {
    const card = document.querySelector('svg[aria-label="Schematic Route Overview"]');
    const dayCards = document.querySelectorAll('img[alt*="Gangtok"], img[alt*="Darjeeling"]');
    return {
      hasSchematicMap: Boolean(card),
      dayPhotosCount: dayCards.length
    };
  })()
`);
console.log('Visual Itinerary DOM Status:', cardCheck);

// Set Desktop Viewport
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 2, mobile: false });
await new Promise((r) => setTimeout(r, 1000));

// Capture Screenshot 1: Desktop Compact Visual Itinerary
console.log('Capturing Desktop Visual Itinerary Screenshot...');
const shot1 = await send('Page.captureScreenshot', { format: 'png' });
const path1 = path.join(ARTIFACT_DIR, 'chatgpt_itinerary_compact_desktop.png');
fs.writeFileSync(path1, Buffer.from(shot1.data, 'base64'));
console.log(`Saved: ${path1}`);

// Expand Day 1 to show large photo view
await evalPage(`
  (function() {
    const expandBtn = document.querySelector('button[title="Expand day details"]') || document.querySelector('button[aria-label="Toggle day detail"]');
    if (expandBtn) expandBtn.click();
  })()
`);
await new Promise((r) => setTimeout(r, 1000));

// Capture Screenshot 2: Desktop Expanded Hero Photo View
console.log('Capturing Desktop Expanded Hero Photo Screenshot...');
const shot2 = await send('Page.captureScreenshot', { format: 'png' });
const path2 = path.join(ARTIFACT_DIR, 'chatgpt_itinerary_expanded_desktop.png');
fs.writeFileSync(path2, Buffer.from(shot2.data, 'base64'));
console.log(`Saved: ${path2}`);

// Set Mobile Viewport (iPhone 390x844)
console.log('Switching to iPhone 390x844 Viewport...');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await new Promise((r) => setTimeout(r, 1200));

// Capture Screenshot 3: Mobile Layout
const shot3 = await send('Page.captureScreenshot', { format: 'png' });
const path3 = path.join(ARTIFACT_DIR, 'chatgpt_itinerary_mobile_390.png');
fs.writeFileSync(path3, Buffer.from(shot3.data, 'base64'));
console.log(`Saved: ${path3}`);

// Teardown
ws.close();
chromeProc.kill();
fs.rmSync(tmpProfile, { recursive: true, force: true });
await new Promise((r) => server.close(r));

console.log('\n================================================================');
console.log('   ALL VISUAL SCREENSHOTS CAPTURED SUCCESSFULLY!');
console.log('================================================================');
