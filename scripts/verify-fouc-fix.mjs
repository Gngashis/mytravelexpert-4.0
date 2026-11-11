import http from 'node:http';
import fs from 'node:fs';

function put(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'PUT', path }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

function post(path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'POST', path }, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.end();
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.onopen = () => resolve();
      this.ws.onerror = reject;
      this.ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id && this.callbacks.has(msg.id)) {
          const cb = this.callbacks.get(msg.id);
          this.callbacks.delete(msg.id);
          if (msg.error) cb.reject(new Error(msg.error.message));
          else cb.resolve(msg.result);
        }
      };
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const msgId = this.id++;
      this.callbacks.set(msgId, { resolve, reject });
      this.ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  close() {
    if (this.ws) this.ws.close();
  }
}

async function runAudit() {
  console.log('[1/5] Opening fresh tab in headless Chrome...');
  const target = await put('/json/new?http://127.0.0.1:4310/');
  console.log('Target created:', target.id);

  const cdp = new CDPClient(target.webSocketDebuggerUrl);
  await cdp.connect();

  await cdp.send('Page.enable');
  await cdp.send('Network.enable');
  await cdp.send('DOM.enable');
  await cdp.send('Runtime.enable');

  cdp.ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === 'Network.requestWillBeSent') {
      console.log('[Net Request]', msg.params.request.url);
    }
    if (msg.method === 'Network.loadingFailed') {
      console.log('[Net Failed]', msg.params.errorText, msg.params.canceled);
    }
    if (msg.method === 'Network.responseReceived') {
      console.log('[Net Response]', msg.params.response.status, msg.params.response.url);
    }
    if (msg.method === 'Runtime.consoleAPICalled') {
      console.log('[Browser Console]', msg.params.type, msg.params.args.map((a) => a.value || a.description));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      console.error('[Browser Exception]', msg.params.exceptionDetails);
    }
  });

  // Disable cache to simulate strict cold load
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  // Emulate Fast 3G throttling: 1.5 Mbps down, 750 kbps up, 40ms RTT
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 40,
    downloadThroughput: (1.5 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    connectionType: 'cellular3g'
  });

  // Set desktop viewport
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false
  });

  console.log('[2/5] Navigating to http://127.0.0.1:4310/ under Fast 3G cold cache...');
  const navStart = Date.now();
  await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4310/' });

  const snapshots = [];
  const checkTimes = [100, 250, 500, 1000, 2000, 3500, 6000];

  for (const t of checkTimes) {
    const elapsed = Date.now() - navStart;
    if (elapsed < t) {
      await new Promise((r) => setTimeout(r, t - elapsed));
    }

    const state = await cdp.send('Runtime.evaluate', {
      expression: `(() => {
        const root = document.getElementById('root');
        const bodyStyle = window.getComputedStyle(document.body);
        const rootStyle = root ? window.getComputedStyle(root) : null;
        const visibleText = document.body ? document.body.innerText.trim() : '';
        const noscript = document.querySelector('noscript');
        const loadingEl = document.querySelector('[role="status"]');
        const h1 = document.querySelector('h1');
        return {
          rootChildrenCount: root ? root.children.length : 0,
          rootInnerHTMLSample: root ? root.innerHTML.slice(0, 150) : '',
          visibleTextSample: visibleText.slice(0, 150),
          visibleTextLength: visibleText.length,
          bodyBg: bodyStyle.backgroundColor,
          bodyColor: bodyStyle.color,
          rootBg: rootStyle ? rootStyle.backgroundColor : '',
          hasLoadingEl: !!loadingEl,
          loadingText: loadingEl ? loadingEl.innerText : '',
          hasH1: !!h1,
          h1Text: h1 ? h1.innerText : ''
        };
      })()`,
      returnByValue: true
    });

    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const shotPath = `/tmp/fouc-fix-stage-${t}ms.png`;
    fs.writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));

    snapshots.push({
      timeMs: t,
      shotPath,
      result: state.result.value
    });
    console.log(`[Snapshot @ ${t}ms]`, {
      visibleTextLength: state.result.value.visibleTextLength,
      rootChildren: state.result.value.rootChildrenCount,
      bodyBg: state.result.value.bodyBg,
      h1: state.result.value.h1Text,
      loading: state.result.value.hasLoadingEl
    });
  }

  console.log('[2.5/5] Testing unthrottled cold load...');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1
  });
  await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4310/' });
  await new Promise((r) => setTimeout(r, 800));
  const unthrottledState = await cdp.send('Runtime.evaluate', {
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
  console.log('[Unthrottled @ 800ms]:', unthrottledState.result.value);

  console.log('[3/5] Testing repeated hard refresh...');
  await cdp.send('Page.reload', { ignoreCache: true });
  await new Promise((r) => setTimeout(r, 150));
  const reload150 = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      return {
        rootChildren: root ? root.children.length : 0,
        visibleText: document.body ? document.body.innerText.slice(0, 100) : '',
        bodyBg: window.getComputedStyle(document.body).backgroundColor
      };
    })()`,
    returnByValue: true
  });
  console.log('[Reload @ 150ms]:', reload150.result.value);

  console.log('[4/5] Testing sub-route /destinations...');
  await cdp.send('Page.navigate', { url: 'http://127.0.0.1:4310/destinations' });
  await new Promise((r) => setTimeout(r, 200));
  const dest200 = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const root = document.getElementById('root');
      return {
        rootChildren: root ? root.children.length : 0,
        visibleText: document.body ? document.body.innerText.slice(0, 100) : '',
        bodyBg: window.getComputedStyle(document.body).backgroundColor
      };
    })()`,
    returnByValue: true
  });
  console.log('[/destinations @ 200ms]:', dest200.result.value);

  await new Promise((r) => setTimeout(r, 1500));
  const destFinal = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const h1 = document.querySelector('h1');
      return {
        h1: h1 ? h1.innerText : '',
        visibleLength: document.body ? document.body.innerText.length : 0
      };
    })()`,
    returnByValue: true
  });
  console.log('[/destinations @ 1700ms]:', destFinal.result.value);

  console.log('[5/5] Cleaning up tab...');
  cdp.close();
  await post(`/json/close/${target.id}`);

  console.log('\n--- VERIFICATION SUMMARY ---');
  for (const s of snapshots) {
    console.log(`Time: ${s.timeMs}ms`);
    console.log(`  Body BG: ${s.result.bodyBg}`);
    console.log(`  Root Children: ${s.result.rootChildrenCount}`);
    console.log(`  Visible Text Length: ${s.result.visibleTextLength}`);
    console.log(`  H1: "${s.result.h1Text}"`);
    console.log(`  Loading State Active: ${s.result.hasLoadingEl}`);
    console.log(`  Screenshot: ${s.shotPath}`);
  }
}

runAudit().catch((err) => {
  console.error('Audit failed:', err);
  process.exit(1);
});
