import { chromium } from 'playwright';

const PROD_URL = (process.env.PROD_URL || 'https://mytravelexpert.me').replace(/\/$/, '');

async function run() {
  console.log(`\n================================================================`);
  console.log(`Starting Comprehensive Production Verification for:`);
  console.log(`Target: ${PROD_URL}`);
  console.log(`================================================================\n`);

  const launchOptions = { headless: true };
  if (process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    launchOptions.executablePath = process.env.CHROME_PATH || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  } else {
    try {
      const fs = await import('node:fs');
      if (fs.existsSync('/usr/bin/google-chrome')) {
        launchOptions.executablePath = '/usr/bin/google-chrome';
      }
    } catch {}
  }
  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext();

  const testRoutes = [
    { path: '/', name: 'Homepage' },
    { path: '/destinations', name: 'Destinations Listing' },
    { path: '/packages', name: 'Packages Listing' },
    { path: '/hotels', name: 'Hotels Lookbook' },
    { path: '/taxi', name: 'Mountain Taxi & Transfers' },
    { path: '/planner', name: 'Custom Trip Planner' },
    { path: '/magazine', name: 'Editorial Journal' },
    { path: '/contact', name: 'Contact & Operations Desk' },
    // 3 Destination Details
    { path: '/destinations/darjeeling-queen-of-the-himalayas', name: 'Destination Detail 1 (Darjeeling)', isDetail: true },
    { path: '/destinations/gangtok-nathula-lachung-lachen-pelling-zuluk', name: 'Destination Detail 2 (Gangtok/Sikkim)', isDetail: true },
    { path: '/destinations/thimphu-paro-punakha', name: 'Destination Detail 3 (Bhutan)', isDetail: true },
    // 3 Package Details
    { path: '/packages/darjeeling-pelling-zuluk', name: 'Package Detail 1 (Darjeeling-Pelling-Zuluk)', isDetail: true },
    { path: '/packages/darjeeling-4n-5d', name: 'Package Detail 2 (Darjeeling 4N/5D)', isDetail: true },
    { path: '/packages/bhutan-phuentsholing-thimphu-paro-5n-6d', name: 'Package Detail 3 (Bhutan 5N/6D)', isDetail: true },
    // 1 Hotel Detail
    { path: '/hotels/divine-darjeeling-vintage-property', name: 'Hotel Detail (Divine Darjeeling)', isDetail: true },
    // 1 Magazine Article
    { path: '/magazine/sikkim-travel-guide-2026-land-of-gods', name: 'Magazine Article (Sikkim Guide 2026)', isDetail: true }
  ];

  let passedRoutes = 0;
  let failedRoutes = 0;

  for (const item of testRoutes) {
    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    page.on('requestfailed', (req) => {
      const err = req.failure()?.errorText || '';
      if (err.includes('ERR_ABORTED') && (req.resourceType() === 'media' || req.resourceType() === 'image')) {
        return; // Normal browser stream abort when navigating away
      }
      failedRequests.push(`${req.method()} ${req.url()} (${err || 'failed'})`);
    });

    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedRequests.push(`HTTP ${res.status()}: ${res.url()}`);
      }
    });

    const issues = [];
    let title = '';
    let desc = '';
    let canonical = '';
    let robots = '';
    let ogTitle = '';
    let ogDesc = '';
    let ogImage = '';
    let ogWidth = '';
    let ogHeight = '';
    let twitterCard = '';
    let jsonLdCount = 0;

    try {
      const response = await page.goto(`${PROD_URL}${item.path}`, { waitUntil: 'networkidle', timeout: 25000 });
      const status = response.status();
      if (status !== 200) issues.push(`HTTP status ${status} != 200`);

      title = await page.title();
      desc = await page.$eval('meta[name="description"]', (el) => el.getAttribute('content')).catch(() => '');
      canonical = await page.$eval('link[rel="canonical"]', (el) => el.getAttribute('href')).catch(() => '');
      robots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content')).catch(() => '');
      ogTitle = await page.$eval('meta[property="og:title"]', (el) => el.getAttribute('content')).catch(() => '');
      ogDesc = await page.$eval('meta[property="og:description"]', (el) => el.getAttribute('content')).catch(() => '');
      ogImage = await page.$eval('meta[property="og:image"]', (el) => el.getAttribute('content')).catch(() => '');
      ogWidth = await page.$eval('meta[property="og:image:width"]', (el) => el.getAttribute('content')).catch(() => '');
      ogHeight = await page.$eval('meta[property="og:image:height"]', (el) => el.getAttribute('content')).catch(() => '');
      twitterCard = await page.$eval('meta[name="twitter:card"]', (el) => el.getAttribute('content')).catch(() => '');

      const jsonLdElements = await page.$$('script[type="application/ld+json"]');
      jsonLdCount = jsonLdElements.length;

      if (!title || title.trim().length === 0) issues.push(`Title is missing or empty`);
      if (!desc || desc.length < 140 || desc.length > 160) {
        issues.push(`Description length ${desc ? desc.length : 0} outside 140-160 range ("${desc}")`);
      }
      if (!canonical || !canonical.startsWith('https://mytravelexpert.me')) {
        issues.push(`Canonical URL missing or invalid: "${canonical}"`);
      }
      if (robots !== 'index,follow') issues.push(`Robots content "${robots}" != "index,follow"`);
      if (!ogTitle) issues.push(`Missing og:title`);
      if (!ogDesc) issues.push(`Missing og:description`);
      if (!ogImage || !ogImage.startsWith('http')) issues.push(`Missing or relative og:image: "${ogImage}"`);
      if (!ogWidth || !ogHeight) issues.push(`Missing og:image dimensions: ${ogWidth}x${ogHeight}`);
      if (twitterCard !== 'summary_large_image') issues.push(`twitter:card "${twitterCard}" != "summary_large_image"`);
      if (jsonLdCount !== 1) issues.push(`JSON-LD tag count is ${jsonLdCount} (expected exactly 1)`);

      // Validate JSON-LD content
      if (jsonLdCount === 1) {
        const jsonLdRaw = await page.$eval('script[type="application/ld+json"]', (el) => el.textContent);
        try {
          const parsed = JSON.parse(jsonLdRaw);
          if (!parsed['@graph'] || !Array.isArray(parsed['@graph'])) {
            issues.push(`JSON-LD missing root @graph array`);
          }
        } catch (e) {
          issues.push(`JSON-LD parse error: ${e.message}`);
        }
      }

      // Check Breadcrumbs on detail pages
      if (item.isDetail) {
        const breadcrumbNav = await page.$('nav[aria-label="Breadcrumb"]');
        if (!breadcrumbNav) issues.push(`Missing semantic <nav aria-label="Breadcrumb">`);
      }

      // Responsive Viewport Tests: 1440px, 1280px, 390px, 375px
      const viewports = [1440, 1280, 390, 375];
      for (const vp of viewports) {
        await page.setViewportSize({ width: vp, height: 850 });
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth - window.innerWidth;
        });
        if (overflow > 1) {
          issues.push(`Horizontal overflow at ${vp}px viewport: ${overflow}px`);
        }
      }

      if (consoleErrors.length > 0) {
        issues.push(`Console errors (${consoleErrors.length}): ${consoleErrors.slice(0, 3).join(' | ')}`);
      }
      if (failedRequests.length > 0) {
        issues.push(`Failed network requests (${failedRequests.length}): ${failedRequests.slice(0, 3).join(' | ')}`);
      }
    } catch (err) {
      issues.push(`Navigation / evaluation error: ${err.message}`);
    }

    if (issues.length === 0) {
      console.log(`✓ [PASS] ${item.name} (${item.path})`);
      console.log(`         Title: ${title.slice(0, 60)}...`);
      console.log(`         Desc: ${desc.length}ch | Canonical: ${canonical} | Viewports: 1440/1280/390/375 OK`);
      passedRoutes++;
    } else {
      console.error(`✗ [FAIL] ${item.name} (${item.path}):`);
      issues.forEach((iss) => console.error(`         - ${iss}`));
      failedRoutes++;
    }

    await page.close();
  }

  // 404 Verification
  console.log(`\n--- Verifying 404 Page Behavior ---`);
  {
    const page = await context.newPage();
    const res = await page.goto(`${PROD_URL}/test-non-existent-404-route`, { waitUntil: 'networkidle' });
    const status = res.status();
    const robots = await page.$eval('meta[name="robots"]', (el) => el.getAttribute('content')).catch(() => '');
    const canonical = await page.$eval('link[rel="canonical"]', (el) => el.getAttribute('href')).catch(() => null);
    const jsonLd = await page.$('script[type="application/ld+json"]');

    const issues = [];
    if (status !== 404) issues.push(`Expected HTTP 404, received ${status}`);
    if (robots !== 'noindex,nofollow') issues.push(`Robots content "${robots}" != "noindex,nofollow"`);
    if (canonical) issues.push(`404 page should not emit canonical tag: "${canonical}"`);
    if (jsonLd) issues.push(`404 page should not emit JSON-LD script`);

    if (issues.length === 0) {
      console.log(`✓ [PASS] 404 Route returned HTTP 404, noindex,nofollow, no canonical, no JSON-LD`);
      passedRoutes++;
    } else {
      console.error(`✗ [FAIL] 404 Route failed:`);
      issues.forEach((iss) => console.error(`         - ${iss}`));
      failedRoutes++;
    }
    await page.close();
  }

  // Sitemap & Robots Verification
  console.log(`\n--- Verifying Sitemap and Robots.txt ---`);
  {
    const sitemapRes = await fetch(`${PROD_URL}/sitemap.xml`);
    const sitemapText = await sitemapRes.text();
    const urls = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

    if (sitemapRes.status === 200 && urls.length === 49) {
      console.log(`✓ [PASS] sitemap.xml available (HTTP 200, exactly 49 canonical URLs)`);
      passedRoutes++;
    } else {
      console.error(`✗ [FAIL] sitemap.xml status ${sitemapRes.status}, URL count: ${urls.length} (expected 49)`);
      failedRoutes++;
    }

    const robotsRes = await fetch(`${PROD_URL}/robots.txt`);
    const robotsText = await robotsRes.text();
    if (robotsRes.status === 200 && robotsText.includes('Disallow: /admin') && robotsText.includes('Sitemap:')) {
      console.log(`✓ [PASS] robots.txt available (HTTP 200, Disallow: /admin, points to sitemap)`);
      passedRoutes++;
    } else {
      console.error(`✗ [FAIL] robots.txt invalid: status ${robotsRes.status}`);
      failedRoutes++;
    }
  }

  // Interactive WhatsApp Enquiry Flow Verification
  console.log(`\n--- Verifying WhatsApp Enquiry Flow & Direct Booking ---`);
  {
    const page = await context.newPage();
    await page.goto(`${PROD_URL}/`, { waitUntil: 'networkidle' });
    const waLinks = await page.$$eval('a[href*="wa.me"]', (els) => els.map((el) => el.getAttribute('href')));
    const validWa = waLinks.filter((l) => l.includes('918001247778'));

    if (validWa.length > 0) {
      console.log(`✓ [PASS] WhatsApp booking links verified on production (Found ${validWa.length} buttons targeting +91 8001247778)`);
      passedRoutes++;
    } else {
      console.error(`✗ [FAIL] No WhatsApp links targeting +91 8001247778 found on homepage`);
      failedRoutes++;
    }
    await page.close();
  }

  await browser.close();

  console.log(`\n================================================================`);
  console.log(`Production Verification Summary:`);
  console.log(`Passed: ${passedRoutes} | Failed: ${failedRoutes}`);
  console.log(`================================================================\n`);

  if (failedRoutes > 0) process.exit(1);
}

run().catch((err) => {
  console.error('Production audit encountered fatal error:', err);
  process.exit(1);
});
