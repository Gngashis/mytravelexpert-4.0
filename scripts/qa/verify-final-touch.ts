import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail?: unknown) => {
  if (ok) { pass++; console.log(`✅ PASS: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
  else { fail++; console.log(`❌ FAIL: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
};
// wrap every CDP send with a timeout so a dead socket can't hang the suite
const T = <T>(p: Promise<T>, ms = 20000, label = 'cdp'): Promise<T> =>
  Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`timeout: ${label}`)), ms))]);

const b = new HeadlessBrowser(9591);
console.log('launching…');
await T(b.launch(), 30000, 'launch');
console.log('launched');
try {
  await T(b.setViewport(VIEWPORTS.mobile), 15000, 'setViewport');
  await T(b.send('Emulation.setEmitTouchEventsForMouse', { enabled: true, configuration: 'mobile' }), 10000, 'touchEmu');
  console.log('navigating…');
  await T(b.goto('http://127.0.0.1:4573', 4000), 15000, 'goto');
  await sleep(2500);

  const env = await T(b.evaluate(`({ coarse: matchMedia('(pointer: coarse)').matches, hoverNone: matchMedia('(hover: none)').matches, hasTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0, maxTouchPoints: navigator.maxTouchPoints })`), 15000, 'env');
  check('touch env detected', env.coarse && env.hoverNone && env.hasTouch, env);

  const cursor = await T(b.evaluate(`Array.from(document.querySelectorAll('body > div.pointer-events-none.fixed')).length`), 15000, 'cursor');
  check('F02 cursor absent on touch device', cursor === 0, { haloLayers: cursor });

  // helper: real touch tap via Input.dispatchTouchEvent at element center
  const touchTap = async (selector: string) => {
    const coords = await T(b.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null; el.scrollIntoView({behavior:'instant', block:'center'}); const r = el.getBoundingClientRect(); return { x: r.left + r.width/2, y: r.top + r.height/2 }; })()`), 15000, 'tap-coords');
    if (!coords) return false;
    await T(b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: coords.x, y: coords.y, id: 1 }] }), 10000, 'touchStart');
    await sleep(80);
    await T(b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }), 10000, 'touchEnd');
    return true;
  };

  // open INDEX drawer via touch tap
  const tapped = await touchTap('button[aria-label="Toggle Navigation Index"]');
  await sleep(1500);
  const drawer = await T(b.evaluate(`(() => { const btn = document.querySelector('button[aria-label="Toggle Navigation Index"]'); const expanded = btn?.getAttribute('aria-expanded'); const clocks = document.querySelectorAll('[aria-label*="Indian Standard Time"]').length; const el = document.querySelector('#global-navigation-index'); return { expanded, clocks, drawerW: el ? el.getBoundingClientRect().width : 0, ariaHidden: el?.getAttribute('aria-hidden') }; })()`), 15000, 'drawer');
  check('INDEX drawer opens on touch tap', tapped && drawer.expanded === 'true' && drawer.drawerW > 100 && drawer.ariaHidden === 'false', { tapped, ...drawer });
  check('exactly 2 IST clocks site-wide when drawer open (drawer + footer)', drawer.clocks === 2, drawer);
  await T(b.captureScreenshot('reports/final-verification/13-touch-390-index-drawer.png'), 15000, 'shot').catch(() => {});
  await T(b.pressKey('Escape'), 10000, 'esc1');
  await sleep(800);
  const unlocked1 = await T(b.evaluate(`document.body.style.overflow === '' || document.body.style.overflow === 'visible'`), 15000, 'unlock1');
  check('Escape closes drawer + body scroll unlocked', unlocked1 === true, { unlocked1 });

  // concierge via touch tap
  const opened = await touchTap('button.aria-trigger');
  await sleep(1600);
  const concierge = await T(b.evaluate(`(() => { const dlg = Array.from(document.querySelectorAll('[role="dialog"]')).filter(e => e.getBoundingClientRect().width > 100); return { open: dlg.length >= 1, bodyOverflow: document.body.style.overflow, scrollY: Math.round(window.scrollY) }; })()`), 15000, 'concierge');
  check('concierge opens on touch + body locked', opened && concierge.open && concierge.bodyOverflow === 'hidden', concierge);
  await T(b.captureScreenshot('reports/final-verification/14-touch-390-concierge.png'), 15000, 'shot2').catch(() => {});
  await T(b.pressKey('Escape'), 10000, 'esc2');
  await sleep(900);
  const after = await T(b.evaluate(`({ bodyOverflow: document.body.style.overflow, scrollY: Math.round(window.scrollY) })`), 15000, 'after');
  check('concierge Escape closes + scroll position restored', (after.bodyOverflow === '' || after.bodyOverflow === 'visible') && after.scrollY === concierge.scrollY, { after, before: concierge.scrollY });

  const errs = b.consoleMessages.filter((m) => m.type === 'error').filter((m) => !m.text.includes('favicon'));
  check('no console errors under touch emulation', errs.length === 0, errs.slice(0, 3).map((e) => e.text.slice(0, 120)));
} catch (e) {
  fail++;
  console.log('❌ SUITE ERROR:', (e as Error).message);
} finally {
  await b.close();
}
console.log(`\nTOUCH RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
