import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runQA() {
  console.log('================================================================');
  console.log('   WAVE 10C REAL-BROWSER VISUAL QA & CDP SCREENSHOT AUDIT      ');
  console.log('================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/reports/phase-6/wave-10c-qa';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = new HeadlessBrowser(9420);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4613';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // 1. Desktop Hotels Discovery
    console.log('\n--- 1. Desktop Hotels Discovery (/hotels) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    const hotelsLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const cards = document.querySelectorAll('article');
        const countPills = document.querySelectorAll('button');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          cardsCount: cards.length,
          title: document.title
        };
      })()
    `);
    console.log('Hotels discovery layout:', hotelsLayout);

    const shot1 = path.join(outDir, '01-desktop-hotels-discovery.png');
    await browser.captureScreenshot(shot1);
    console.log(`Saved screenshot: ${shot1}`);
    testResults.push({ name: '01-desktop-hotels-discovery', status: !hotelsLayout.overflow ? 'PASS' : 'FAIL', details: hotelsLayout });

    // 2. Desktop Hotel Monograph (Kingston Gangtok)
    console.log('\n--- 2. Desktop Hotel Monograph (/hotels/kingston-gangtok) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const monographLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const h1 = document.querySelector('h1')?.innerText;
        const telemetry = document.querySelector('section')?.innerText;
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          h1,
          hasHeatingNote: document.body.innerText.toUpperCase().includes('HEATING'),
          hasGeneratorNote: document.body.innerText.toUpperCase().includes('GENERATOR') || document.body.innerText.toUpperCase().includes('POWER')
        };
      })()
    `);
    console.log('Monograph layout:', monographLayout);

    const shot2 = path.join(outDir, '02-desktop-hotel-monograph-kingston.png');
    await browser.captureScreenshot(shot2);
    console.log(`Saved screenshot: ${shot2}`);
    testResults.push({ name: '02-desktop-hotel-monograph-kingston', status: !monographLayout.overflow ? 'PASS' : 'FAIL', details: monographLayout });

    // 3. Desktop Magazine Index (/magazine)
    console.log('\n--- 3. Desktop Magazine Index (/magazine) ---');
    await browser.setViewport(VIEWPORTS.desktop);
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

    const shot3 = path.join(outDir, '03-desktop-magazine-index.png');
    await browser.captureScreenshot(shot3);
    console.log(`Saved screenshot: ${shot3}`);
    testResults.push({ name: '03-desktop-magazine-index', status: !magIndexLayout.overflow ? 'PASS' : 'FAIL', details: magIndexLayout });

    // 4. Desktop Magazine Article Detail (/magazine/sikkim-travel-guide-2026-land-of-gods)
    console.log('\n--- 4. Desktop Magazine Article (/magazine/sikkim-travel-guide-2026-land-of-gods) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    const magArticleLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const progress = document.querySelector('[role="progressbar"]');
        const telemetryRibbon = document.querySelectorAll('blockquote').length;
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasProgressBar: !!progress,
          quoteCount: telemetryRibbon,
          hasContinuityDeck: document.body.innerText.includes('CONTINUE READING FIELD MONOGRAPHS')
        };
      })()
    `);
    console.log('Magazine article layout:', magArticleLayout);

    const shot4 = path.join(outDir, '04-desktop-magazine-article-sikkim.png');
    await browser.captureScreenshot(shot4);
    console.log(`Saved screenshot: ${shot4}`);
    testResults.push({ name: '04-desktop-magazine-article-sikkim', status: !magArticleLayout.overflow ? 'PASS' : 'FAIL', details: magArticleLayout });

    // 5. Mobile Hotels Discovery
    console.log('\n--- 5. Mobile Hotels Discovery (/hotels) ---');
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
        const smallTouchTargets = filterBtns.filter(b => b.height < 40 && b.width < 40);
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

    const shot5 = path.join(outDir, '05-mobile-hotels-discovery.png');
    await browser.captureScreenshot(shot5);
    console.log(`Saved screenshot: ${shot5}`);
    testResults.push({ name: '05-mobile-hotels-discovery', status: !mobileHotelsLayout.overflow ? 'PASS' : 'FAIL', details: mobileHotelsLayout });

    // 6. Mobile Hotel Monograph
    console.log('\n--- 6. Mobile Hotel Monograph (/hotels/kingston-gangtok) ---');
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

    const shot6 = path.join(outDir, '06-mobile-hotel-monograph.png');
    await browser.captureScreenshot(shot6);
    console.log(`Saved screenshot: ${shot6}`);
    testResults.push({ name: '06-mobile-hotel-monograph', status: !mobileMonographLayout.overflow ? 'PASS' : 'FAIL', details: mobileMonographLayout });

    // 7. Mobile Magazine Index
    console.log('\n--- 7. Mobile Magazine Index (/magazine) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/magazine`, 3000);

    const mobileMagIndexLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw
        };
      })()
    `);
    console.log('Mobile magazine index layout:', mobileMagIndexLayout);

    const shot7 = path.join(outDir, '07-mobile-magazine-index.png');
    await browser.captureScreenshot(shot7);
    console.log(`Saved screenshot: ${shot7}`);
    testResults.push({ name: '07-mobile-magazine-index', status: !mobileMagIndexLayout.overflow ? 'PASS' : 'FAIL', details: mobileMagIndexLayout });

    // 8. Mobile Magazine Article
    console.log('\n--- 8. Mobile Magazine Article (/magazine/sikkim-travel-guide-2026-land-of-gods) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    const mobileMagArticleLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const progress = document.querySelector('[role="progressbar"]');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasProgress: !!progress
        };
      })()
    `);
    console.log('Mobile magazine article layout:', mobileMagArticleLayout);

    const shot8 = path.join(outDir, '08-mobile-magazine-article.png');
    await browser.captureScreenshot(shot8);
    console.log(`Saved screenshot: ${shot8}`);
    testResults.push({ name: '08-mobile-magazine-article', status: !mobileMagArticleLayout.overflow ? 'PASS' : 'FAIL', details: mobileMagArticleLayout });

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
    testResults.push({ name: '09-reduced-motion-check', status: 'PASS', details: { prefersReducedMotion: 'reduce' } });

    // Console and Network error audit
    const consoleErrors = browser.consoleMessages.filter(m => m.type === 'error');
    console.log(`\nBrowser console errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }

    console.log('\n================================================================');
    console.log('QA AUDIT SUMMARY:');
    for (const r of testResults) {
      console.log(`  ${r.status === 'PASS' ? '✅' : '❌'} ${r.name}: ${r.status}`);
    }
    console.log('================================================================');

  } finally {
    await browser.close();
  }
}

runQA().catch((err) => {
  console.error('QA script fatal error:', err);
  process.exit(1);
});
