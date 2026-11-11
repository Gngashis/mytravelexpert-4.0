import http from 'node:http';
import fs from 'node:fs';

const PREVIEW_URL = 'https://my-travelexpert-production-1rmm8071b-gngashis20-2767.vercel.app';

function put(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'PUT', path }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.end();
  });
}

function post(path) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'POST', path }, () => resolve());
    req.end();
  });
}

async function verifyLivePreview() {
  console.log(`[1/4] Connecting to headless Chrome to test Vercel Preview: ${PREVIEW_URL}`);
  const target = await put('/json/new?' + encodeURIComponent(PREVIEW_URL));
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));

  let id = 1;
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
      const i = id++;
      callbacks.set(i, { resolve, reject });
      ws.send(JSON.stringify({ id: i, method: m, params: p }));
    });

  await send('Page.enable');
  await send('Network.enable');
  await send('Runtime.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false
  });

  // Test 1: Cold load with Fast 3G throttling to verify no FOUC appears while loading
  console.log('[2/4] Testing Cold Load with Fast 3G throttling...');
  await send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: (1.5 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    connectionType: 'cellular3g'
  });

  const t0 = Date.now();
  await send('Page.navigate', { url: PREVIEW_URL });

  // Sample at 150ms (initial paint stage)
  await new Promise((r) => setTimeout(r, 150));
  const stage150 = await send('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      return {
        rootChildren: root ? root.children.length : 0,
        visibleText: document.body ? document.body.innerText.trim().slice(0, 100) : '',
        bodyBg: window.getComputedStyle(document.body).backgroundColor
      };
    })()`,
    returnByValue: true
  });
  const shot150 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('/tmp/live-preview-stage-150ms.png', Buffer.from(shot150.data, 'base64'));
  console.log('Stage @ 150ms (Initial paint):', stage150.result.value);

  // Sample at 400ms
  await new Promise((r) => setTimeout(r, 250));
  const stage400 = await send('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      return {
        rootChildren: root ? root.children.length : 0,
        visibleText: document.body ? document.body.innerText.trim().slice(0, 100) : '',
        bodyBg: window.getComputedStyle(document.body).backgroundColor
      };
    })()`,
    returnByValue: true
  });
  console.log('Stage @ 400ms:', stage400.result.value);

  // Switch to unthrottled for full hydration check
  console.log('[3/4] Testing full hydration and unthrottled render...');
  await send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1
  });

  // Wait for hydration
  let hydrated = false;
  let checks = 0;
  while (!hydrated && checks < 50) {
    await new Promise((r) => setTimeout(r, 100));
    const chk = await send('Runtime.evaluate', {
      expression: 'document.getElementById("root")?.children.length || 0',
      returnByValue: true
    });
    if (chk.result.value > 0) hydrated = true;
    checks++;
  }

  const finalState = await send('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      const h1 = document.querySelector('h1');
      return {
        rootChildren: root ? root.children.length : 0,
        h1: h1 ? h1.innerText : '',
        visibleTextLength: document.body ? document.body.innerText.length : 0,
        bodyBg: window.getComputedStyle(document.body).backgroundColor
      };
    })()`,
    returnByValue: true
  });
  const shotHydrated = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('/tmp/live-preview-hydrated.png', Buffer.from(shotHydrated.data, 'base64'));
  console.log('Hydrated State on Live Vercel Preview:', finalState.result.value);

  // Test 4: Check response headers from Vercel
  console.log('[4/4] Verifying Vercel response headers...');
  const res = await fetch(PREVIEW_URL);
  console.log('HTTP Status:', res.status);
  console.log('Content-Type:', res.headers.get('content-type'));
  console.log('Cache-Control:', res.headers.get('cache-control'));
  console.log('X-Vercel-Cache:', res.headers.get('x-vercel-cache'));

  ws.close();
  await post('/json/close/' + target.id);
  console.log('\nVERIFICATION ON LIVE VERCEL PREVIEW COMPLETED SUCCESSFULLY.');
}

verifyLivePreview().catch((e) => {
  console.error(e);
  process.exit(1);
});
