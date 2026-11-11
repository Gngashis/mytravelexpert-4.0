import http from 'node:http';
import fs from 'node:fs';

const BASE_URL = 'http://127.0.0.1:4310';
const SCREENSHOT_DIR = '/tmp/qa-redesign';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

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
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'POST', path }, () => resolve());
    req.end();
  });
}

class CDPClient {
  constructor(target) {
    this.target = target;
    this.ws = new WebSocket(target.webSocketDebuggerUrl);
    this.id = 1;
    this.callbacks = new Map();
  }

  async connect() {
    await new Promise((resolve) => (this.ws.onopen = resolve));
    this.ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const cb = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) cb.reject(new Error(msg.error.message));
        else cb.resolve(msg.result);
      }
    };
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const i = this.id++;
      this.callbacks.set(i, { resolve, reject });
      this.ws.send(JSON.stringify({ id: i, method, params }));
    });
  }

  async close() {
    try {
      this.ws.close();
      await post('/json/close/' + this.target.id);
    } catch {}
  }
}

const VIEWPORTS = [
  { name: '375x812', width: 375, height: 812, mobile: true, scale: 2 },
  { name: '390x844', width: 390, height: 844, mobile: true, scale: 2 },
  { name: '768x1024', width: 768, height: 1024, mobile: false, scale: 2 },
  { name: '1440x900', width: 1440, height: 900, mobile: false, scale: 2 },
  { name: '1920x1080', width: 1920, height: 1080, mobile: false, scale: 1 }
];

const ROUTES = [
  { path: '/', label: 'homepage' },
  { path: '/destinations', label: 'destinations' },
  { path: '/destinations/darjeeling-queen-of-the-himalayas', label: 'destination_detail' },
  { path: '/packages', label: 'packages' },
  { path: '/packages/gangtok-pelling-darjeeling', label: 'package_detail' },
  { path: '/hotels', label: 'hotels' },
  { path: '/hotels/kava-suites', label: 'hotel_canonical_kava' },
  { path: '/taxi', label: 'taxi_fleet' },
  { path: '/planner', label: 'trip_planner' }
];

async function main() {
  console.log('🚀 Starting Comprehensive Multi-Viewport Verification on port 4310...');
  const target = await put('/json/new?' + encodeURIComponent(BASE_URL));
  const cdp = new CDPClient(target);
  await cdp.connect();

  await cdp.send('Page.enable');
  await cdp.send('Network.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  let totalFailures = 0;
  const results = [];

  for (const vp of VIEWPORTS) {
    console.log(`\n========================================`);
    console.log(`📱 Testing Viewport: ${vp.name} (${vp.width}x${vp.height}, mobile: ${vp.mobile})`);
    console.log(`========================================`);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.scale,
      mobile: vp.mobile
    });

    for (const route of ROUTES) {
      const fullUrl = `${BASE_URL}${route.path}`;
      await cdp.send('Page.navigate', { url: fullUrl });
      await new Promise((r) => setTimeout(r, 600)); // wait for render & animations

      // Evaluate page metrics
      const evalResult = await cdp.send('Runtime.evaluate', {
        expression: `(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(docEl.scrollWidth, body.scrollWidth);
          const innerWidth = window.innerWidth;
          const overflow = scrollWidth - innerWidth;

          // Find specific elements causing overflow if any
          const overflowingElements = [];
          if (overflow > 0) {
            const all = document.querySelectorAll('*');
            for (const el of all) {
              const rect = el.getBoundingClientRect();
              if (rect.right > innerWidth + 1) {
                overflowingElements.push({
                  tag: el.tagName.toLowerCase(),
                  id: el.id,
                  class: el.className.toString().slice(0, 60),
                  right: Math.round(rect.right),
                  overflow: Math.round(rect.right - innerWidth)
                });
              }
            }
          }

          // Evaluate touch targets on mobile
          const sub44Targets = [];
          const interactive = document.querySelectorAll('button, a, input, select, textarea');
          interactive.forEach((el) => {
            const rect = el.getBoundingClientRect();
            // only check visible elements in layout
            if (rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight * 4) {
              // check if both dimensions are below 44px
              if (rect.width < 43 && rect.height < 43) {
                const text = (el.innerText || el.getAttribute('aria-label') || el.title || '').trim().slice(0, 30);
                sub44Targets.push({
                  tag: el.tagName.toLowerCase(),
                  text,
                  w: Math.round(rect.width),
                  h: Math.round(rect.height),
                  class: el.className.toString().slice(0, 50)
                });
              }
            }
          });

          // Check hotel route resolution
          const is404 = document.title.includes('404') || !!document.querySelector('[data-not-found]');
          const heading = document.querySelector('h1')?.innerText?.trim()?.slice(0, 60) || '';

          return {
            title: document.title,
            heading,
            scrollWidth,
            innerWidth,
            overflow,
            overflowingCount: overflowingElements.length,
            overflowingSample: overflowingElements.slice(0, 3),
            sub44Count: sub44Targets.length,
            sub44Sample: sub44Targets.slice(0, 3),
            is404
          };
        })()`,
        returnByValue: true
      });

      const res = evalResult.result.value;
      const isClean = res.overflow <= 0 && !res.is404;

      if (!isClean) totalFailures++;

      const statusIcon = isClean ? '✅' : '❌';
      console.log(
        `  ${statusIcon} ${route.path.padEnd(45)} | W:${res.innerWidth}px Scroll:${res.scrollWidth}px | Over:${res.overflow}px | Sub44:<${res.sub44Count}> | 404:${res.is404}`
      );

      if (res.overflow > 0) {
        console.log(`     ⚠️ Overflow detail:`, JSON.stringify(res.overflowingSample));
      }

      // Save screenshot for audit record on 375x812 and 1440x900
      if (vp.name === '375x812' || vp.name === '1440x900') {
        const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
        const shotName = `${SCREENSHOT_DIR}/${vp.name}_${route.label}.jpg`;
        fs.writeFileSync(shotName, Buffer.from(shot.data, 'base64'));
      }

      results.push({ vp: vp.name, route: route.path, ...res });
    }
  }

  // Runway Lookbook touch scroll vertical-pan verification
  console.log(`\n========================================`);
  console.log(`🎡 Verifying Lookbook touch vertical pan behaviour...`);
  console.log(`========================================`);
  await cdp.send('Page.navigate', { url: `${BASE_URL}/` });
  await new Promise((r) => setTimeout(r, 600));
  const runwayStyle = await cdp.send('Runtime.evaluate', {
    expression: `(() => {
      const runway = document.querySelector('[data-runway-lookbook]');
      if (!runway) return { found: false };
      const comp = window.getComputedStyle(runway);
      return {
        found: true,
        touchAction: comp.touchAction,
        overflowX: comp.overflowX,
        overflowY: comp.overflowY
      };
    })()`,
    returnByValue: true
  });
  console.log('Runway Lookbook computed CSS:', runwayStyle.result.value);

  await cdp.close();

  console.log(`\n========================================`);
  console.log(`🏁 VERIFICATION SUMMARY`);
  console.log(`Total checks: ${results.length}`);
  console.log(`Failed checks: ${totalFailures}`);
  console.log(`Screenshots stored in: ${SCREENSHOT_DIR}`);
  console.log(`========================================\n`);

  if (totalFailures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
