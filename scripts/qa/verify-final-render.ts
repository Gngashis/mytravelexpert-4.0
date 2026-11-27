import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const OUT = 'reports/final-verification';
let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail?: unknown) => {
  if (ok) { pass++; console.log(`✅ PASS: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
  else { fail++; console.log(`❌ FAIL: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
};

const b = new HeadlessBrowser(9587);
await b.launch();
try {
  // ---------- Preserved-route smoke tests ----------
  const routes: Array<[string, string, string]> = [
    ['/hotels', 'hotels page', 'SanctuaryDetailMonograph/SanctuaryCard content'],
    ['/taxi', 'taxi page', 'LuggageFitCalculator'],
    ['/packages', 'packages index', 'filter bar'],
    ['/destinations', 'destinations index', 'destination grid'],
    ['/magazine', 'magazine index', 'articles']
  ];
  await b.setViewport(VIEWPORTS.desktop);
  for (const [route, label] of routes) {
    await b.goto(`http://127.0.0.1:4573${route}`, 3000);
    await sleep(1500);
    const res = await b.evaluate(`({ url: location.pathname, h1: document.querySelector('h1')?.textContent?.slice(0, 60) || null, mainLen: document.querySelector('main')?.innerHTML.length || 0 })`);
    check(`route ${route} renders`, res.url === route && res.mainLen > 5000, res);
  }
  // Hotels detail keeps monograph; Taxi keeps fit calculator
  await b.goto('http://127.0.0.1:4573/hotels', 3000); await sleep(1500);
  const hotelsLinks = await b.evaluate(`document.querySelectorAll('main a[href^="/hotels/"]').length`);
  check('hotels index links to detail dossiers', hotelsLinks > 0, { hotelsLinks });
  await b.goto('http://127.0.0.1:4573/taxi', 3000); await sleep(1500);
  const taxi = await b.evaluate(`({ vehicles: document.querySelectorAll('main article, main [class*="vehicle"], main a[href*="taxi"]').length, text: document.body.innerText.includes('Luggage') || document.body.innerText.toLowerCase().includes('fit') })`);
  check('taxi page fit tool present', taxi.text === true, taxi);

  // ---------- Homepage screenshots at all viewports ----------
  fs.mkdirSync(OUT, { recursive: true });
  await b.setViewport(VIEWPORTS.desktop);
  await b.goto('http://127.0.0.1:4573', 3500); await sleep(2500);
  await b.captureScreenshot(`${OUT}/01-desktop-1440-home-top.png`);
  // command bar (below hero)
  await b.evaluate(`document.querySelector('section[aria-label="Journey planning command bar"]')?.scrollIntoView({behavior:'instant', block:'center'})`);
  await sleep(1000);
  await b.captureScreenshot(`${OUT}/02-desktop-1440-command-bar.png`);
  // stays ledger
  await b.evaluate(`document.getElementById('stays')?.scrollIntoView({behavior:'instant'})`);
  await sleep(1200);
  await b.captureScreenshot(`${OUT}/03-desktop-1440-stays-ledger.png`);
  // fleet showcase
  await b.evaluate(`document.getElementById('fleet')?.scrollIntoView({behavior:'instant'})`);
  await sleep(1200);
  await b.captureScreenshot(`${OUT}/04-desktop-1440-fleet-showcase.png`);
  // footer with clock + desk status
  await b.evaluate(`window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})`);
  await sleep(1000);
  await b.captureScreenshot(`${OUT}/05-desktop-1440-footer-clock-status.png`);
  // concierge open
  await b.evaluate(`window.scrollTo({top: 0, behavior:'instant'})`);
  await sleep(600);
  await b.click('button.aria-trigger'); await sleep(1600);
  await b.captureScreenshot(`${OUT}/06-desktop-1440-concierge-open.png`);
  await b.pressKey('Escape'); await sleep(800);

  // tablet
  await b.setViewport(VIEWPORTS.tablet);
  await b.goto('http://127.0.0.1:4573', 3000); await sleep(2000);
  await b.captureScreenshot(`${OUT}/07-tablet-768-home-top.png`);
  await b.evaluate(`document.getElementById('stays')?.scrollIntoView({behavior:'instant'})`); await sleep(1000);
  await b.captureScreenshot(`${OUT}/08-tablet-768-stays-ledger.png`);

  // mobile
  await b.setViewport(VIEWPORTS.mobile);
  await b.goto('http://127.0.0.1:4573', 3000); await sleep(2000);
  await b.captureScreenshot(`${OUT}/09-mobile-390-home-top.png`);
  await b.evaluate(`document.querySelector('section[aria-label="Journey planning command bar"]')?.scrollIntoView({behavior:'instant', block:'center'})`); await sleep(900);
  await b.captureScreenshot(`${OUT}/10-mobile-390-command-bar.png`);
  await b.evaluate(`document.getElementById('fleet')?.scrollIntoView({behavior:'instant'})`); await sleep(1000);
  await b.captureScreenshot(`${OUT}/11-mobile-390-fleet.png`);
  const mobOverflow = await b.evaluate(`document.documentElement.scrollWidth > window.innerWidth + 1`);
  check('mobile no horizontal overflow', mobOverflow === false, { mobOverflow });

  // reduced-motion homepage render (cursor absent, content visible)
  await b.setViewport(VIEWPORTS.desktop);
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await b.goto('http://127.0.0.1:4573', 3000); await sleep(2000);
  const rm = await b.evaluate(`(() => {
    const cursor = Array.from(document.querySelectorAll('div[aria-hidden="true"].pointer-events-none.fixed')).find(e => e.className.includes('z-[130]'));
    const hero = document.querySelector('h1');
    return { cursorAbsent: !cursor, heroVisible: !!hero && hero.getBoundingClientRect().height > 0, mq: matchMedia('(prefers-reduced-motion: reduce)').matches };
  })()`);
  check('reduced-motion render OK', rm.cursorAbsent && rm.heroVisible && rm.mq, rm);
  await b.captureScreenshot(`${OUT}/12-desktop-reduced-motion-home.png`);
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: '' }] });

  // console errors across pages
  const errs = b.consoleMessages.filter((m) => m.type === 'error').filter((m) => !m.text.includes('favicon'));
  check('no console errors on smoke pages', errs.length === 0, errs.slice(0, 4).map((e) => e.text.slice(0, 140)));
} finally {
  await b.close();
}
console.log(`\nFINAL-RENDER RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
