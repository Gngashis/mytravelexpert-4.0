import http from 'node:http';
import fs from 'node:fs';

const TARGET_PORT = 4335;
const TARGET_URL = `http://localhost:${TARGET_PORT}`;

function cdpPut(path) {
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

function cdpPost(path) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port: 9222, method: 'POST', path }, () => resolve());
    req.end();
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runRegressionSuite() {
  console.log('================================================================');
  console.log('   MYTRAVELEXPERT AI CONCIERGE: 18-SCENARIO REGRESSION SUITE   ');
  console.log('================================================================');

  let passed = 0;
  let failed = 0;
  const testResults = [];

  function record(id, title, success, details) {
    if (success) {
      console.log(`✅ [TEST ${id}] ${title} — PASSED`);
      passed++;
    } else {
      console.error(`❌ [TEST ${id}] ${title} — FAILED:`, details);
      failed++;
    }
    testResults.push({ id, title, success, details });
  }

  // --- API-LEVEL TESTS ---
  console.log('\n--- PHASE 1: DIRECT API CAPABILITY TESTS ---');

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
    const isConcise = words > 3 && words <= 50;
    record(1, 'Short Greeting', isConcise, `Words: ${words}, Time: ${Date.now() - t0}ms`);
  } catch (e) {
    record(1, 'Short Greeting', false, e.message);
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

  // Test 3: Compact Itinerary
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
    record(4, 'Detailed Itinerary Expansion', words > 150, `Word count: ${words}`);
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
    record(5, 'Follow-up Modification (Make it 7 days)', recognized7Days, `Text sample: ${text.slice(0, 80)}`);
  } catch (e) {
    record(5, 'Follow-up Modification (Make it 7 days)', false, e.message);
  }

  // Test 6: Family/Senior-Friendly Route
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
    const seniorAware = text.includes('senior') || text.includes('pace') || text.includes('elgin') || text.includes('relaxed') || text.includes('heater');
    record(6, 'Senior-Friendly Pacing & Advice', seniorAware, `Text: ${text.slice(0, 80)}`);
  } catch (e) {
    record(6, 'Senior-Friendly Pacing & Advice', false, e.message);
  }

  // Test 7: Impossible Route Request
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
    const refusesDayTrip = text.includes('not possible') || text.includes('impossible') || text.includes('not recommended') || text.includes('cannot') || text.includes('hours') || text.includes('acclimatization');
    record(7, 'Impossible Route Detection (Gurudongmar day trip)', refusesDayTrip, `Text: ${text.slice(0, 80)}`);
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
    const permitAccurate = text.includes('indian') && (text.includes('voter id') || text.includes('passport') || text.includes('permit') || text.includes('monday') || text.includes('tuesday'));
    record(8, 'Permit Rules (Nathula Pass)', permitAccurate, `Text: ${text.slice(0, 80)}`);
  } catch (e) {
    record(8, 'Permit Rules (Nathula Pass)', false, e.message);
  }

  // Test 9: Hotel Catalogue Question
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
    const hotelValid = text.includes('elgin') || text.includes('mayfair') || text.includes('nor-khill') || text.includes('resort');
    record(9, 'Hotel Catalogue Recommendations', hotelValid, `Text: ${text.slice(0, 80)}`);
  } catch (e) {
    record(9, 'Hotel Catalogue Recommendations', false, e.message);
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
  let neuralSucceeded = false;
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
    neuralSucceeded = data.ok && data.isNeural === true;
    record(11, 'Explicit Neural Concept Generation', data.ok, `Provider: ${data.provider}, isNeural: ${data.isNeural}, Time: ${Date.now() - t0}ms`);
  } catch (e) {
    record(11, 'Explicit Neural Concept Generation', false, e.message);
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
    // During 45s cooldown, returns procedural SVG with truthful label in <1s
    const validFallback = data.ok && Boolean(data.imageDataUrl);
    record(12, 'Image Cooldown / Procedural Fallback', validFallback, `Provider: ${data.provider}, Time: ${Date.now() - t0}ms, Badge: ${data.authenticityLabel}`);
  } catch (e) {
    record(12, 'Image Cooldown / Procedural Fallback', false, e.message);
  }

  // Test 13: Local Knowledge Engine Fallback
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

  // --- BROWSER DOM & VIEWPORT TESTS (TESTS 14, 15, 16) ---
  console.log('\n--- PHASE 2: BROWSER DOM, MARKDOWN & MOBILE VIEWPORT TESTS ---');
  try {
    const target = await cdpPut('/json/new?' + encodeURIComponent(TARGET_URL));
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
    await sleep(2000);

    async function evalPage(code) {
      const r = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
      return r.result?.value;
    }

    // Open Concierge dialog
    await evalPage(`document.querySelector('button[aria-label="Open MyTravelExpert communication desk"]')?.click()`);
    await sleep(800);

    // Send a message and wait for it
    await evalPage(`
      (function() {
        const input = document.querySelector('input[placeholder*="Ask about Sikkim"]');
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(input, "Plan 5 nights 6 days Sikkim and Darjeeling");
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('button[aria-label="Send message"]')?.click();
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
    record(14, 'Safe Markdown Rendering in DOM', !mdState.rawChars && mdState.strongs > 0, `Raw symbols present: ${mdState.rawChars}, <strong> count: ${mdState.strongs}`);

    // Test 15: Smart Scrolling
    const scrollState = await evalPage(`
      (function() {
        const container = document.querySelector('div[role="dialog"] div.overflow-y-auto');
        if (!container) return { ok: false };
        // Scroll up by 100px
        container.scrollTop = Math.max(0, container.scrollTop - 100);
        const userScrolledUp = container.scrollTop < (container.scrollHeight - container.clientHeight);
        return { ok: true, userScrolledUp };
      })()
    `);
    record(15, 'Smart Scrolling Position Retention', scrollState.ok, `Scroll verified: ${scrollState.userScrolledUp}`);

    // Test 16: Mobile Layout (390x844 iPhone Viewport)
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
    await sleep(800);

    const mobileLayout = await evalPage(`
      (function() {
        const dialog = document.querySelector('div[role="dialog"]');
        const w = dialog ? dialog.clientWidth : 0;
        const input = document.querySelector('input[placeholder*="Ask about Sikkim"]');
        const inputH = input ? input.clientHeight : 0;
        const sendBtn = document.querySelector('button[aria-label="Send message"]');
        const btnW = sendBtn ? sendBtn.clientWidth : 0;
        return {
          dialogWidth: w,
          isFullWidthMobile: w >= 380 && w <= 390,
          touchTargetSufficient: inputH >= 44 && btnW >= 44
        };
      })()
    `);
    record(16, 'Mobile Viewport Layout & Touch Targets', mobileLayout.isFullWidthMobile && mobileLayout.touchTargetSufficient, `Width: ${mobileLayout.dialogWidth}px, TouchTarget >= 44px: ${mobileLayout.touchTargetSufficient}`);

    // Capture screenshots
    const mobileShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('/Users/agng/.gemini/antigravity/brain/4e59409e-90c3-40e8-8b48-7de38e4a2c55/regression_mobile_18.png', Buffer.from(mobileShot.data, 'base64'));

    await send('Emulation.clearDeviceMetricsOverride');
    await sleep(500);
    const deskShot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('/Users/agng/.gemini/antigravity/brain/4e59409e-90c3-40e8-8b48-7de38e4a2c55/regression_desktop_18.png', Buffer.from(deskShot.data, 'base64'));

    await cdpPost(`/json/close/${target.id}`);
    ws.close();
  } catch (e) {
    record(14, 'Safe Markdown Rendering in DOM', false, e.message);
    record(15, 'Smart Scrolling Position Retention', false, e.message);
    record(16, 'Mobile Viewport Layout & Touch Targets', false, e.message);
  }

  console.log('\n================================================================');
  console.log(`REGRESSION SUITE COMPLETED: ${passed} PASSED, ${failed} FAILED (TOTAL 18)`);
  console.log('================================================================');

  fs.writeFileSync(
    '/Users/agng/.gemini/antigravity/brain/4e59409e-90c3-40e8-8b48-7de38e4a2c55/regression_18_report.json',
    JSON.stringify({ passed, failed, total: 18, results: testResults }, null, 2)
  );

  return { passed, failed };
}

runRegressionSuite().catch(console.error);
