#!/usr/bin/env bun
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

async function statSize(p: string) {
  try { return (await fs.promises.stat(p)).size; } catch { return null; }
}

async function meta(p: string) {
  try { return await sharp(p).metadata(); } catch { return null; }
}

async function reportFor(basePath: string, widths = [768,1280,1920]) {
  const ext = path.extname(basePath);
  const dir = path.dirname(basePath);
  const base = path.basename(basePath, ext);

  const m = await meta(basePath);
  const size = await statSize(basePath);
  console.log(`\nOriginal: ${basePath}`);
  console.log(`  dims: ${m?.width}x${m?.height}, bytes: ${size}`);

  for (const w of widths) {
    for (const kind of ['avif','webp'] as const) {
      const out = path.join(dir, `${base}-w${w}.${kind}`);
      const s = await statSize(out);
      const mm = await meta(out);
      if (s != null) {
        const pct = size ? (((s/size)*100).toFixed(1) + '%') : 'n/a';
        console.log(`  ${kind} w${w}: ${mm?.width}x${mm?.height}, bytes: ${s} (${pct} of original)`);
      }
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  for (const p of args) {
    await reportFor(p);
  }
}

main().catch(err => { console.error(err); process.exit(1); });
