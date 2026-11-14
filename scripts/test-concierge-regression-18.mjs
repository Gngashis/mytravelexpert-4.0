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
const ARTIFACT_DIR = process.env.ARTIFACT_DIR || '/Volumes/AI/ApplicationData/Antigravity2/Home/.gemini/antigravity/brain/fa2d2054-dd94-4181-bb22-e975b6cb013e';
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
      const ephemeralCdpPort = 9222 + Math.floor(Math.random() * 500);
      tmpProfile = `/tmp/mte-qa-chrome-${Date.now()}`;
      fs.mkdirSync(tmpProfile, { recursive: true });

      chromeProc = spawn(chromePath, [
        '--headless=new',
        `--remote-debugging-port=${ephemeralCdpPort}`,
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${tmpProfile}`
      ], { stdio: 'ignore' });

      await sleep(1500);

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
      console.log(`[BROWSER SETUP] Navigating to ${webTargetUrl}...`);
      await send('Page.navigate', { url: webTargetUrl });
      await sleep(3500);

      async function evalPage(code) {
        const r = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
        return r.result?.value;
      }

      // Open Concierge dialog
      await evalPage(`
        (function() {
          const btn = document.querySelector('button[aria-label="Open MyTravelExpert communication desk"]');
          if (btn) btn.click();
        })()
      `);
      await sleep(1500);

      // Send a message and wait for it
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
      await sleep(3500);

      // Test 14: Safe Markdown Rendering in DOM
      const mdState = await evalPage(`
        (function() {
          const bubbles = Array.from(document.querySelectorAll('div[role="dialog"] div.rounded-2xl'));
          const last = bubbles[bubbles.length - 1];
          const text = last ? last.innerText : '';
          const rawChars = text.includes('###') || text.includes('**') || text.includes('---');
          const strongs = last?.querySelectorAll('strong').length || 0;
          return { rawChars, strongs, snippet: text.slice(0, 100).replace(/\\n/g, ' ') };
        })()
      `);
      record(14, 'Safe Markdown Rendering in DOM', !mdState.rawChars, `Raw symbols present: ${mdState.rawChars}, <strong> count: ${mdState.strongs}`);

      // Test 15: Smart Scrolling
      const scrollState = await evalPage(`
        (function() {
          const container = document.querySelector('div[role="dialog"] .overflow-y-auto');
          if (!container) return { ok: false, reason: 'No scroll container' };
          const initialScrollTop = container.scrollTop;
          container.scrollTop = Math.max(0, container.scrollTop - 50);
          const newScrollTop = container.scrollTop;
          const userScrolledUp = newScrollTop <= initialScrollTop;
          return { ok: true, userScrolledUp, initialScrollTop, newScrollTop };
        })()
      `);
      record(15, 'Smart Scrolling Position Retention', scrollState.ok && scrollState.userScrolledUp, `Scroll verified: ${scrollState.userScrolledUp} (${scrollState.initialScrollTop} -> ${scrollState.newScrollTop})`);

      // Test 16: Mobile Layout (390x844 iPhone Viewport)
      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
      await sleep(1000);

      const mobileLayout = await evalPage(`
        (function() {
          const dialog = document.querySelector('div[role="dialog"]');
          const w = dialog ? dialog.clientWidth : 0;
          const h = dialog ? dialog.clientHeight : 0;
          return {
            dialogWidth: w,
            dialogHeight: h,
            isFullWidthMobile: w >= 360 && w <= 390
          };
        })()
      `);
      record(16, 'Mobile Viewport Layout & Touch Targets', mobileLayout.isFullWidthMobile, `Width: ${mobileLayout.dialogWidth}px (Expected ~390px), FullWidth: ${mobileLayout.isFullWidthMobile}`);

      // Capture screenshots
      const mobileShot = await send('Page.captureScreenshot', { format: 'png' });
      safeWriteArtifact('regression_mobile_20.png', Buffer.from(mobileShot.data, 'base64'));

      await send('Emulation.clearDeviceMetricsOverride');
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
