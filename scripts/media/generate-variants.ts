#!/usr/bin/env bun
import path from "node:path";
import fs from "node:fs";
import { promisify } from "node:util";
import sharp from "sharp";

const stat = promisify(fs.stat);
const readdir = promisify(fs.readdir);
const mkdir = promisify(fs.mkdir);

const SUPPORTED = new Set([".jpg", ".jpeg", ".png"]);
const DEFAULT_WIDTHS = [480, 768, 1024, 1280, 1536, 1920];

async function ensureDir(dir: string) {
  try {
    await mkdir(dir, { recursive: true });
  } catch {}
}

type VariantKind = "avif" | "webp";

async function generateVariantsForFile(filePath: string, widths = DEFAULT_WIDTHS) {
  const ext = path.extname(filePath).toLowerCase();
  if (!SUPPORTED.has(ext)) return; // skip unsupported
  const dir = path.dirname(filePath);
  const base = path.basename(filePath, ext);

  const input = sharp(filePath, { failOn: "none" });
  const metadata = await input.metadata();
  if (!metadata.width || !metadata.height) {
    console.warn(`Skip ${filePath}: missing metadata`);
    return;
  }

  // Constrain widths to <= original
  const maxW = metadata.width;
  const targetWidths = widths.filter((w) => w <= (maxW ?? w)).sort((a, b) => a - b);
  if (targetWidths.length === 0) targetWidths.push(Math.min(1024, maxW ?? 1024));

  const outDir = dir; // write next to source
  await ensureDir(outDir);

  async function writeKind(kind: VariantKind) {
    for (const w of targetWidths) {
      const outfile = path.join(outDir, `${base}-w${w}.${kind}`);
      if (fs.existsSync(outfile)) continue;
      const pipeline = sharp(filePath).resize({ width: w }).withMetadata();
      if (kind === "avif") {
        await pipeline.avif({ quality: 55, effort: 4 }).toFile(outfile);
      } else if (kind === "webp") {
        await pipeline.webp({ quality: 78, effort: 4 }).toFile(outfile);
      }
      console.log(`Created ${outfile}`);
    }
  }

  await writeKind("avif");
  await writeKind("webp");

  // Print helpful srcset hints
  const avifSet = targetWidths.map((w) => `${base}-w${w}.avif ${w}w`).join(", ");
  const webpSet = targetWidths.map((w) => `${base}-w${w}.webp ${w}w`).join(", ");
  console.log(`\nSrcset (AVIF): ${avifSet}`);
  console.log(`Srcset (WebP): ${webpSet}`);
}

async function walkDir(dir: string, files: string[] = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walkDir(full, files);
    else files.push(full);
  }
  return files;
}

async function main() {
  const args = process.argv.slice(2);
  const all = args.includes("--all");
  const widthsArg = args.find((a) => a.startsWith("--widths="));
  const widths = widthsArg
    ? widthsArg
        .replace("--widths=", "")
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => Number.isFinite(n) && n > 0)
    : DEFAULT_WIDTHS;

  const roots: string[] = [];
  for (const a of args) {
    if (!a.startsWith("-")) roots.push(a);
  }

  let candidates: string[] = [];

  if (all || roots.length === 0) {
    const defaultRoots = [
      path.resolve("public/images"),
      path.resolve("public/media"),
    ];
    for (const r of defaultRoots) {
      if (fs.existsSync(r)) {
        const files = await walkDir(r);
        candidates.push(...files.filter((f) => SUPPORTED.has(path.extname(f).toLowerCase())));
      }
    }
  } else {
    for (const r of roots) {
      const p = path.resolve(r);
      if (!fs.existsSync(p)) continue;
      const st = await stat(p);
      if (st.isDirectory()) {
        const files = await walkDir(p);
        candidates.push(...files.filter((f) => SUPPORTED.has(path.extname(f).toLowerCase())));
      } else if (SUPPORTED.has(path.extname(p).toLowerCase())) {
        candidates.push(p);
      }
    }
  }

  if (candidates.length === 0) {
    console.log("No candidates found.");
    return;
  }

  console.log(`Processing ${candidates.length} image(s)...`);
  for (const f of candidates) {
    try {
      await generateVariantsForFile(f, widths);
    } catch (err) {
      console.error(`Failed for ${f}:`, err);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
