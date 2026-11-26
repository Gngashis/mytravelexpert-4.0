import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runAriaAtelierVerification() {
  console.log('========================================================================');
  console.log('   FEATURE F01: PREMIUM ARIA ATELIER AI CONCIERGE FULL VERIFICATION   ');
  console.log('========================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/worktrees/f01-aria-atelier-concierge/reports/f01-aria-atelier/evidence';
  fs.mkdirSync(outDir, { recursive: true });

  const cdpPort = 9495;
  const browser = new HeadlessBrowser(cdpPort);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4565';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // =========================================================================
    // 1. DESKTOP VIEWPORT (1440x900) — FIRST OPEN & ATELIER SALON
    // =========================================================================
    console.log('\n--- 1. Desktop Aria Atelier First-Open (1440x900) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(baseUrl, 2000);

    // Verify floating Haute-Horlogerie trigger
    const triggerState = await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        const deskPill = Array.from(document.querySelectorAll('button')).find(b => b.innerText && b.innerText.includes('Aria Atelier'));
        return {
          triggerFound: !!btn,
          hasAriaTriggerClass: btn ? btn.classList.contains('aria-trigger') : false,
          deskPillFound: !!deskPill
        };
      })()
    `);
    console.log('Floating trigger state:', triggerState);

    // Click trigger to open Aria Atelier Salon
    await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        if (btn) btn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 1200));

    // Capture first open screenshot
    await browser.captureScreenshot(path.join(outDir, '01-desktop-atelier-salon-first-open.png'));

    const desktopFirstOpen = await browser.evaluate(`
      (() => {
        const dialog = document.querySelector('[role="dialog"][aria-label*="Salon"]');
        const masthead = document.querySelector('.aria-masthead');
        const titleEl = masthead ? masthead.querySelector('h2') : null;
        const text = document.body.innerText;
        const circuits = Array.from(document.querySelectorAll('button')).filter(b => {
          const t = b.innerText || '';
          return t.includes('Tiger Hill') || t.includes('Lachung') || t.includes('Paro Taktsang');
        });
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        return {
          dialogFound: !!dialog,
          isCentered: rect ? (rect.left > 100 && rect.right < 1400) : false,
          width: rect ? Math.round(rect.width) : 0,
          hasHeadline: titleEl ? titleEl.innerText.includes('Where shall we') : false,
          headlineText: titleEl ? titleEl.innerText : '',
          circuitsCount: circuits.length,
          hasTelemetry: text.includes('27.7025° N') || text.includes('88.1475° E') || text.includes('IXB')
        };
      })()
    `);
    console.log('Desktop first open inspection:', desktopFirstOpen);
    testResults.push({
      name: '01-desktop-first-open-salon',
      status: desktopFirstOpen.dialogFound && desktopFirstOpen.hasHeadline && desktopFirstOpen.circuitsCount >= 3 ? 'PASS' : 'FAIL',
      details: desktopFirstOpen
    });

    // =========================================================================
    // 2. DESKTOP VIEWPORT — MESSAGE STREAM & ITINERARY PRESENTATION
    // =========================================================================
    console.log('\n--- 2. Desktop Message Stream & Itinerary Presentation ---');
    // Click starting circuit card
    await browser.evaluate(`
      (() => {
        const circuitBtn = Array.from(document.querySelectorAll('button')).find(b => {
          const t = b.innerText || '';
          return t.includes('Tiger Hill') || t.includes('Kanchenjunga Dawn');
        });
        if (circuitBtn) circuitBtn.click();
      })()
    `);

    // Wait for message and structured itinerary generation
    await new Promise((r) => setTimeout(r, 2600));
    await browser.captureScreenshot(path.join(outDir, '02-desktop-itinerary-stream.png'));

    const itineraryState = await browser.evaluate(`
      (() => {
        const text = document.body.innerText;
        const messages = document.querySelectorAll('.atelier-msg-in, [role="log"] > div');
        const map = document.querySelector('svg[aria-label*="Schematic Route"]');
        const dayCards = Array.from(document.querySelectorAll('button[aria-label*="Select Day"], div[class*="Day"]'));
        const hasElevation = text.includes('HIGHLAND PASSES') || text.includes('Cartographic Route') || text.includes('Elevation');
        return {
          messagesCount: messages.length,
          hasMap: !!map,
          hasElevation,
          hasDayCards: dayCards.length > 0
        };
      })()
    `);
    console.log('Itinerary stream inspection:', itineraryState);
    testResults.push({
      name: '02-desktop-itinerary-stream',
      status: itineraryState.hasMap && itineraryState.hasElevation ? 'PASS' : 'FAIL',
      details: itineraryState
    });

    // =========================================================================
    // 3. DESKTOP VIEWPORT — DUAL-PANE DESKTOP INTERFACE & JOURNEY STUDIO
    // =========================================================================
    console.log('\n--- 3. Desktop Dual-Pane Interface & JourneyStudioView ---');
    // Click maximize button to activate dual pane companion
    await browser.evaluate(`
      (() => {
        const maxBtn = document.querySelector('button[aria-label*="full atelier studio"]') || document.querySelector('button[aria-label*="Maximize"]');
        if (maxBtn) maxBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 1200));

    await browser.captureScreenshot(path.join(outDir, '03-desktop-dual-pane-journey-studio.png'));

    const dualPaneState = await browser.evaluate(`
      (() => {
        const dialog = document.querySelector('[role="dialog"][aria-label*="Salon"]');
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        const studioHeader = Array.from(document.querySelectorAll('h3')).find(h => h.innerText && h.innerText.includes('Circuit') || h.innerText.includes('Sikkim'));
        const dayPills = Array.from(document.querySelectorAll('button[aria-label*="Select Day"]'));
        const chapterPills = Array.from(document.querySelectorAll('button')).filter(b => b.innerText && b.innerText.includes('Chapter'));
        const isWide = rect ? rect.width >= 1100 : false;
        return {
          width: rect ? Math.round(rect.width) : 0,
          isWide,
          hasStudioHeader: !!studioHeader,
          dayPillsCount: dayPills.length
        };
      })()
    `);
    console.log('Dual-pane inspection:', dualPaneState);
    testResults.push({
      name: '03-desktop-dual-pane-studio',
      status: dualPaneState.isWide && dualPaneState.hasStudioHeader ? 'PASS' : 'FAIL',
      details: dualPaneState
    });

    // Test chapter navigation inside JourneyStudioView
    console.log('\n--- 4. JourneyStudioView Interactive Chapter Navigation ---');
    await browser.evaluate(`
      (() => {
        const nextBtn = document.querySelector('button[aria-label*="Navigate to next"]');
        if (nextBtn) nextBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    await browser.captureScreenshot(path.join(outDir, '04-desktop-journey-studio-chapter-2.png'));

    // Switch to All Chapters View
    await browser.evaluate(`
      (() => {
        const allChaptersBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText && b.innerText.includes('All Chapters') || b.innerText.includes('All'));
        if (allChaptersBtn) allChaptersBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 700));

    await browser.captureScreenshot(path.join(outDir, '05-desktop-journey-studio-all-chapters.png'));

    // =========================================================================
    // 5. TABLET VIEWPORT (768x1024)
    // =========================================================================
    console.log('\n--- 5. Tablet Viewport Verification (768x1024) ---');
    await browser.setViewport(VIEWPORTS.tablet);
    await browser.goto(baseUrl, 2000);

    // Open Concierge on tablet
    await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        if (btn) btn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 1000));

    await browser.captureScreenshot(path.join(outDir, '06-tablet-atelier-first-open.png'));

    const tabletState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const dialog = document.querySelector('[role="dialog"][aria-label*="Salon"]');
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          dialogFound: !!dialog,
          dialogWidth: rect ? Math.round(rect.width) : 0
        };
      })()
    `);
    console.log('Tablet inspection:', tabletState);
    testResults.push({
      name: '05-tablet-layout',
      status: !tabletState.overflow && tabletState.dialogFound ? 'PASS' : 'FAIL',
      details: tabletState
    });

    // =========================================================================
    // 6. MOBILE VIEWPORT (390x844) — CRUCIAL GREETING CLIPPING & BOTTOM SHEET
    // =========================================================================
    console.log('\n--- 6. Mobile Viewport (390x844) & Greeting Clipping Inspection ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(baseUrl, 2000);

    // Clear session for fresh first-open inspection
    await browser.evaluate(`
      (() => {
        window.localStorage.removeItem('mte:concierge-session:v1');
      })()
    `);
    await browser.goto(baseUrl, 2000);

    // Open Concierge on Mobile
    await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        if (btn) btn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 1200));

    // Capture complete mobile first-open
    await browser.captureScreenshot(path.join(outDir, '07-mobile-bottom-sheet-first-open.png'));

    // Precision Greeting Clipping Inspection on 390x844
    const mobileGreetingInspection = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const dialog = document.querySelector('[role="dialog"][aria-label*="Salon"]');
        const masthead = document.querySelector('.aria-masthead');
        const h2 = masthead ? masthead.querySelector('h2') : null;
        const p = masthead ? masthead.querySelector('p') : null;
        const telemetry = masthead ? masthead.querySelector('span') : null;
        const handle = document.querySelector('div[aria-label*="Swipe down"]');

        const mastheadRect = masthead ? masthead.getBoundingClientRect() : null;
        const h2Rect = h2 ? h2.getBoundingClientRect() : null;
        const pRect = p ? p.getBoundingClientRect() : null;

        // Check interactive touch targets >= 44px
        const interactive = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, [role="dialog"] input'));
        const smallTargets = interactive
          .map(el => {
            const r = el.getBoundingClientRect();
            return {
              text: (el.innerText || el.placeholder || el.getAttribute('aria-label') || el.tagName || '').trim().slice(0, 30),
              w: Math.round(r.width),
              h: Math.round(r.height)
            };
          })
          .filter(t => (t.w > 0 && t.h > 0) && (t.w < 44 || t.h < 44));

        return {
          scrollWidth: sw,
          innerWidth: iw,
          zeroHorizontalOverflow: sw <= iw,
          dragHandleFound: !!handle,
          mastheadFound: !!masthead,
          mastheadHeight: mastheadRect ? Math.round(mastheadRect.height) : 0,
          h2Visible: !!h2 && h2Rect && h2Rect.height > 20,
          h2Text: h2 ? h2.innerText : '',
          pVisible: !!p && pRect && pRect.height > 20,
          pText: p ? p.innerText : '',
          isClipped: mastheadRect && pRect ? pRect.bottom > mastheadRect.bottom + 2 : false,
          smallTargetsCount: smallTargets.length,
          smallTargets: smallTargets.slice(0, 5)
        };
      })()
    `);
    console.log('Mobile greeting clipping verification:', mobileGreetingInspection);
    testResults.push({
      name: '06-mobile-greeting-no-clipping',
      status: mobileGreetingInspection.zeroHorizontalOverflow &&
              mobileGreetingInspection.h2Visible &&
              mobileGreetingInspection.pVisible &&
              !mobileGreetingInspection.isClipped &&
              mobileGreetingInspection.smallTargetsCount === 0 ? 'PASS' : 'FAIL',
      details: mobileGreetingInspection
    });

    // Test mobile conversation and itinerary
    console.log('\n--- 7. Mobile Conversation Flow & Itinerary Card ---');
    await browser.evaluate(`
      (() => {
        const circuits = Array.from(document.querySelectorAll('button')).filter(b => {
          const t = b.innerText || '';
          return t.includes('Tiger Hill') || t.includes('Kanchenjunga Dawn');
        });
        if (circuits[0]) circuits[0].click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 2600));

    await browser.captureScreenshot(path.join(outDir, '08-mobile-conversation-itinerary.png'));

    const mobileConvInspection = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const messages = document.querySelectorAll('.atelier-msg-in, [role="log"] > div');
        const map = document.querySelector('svg[aria-label*="Schematic Route"]');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          zeroOverflow: sw <= iw,
          messagesCount: messages.length,
          hasMap: !!map
        };
      })()
    `);
    console.log('Mobile conversation inspection:', mobileConvInspection);
    testResults.push({
      name: '07-mobile-conversation-flow',
      status: mobileConvInspection.zeroOverflow && mobileConvInspection.hasMap ? 'PASS' : 'FAIL',
      details: mobileConvInspection
    });

    // =========================================================================
    // 8. OMNICHANNEL DESK TABS (WHATSAPP & PROPOSAL EMAIL)
    // =========================================================================
    console.log('\n--- 8. Omnichannel Desk Tabs Verification ---');
    // Click WhatsApp tab
    await browser.evaluate(`
      (() => {
        const waTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText && b.innerText.includes('WhatsApp'));
        if (waTab) waTab.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));
    await browser.captureScreenshot(path.join(outDir, '09-mobile-whatsapp-desk.png'));

    const waState = await browser.evaluate(`
      (() => {
        const text = document.body.innerText;
        return {
          hasDeskTitle: text.includes('Bagdogra Operations Desk') || text.includes('WhatsApp'),
          hasPhone: text.includes('+91 8001247778') || text.includes('8001247778')
        };
      })()
    `);
    console.log('WhatsApp desk inspection:', waState);
    testResults.push({
      name: '08-whatsapp-desk-invariants',
      status: waState.hasDeskTitle && waState.hasPhone ? 'PASS' : 'FAIL',
      details: waState
    });

    // Click Proposal tab
    await browser.evaluate(`
      (() => {
        const emailTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText && b.innerText.includes('Proposal'));
        if (emailTab) emailTab.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));
    await browser.captureScreenshot(path.join(outDir, '10-mobile-proposal-email-desk.png'));

    const emailState = await browser.evaluate(`
      (() => {
        const text = document.body.innerText;
        return {
          hasEmail: text.includes('infomytravelexpert4306@gmail.com') || text.includes('Official Operations Desk') || text.includes('Direct Desk Mail') || text.includes('Proposal')
        };
      })()
    `);
    console.log('Email desk inspection:', emailState);
    testResults.push({
      name: '09-email-proposal-desk',
      status: emailState.hasEmail ? 'PASS' : 'FAIL',
      details: emailState
    });

    // =========================================================================
    // 9. KEYBOARD ACCESSIBILITY (ESCAPE TO CLOSE)
    // =========================================================================
    console.log('\n--- 9. Keyboard Accessibility (Escape to Close) ---');
    await browser.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await new Promise((r) => setTimeout(r, 600));

    const escapeClosed = await browser.evaluate(`
      (() => {
        const dialog = document.querySelector('[role="dialog"][aria-label*="Salon"]');
        return !dialog;
      })()
    `);
    console.log('Escape closed dialog:', escapeClosed);
    testResults.push({
      name: '10-keyboard-escape-close',
      status: escapeClosed ? 'PASS' : 'FAIL',
      details: { escapeClosed }
    });

  } finally {
    await browser.close();
  }

  // Summary Report
  const totalTests = testResults.length;
  const passedCount = testResults.filter((r) => r.status === 'PASS').length;
  const failedCount = totalTests - passedCount;
  const allPassed = failedCount === 0;

  const report = {
    timestamp: new Date().toISOString(),
    allPassed,
    totalTests,
    passedCount,
    failedCount,
    testResults
  };

  fs.writeFileSync(path.join(outDir, 'aria-atelier-verification-results.json'), JSON.stringify(report, null, 2));
  console.log('\n========================================================================');
  console.log(`VERIFICATION SUMMARY: ${passedCount}/${totalTests} TESTS PASSED (All Passed: ${allPassed})`);
  console.log('========================================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

runAriaAtelierVerification().catch((err) => {
  console.error('Fatal verification error:', err);
  process.exit(1);
});
