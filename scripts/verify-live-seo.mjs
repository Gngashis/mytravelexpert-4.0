import { chromium } from 'playwright';
import { resolveRouteMeta } from '../src/seo/routeMeta.ts';

const BASE_PREVIEW = (process.env.TARGET_URL || 'http://127.0.0.1:4310').replace(/\/$/, '');

async function run() {
  console.log('--- Starting Live Headless Playwright SEO & Responsiveness Audit ---');
  const launchOptions = { headless: true };
  if (process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    launchOptions.executablePath = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  } else {
    // Check standard installed system chrome location
    try {
      const fs = await import('node:fs');
      if (fs.existsSync('/usr/bin/google-chrome')) {
        launchOptions.executablePath = '/usr/bin/google-chrome';
      }
    } catch {}
  }
  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext();

  const routesToTest = [
    { path: '/', type: 'home' },
    { path: '/destinations', type: 'listing' },
    { path: '/destinations/darjeeling-queen-of-the-himalayas', type: 'dest-detail' },
    { path: '/packages', type: 'listing' },
    { path: '/packages/darjeeling-pelling-zuluk', type: 'pkg-detail' },
    { path: '/hotels', type: 'listing' },
    { path: '/hotels/divine-darjeeling-vintage-property', type: 'hotel-detail' },
    { path: '/magazine', type: 'listing' },
    { path: '/magazine/sikkim-travel-guide-2026-land-of-gods', type: 'mag-detail' },
    { path: '/taxi', type: 'service' },
    { path: '/planner', type: 'planner' },
    { path: '/contact', type: 'contact' },
    { path: '/terms', type: 'legal' },
    { path: '/privacy', type: 'legal' }
  ];

  let testPassed = 0;
  let testFailed = 0;

  for (const item of routesToTest) {
    const expectedMeta = resolveRouteMeta(item.path);
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    const response = await page.goto(`${BASE_PREVIEW}${item.path}`, { waitUntil: 'networkidle' });
    const status = response.status();
    const title = await page.title();
    const desc = await page.$eval('meta[name="description"]', (el) => el.getAttribute('content')).catch(() => null);
    const canonical = await page.$eval('link[rel="canonical"]', (el) => el.getAttribute('href')).catch(() => null);
    const jsonLdScripts = await page.$$('script[type="application/ld+json"]');
    const robots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content')).catch(() => null);

    const issues = [];
    if (status !== 200) issues.push(`HTTP status ${status} != 200`);
    if (title !== expectedMeta.title) issues.push(`Title mismatch: "${title}" vs expected "${expectedMeta.title}"`);
    if (!desc || desc.length < 140 || desc.length > 160) issues.push(`Desc length invalid: ${desc ? desc.length : 0} ("${desc}")`);
    if (!canonical || !canonical.startsWith('https://mytravelexpert.me')) issues.push(`Canonical invalid: ${canonical}`);
    if (jsonLdScripts.length !== 1) issues.push(`JSON-LD count != 1: found ${jsonLdScripts.length}`);
    if (robots !== 'index,follow') issues.push(`Robots tag != 'index,follow': ${robots}`);

    // Verify breadcrumb in DOM for detail pages
    if (item.type.includes('detail')) {
      const breadcrumb = await page.$('nav[aria-label="Breadcrumb"]');
      if (!breadcrumb) issues.push(`Missing semantic <nav aria-label="Breadcrumb">`);
    }

    // Viewport overflow check across 3 sizes: 320, 375, 1440
    for (const width of [320, 375, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      if (overflow > 1) { // 1px tolerance
        issues.push(`Horizontal overflow at ${width}px: ${overflow}px`);
      }
    }

    if (issues.length === 0) {
      console.log(`✓ [PASS] ${item.path} (Title matched, Desc: ${desc.length}ch, Canonical, JSON-LD, Viewports 320/375/1440)`);
      testPassed++;
    } else {
      console.error(`✗ [FAIL] ${item.path}:`);
      issues.forEach((iss) => console.error(`    - ${iss}`));
      testFailed++;
    }

    await page.close();
  }

  // Test 404 Handling
  console.log('\n--- Testing 404 Response and Metadata ---');
  {
    const page = await context.newPage();
    const res = await page.goto(`${BASE_PREVIEW}/non-existent-route-404-test`, { waitUntil: 'networkidle' });
    const status = res.status();
    const robots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content')).catch(() => null);
    const canonical = await page.$eval('link[rel="canonical"]', (el) => el.getAttribute('href')).catch(() => null);
    const jsonLd = await page.$('script[type="application/ld+json"]');

    const issues = [];
    if (status !== 404) issues.push(`Expected 404 status, got ${status}`);
    if (robots !== 'noindex,nofollow') issues.push(`Expected noindex,nofollow, got ${robots}`);
    if (canonical) issues.push(`404 page should not have canonical tag: ${canonical}`);
    if (jsonLd) issues.push(`404 page should not have JSON-LD script`);

    if (issues.length === 0) {
      console.log('✓ [PASS] /non-existent-route-404-test correctly returned HTTP 404, noindex,nofollow, no canonical, no JSON-LD');
      testPassed++;
    } else {
      console.error('✗ [FAIL] 404 Test failed:');
      issues.forEach((iss) => console.error(`    - ${iss}`));
      testFailed++;
    }
    await page.close();
  }

  await browser.close();
  console.log(`\nLive Audit completed: ${testPassed} passed, ${testFailed} failed.`);
  if (testFailed > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Error running audit:', err);
  process.exit(1);
});
