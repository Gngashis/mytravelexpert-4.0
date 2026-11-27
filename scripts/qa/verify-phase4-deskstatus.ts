import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail?: unknown) => {
  if (ok) { pass++; console.log(`✅ PASS: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
  else { fail++; console.log(`❌ FAIL: ${name}`, detail !== undefined ? JSON.stringify(detail) : ''); }
};

const b = new HeadlessBrowser(9586);
await b.launch();
try {
  await b.setViewport(VIEWPORTS.desktop);
  await b.goto('http://127.0.0.1:4573', 3000);
  await sleep(2000);
  await b.evaluate(`window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'})`);
  await sleep(1200);

  const expected = await b.evaluate(`(() => {
    const now = new Date();
    const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' }).format(now);
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).formatToParts(now);
    const h = parseInt(parts.find(p => p.type === 'hour').value, 10) % 12 + (parts.find(p => p.type === 'dayPeriod').value.toUpperCase() === 'PM' ? 12 : 0);
    const m = h * 60 + parseInt(parts.find(p => p.type === 'minute').value, 10);
    const open = wd !== 'Sun' && m >= 480 && m < 1200;
    return { open, wd, istMinutes: m };
  })()`);

  const pill = await b.evaluate(`(() => {
    const el = document.querySelector('[role="status"][aria-label^="Bagdogra desk status"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const footer = document.querySelector('footer');
    return { present: true, text: el.textContent.replace(/\\s+/g, ' ').trim(), aria: el.getAttribute('aria-label'), inFooter: footer ? footer.contains(el) : false, visible: r.width > 0 && r.height > 0 };
  })()`);
  check('P4-pill-present-in-footer', !!pill && pill.present && pill.inFooter && pill.visible, pill);
  check('P4-status-matches-ist-reality', !!pill && pill.aria.includes(expected.open ? 'Desk open now' : 'Desk closed') === false ? false : !!pill && (expected.open ? pill.aria.includes('Desk open now') : pill.aria.includes('Desk closed')), { expected, aria: pill?.aria });

  // sits next to the footer IST clock (same row container)
  const neighbours = await b.evaluate(`(() => {
    const pill = document.querySelector('[role="status"][aria-label^="Bagdogra desk status"]');
    const clock = Array.from(document.querySelectorAll('[aria-label*="Operations Clock"]')).find(c => document.querySelector('footer').contains(c));
    if (!pill || !clock) return null;
    return { sameParent: pill.parentElement === clock.parentElement, clockLabel: clock.getAttribute('aria-label') };
  })()`);
  check('P4-pill-beside-footer-ist-clock', !!neighbours && neighbours.sameParent && !!neighbours.clockLabel, neighbours);

  // mobile: still fits, no horizontal overflow
  await b.setViewport(VIEWPORTS.mobile);
  await b.goto('http://127.0.0.1:4573', 3000);
  await sleep(1800);
  await b.evaluate(`window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'})`);
  await sleep(900);
  const mob = await b.evaluate(`(() => {
    const pill = document.querySelector('[role="status"][aria-label^="Bagdogra desk status"]');
    return { present: !!pill, overflow: document.documentElement.scrollWidth > window.innerWidth + 1 };
  })()`);
  check('P4-mobile-fits', mob.present && !mob.overflow, mob);

  await b.captureScreenshot('reports/phase4-desk-status/footer-desktop.png').catch(() => {});
} finally { await b.close(); }
console.log(`\nPHASE4 RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
