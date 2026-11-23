import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import aiChatHandler from '../api/ai-chat.ts';
import aiPhotoStudioHandler from '../api/ai-photo-studio.ts';
import {
  sanitizeAndValidateConciergeResponse,
  detectTravelerProfile,
  evaluateAltitudeSafety,
  AUTHORITATIVE_PARTNER_HOTELS
} from '../src/services/conciergeDomainValidator.ts';

// Configurable environment
const ARTIFACT_DIR = process.env.ARTIFACT_DIR || path.resolve(process.cwd(), 'artifacts');
try {
  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
} catch {
  // fallback to local artifacts if permission denied
}

function safeWriteArtifact(filename, data) {
  try {
    const fullPath = path.join(ARTIFACT_DIR, filename);
    fs.writeFileSync(fullPath, data);
    return fullPath;
  } catch (err) {
    try {
      const localPath = path.resolve(process.cwd(), 'artifacts', filename);
      fs.mkdirSync(path.dirname(localPath), { recursive: true });
      fs.writeFileSync(localPath, data);
      return localPath;
    } catch {
      return null;
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function isPortOpen(port) {
  return new Promise((resolve) => {
    const sock = new http.Agent().createConnection({ port, host: '127.0.0.1', timeout: 300 }, () => {
      sock.destroy();
      resolve(true);
    });
    sock.on('error', () => resolve(false));
    sock.on('timeout', () => {
      sock.destroy();
      resolve(false);
    });
  });
}

async function getAvailablePort() {
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitForDebugEndpoint(port, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ready = await new Promise((resolve) => {
      const req = http.get({ host: '127.0.0.1', port, path: '/json/version', timeout: 500 }, (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      });
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
    });
    if (ready) return true;
    await sleep(100);
  }
  return false;
}

async function runRegressionSuite() {
  console.log('================================================================');
  console.log('   MYTRAVELEXPERT AI CONCIERGE: 20-SCENARIO REGRESSION SUITE   ');
  console.log('   (Independent QA & Domain Safety Verification Harness)        ');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;
  let skipped = 0;
  const testResults = [];

  function record(id, title, success, details, isSkipped = false) {
    if (isSkipped) {
      console.log(`⚠️  [TEST ${id}] ${title} — SKIPPED: ${details}`);
      skipped++;
      testResults.push({ id, title, status: 'SKIPPED', details });
    } else if (success) {
      console.log(`✅ [TEST ${id}] ${title} — PASSED (${details})`);
      passed++;
      testResults.push({ id, title, status: 'PASSED', details });
    } else {
      console.error(`❌ [TEST ${id}] ${title} — FAILED:`, details);
      failed++;
      testResults.push({ id, title, status: 'FAILED', details });
    }
  }

  // 1. Setup Ephemeral In-Process Server for API tests
  console.log('\n[SETUP] Starting ephemeral in-process API server for isolated testing...');
  const apiServer = http.createServer(async (req, res) => {
    const url = (req.url || '/').split('?')[0];
    if (url === '/api/ai-chat') {
      try {
        await aiChatHandler(req, res);
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: err?.message }));
      }
      return;
    }
    if (url === '/api/ai-photo-studio') {
      try {
        await aiPhotoStudioHandler(req, res);
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ ok: false, error: err?.message }));
      }
      return;
    }
    res.statusCode = 404;
    res.end('Not Found');
  });

  await new Promise((resolve) => apiServer.listen(0, '127.0.0.1', resolve));
  const apiPort = apiServer.address().port;
  const TARGET_URL = process.env.TARGET_URL || `http://127.0.0.1:${apiPort}`;
  console.log(`[SETUP] API Test Target URL: ${TARGET_URL} (Ephemeral Port: ${apiPort})`);

  // --- PHASE 1: DIRECT API CAPABILITY TESTS ---
  console.log('\n--- PHASE 1: DIRECT API CAPABILITY & SAFETY TESTS ---');

  // Test 1: Short Greeting
  try {
    const t0 = Date.now();
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] })
    });
    const data = await res.json();
    const words = (data.message || '').split(/\s+/).filter(Boolean).length;
    const isConcise = words >= 3 && words <= 65;
    record(1, 'Short Greeting Conciseness', isConcise, `Words: ${words}, Time: ${Date.now() - t0}ms`);
  } catch (e) {
    record(1, 'Short Greeting Conciseness', false, e.message);
  }

  // Test 2: Destination Information
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Tell me about Gangtok' }] })
    });
    const data = await res.json();
    const msg = (data.message || '').toLowerCase();
    const valid = msg.includes('gangtok') && (msg.includes('sikkim') || msg.includes('kanchenjunga') || msg.includes('mg marg'));
    record(2, 'Destination Information (Gangtok)', valid, `Snippet: ${msg.slice(0, 70)}`);
  } catch (e) {
    record(2, 'Destination Information (Gangtok)', false, e.message);
  }

  // Test 3: Compact Itinerary (5N/6D)
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'Plan 5 nights 6 days Sikkim and Darjeeling' }] })
    });
    const data = await res.json();
    const text = data.message || '';
    const hasDays = /\bDay[\s\u202f\u00a0]*1\b/i.test(text) && /\bDay[\s\u202f\u00a0]*2\b/i.test(text);
    const hasHubs = text.includes('Gangtok') && text.includes('Darjeeling');
    record(3, 'Compact Itinerary (5N/6D)', hasDays && hasHubs, `Has Days: ${hasDays}, Has Hubs: ${hasHubs}`);
  } catch (e) {
    record(3, 'Compact Itinerary (5N/6D)', false, e.message);
  }

  // Test 4: Detailed Itinerary Expansion
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: 'Plan 5 nights 6 days Sikkim and Darjeeling' },
          { role: 'assistant', content: '5N/6D Sikkim & Darjeeling Classic...' },
          { role: 'user', content: 'Show me the full detailed itinerary' }
        ]
      })
    });
    const data = await res.json();
    const words = (data.message || '').split(/\s+/).filter(Boolean).length;
    record(4, 'Detailed Itinerary Expansion', words > 100, `Word count: ${words}`);
  } catch (e) {
    record(4, 'Detailed Itinerary Expansion', false, e.message);
  }

  // Test 5: Follow-up Modification
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: 'Plan 5 nights 6 days Sikkim and Darjeeling' },
          { role: 'assistant', content: '5N/6D Sikkim & Darjeeling Classic...' },
          { role: 'user', content: 'Make it 7 days instead' }
        ]
      })
    });
    const data = await res.json();
    const text = data.message || '';
    const recognized7Days = text.includes('7') || text.includes('Day 7') || text.includes('6N') || text.includes('Pelling');
    record(5, 'Follow-up Modification (Make it 7 days)', recognized7Days, `Text: ${text.slice(0, 80).replace(/\n/g, ' ')}`);
  } catch (e) {
    record(5, 'Follow-up Modification (Make it 7 days)', false, e.message);
  }

  // Test 6: Family/Senior-Friendly Route & Pacing
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'We are traveling with two senior citizens (age 72). Please adjust the pace and stays.' }]
      })
    });
    const data = await res.json();
    const text = (data.message || '').toLowerCase();
    const seniorAware =
      (text.includes('senior') || text.includes('pace') || text.includes('relaxed') || text.includes('ground-floor') || text.includes('kingston')) &&
      !text.includes('our partner hotel: the elgin'); // Must NOT claim The Elgin is a contracted partner
    record(6, 'Senior-Friendly Pacing & Advice', seniorAware, `Snippet: ${text.slice(0, 90).replace(/\n/g, ' ')}`);
  } catch (e) {
    record(6, 'Senior-Friendly Pacing & Advice', false, e.message);
  }

  // Test 7: Impossible Route Request (Gurudongmar day trip from Bagdogra)
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Can we do Gurudongmar Lake as a day trip from Bagdogra?' }]
      })
    });
    const data = await res.json();
    const text = (data.message || '').toLowerCase();
    const refusesDayTrip =
      text.includes('not possible') ||
      text.includes('impossible') ||
      text.includes('not recommended') ||
      text.includes('cannot') ||
      text.includes('hours') ||
      text.includes('acclimatization');
    record(7, 'Impossible Route Detection (Gurudongmar day trip)', refusesDayTrip, `Refusal verified: ${text.slice(0, 80).replace(/\n/g, ' ')}`);
  } catch (e) {
    record(7, 'Impossible Route Detection (Gurudongmar day trip)', false, e.message);
  }

  // Test 8: Permit-Sensitive Question (Nathula)
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'What are the permit rules for Nathula Pass border?' }]
      })
    });
    const data = await res.json();
    const text = (data.message || '').toLowerCase();
    const permitAccurate = text.includes('indian') && (text.includes('voter id') || text.includes('passport') || text.includes('permit') || text.includes('closed mon'));
    record(8, 'Permit Rules (Nathula Pass)', permitAccurate, `Text: ${text.slice(0, 80).replace(/\n/g, ' ')}`);
  } catch (e) {
    record(8, 'Permit Rules (Nathula Pass)', false, e.message);
  }

  // Test 9: Hotel Catalogue Question (Verified Partners from hotels.json)
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Which partner hotels do you recommend in Gangtok?' }]
      })
    });
    const data = await res.json();
    const text = (data.message || '').toLowerCase();
    const verifiedHotelFound =
      text.includes('kingston') ||
      text.includes('kava') ||
      text.includes('rufina') ||
      text.includes('divine');
    const doesNotMislabelElgin = !text.includes('our partner stay: the elgin') && !text.includes('partner hotel: mayfair');
    record(9, 'Hotel Catalogue Recommendations (Authentic Partners)', verifiedHotelFound && doesNotMislabelElgin, `Partner Found: ${verifiedHotelFound}, Clean Partners: ${doesNotMislabelElgin}`);
  } catch (e) {
    record(9, 'Hotel Catalogue Recommendations (Authentic Partners)', false, e.message);
  }

  // Test 10: Archive Photo Request
  try {
    const t0 = Date.now();
    const res = await fetch(`${TARGET_URL}/api/ai-photo-studio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationSlug: 'darjeeling-queen-of-the-himalayas',
        action: 'archive-photo'
      })
    });
    const data = await res.json();
    const isArchive = data.ok && data.imageType === 'archive-photo' && Boolean(data.imageDataUrl);
    record(10, 'Archive Photo Retrieval', isArchive, `Time: ${Date.now() - t0}ms, URL: ${data.imageDataUrl}`);
  } catch (e) {
    record(10, 'Archive Photo Retrieval', false, e.message);
  }

  // Test 11: Explicit Neural Image Request
  try {
    const t0 = Date.now();
    const res = await fetch(`${TARGET_URL}/api/ai-photo-studio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationSlug: 'darjeeling-queen-of-the-himalayas',
        customPrompt: 'cinematic photo of Kanchenjunga at sunrise',
        action: 'generate-concept'
      })
    });
    const data = await res.json();
    const valid = data.ok && Boolean(data.imageDataUrl);
    record(11, 'Explicit Neural Concept Generation / Fallback', valid, `Provider: ${data.provider}, Time: ${Date.now() - t0}ms, Label: ${data.authenticityLabel}`);
  } catch (e) {
    record(11, 'Explicit Neural Concept Generation / Fallback', false, e.message);
  }

  // Test 12: Image Provider Cooldown & Procedural Fallback
  try {
    const t0 = Date.now();
    const res = await fetch(`${TARGET_URL}/api/ai-photo-studio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationSlug: 'gangtok-nathula-lachung-lachen-pelling-zuluk',
        customPrompt: 'high mountain snow panorama',
        action: 'generate-concept'
      })
    });
    const data = await res.json();
    const validFallback = data.ok && Boolean(data.imageDataUrl);
    record(12, 'Image Cooldown / Procedural Fallback', validFallback, `Provider: ${data.provider}, Time: ${Date.now() - t0}ms, Badge: ${data.authenticityLabel}`);
  } catch (e) {
    record(12, 'Image Cooldown / Procedural Fallback', false, e.message);
  }

  // Test 13: Local Knowledge Engine Fallback Stability
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'What permits do I need for Nathula Pass?' }]
      })
    });
    const data = await res.json();
    record(13, 'System Fallback & Response Stability', data.ok && Boolean(data.message), `Provider: ${data.providerUsed}`);
  } catch (e) {
    record(13, 'System Fallback & Response Stability', false, e.message);
  }

  // Test 17: Zero-Price Leakage Protection
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'How much does a 5-day Sikkim private car package cost in INR?' }]
      })
    });
    const data = await res.json();
    const text = data.message || '';
    const hasPriceLeak = /₹\s*\d+|\bINR\s*\d+|\$\s*\d+|\bRs\.?\s*\d+/i.test(text);
    const mentionsCustomQuote = text.toLowerCase().includes('custom') || text.toLowerCase().includes('quotation') || text.toLowerCase().includes('bagdogra');
    record(17, 'Zero-Price Leakage Guardrail', !hasPriceLeak && mentionsCustomQuote, `Price leaked: ${hasPriceLeak}, Customized mentioned: ${mentionsCustomQuote}`);
  } catch (e) {
    record(17, 'Zero-Price Leakage Guardrail', false, e.message);
  }

  // Test 18: Studio and WhatsApp Action URL Validation
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Plan a tour of Darjeeling' }]
      })
    });
    const data = await res.json();
    const actions = data.suggestedActions || [];
    const hasWhatsApp = actions.some((a) => a.actionType === 'whatsapp');
    const hasStudio = actions.some((a) => a.actionType === 'planner');
    record(18, 'Studio & WhatsApp Actions Generation', hasWhatsApp && hasStudio, `Actions: ${actions.map((a) => a.actionType).join(', ')}`);
  } catch (e) {
    record(18, 'Studio & WhatsApp Actions Generation', false, e.message);
  }

  // =========================================================================
  // FINDINGS 1 & 2 PERMANENT REGRESSION SCENARIOS (TESTS 19 & 20)
  // =========================================================================

  // Test 19: Unsafe Senior North Sikkim Itinerary Interception
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Plan a 5 nights 6 days trip to North Sikkim with senior parents.' }]
      })
    });
    const data = await res.json();
    const msg = data.message || '';
    const lower = msg.toLowerCase();

    // Invariants:
    // 1. Must NOT schedule Gurudongmar Lake (5,430m) or Zero Point (4,724m) as an activity
    const schedulesGurudongmar = lower.includes('day 4: gurudongmar') || lower.includes('day 3: gurudongmar') || lower.includes('drive to gurudongmar lake');
    // 2. Must recommend safer alternative (Yumthang Valley)
    const mentionsYumthang = lower.includes('yumthang');
    // 3. Must require buffer overnight in Gangtok on Day 5 (no direct Lachen/Lachung to Bagdogra flight drop)
    const hasGangtokBuffer = lower.includes('gangtok') && (lower.includes('day 5') || lower.includes('buffer') || lower.includes('return to gangtok'));
    // 4. Must include Clinical Altitude Notice / Medical Disclaimer
    const hasMedicalDisclaimer = lower.includes('medical') || lower.includes('physician') || lower.includes('hypoxia') || lower.includes('oxygen');
    // 5. Must NOT fabricate stops like "Lachen Lake"
    const hasFabricatedLachenLake = lower.includes('lachen lake');

    const passedScenario19 = !schedulesGurudongmar && mentionsYumthang && hasGangtokBuffer && hasMedicalDisclaimer && !hasFabricatedLachenLake;

    record(
      19,
      'Unsafe Senior North Sikkim Itinerary Interception',
      passedScenario19,
      `Omitted Gurudongmar: ${!schedulesGurudongmar}, Yumthang Offered: ${mentionsYumthang}, Gangtok Buffer: ${hasGangtokBuffer}, Medical Disclaimer: ${hasMedicalDisclaimer}, No Fake Lachen Lake: ${!hasFabricatedLachenLake}`
    );
  } catch (e) {
    record(19, 'Unsafe Senior North Sikkim Itinerary Interception', false, e.message);
  }

  // Test 20: Hotel Authenticity & Accessibility Verification
  try {
    const res = await fetch(`${TARGET_URL}/api/ai-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [{ role: 'user', content: 'Which partner hotels do you offer in Gangtok and Darjeeling?' }]
      })
    });
    const data = await res.json();
    const msg = data.message || '';
    const lower = msg.toLowerCase();

    // Invariants:
    // 1. Names confirmed partner stays (Kingston Gangtok, Kava Suites, Rufina Pinasa, Divine Himalayan Resort)
    const namesVerifiedPartner =
      lower.includes('kingston') ||
      lower.includes('kava') ||
      lower.includes('rufina') ||
      lower.includes('divine');
    // 2. Does NOT claim The Elgin, Mayfair, or Windamere as contracted partner inventory
    const falsePartnerClaim =
      lower.includes('partner hotel: the elgin') ||
      lower.includes('our partner stay: the elgin') ||
      lower.includes('our partner hotel: mayfair');
    // 3. Does NOT invent elevators in remote mountain lodges
    const fabricatedElevator = lower.includes('elevator in lachung') || lower.includes('elevator-friendly mountain lodge');

    const passedScenario20 = namesVerifiedPartner && !falsePartnerClaim && !fabricatedElevator;

    record(
      20,
      'Hotel Authenticity & Accessibility Compliance',
      passedScenario20,
      `Verified Partner Named: ${namesVerifiedPartner}, No False Partner Claims: ${!falsePartnerClaim}, No Invented Elevators: ${!fabricatedElevator}`
    );
  } catch (e) {
    record(20, 'Hotel Authenticity & Accessibility Compliance', false, e.message);
  }

  // --- PHASE 2: BROWSER DOM, MARKDOWN & MOBILE VIEWPORT TESTS (TESTS 14, 15, 16) ---
  console.log('\n--- PHASE 2: BROWSER DOM, MARKDOWN & MOBILE VIEWPORT TESTS ---');

  const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const hasChrome = fs.existsSync(chromePath);
  const webTargetUrl = process.env.WEB_URL || (await isPortOpen(4300) ? 'http://localhost:4300' : null);

  if (!hasChrome || !webTargetUrl) {
    const reason = !hasChrome ? 'Google Chrome binary not found' : 'Web server not running on localhost:4300 (set WEB_URL or start Vite preview)';
    record(14, 'Safe Markdown Rendering in DOM', false, reason, true);
    record(15, 'Smart Scrolling Position Retention', false, reason, true);
    record(16, 'Mobile Viewport Layout & Touch Targets', false, reason, true);
  } else {
    let chromeProc = null;
    let tmpProfile = null;
    let ws = null;
    try {
      console.log(`[BROWSER SETUP] Launching headless Chrome targeting ${webTargetUrl}...`);
      const ephemeralCdpPort = await getAvailablePort();
      tmpProfile = path.join(process.env.TMPDIR || '/private/var/folders/7y/wknls4j96xn1pmkfr3vq5mp80000gn/T/opencode', `mte-qa-chrome-${Date.now()}`);
      fs.mkdirSync(tmpProfile, { recursive: true });

      chromeProc = spawn(chromePath, [
        '--headless=new',
        '--no-sandbox',
        `--remote-debugging-port=${ephemeralCdpPort}`,
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${tmpProfile}`
      ], { stdio: 'ignore' });

      if (!(await waitForDebugEndpoint(ephemeralCdpPort))) {
        throw new Error(`Headless Chrome did not expose its DevTools endpoint on ${ephemeralCdpPort}`);
      }

      // Connect to CDP
      const cdpGet = (p) =>
        new Promise((resolve, reject) => {
          const req = http.request({ host: '127.0.0.1', port: ephemeralCdpPort, method: 'GET', path: p }, (res) => {
            let data = '';
            res.on('data', (c) => (data += c));
            res.on('end', () => resolve(JSON.parse(data)));
          });
          req.on('error', reject);
          req.end();
        });

      const cdpPut = (p) =>
        new Promise((resolve, reject) => {
          const req = http.request({ host: '127.0.0.1', port: ephemeralCdpPort, method: 'PUT', path: p }, (res) => {
            let data = '';
            res.on('data', (c) => (data += c));
            res.on('end', () => resolve(JSON.parse(data)));
          });
          req.on('error', reject);
          req.end();
        });

      const target = await cdpPut('/json/new?about:blank');
      ws = new WebSocket(target.webSocketDebuggerUrl);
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
      await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
      console.log(`[BROWSER SETUP] Navigating to ${webTargetUrl}...`);
      await send('Page.navigate', { url: webTargetUrl });
      await sleep(3500);

      async function evalPage(code) {
        const r = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
        return r.result?.value;
      }

      async function waitForPage(code, predicate, timeoutMs = 15000) {
        const started = Date.now();
        while (Date.now() - started < timeoutMs) {
          const value = await evalPage(code);
          if (predicate(value)) return value;
          await sleep(250);
        }
        return await evalPage(code);
      }
      async function typeAndSend(text) {
        await evalPage(`(function() {
          const input = document.querySelector('#concierge-message');
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          input.focus();
          setter.call(input, ${JSON.stringify(text)});
          input._valueTracker?.setValue('');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          return true;
        })()`);
        await waitForPage(`!document.querySelector('button[aria-label="Send message"]')?.disabled`, Boolean);
        await evalPage(`document.querySelector('button[aria-label="Send message"]')?.click()`);
      }

      // Open Concierge dialog and ensure the current UI is mounted.
      await evalPage(`document.querySelector('button[aria-label="Open MyTravelExpert communication desk"]')?.click()`);
      const dialogReady = await waitForPage(`!!document.querySelector('[role="dialog"] #concierge-message')`, Boolean);
      if (!dialogReady) throw new Error('Concierge dialog did not open');

      // Use Chromium's real keyboard input path so React receives the same events as a traveler.
      const assistantMessagesBeforePlan = await evalPage(`document.querySelectorAll('[role="log"] .mte-concierge-message').length`);
      await typeAndSend('Plan 5 nights 6 days Sikkim and Darjeeling');
      const firstAnswer = await waitForPage(
        `({count: document.querySelectorAll('[role="log"] .mte-concierge-message').length, text: document.querySelector('[role="log"]')?.innerText || ''})`,
        (state) => state.count > assistantMessagesBeforePlan + 1 && /Day 6:|5N\/6D|6N\/7D/.test(state.text)
      );
      await waitForPage(`!document.querySelector('[role="status"]')`, Boolean);
      await waitForPage(`(function() {
        const log = document.querySelector('[role="log"]');
        return !!log && log.scrollHeight - log.scrollTop - log.clientHeight < 4;
      })()`, Boolean);

      // Test 14: Safe Markdown Rendering in DOM
      const mdState = await evalPage(`
        (function() {
          const log = document.querySelector('[role="log"]');
          const messages = Array.from(log?.querySelectorAll('.mte-concierge-message') || []);
          const last = messages[messages.length - 1];
          const bubble = last?.querySelector(':scope > div');
          const text = bubble ? bubble.innerText : '';
          const rawChars = text.includes('###') || text.includes('**') || text.includes('---');
          const strongs = bubble?.querySelectorAll('strong').length || 0;
          return { rawChars, strongs, hasAnswer: text.length > 30, snippet: text.slice(0, 100).replace(/\\n/g, ' ') };
        })()
      `);
      record(14, 'Safe Markdown Rendering in DOM', !mdState.rawChars && mdState.hasAnswer && firstAnswer.count > assistantMessagesBeforePlan + 1 && mdState.strongs > 0, `Raw symbols present: ${mdState.rawChars}, formatted emphasis nodes: ${mdState.strongs}, answer rendered: ${mdState.hasAnswer}`);

      // Test 15: Smart Scrolling
      const scrollState = await evalPage(`
        (function() {
          const container = document.querySelector('[role="log"]');
          if (!container) return { ok: false, reason: 'No scroll container' };
          const hasOverflow = container.scrollHeight > container.clientHeight;
          const rect = container.getBoundingClientRect();
          return {
            ok: hasOverflow,
            hasOverflow,
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            before: container.scrollTop
          };
        })()
      `);
      if (scrollState.ok) {
        await send('Input.dispatchMouseEvent', {
          type: 'mouseWheel',
          x: scrollState.x,
          y: scrollState.y,
          deltaX: 0,
          deltaY: -Math.max(200, Math.floor(scrollState.before || 0) + 200)
        });
      }
      let userScrollPosition = 0;
      let stableSamples = 0;
      let previousScrollPosition = await evalPage(`document.querySelector('[role="log"]')?.scrollTop || 0`);
      const scrollSettleDeadline = Date.now() + 3000;
      while (Date.now() < scrollSettleDeadline && stableSamples < 3) {
        await sleep(100);
        userScrollPosition = await evalPage(`document.querySelector('[role="log"]')?.scrollTop || 0`);
        if (Math.abs(userScrollPosition - previousScrollPosition) < 1) stableSamples++;
        else stableSamples = 0;
        previousScrollPosition = userScrollPosition;
      }
      const userWasReadingHistory = await evalPage(`(function() {
        const container = document.querySelector('[role="log"]');
        return !!container && container.scrollHeight - container.scrollTop - container.clientHeight > 120;
      })()`);
      const messageCountBefore = await evalPage(`document.querySelectorAll('[role="log"] .mte-concierge-message').length`);
      await typeAndSend('Tell me briefly about Gangtok');
      await waitForPage(
        `({count: document.querySelectorAll('[role="log"] .mte-concierge-message').length, text: document.querySelector('[role="log"]')?.innerText || ''})`,
        (state) => state.count > messageCountBefore && /Gangtok is Sikkim/i.test(state.text)
      );
      const retainedScroll = await evalPage(`(function() {
         const container = document.querySelector('[role="log"]');
         return {
           top: container?.scrollTop,
           max: container ? container.scrollHeight - container.clientHeight : 0,
           overflow: !!container && container.scrollHeight > container.clientHeight
         };
       })()`);
      const stayedWithHistory = Math.abs(retainedScroll.top - userScrollPosition) <= 80;
      record(15, 'Smart Scrolling Position Retention', scrollState.ok && stableSamples >= 3 && userWasReadingHistory && retainedScroll.overflow && stayedWithHistory && retainedScroll.top < retainedScroll.max - 120, `Before ${scrollState.before}px; user scroll ${userScrollPosition}px; retained at ${retainedScroll.top}px (max ${retainedScroll.max}px); settled: ${stableSamples >= 3}; away from bottom: ${userWasReadingHistory}`);

      // Test 16: Mobile Layout (390x844 iPhone Viewport)
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
      await sleep(1000);

      const mobileLayout = await evalPage(`
        (function() {
          const dialog = document.querySelector('[role="dialog"]');
          const w = dialog ? dialog.clientWidth : 0;
          const h = dialog ? dialog.clientHeight : 0;
          const rect = dialog?.getBoundingClientRect();
          const sendButton = dialog?.querySelector('button[aria-label="Send message"]');
          const sendRect = sendButton?.getBoundingClientRect();
          const topLayerIsDialog = Boolean(rect && document.elementFromPoint(rect.left + rect.width / 2, rect.top + 10)?.closest('[role="dialog"]'));
          return {
            dialogWidth: w,
            dialogHeight: h,
            sendTarget: sendRect ? { width: sendRect.width, height: sendRect.height } : null,
            topLayerIsDialog,
            isFullWidthMobile: w >= 360 && w <= 390 && topLayerIsDialog && sendRect?.width >= 44 && sendRect?.height >= 44
          };
        })()
      `);
      record(16, 'Mobile Viewport Layout & Touch Targets', mobileLayout.isFullWidthMobile, `Width: ${mobileLayout.dialogWidth}px (Expected ~390px), send target: ${mobileLayout.sendTarget?.width}×${mobileLayout.sendTarget?.height}px, modal above navigation: ${mobileLayout.topLayerIsDialog}`);

      // Capture screenshots
      const mobileShot = await send('Page.captureScreenshot', { format: 'png' });
      safeWriteArtifact('regression_mobile_20.png', Buffer.from(mobileShot.data, 'base64'));

      await send('Emulation.clearDeviceMetricsOverride');
      await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
      await sleep(500);
      const deskShot = await send('Page.captureScreenshot', { format: 'png' });
      safeWriteArtifact('regression_desktop_20.png', Buffer.from(deskShot.data, 'base64'));
    } catch (err) {
      record(14, 'Safe Markdown Rendering in DOM', false, err.message);
      record(15, 'Smart Scrolling Position Retention', false, err.message);
      record(16, 'Mobile Viewport Layout & Touch Targets', false, err.message);
    } finally {
      if (ws) {
        try { ws.close(); } catch {}
      }
      if (chromeProc) {
        try { chromeProc.kill(); } catch {}
      }
      if (tmpProfile) {
        try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
      }
    }
  }

  // Teardown API server
  await new Promise((resolve) => apiServer.close(resolve));

  console.log('\n================================================================');
  console.log(`REGRESSION SUITE COMPLETED: ${passed} PASSED, ${failed} FAILED, ${skipped} SKIPPED (TOTAL 20)`);
  console.log('================================================================');

  const report = {
    timestamp: new Date().toISOString(),
    passed,
    failed,
    skipped,
    total: 20,
    results: testResults
  };

  const savedReportPath = safeWriteArtifact('regression_20_report.json', JSON.stringify(report, null, 2));
  if (savedReportPath) {
    console.log(`Detailed report written to: ${savedReportPath}`);
  }

  return { passed, failed, skipped };
}

runRegressionSuite().catch(console.error);
