import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const OUT = 'reports/final-verification/visreg';

const b = new HeadlessBrowser(9593);
await b.launch();
const snap = async (port: number, name: string, vp: typeof VIEWPORTS.desktop, scrollY?: number) => {
  await b.setViewport(vp);
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await b.goto(`http://127.0.0.1:${port}/`, 3500);
  await sleep(2500);
  if (scrollY !== undefined) { await b.evaluate(`window.scrollTo({top: ${scrollY}, behavior: 'instant'})`); await sleep(900); }
  await b.captureScreenshot(`${OUT}/${name}.png`);
  console.log('snapped', name);
};
const diffMap = async (fileA: string, fileB: string) => {
  const a = fs.readFileSync(fileA).toString('base64');
  const c = fs.readFileSync(fileB).toString('base64');
  return b.evaluate(`(async () => {
    const load = (b64) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = 'data:image/png;base64,' + b64; });
    const [ia, ic] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(c)})]);
    const cv = document.createElement('canvas'); cv.width = ia.width; cv.height = ia.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(ia, 0, 0); const da = ctx.getImageData(0, 0, cv.width, cv.height).data;
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(ic, 0, 0); const dc = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const W = cv.width, H = cv.height;
    let total = 0; const rowDiff = new Array(H).fill(0);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (Math.abs(da[i]-dc[i]) > 12 || Math.abs(da[i+1]-dc[i+1]) > 12 || Math.abs(da[i+2]-dc[i+2]) > 12 || Math.abs(da[i+3]-dc[i+3]) > 12) { rowDiff[y]++; total++; }
    }
    const bands = [];
    for (let band = 0; band < 20; band++) {
      const y0 = Math.floor(H * band / 20), y1 = Math.floor(H * (band + 1) / 20);
      let s = 0; for (let y = y0; y < y1; y++) s += rowDiff[y];
      if (s > 0) bands.push(Math.round(band*5) + '-' + Math.round((band+1)*5) + '%:' + s);
    }
    return { pct: (total / (W * H) * 100).toFixed(3), bands };
  })()`);
};
try {
  await snap(4574, 'still-base-home', VIEWPORTS.desktop);
  await snap(4573, 'still-cand-home', VIEWPORTS.desktop);
  const r = await diffMap(`${OUT}/still-base-home.png`, `${OUT}/still-cand-home.png`);
  console.log('REDUCED-MOTION HOME-TOP DIFF:', JSON.stringify(r));
  // noise floor: candidate vs candidate, two captures
  await snap(4573, 'still-cand-home2', VIEWPORTS.desktop);
  const n = await diffMap(`${OUT}/still-cand-home.png`, `${OUT}/still-cand-home2.png`);
  console.log('NOISE FLOOR (cand vs cand, reduced-motion):', JSON.stringify(n));
} finally { await b.close(); }
