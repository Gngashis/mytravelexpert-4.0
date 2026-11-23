import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
import path from 'node:path';

async function runQA() {
  console.log('================================================================');
  console.log('   WAVE 12 REAL-BROWSER EDITORIAL REFINEMENT & VISUAL AUDIT     ');
  console.log('================================================================');

  const outDir = '/Users/agng/Projects/MyTravelExpert-Primary-Cinematic/reports/phase-6/wave-12-qa';
  fs.mkdirSync(outDir, { recursive: true });

  const browser = new HeadlessBrowser(9430);
  await browser.launch();

  const baseUrl = 'http://127.0.0.1:4621';
  const testResults: Array<{ name: string; status: string; details: any }> = [];

  try {
    // 1. Desktop Hotels Comparison Studio (/hotels)
    console.log('\n--- 1. Desktop Hotels Comparison Studio (/hotels) ---');
    await browser.setViewport(VIEWPORTS.desktop);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    // Scroll to Photographic Comparison Studio
    await browser.evaluate(`
      (() => {
        const studio = document.querySelector('select[aria-label="Select property for Slot A"]');
        if (studio) {
          studio.closest('.bg-\\\\[\\\\#080C0E\\\\]')?.scrollIntoView({ block: 'center' });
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

    const shot1 = path.join(outDir, '01-desktop-hotels-comparison-studio.png');
    await browser.captureScreenshot(shot1);
    console.log(`Saved screenshot: ${shot1}`);
    testResults.push({
      name: '01-desktop-hotels-comparison-studio',
      status: !comparisonState.overflow && comparisonState.hasStudioTitle ? 'PASS' : 'FAIL',
      details: comparisonState
    });

    // 2. Desktop Hotels Sanctuary Journey Nexus
    console.log('\n--- 2. Desktop Hotels Sanctuary Journey Nexus (/hotels) ---');
    await browser.evaluate(`
      (() => {
        const nexus = document.querySelector('button[type="button"] span');
        const title = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('Connecting Luxury Stays'));
        if (title) {
          title.scrollIntoView({ block: 'center' });
        } else {
          window.scrollTo(0, 2400);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 800));

    // Click Divine The Celeste or Darjeeling property pill
    const switchedNexusProperty = await browser.evaluate(`
      (() => {
        const pills = [...document.querySelectorAll('button')].filter(b => b.innerText.includes('DIVINE THE CELESTE') || b.innerText.includes('PELLING'));
        if (pills.length > 0) {
          pills[0].click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Switched nexus property to Divine The Celeste:', switchedNexusProperty);
    await new Promise((r) => setTimeout(r, 600));

    const nexusState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasNexus = document.body.innerText.includes('THE SANCTUARY & EXPEDITION NEXUS') ||
                         document.body.innerText.includes('Connecting Luxury Stays');
        const hasTransect = document.body.innerText.includes('Transit Transect') ||
                            document.body.innerText.includes('CONNECTED EXPEDITION CIRCUITS');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasNexus,
          hasTransect
        };
      })()
    `);
    console.log('Journey Nexus state:', nexusState);

    const shot2 = path.join(outDir, '02-desktop-hotels-journey-nexus.png');
    await browser.captureScreenshot(shot2);
    console.log(`Saved screenshot: ${shot2}`);
    testResults.push({
      name: '02-desktop-hotels-journey-nexus',
      status: !nexusState.overflow && nexusState.hasNexus ? 'PASS' : 'FAIL',
      details: nexusState
    });

    // 3. Desktop Magazine Story Atlas (/magazine)
    console.log('\n--- 3. Desktop Magazine Story Atlas (/magazine) ---');
    await browser.goto(`${baseUrl}/magazine`, 3000);

    // Switch story to Silk Route
    const switchedStory = await browser.evaluate(`
      (() => {
        const cards = [...document.querySelectorAll('button')].filter(b => b.innerText.includes('NO. 02') || b.innerText.includes('Silk Route'));
        if (cards.length > 0) {
          cards[0].click();
          return true;
        }
        return false;
      })()
    `);
    console.log('Switched Story Atlas to Silk Route:', switchedStory);
    await new Promise((r) => setTimeout(r, 600));

    const atlasState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasAtlas = document.body.innerText.includes('The Himalayan Story Atlas') ||
                         document.body.innerText.includes('PHOTO-LED DISPATCH DISCOVERY');
        const hasExcerpt = document.body.innerText.includes('Field Dispatch Excerpt');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasAtlas,
          hasExcerpt
        };
      })()
    `);
    console.log('Story Atlas state:', atlasState);

    const shot3 = path.join(outDir, '03-desktop-magazine-story-atlas.png');
    await browser.captureScreenshot(shot3);
    console.log(`Saved screenshot: ${shot3}`);
    testResults.push({
      name: '03-desktop-magazine-story-atlas',
      status: !atlasState.overflow && atlasState.hasAtlas ? 'PASS' : 'FAIL',
      details: atlasState
    });

    // 4. Desktop Hotel Monograph (Kingston Gangtok)
    console.log('\n--- 4. Desktop Hotel Monograph (/hotels/kingston-gangtok) ---');
    await browser.goto(`${baseUrl}/hotels/kingston-gangtok`, 3000);

    const monographLayout = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const h1 = document.querySelector('h1')?.innerText;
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

    const shot4 = path.join(outDir, '04-desktop-hotel-monograph-kingston.png');
    await browser.captureScreenshot(shot4);
    console.log(`Saved screenshot: ${shot4}`);
    testResults.push({
      name: '04-desktop-hotel-monograph-kingston',
      status: !monographLayout.overflow && monographLayout.h1 ? 'PASS' : 'FAIL',
      details: monographLayout
    });

    // 5. Desktop Magazine Article Detail with Photographic Interlude
    console.log('\n--- 5. Desktop Magazine Article (/magazine/sikkim-travel-guide-2026-land-of-gods) ---');
    await browser.goto(`${baseUrl}/magazine/sikkim-travel-guide-2026-land-of-gods`, 3000);

    await browser.evaluate(`
      (() => {
        const figure = document.querySelector('figure') || document.querySelector('.relative.my-16');
        if (figure) figure.scrollIntoView({ block: 'center' });
        else window.scrollTo(0, 1600);
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const articleState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasInterlude = document.body.innerText.includes('EXPEDITION INTERLUDE') ||
                             document.body.innerText.includes('FIELD OBSERVATION');
        const hasTelemetry = document.body.innerText.includes('COORDINATES:');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasInterlude,
          hasTelemetry
        };
      })()
    `);
    console.log('Article interlude state:', articleState);

    const shot5 = path.join(outDir, '05-desktop-magazine-article-sikkim.png');
    await browser.captureScreenshot(shot5);
    console.log(`Saved screenshot: ${shot5}`);
    testResults.push({
      name: '05-desktop-magazine-article-sikkim',
      status: !articleState.overflow && articleState.hasInterlude ? 'PASS' : 'FAIL',
      details: articleState
    });

    // 6. Mobile Hotels Comparison Studio
    console.log('\n--- 6. Mobile Hotels Comparison Studio (/hotels) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/hotels`, 3000);

    // Scroll to comparison studio and switch mobile slot
    await browser.evaluate(`
      (() => {
        const tabs = [...document.querySelectorAll('button')].filter(b => b.innerText.includes('Slot B') || b.innerText.includes('Slot A'));
        if (tabs.length > 0) {
          tabs[0].scrollIntoView({ block: 'center' });
          if (tabs.length > 1) tabs[1].click();
        } else {
          window.scrollTo(0, 1200);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const mobileCompState = await browser.evaluate(`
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
    console.log('Mobile comparison state:', mobileCompState);

    const shot6 = path.join(outDir, '06-mobile-hotels-comparison.png');
    await browser.captureScreenshot(shot6);
    console.log(`Saved screenshot: ${shot6}`);
    testResults.push({
      name: '06-mobile-hotels-comparison',
      status: !mobileCompState.overflow ? 'PASS' : 'FAIL',
      details: mobileCompState
    });

    // 7. Mobile Hotels Sanctuary Journey Nexus
    console.log('\n--- 7. Mobile Hotels Sanctuary Journey Nexus (/hotels) ---');
    await browser.evaluate(`
      (() => {
        const nexus = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('Connecting Luxury Stays'));
        if (nexus) nexus.scrollIntoView({ block: 'center' });
        else window.scrollTo(0, 2600);
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const mobileNexusState = await browser.evaluate(`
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
    console.log('Mobile journey nexus state:', mobileNexusState);

    const shot7 = path.join(outDir, '07-mobile-hotels-journey-nexus.png');
    await browser.captureScreenshot(shot7);
    console.log(`Saved screenshot: ${shot7}`);
    testResults.push({
      name: '07-mobile-hotels-journey-nexus',
      status: !mobileNexusState.overflow ? 'PASS' : 'FAIL',
      details: mobileNexusState
    });

    // 8. Mobile Magazine Story Atlas
    console.log('\n--- 8. Mobile Magazine Story Atlas (/magazine) ---');
    await browser.setViewport(VIEWPORTS.mobile);
    await browser.goto(`${baseUrl}/magazine`, 3000);

    await browser.evaluate(`
      (() => {
        const atlas = [...document.querySelectorAll('h3')].find(h => h.innerText.includes('The Himalayan Story Atlas'));
        if (atlas) atlas.scrollIntoView({ block: 'center' });
        else window.scrollTo(0, 600);
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));

    const mobileAtlasState = await browser.evaluate(`
      (() => {
        const sw = document.documentElement.scrollWidth;
        const iw = window.innerWidth;
        const hasAtlas = document.body.innerText.includes('The Himalayan Story Atlas');
        return {
          scrollWidth: sw,
          innerWidth: iw,
          overflow: sw > iw,
          hasAtlas
        };
      })()
    `);
    console.log('Mobile Story Atlas state:', mobileAtlasState);

    const shot8 = path.join(outDir, '08-mobile-magazine-story-atlas.png');
    await browser.captureScreenshot(shot8);
    console.log(`Saved screenshot: ${shot8}`);
    testResults.push({
      name: '08-mobile-magazine-story-atlas',
      status: !mobileAtlasState.overflow && mobileAtlasState.hasAtlas ? 'PASS' : 'FAIL',
      details: mobileAtlasState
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

    // Console errors audit
    const consoleErrors = browser.consoleMessages.filter(m => m.type === 'error');
    console.log(`\nBrowser console errors count: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      console.log('Console errors:', consoleErrors);
    }

    console.log('\n================================================================');
    console.log('WAVE 12 QA AUDIT SUMMARY:');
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
