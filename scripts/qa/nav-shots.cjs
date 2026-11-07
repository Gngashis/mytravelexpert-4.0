const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ headless: true });
  for (const w of [375, 390, 414]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 812 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    await p.goto('http://127.0.0.1:4310/', { waitUntil: 'networkidle' });
    await p.screenshot({ path: `qa-screenshots/takeover/nav-${w}-closed.png` });
    const m = await p.evaluate(() => {
      const h = document.querySelector('header');
      const r = (el) => { if (!el) return null; const q = el.getBoundingClientRect(); return { l: Math.round(q.left), r: Math.round(q.right), w: Math.round(q.width), t: Math.round(q.top), b: Math.round(q.bottom) }; };
      const btns = [...document.querySelectorAll('header a, header button')].map(e => ({ t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24), ...r(e) }));
      return { vw: innerWidth, docSW: document.documentElement.scrollWidth, header: r(h), hdrSW: h.scrollWidth, btns };
    });
    console.log(w, JSON.stringify(m));
    await ctx.close();
  }
  await b.close();
})();
