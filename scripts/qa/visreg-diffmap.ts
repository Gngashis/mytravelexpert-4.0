import { HeadlessBrowser, VIEWPORTS } from './cdp-runner';
import fs from 'node:fs';

const b = new HeadlessBrowser(9592);
await b.launch();
try {
  await b.setViewport(VIEWPORTS.desktop);
  await b.goto('http://127.0.0.1:4573/', 2500);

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
      const rowDiff = new Array(H).fill(0);
      let total = 0, minX = W, maxX = 0, minY = H, maxY = 0;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          if (Math.abs(da[i]-dc[i]) > 12 || Math.abs(da[i+1]-dc[i+1]) > 12 || Math.abs(da[i+2]-dc[i+2]) > 12 || Math.abs(da[i+3]-dc[i+3]) > 12) {
            rowDiff[y]++; total++;
            if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
          }
        }
      }
      // summarize as bands of 5% height
      const bands = [];
      for (let band = 0; band < 20; band++) {
        const y0 = Math.floor(H * band / 20), y1 = Math.floor(H * (band + 1) / 20);
        let s = 0; for (let y = y0; y < y1; y++) s += rowDiff[y];
        bands.push({ band: band + ' (' + Math.round(band*5) + '-' + Math.round((band+1)*5) + '%)', diffPx: s });
      }
      return { totalPx: total, pct: (total / (W * H) * 100).toFixed(3), W, H, bbox: { minX, minY, maxX, maxY }, bands: bands.filter(x => x.diffPx > 0) };
    })()`);
  };

  const r1 = await diffMap('reports/final-verification/visreg/base-home-top.png', 'reports/final-verification/visreg/cand-home-top.png');
  console.log('HOME-TOP diff map:', JSON.stringify(r1, null, 1));
  const r2 = await diffMap('reports/final-verification/visreg/base-mobile-home.png', 'reports/final-verification/visreg/cand-mobile-home.png');
  console.log('MOBILE-HOME diff map:', JSON.stringify(r2, null, 1));
} finally {
  await b.close();
}
