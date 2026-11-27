import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const OUT = 'reports/final-verification/visreg';
fs.mkdirSync(OUT, { recursive: true });

// Pages expected to be IDENTICAL between baseline and candidate (no intentional changes there)
const SAME_PAGES: Array<[string, string]> = [
  ['/about', 'about'],
  ['/contact', 'contact'],
  ['/hotels', 'hotels'],
  ['/taxi', 'taxi'],
  ['/packages', 'packages'],
  ['/destinations', 'destinations'],
  ['/magazine', 'magazine'],
];

const b = new HeadlessBrowser(9588);
console.log('launching…');
await b.launch();

async function snap(port: number, path: string, name: string, viewport: typeof VIEWPORTS.desktop, scrollToFooter = false) {
  await b.setViewport(viewport);
  await b.goto(`http://127.0.0.1:${port}${path}`, 3500);
  await sleep(2000);
  if (scrollToFooter) {
    await b.evaluate(`window.scrollTo({top: document.body.scrollHeight, behavior:'instant'})`);
    await sleep(900);
  }
  await b.captureScreenshot(`${OUT}/${name}.png`);
  console.log('snapped', name);
}

// in-browser pixel diff: returns fraction of pixels differing beyond tolerance
async function diffPng(fileA: string, fileB: string): Promise<number> {
  const a = fs.readFileSync(fileA).toString('base64');
  const c = fs.readFileSync(fileB).toString('base64');
  const expr = `(async () => {
    const load = (b64) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/png;base64,' + b64; });
    const [ia, ic] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(c)})]);
    if (ia.width !== ic.width || ia.height !== ic.height) return -2;
    const cv = document.createElement('canvas'); cv.width = ia.width; cv.height = ia.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(ia, 0, 0);
    const da = ctx.getImageData(0, 0, cv.width, cv.height).data;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(ic, 0, 0);
    const dc = ctx.getImageData(0, 0, cv.width, cv.height).data;
    let diff = 0;
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - dc[i]) > 12 || Math.abs(da[i+1] - dc[i+1]) > 12 || Math.abs(da[i+2] - dc[i+2]) > 12 || Math.abs(da[i+3] - dc[i+3]) > 12) diff++;
    }
    return diff / (da.length / 4);
  })()`;
  const res = await b.evaluate(expr);
  return res;
}

try {
  for (const [path, name] of SAME_PAGES) {
    await snap(4574, path, `base-${name}`, VIEWPORTS.desktop);
    await snap(4573, path, `cand-${name}`, VIEWPORTS.desktop);
  }
  await snap(4574, '/', 'base-home-top', VIEWPORTS.desktop);
  await snap(4573, '/', 'cand-home-top', VIEWPORTS.desktop);
  await snap(4574, '/', 'base-mobile-home', VIEWPORTS.mobile);
  await snap(4573, '/', 'cand-mobile-home', VIEWPORTS.mobile);
  await snap(4574, '/', 'base-footer', VIEWPORTS.desktop, true);
  await snap(4573, '/', 'cand-footer', VIEWPORTS.desktop, true);

  let pass = 0, fail = 0;
  const pairs: Array<[string, string, boolean]> = [
    ...SAME_PAGES.map(([_, n]) => [`base-${n}`, `cand-${n}`, false] as [string, string, boolean]),
    ['base-home-top', 'cand-home-top', false],
    ['base-mobile-home', 'cand-mobile-home', false],
    ['base-footer', 'cand-footer', true], // expected to differ (desk status pill added)
  ];
  for (const [a, c, expectDiff] of pairs) {
    const ratio = await diffPng(`${OUT}/${a}.png`, `${OUT}/${c}.png`);
    const pct = ratio >= 0 ? (ratio * 100).toFixed(3) : 'SIZE-MISMATCH';
    const ok = ratio === -2 ? false : expectDiff ? ratio > 0 : ratio <= 0.02;
    if (ok) { pass++; console.log(`✅ ${expectDiff ? 'DIFFERS-as-expected' : 'MATCH'}: ${a} vs ${c} (diff ${pct}%)`); }
    else { fail++; console.log(`❌ ${expectDiff ? 'UNEXPECTEDLY-IDENTICAL' : 'UNEXPECTED-DIFF'}: ${a} vs ${c} (diff ${pct}%)`); }
  }
  console.log(`\nVISREG RESULT: ${pass} passed, ${fail} failed`);
  process.exitCode = fail ? 1 : 0;
} finally {
  await b.close();
}
