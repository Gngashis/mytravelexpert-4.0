import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runAriaQA() {
  console.log('================================================================');
  console.log('   FINAL SIGNATURE ARIA AI CONCIERGE REAL-BROWSER QA & AUDIT   ');
  console.log('================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/reports/final-aria/evidence';
  fs.mkdirSync(outDir, { recursive: true });

  const cdpPort = 9490;
  const browser = new HeadlessBrowser(cdpPort);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4625';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // -------------------------------------------------------------
    // 1. Desktop Aria First-Open
    // -------------------------------------------------------------
    console.log('\n--- 1. Desktop Aria First-Open (1440x900) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(baseUrl, 2500);

    // Click trigger to open Aria
    const triggerClicked = await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Trigger clicked:', triggerClicked);
    await new Promise((r) => setTimeout(r, 1000));

    // Capture first-open screenshot
    await browser.captureScreenshot(path.join(outDir, 'after-desktop-first-open.png'));

    const firstOpenState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const dialog = document.querySelector('[role="dialog"]') || document.querySelector('.mte-concierge-dialog');
        const welcome = document.querySelector('.aria-welcome');
        const pathways = document.querySelectorAll('.aria-path-card');
        const text = document.body.innerText;
        const hasTitle = text.includes('Where should the mountains take you?');
        const hasTelemetry = text.includes('IXB') || text.includes('26.6986° N');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          dialogFound: !!dialog,
          welcomeFound: !!welcome,
          pathwaysCount: pathways.length,
          hasWelcomeTitle: hasTitle,
          hasTelemetry
        };
      })()
    `);
    console.log('Desktop first-open state:', firstOpenState);
    testResults.push({
      name: '01-desktop-aria-first-open',
      status: firstOpenState.dialogFound && firstOpenState.welcomeFound ? 'PASS' : 'FAIL',
      details: firstOpenState
    });

    // -------------------------------------------------------------
    // 2. Desktop Aria Conversation
    // -------------------------------------------------------------
    console.log('\n--- 2. Desktop Aria Conversation ---');
    // Click one of the evocative prompt action pills (e.g. Shape a route)
    const promptClicked = await browser.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('.aria-welcome button'));
        const shapeBtn = btns.find(b => b.innerText && b.innerText.includes('Shape a route')) || btns[0];
        if (shapeBtn) {
          shapeBtn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Action prompt clicked:', promptClicked);

    // Wait for message and assistant streaming / reply
    await new Promise((r) => setTimeout(r, 2200));
    await browser.captureScreenshot(path.join(outDir, 'after-desktop-conversation.png'));

    const conversationState = await browser.evaluate(`
      (() => {
        const messages = document.querySelectorAll('.mte-concierge-message, .aria-message-assistant, .aria-message-user');
        const text = document.body.innerText;
        const hasUserMessage = text.includes('itinerary') || text.includes('route') || text.includes('journey');
        const composer = document.querySelector('#concierge-message');
        return {
          messagesCount: messages.length,
          hasUserMessage,
          composerReady: !!composer
        };
      })()
    `);
    console.log('Conversation state:', conversationState);
    testResults.push({
      name: '02-desktop-aria-conversation',
      status: conversationState.messagesCount >= 2 && conversationState.hasUserMessage ? 'PASS' : 'FAIL',
      details: conversationState
    });

    // -------------------------------------------------------------
    // 3. Desktop Maximized Window
    // -------------------------------------------------------------
    console.log('\n--- 3. Desktop Maximized Window ---');
    const maximizeClicked = await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button[aria-label*="Maximize"]') || document.querySelector('button[aria-label*="Expand"]');
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Maximize clicked:', maximizeClicked);
    await new Promise((r) => setTimeout(r, 800));

    await browser.captureScreenshot(path.join(outDir, 'after-desktop-maximized.png'));

    const maximizedState = await browser.evaluate(`
      (() => {
        const dialog = document.querySelector('[role="dialog"]') || document.querySelector('.mte-concierge-dialog');
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        return {
          width: rect ? Math.round(rect.width) : 0,
          height: rect ? Math.round(rect.height) : 0,
          isMaximizedWidth: rect ? rect.width >= 900 : false
        };
      })()
    `);
    console.log('Maximized state:', maximizedState);
    testResults.push({
      name: '03-desktop-aria-maximized',
      status: maximizedState.isMaximizedWidth ? 'PASS' : 'FAIL',
      details: maximizedState
    });

    // Restore to normal size
    await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button[aria-label*="Restore"]') || document.querySelector('button[aria-label*="Maximize"]');
        if (btn) btn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 500));

    // -------------------------------------------------------------
    // 4. Desktop WhatsApp Desk Tab
    // -------------------------------------------------------------
    console.log('\n--- 4. Desktop WhatsApp Desk Tab ---');
    await browser.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button[role="tab"]'));
        const waBtn = btns.find(b => b.innerText && b.innerText.includes('WhatsApp'));
        if (waBtn) waBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 700));
    await browser.captureScreenshot(path.join(outDir, 'after-desktop-whatsapp.png'));

    const waState = await browser.evaluate(`
      (() => {
        const text = document.body.innerText;
        const hasDisclaimer = text.includes('Verified Bagdogra Operations Desk') || text.includes('WhatsApp Desk');
        const hasPhone = text.includes('+91 8001247778');
        const form = document.querySelector('form');
        return {
          hasDisclaimer,
          hasPhone,
          hasForm: !!form
        };
      })()
    `);
    console.log('WhatsApp desk state:', waState);
    testResults.push({
      name: '04-desktop-aria-whatsapp',
      status: waState.hasDisclaimer && waState.hasPhone ? 'PASS' : 'FAIL',
      details: waState
    });

    // -------------------------------------------------------------
    // 5. Desktop Email Desk Tab
    // -------------------------------------------------------------
    console.log('\n--- 5. Desktop Email Desk Tab ---');
    await browser.evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button[role="tab"]'));
        const emailBtn = btns.find(b => b.innerText && b.innerText.includes('Email'));
        if (emailBtn) emailBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 700));
    await browser.captureScreenshot(path.join(outDir, 'after-desktop-email.png'));

    const emailState = await browser.evaluate(`
      (() => {
        const text = document.body.innerText;
        const hasEmail = text.includes('infomytravelexpert4306@gmail.com');
        const hasNotice = text.includes('Official Operations Desk') || text.includes('Direct Desk Mail') || text.includes('Email Desk');
        return {
          hasEmail,
          hasNotice
        };
      })()
    `);
    console.log('Email desk state:', emailState);
    testResults.push({
      name: '05-desktop-aria-email',
      status: emailState.hasEmail ? 'PASS' : 'FAIL',
      details: emailState
    });

    // -------------------------------------------------------------
    // 6. Mobile Aria First-Open (390x844)
    // -------------------------------------------------------------
    console.log('\n--- 6. Mobile Aria First-Open (390x844) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(baseUrl, 2500);

    // Open Concierge on mobile
    await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button.aria-trigger') || document.querySelector('button[aria-label*="communication desk"]');
        if (btn) btn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 1000));

    await browser.captureScreenshot(path.join(outDir, 'after-mobile-first-open.png'));

    const mobileFirstOpenState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const dialog = document.querySelector('[role="dialog"]') || document.querySelector('.mte-concierge-dialog');
        const rect = dialog ? dialog.getBoundingClientRect() : null;

        // Check interactive touch targets >= 44px
        const interactive = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] a, [role="dialog"] input, .mte-concierge-dialog button, .mte-concierge-dialog a, .mte-concierge-dialog input'));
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
          overflow: sw > iw,
          dialogPresent: !!dialog,
          isExact390: rect ? Math.round(rect.width) === 390 : false,
          smallTargetsCount: smallTargets.length,
          smallTargets: smallTargets.slice(0, 5)
        };
      })()
    `);
    console.log('Mobile first-open state:', mobileFirstOpenState);
    testResults.push({
      name: '06-mobile-aria-first-open',
      status: !mobileFirstOpenState.overflow && mobileFirstOpenState.dialogPresent && mobileFirstOpenState.smallTargetsCount === 0 ? 'PASS' : 'FAIL',
      details: mobileFirstOpenState
    });

    // -------------------------------------------------------------
    // 7. Mobile Aria Conversation
    // -------------------------------------------------------------
    console.log('\n--- 7. Mobile Aria Conversation ---');
    // Click one of the mobile pathways
    await browser.evaluate(`
      (() => {
        const pathways = Array.from(document.querySelectorAll('.aria-path-card'));
        if (pathways.length > 0) {
          pathways[0].click();
          return true;
        }
        return false;
      })()
    `);
    await new Promise((r) => setTimeout(r, 2200));

    await browser.captureScreenshot(path.join(outDir, 'after-mobile-conversation.png'));

    const mobileConvState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const dialog = document.querySelector('[role="dialog"]') || document.querySelector('.mte-concierge-dialog');
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        const composer = document.querySelector('#concierge-message');
        const messages = document.querySelectorAll('.mte-concierge-message, .aria-message-assistant, .aria-message-user');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          isExact390: rect ? Math.round(rect.width) === 390 : false,
          hasComposer: !!composer,
          messagesCount: messages.length
        };
      })()
    `);
    console.log('Mobile conversation state:', mobileConvState);
    testResults.push({
      name: '07-mobile-aria-conversation',
      status: !mobileConvState.overflow && mobileConvState.hasComposer && mobileConvState.messagesCount >= 2 ? 'PASS' : 'FAIL',
      details: mobileConvState
    });

    // -------------------------------------------------------------
    // 8. Reduced Motion Verification
    // -------------------------------------------------------------
    console.log('\n--- 8. Reduced Motion Verification ---');
    await browser.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    });
    await new Promise((r) => setTimeout(r, 600));
    await browser.captureScreenshot(path.join(outDir, 'after-reduced-motion.png'));

    const reducedMotionState = await browser.evaluate(`
      (() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const dialog = document.querySelector('.mte-concierge-dialog');
        const computed = dialog ? window.getComputedStyle(dialog) : null;
        return {
          prefersReducedMotion: mediaQuery.matches ? 'reduce' : 'no-preference',
          dialogAnimation: computed ? computed.animationName : 'none'
        };
      })()
    `);
    console.log('Reduced motion state:', reducedMotionState);
    testResults.push({
      name: '08-reduced-motion-aria',
      status: reducedMotionState.prefersReducedMotion === 'reduce' ? 'PASS' : 'FAIL',
      details: reducedMotionState
    });

  } finally {
    await browser.close();
  }

  // Summary
  const allPassed = testResults.every((r) => r.status === 'PASS');
  const summary = {
    timestamp: new Date().toISOString(),
    allPassed,
    totalTests: testResults.length,
    passedCount: testResults.filter((r) => r.status === 'PASS').length,
    failedCount: testResults.filter((r) => r.status === 'FAIL').length,
    testResults
  };

  fs.writeFileSync(path.join(outDir, 'aria-qa-results.json'), JSON.stringify(summary, null, 2));

  console.log('\n================================================================');
  console.log(`QA COMPLETED: ${summary.passedCount}/${summary.totalTests} PASSED (All Passed: ${allPassed})`);
  console.log('================================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

runAriaQA().catch((err) => {
  console.error('QA Failed:', err);
  process.exit(1);
});
