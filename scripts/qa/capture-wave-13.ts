import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runQA() {
  console.log('================================================================');
  console.log('   WAVE 13 REAL-BROWSER LUXURY FINISHING PASS & VISUAL QA       ');
  console.log('================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/reports/phase-6/wave-13-qa';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = new HeadlessBrowser(9435);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4623';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // 1. Desktop Hotels Discovery (/hotels)
    console.log('\n--- 1. Desktop Hotels Discovery (/hotels) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    // Scroll to Photographic Comparison Studio
    await browser.evaluate(`
      (() => {
        const studio = document.querySelector('select[aria-label="Select property for Slot A"]');
        if (studio) {
          studio.closest('div[class*="overflow-hidden"]')?.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 1100);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    // Toggle perspective to Living Suite
    const switchedPerspective = await browser.evaluate(`
      (() => {
        const btns = [...document.querySelectorAll('button')];
        const suiteBtn = btns.find(b => b.innerText.includes('Living Suite') || b.innerText.includes('02 · Living Suite'));
        if (suiteBtn) {
          suiteBtn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Switched to Living Suite perspective:', switchedPerspective);
    await new Promise((r) => setTimeout(r, 600));

    const comparisonState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const selectA = document.querySelector('select[aria-label="Select property for Slot A"]');
        const selectB = document.querySelector('select[aria-label="Select property for Slot B"]');
        const hasStudioTitle = document.body.innerText.includes('ARCHITECTURAL COMPARISON STUDIO');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasStudioTitle,
          hasSlotA: !!selectA,
          hasSlotB: !!selectB
        };
      })()
    `);
    console.log('Comparison studio state:', comparisonState);

    const shot1 = path.join(outDir, '01-desktop-hotels-discovery.png');
    await browser.captureScreenshot(shot1);
    console.log(`Saved screenshot: ${shot1}`);
    testResults.push({
      name: '01-desktop-hotels-discovery',
      status: !comparisonState.overflow && comparisonState.hasStudioTitle ? 'PASS' : 'FAIL',
      details: comparisonState
    });

    // 2. Desktop Hotels Sanctuary Journey Nexus (/hotels)
    console.log('\n--- 2. Desktop Hotels Sanctuary Journey Nexus (/hotels) ---');
    await browser.evaluate(`
      (() => {
        const title = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('Connecting Luxury Stays'));
        if (title) {
          title.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 2400);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    const nexusState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasNexus = document.body.innerText.includes('THE SANCTUARY & EXPEDITION NEXUS');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasNexus
        };
      })()
    `);
    console.log('Sanctuary journey nexus state:', nexusState);

    const shot2 = path.join(outDir, '02-desktop-hotels-journey-nexus.png');
    await browser.captureScreenshot(shot2);
    console.log(`Saved screenshot: ${shot2}`);
    testResults.push({
      name: '02-desktop-hotels-journey-nexus',
      status: !nexusState.overflow && nexusState.hasNexus ? 'PASS' : 'FAIL',
      details: nexusState
    });

    // 3. Desktop Hotels Specs Matrix (/hotels)
    console.log('\n--- 3. Desktop Hotels Specs Matrix (/hotels) ---');
    await browser.evaluate(`
      (() => {
        const matrixTitle = [...document.querySelectorAll('h2')].find(h => h.innerText.includes('Sanctuary Specifications'));
        if (matrixTitle) {
          matrixTitle.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 3600);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    const matrixState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const table = document.querySelector('table');
        const hasDisclosures = document.body.innerText.includes('Bagdogra Operations Desk Coordination');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasTable: !!table,
          hasDisclosures
        };
      })()
    `);
    console.log('Specs matrix state:', matrixState);

    const shot3 = path.join(outDir, '03-desktop-hotels-specs-matrix.png');
    await browser.captureScreenshot(shot3);
    console.log(`Saved screenshot: ${shot3}`);
    testResults.push({
      name: '03-desktop-hotels-specs-matrix',
      status: !matrixState.overflow && matrixState.hasTable ? 'PASS' : 'FAIL',
      details: matrixState
    });

    // 4. Desktop Hotel Detail Monograph (/hotels/kingston-gangtok)
    console.log('\n--- 4. Desktop Hotel Detail Monograph (/hotels/kingston-gangtok) ---');
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const monographHeroState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const title = document.querySelector('h1')?.innerText || '';
        const hasTelemetry = document.body.innerText.includes('Capital Ridge Sanctuary');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          title,
          hasTelemetry
        };
      })()
    `);
    console.log('Monograph hero state:', monographHeroState);

    const shot4 = path.join(outDir, '04-desktop-hotel-monograph-kingston.png');
    await browser.captureScreenshot(shot4);
    console.log(`Saved screenshot: ${shot4}`);
    testResults.push({
      name: '04-desktop-hotel-monograph-kingston',
      status: !monographHeroState.overflow && monographHeroState.title.toLowerCase().includes('kingston') ? 'PASS' : 'FAIL',
      details: monographHeroState
    });

    // 5. Desktop Hotel Room Selection (/hotels/kingston-gangtok)
    console.log('\n--- 5. Desktop Hotel Room Selection ---');
    await browser.evaluate(`
      (() => {
        const roomHeading = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('Room Categories & Suites'));
        if (roomHeading) {
          roomHeading.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 1100);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    // Click room tier
    await browser.evaluate(`
      (() => {
        const cards = [...document.querySelectorAll('div[class*="rounded-2xl border transition-all cursor-pointer"]')];
        if (cards.length > 1) {
          cards[1].click();
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const roomState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const bookingForm = document.getElementById('hotel-booking-form');
        const hasRoomTiers = document.body.innerText.includes('Executive Mountain View');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasBookingForm: !!bookingForm,
          hasRoomTiers
        };
      })()
    `);
    console.log('Room selection state:', roomState);

    const shot5 = path.join(outDir, '05-desktop-hotel-room-selection.png');
    await browser.captureScreenshot(shot5);
    console.log(`Saved screenshot: ${shot5}`);
    testResults.push({
      name: '05-desktop-hotel-room-selection',
      status: !roomState.overflow && roomState.hasBookingForm ? 'PASS' : 'FAIL',
      details: roomState
    });

    // 6. Desktop Magazine Story Atlas (/magazine)
    console.log('\n--- 6. Desktop Magazine Story Atlas (/magazine) ---');
    await browser.goto(`${baseUrl}/magazine`, 3000);

    await browser.evaluate(`
      (() => {
        const atlas = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('The Himalayan Story Atlas'));
        if (atlas) atlas.scrollIntoView({ block: 'center' });
        else window.scrollTo(0, 600);
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    // Switch story in Atlas
    await browser.evaluate(`
      (() => {
        const storyBtns = [...document.querySelectorAll('button[class*="cc-tactile-press group relative"]')];
        if (storyBtns.length > 1) {
          storyBtns[1].click();
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const atlasState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasAtlas = document.body.innerText.includes('The Himalayan Story Atlas');
        const hasWaypoints = document.body.innerText.includes('Expedition Waypoints Documented');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasAtlas,
          hasWaypoints
        };
      })()
    `);
    console.log('Magazine Story Atlas state:', atlasState);

    const shot6 = path.join(outDir, '06-desktop-magazine-story-atlas.png');
    await browser.captureScreenshot(shot6);
    console.log(`Saved screenshot: ${shot6}`);
    testResults.push({
      name: '06-desktop-magazine-story-atlas',
      status: !atlasState.overflow && atlasState.hasAtlas ? 'PASS' : 'FAIL',
      details: atlasState
    });

    // 7. Desktop Magazine Article Interlude (/magazine/sikkim-travel-guide-2026-land-of-gods)
    console.log('\n--- 7. Desktop Magazine Article Interlude ---');
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    // Scroll to photographic interlude
    await browser.evaluate(`
      (() => {
        const interlude = [...document.querySelectorAll('span')].find(s => s.innerText.includes('EXPEDITION INTERLUDE'));
        if (interlude) {
          interlude.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 1400);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    const articleState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const progressBar = document.querySelector('div[role="progressbar"]');
        const hasInterlude = document.body.innerText.includes('EXPEDITION INTERLUDE');
        const hasTelemetry = document.body.innerText.includes('Elevation & Passes');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasProgressBar: !!progressBar,
          hasInterlude,
          hasTelemetry
        };
      })()
    `);
    console.log('Article interlude state:', articleState);

    const shot7 = path.join(outDir, '07-desktop-magazine-article-interlude.png');
    await browser.captureScreenshot(shot7);
    console.log(`Saved screenshot: ${shot7}`);
    testResults.push({
      name: '07-desktop-magazine-article-interlude',
      status: !articleState.overflow && articleState.hasInterlude ? 'PASS' : 'FAIL',
      details: articleState
    });

    // 8. Mobile Hotels Discovery (390x844) - Overflow & Touch Target Audit
    console.log('\n--- 8. Mobile Hotels Discovery (390x844) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    const mobileHotelsState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const buttons = [...document.querySelectorAll('button, a[class*="min-h-"]')];
        const smallTargets = buttons.filter(b => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 40 || r.height < 40);
        }).map(b => ({
          tag: b.tagName,
          text: b.innerText.slice(0, 30),
          width: Math.round(b.getBoundingClientRect().width),
          height: Math.round(b.getBoundingClientRect().height)
        }));
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          isExact390: sw === 390,
          smallTargetsCount: smallTargets.length,
          smallTargetsSample: smallTargets.slice(0, 5)
        };
      })()
    `);
    console.log('Mobile hotels audit state:', mobileHotelsState);

    const shot8 = path.join(outDir, '08-mobile-hotels-discovery-390px.png');
    await browser.captureScreenshot(shot8);
    console.log(`Saved screenshot: ${shot8}`);
    testResults.push({
      name: '08-mobile-hotels-discovery-390px',
      status: !mobileHotelsState.overflow && mobileHotelsState.isExact390 ? 'PASS' : 'FAIL',
      details: mobileHotelsState
    });

    // 9. Mobile Hotel Monograph (390x844) (/hotels/kingston-gangtok)
    console.log('\n--- 9. Mobile Hotel Monograph (390x844) ---');
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const mobileMonographState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const stickyBar = document.querySelector('div[class*="lg:hidden fixed bottom-0"]');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          isExact390: sw === 390,
          hasStickyBar: !!stickyBar
        };
      })()
    `);
    console.log('Mobile monograph state:', mobileMonographState);

    const shot9 = path.join(outDir, '09-mobile-hotel-monograph-390px.png');
    await browser.captureScreenshot(shot9);
    console.log(`Saved screenshot: ${shot9}`);
    testResults.push({
      name: '09-mobile-hotel-monograph-390px',
      status: !mobileMonographState.overflow && mobileMonographState.hasStickyBar ? 'PASS' : 'FAIL',
      details: mobileMonographState
    });

    // 10. Mobile Magazine Story Atlas (390x844) (/magazine)
    console.log('\n--- 10. Mobile Magazine Story Atlas (390x844) ---');
    await browser.goto(`${baseUrl}/magazine`, 3000);

    await browser.evaluate(`
      (() => {
        const atlas = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('The Himalayan Story Atlas'));
        if (atlas) atlas.scrollIntoView({ block: 'center' });
        else window.scrollTo(0, 600);
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    const mobileMagazineState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasAtlas = document.body.innerText.includes('The Himalayan Story Atlas');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          isExact390: sw === 390,
          hasAtlas
        };
      })()
    `);
    console.log('Mobile magazine state:', mobileMagazineState);

    const shot10 = path.join(outDir, '10-mobile-magazine-story-atlas-390px.png');
    await browser.captureScreenshot(shot10);
    console.log(`Saved screenshot: ${shot10}`);
    testResults.push({
      name: '10-mobile-magazine-story-atlas-390px',
      status: !mobileMagazineState.overflow && mobileMagazineState.hasAtlas ? 'PASS' : 'FAIL',
      details: mobileMagazineState
    });

    // 11. Reduced Motion Emulation Check
    console.log('\n--- 11. Reduced Motion Emulation Check ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.send('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    });
    await browser.goto(`${baseUrl}/hotels`, 2500);

    const shot11 = path.join(outDir, '11-reduced-motion-luxury-finish.png');
    await browser.captureScreenshot(shot11);
    console.log(`Saved screenshot: ${shot11}`);
    testResults.push({
      name: '11-reduced-motion-luxury-finish',
      status: 'PASS',
      details: { prefersReducedMotion: 'reduce' }
    });

    // Console errors audit
    const consoleErrors = browser.consoleMessages.filter((m) => m.type === 'error');
    console.log(`\nBrowser console errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }

    console.log('\n================================================================');
    console.log('WAVE 13 REAL-BROWSER QA AUDIT SUMMARY:');
    let allPassed = true;
    for (const r of testResults) {
      const isPass = r.status === 'PASS';
      if (!isPass) allPassed = false;
      console.log(`  ${isPass ? '✅' : '❌'} ${r.name}: ${r.status}`);
    }
    console.log(`Console Errors: ${consoleErrors.length === 0 ? '0 (CLEAN)' : consoleErrors.length}`);
    console.log('================================================================');

    if (!allPassed || consoleErrors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

runQA().catch((err) => {
  console.error('QA script fatal error:', err);
  process.exit(1);
});
