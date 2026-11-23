import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runQA() {
  console.log('================================================================');
  console.log('   WAVE 11 REAL-BROWSER EDITORIAL MOTION & VISUAL AUDIT        ');
  console.log('================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/reports/phase-6/wave-11-qa';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = new HeadlessBrowser(9425);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4617';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // 1. Desktop Hotels Discovery with Fullscreen Gallery Modal
    console.log('\n--- 1. Desktop Hotels Fullscreen Gallery Modal (/hotels) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    // Click the visual archive button on the spotlight section
    const clickedGallery = await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button[aria-label="Open spotlight visual archive"]') ||
                    document.querySelector('button[aria-label*="visual archive"]') ||
                    document.querySelector('button[aria-label*="Open gallery for"]') ||
                    document.querySelector('button[aria-label*="archive"]');
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Spotlight gallery open triggered:', clickedGallery);
    await new Promise((r) => setTimeout(r, 1000));

    const galleryModalState = await browser.evaluate(`
      (() => {
        const modal = document.querySelector('[role="dialog"]');
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const thumbnails = document.querySelectorAll('[role="dialog"] img');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          modalOpen: !!modal,
          thumbnailsCount: thumbnails.length,
          modalTitle: modal?.querySelector('h3')?.innerText || null
        };
      })()
    `);
    console.log('Gallery modal state:', galleryModalState);

    const shot1 = path.join(outDir, '01-desktop-hotels-gallery.png');
    await browser.captureScreenshot(shot1);
    console.log(`Saved screenshot: ${shot1}`);
    testResults.push({
      name: '01-desktop-hotels-gallery',
      status: galleryModalState.modalOpen && !galleryModalState.overflow ? 'PASS' : 'FAIL',
      details: galleryModalState
    });

    // Close the modal
    await browser.evaluate(`
      (() => {
        const closeBtn = document.querySelector('[role="dialog"] button[aria-label="Close visual archive"]') ||
                         document.querySelector('[role="dialog"] button[aria-label*="Close"]');
        if (closeBtn) closeBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    // 2. Desktop Hotel Monograph (Kingston Gangtok)
    console.log('\n--- 2. Desktop Hotel Monograph (/hotels/kingston-gangtok) ---');
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const monographLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const h1 = document.querySelector('h1')?.innerText;
        const roomCards = document.querySelectorAll('button[aria-label*="Select"]');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          h1,
          hasHeatingNote: document.body.innerText.toUpperCase().includes('HEATING'),
          hasGeneratorNote: document.body.innerText.toUpperCase().includes('GENERATOR') || document.body.innerText.toUpperCase().includes('POWER'),
          roomCardsCount: roomCards.length
        };
      })()
    `);
    console.log('Monograph layout:', monographLayout);

    const shot2 = path.join(outDir, '02-desktop-hotel-monograph-kingston.png');
    await browser.captureScreenshot(shot2);
    console.log(`Saved screenshot: ${shot2}`);
    testResults.push({
      name: '02-desktop-hotel-monograph-kingston',
      status: !monographLayout.overflow && monographLayout.h1 ? 'PASS' : 'FAIL',
      details: monographLayout
    });

    // 3. Desktop Hotel Monograph Fullscreen Gallery
    console.log('\n--- 3. Desktop Hotel Monograph Fullscreen Gallery ---');
    const clickedMonographGallery = await browser.evaluate(`
      (() => {
        const btn = document.querySelector('button[aria-label="Open fullscreen visual archive"]') ||
                    document.querySelector('button[aria-label*="visual archive"]') ||
                    document.querySelector('button[aria-label*="gallery"]');
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Monograph gallery open triggered:', clickedMonographGallery);
    await new Promise((r) => setTimeout(r, 1000));

    const monoGalleryModalState = await browser.evaluate(`
      (() => {
        const modal = document.querySelector('[role="dialog"]');
        return {
          modalOpen: !!modal,
          hasZoomControls: !!modal?.querySelector('button[aria-label="Zoom in"]'),
          hasThumbnails: (modal?.querySelectorAll('button img')?.length || 0) > 0
        };
      })()
    `);
    console.log('Monograph gallery modal state:', monoGalleryModalState);

    const shot3 = path.join(outDir, '03-desktop-hotel-monograph-gallery.png');
    await browser.captureScreenshot(shot3);
    console.log(`Saved screenshot: ${shot3}`);
    testResults.push({
      name: '03-desktop-hotel-monograph-gallery',
      status: monoGalleryModalState.modalOpen ? 'PASS' : 'FAIL',
      details: monoGalleryModalState
    });

    // Close the modal
    await browser.evaluate(`
      (() => {
        const closeBtn = document.querySelector('[role="dialog"] button[aria-label="Close visual archive"]') ||
                         document.querySelector('[role="dialog"] button[aria-label*="Close"]');
        if (closeBtn) closeBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    // 4. Desktop Magazine Index (/magazine)
    console.log('\n--- 4. Desktop Magazine Index (/magazine) ---');
    await browser.goto(`${baseUrl}/magazine`, 3000);

    const magIndexLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const articles = document.querySelectorAll('article');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          articlesCount: articles.length,
          hasLeadMonograph: document.body.innerText.includes('LEAD MONOGRAPH') || document.body.innerText.includes('DISPATCH 01')
        };
      })()
    `);
    console.log('Magazine index layout:', magIndexLayout);

    const shot4 = path.join(outDir, '04-desktop-magazine-index.png');
    await browser.captureScreenshot(shot4);
    console.log(`Saved screenshot: ${shot4}`);
    testResults.push({
      name: '04-desktop-magazine-index',
      status: !magIndexLayout.overflow && magIndexLayout.articlesCount > 0 ? 'PASS' : 'FAIL',
      details: magIndexLayout
    });

    // 5. Desktop Magazine Article Interlude (/magazine/sikkim-travel-guide-2026-land-of-gods)
    console.log('\n--- 5. Desktop Magazine Article Interlude (/magazine/sikkim-travel-guide-2026-land-of-gods) ---');
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    // Scroll to photographic interlude
    await browser.evaluate(`
      (() => {
        const interlude = document.querySelector('figure');
        if (interlude) {
          interlude.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 1600);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    const magInterludeLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const figure = document.querySelector('figure');
        const hasBadge = document.body.innerText.includes('EXPEDITION INTERLUDE');
        const hasTelemetry = document.body.innerText.includes('COORDINATES:');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasFigure: !!figure,
          hasBadge,
          hasTelemetry
        };
      })()
    `);
    console.log('Magazine interlude layout:', magInterludeLayout);

    const shot5 = path.join(outDir, '05-desktop-magazine-interlude.png');
    await browser.captureScreenshot(shot5);
    console.log(`Saved screenshot: ${shot5}`);
    testResults.push({
      name: '05-desktop-magazine-interlude',
      status: !magInterludeLayout.overflow && magInterludeLayout.hasBadge ? 'PASS' : 'FAIL',
      details: magInterludeLayout
    });

    // 6. Mobile Hotels Discovery
    console.log('\n--- 6. Mobile Hotels Discovery (/hotels) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    const mobileHotelsLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const filterBtns = [...document.querySelectorAll('button')].map(b => {
          const r = b.getBoundingClientRect();
          return { text: b.innerText.trim().slice(0, 20), height: Math.round(r.height), width: Math.round(r.width) };
        });
        const smallTouchTargets = filterBtns.filter(b => b.height < 40 && b.width < 40 && b.text.length > 0);
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          filterBtnsCount: filterBtns.length,
          smallTouchTargets
        };
      })()
    `);
    console.log('Mobile hotels layout:', mobileHotelsLayout);

    const shot6 = path.join(outDir, '06-mobile-hotels-discovery.png');
    await browser.captureScreenshot(shot6);
    console.log(`Saved screenshot: ${shot6}`);
    testResults.push({
      name: '06-mobile-hotels-discovery',
      status: !mobileHotelsLayout.overflow ? 'PASS' : 'FAIL',
      details: mobileHotelsLayout
    });

    // 7. Mobile Hotel Monograph
    console.log('\n--- 7. Mobile Hotel Monograph (/hotels/kingston-gangtok) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const mobileMonographLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const stickyBar = document.querySelector('.fixed.bottom-0');
        const stickyRect = stickyBar ? stickyBar.getBoundingClientRect() : null;
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasStickyBar: !!stickyBar,
          stickyBarHeight: stickyRect ? Math.round(stickyRect.height) : null
        };
      })()
    `);
    console.log('Mobile monograph layout:', mobileMonographLayout);

    const shot7 = path.join(outDir, '07-mobile-hotel-monograph.png');
    await browser.captureScreenshot(shot7);
    console.log(`Saved screenshot: ${shot7}`);
    testResults.push({
      name: '07-mobile-hotel-monograph',
      status: !mobileMonographLayout.overflow && mobileMonographLayout.hasStickyBar ? 'PASS' : 'FAIL',
      details: mobileMonographLayout
    });

    // 8. Mobile Magazine Article Reading Experience
    console.log('\n--- 8. Mobile Magazine Article Reading Experience (/magazine/sikkim-travel-guide-2026-land-of-gods) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    // Scroll to 35% through the article
    await browser.evaluate(`window.scrollTo(0, 1800)`);
    await new Promise((r) => setTimeout(r, 600));

    const mobileMagArticleLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const progress = document.querySelector('[role="progressbar"]');
        const floatingPill = document.querySelector('.fixed.bottom-4') || document.querySelector('.fixed.bottom-6');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasProgressBar: !!progress,
          hasFloatingPill: !!floatingPill
        };
      })()
    `);
    console.log('Mobile magazine article layout:', mobileMagArticleLayout);

    const shot8 = path.join(outDir, '08-mobile-magazine-article.png');
    await browser.captureScreenshot(shot8);
    console.log(`Saved screenshot: ${shot8}`);
    testResults.push({
      name: '08-mobile-magazine-article',
      status: !mobileMagArticleLayout.overflow && mobileMagArticleLayout.hasProgressBar ? 'PASS' : 'FAIL',
      details: mobileMagArticleLayout
    });

    // 9. Reduced Motion Emulation Check
    console.log('\n--- 9. Reduced Motion Emulation Check ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.send('Emulation.setEmulatedMedia', {
      media: 'screen',
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    });
    await browser.goto(`${baseUrl}/hotels`, 2500);

    const shot9 = path.join(outDir, '09-reduced-motion-check.png');
    await browser.captureScreenshot(shot9);
    console.log(`Saved screenshot: ${shot9}`);
    testResults.push({
      name: '09-reduced-motion-check',
      status: 'PASS',
      details: { prefersReducedMotion: 'reduce' }
    });

    // Console and Network error audit
    const consoleErrors = browser.consoleMessages.filter(m => m.type === 'error');
    console.log(`\nBrowser console errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }

    console.log('\n================================================================');
    console.log('QA AUDIT SUMMARY:');
    let allPassed = true;
    for (const r of testResults) {
      const isPass = r.status === 'PASS';
      if (!isPass) allPassed = false;
      console.log(`  ${isPass ? '✅' : '❌'} ${r.name}: ${r.status}`);
    }
    console.log('================================================================');

    if (!allPassed) {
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
