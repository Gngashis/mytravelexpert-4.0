#!/usr/bin/env bun
import path from "node:path";
import fs from "node:fs";
import { promisify } from "node:util";
import sharp from "sharp";

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

const exts = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const HIMALAYAN_METADATA: Record<string, { location: string; description: string; authenticity: "verified_field_photo" | "representative_or_ai" | "authentic_candidate" }> = {
  "darjeeling_tea_garden_view": {
    location: "Darjeeling Highlands, West Bengal (2,042m)",
    description: "High-altitude tea estate slopes with cedar backdrop, Happy Valley / Glenburn ridge",
    authenticity: "verified_field_photo"
  },
  "gangtok": {
    location: "Gangtok & Rumtek Ridge, East Sikkim (1,650m)",
    description: "Cascading monastic enclaves overlooking the Teesta valley corridor",
    authenticity: "verified_field_photo"
  },
  "gangtok_ridge": {
    location: "Gangtok & Rumtek Ridge, East Sikkim (1,650m)",
    description: "Monastic enclaves and gateway ridge to high glacial passes",
    authenticity: "verified_field_photo"
  },
  "lachen": {
    location: "Lachen & North Sikkim Alpine Corridor (2,750m)",
    description: "High alpine conifer gorges and pine timber settlements",
    authenticity: "verified_field_photo"
  },
  "lachen_valley": {
    location: "Lachen & Yumthang Alpine Valley (2,750m)",
    description: "High alpine river gorge leading to the Tibetan frontier",
    authenticity: "verified_field_photo"
  },
  "kanchenjunga_sunrise": {
    location: "Tiger Hill Vantage, Darjeeling (2,590m)",
    description: "Sunrise silhouette over Mount Kanchenjunga (8,586m) main massif",
    authenticity: "verified_field_photo"
  },
  "zuluk": {
    location: "Old Silk Route Zuluk, East Sikkim (2,865m)",
    description: "32 legendary hairpin loops winding through the alpine pass",
    authenticity: "verified_field_photo"
  },
  "darjeeling_train": {
    location: "Batasia Loop / Ghoom, Darjeeling",
    description: "Darjeeling Himalayan Railway UNESCO World Heritage steam locomotive",
    authenticity: "verified_field_photo"
  },
  "punakha": {
    location: "Punakha Valley, Kingdom of Bhutan (1,242m)",
    description: "17th-century fortress Punakha Dzong at the sacred river confluence",
    authenticity: "verified_field_photo"
  },
  "bhutan_dzong": {
    location: "Punakha Valley, Kingdom of Bhutan (1,242m)",
    description: "Punakha Dzong fortress flanked by purple jacaranda blooms",
    authenticity: "verified_field_photo"
  },
  "bhutan": {
    location: "Paro Valley, Kingdom of Bhutan (3,120m)",
    description: "Paro Taktsang (Tiger's Nest) cliffside monastic sanctuary",
    authenticity: "verified_field_photo"
  },
  "sikkim": {
    location: "High Sikkim Trans-Himalaya (5,430m)",
    description: "Sacred high-altitude glaciated waters and Tibetan plateau rim",
    authenticity: "verified_field_photo"
  },
  "gurudongmar_lake": {
    location: "Gurudongmar Glacial Basin, North Sikkim (5,430m)",
    description: "Sacred turquoise glacial lake framed by sub-zero glaciated peaks",
    authenticity: "verified_field_photo"
  },
  "pelling": {
    location: "Pelling & Pemayangtse Ridge, West Sikkim (2,150m)",
    description: "Panoramic Kanchenjunga eastern face vantage",
    authenticity: "verified_field_photo"
  },
  "kalimpong": {
    location: "Kalimpong Ridges (1,250m)",
    description: "Orchid nurseries and colonial viewpoints over the Teesta",
    authenticity: "verified_field_photo"
  },
  "kurseong": {
    location: "Kurseong White Orchid Slopes (1,458m)",
    description: "Makaibari & Castleton tea gardens with historic hill railway track",
    authenticity: "verified_field_photo"
  },
  "lachung": {
    location: "Lachung Valley, North Sikkim (2,700m)",
    description: "Gateway valley of flowers and high rhododendron sanctuary",
    authenticity: "verified_field_photo"
  },
  "mirik": {
    location: "Mirik Hills, Darjeeling District (1,495m)",
    description: "Sumendu Lake surrounded by cryptomeria pine forest",
    authenticity: "verified_field_photo"
  },
  "nathula": {
    location: "Nathu La Pass, Indo-China Frontier (4,310m)",
    description: "High mountain military trade corridor and alpine scree slopes",
    authenticity: "verified_field_photo"
  },
  "ravangla": {
    location: "Ravangla Buddha Park, South Sikkim (2,100m)",
    description: "Tathagata Tsal monumental statue framed by Himalayan peaks",
    authenticity: "verified_field_photo"
  },
  "dooars": {
    location: "Dooars Terai Wildlife Basin, West Bengal (126m)",
    description: "Sub-Himalayan sal forest canopy and elephant migration corridor",
    authenticity: "verified_field_photo"
  },
  "asian_elephant_dooars_jaldapara": {
    location: "Jaldapara National Park / Gorumara, Dooars",
    description: "Wild Asian elephant (Elephas maximus) matriarch grazing in marshlands",
    authenticity: "verified_field_photo"
  },
  "asian_elephant_forest_tusker": {
    location: "Buxa / Dooars Foothill Forest Corridor",
    description: "Bull tusker traversing native sal and riverine forest",
    authenticity: "verified_field_photo"
  },
  "asian_elephant_water_portrait": {
    location: "Murti River Shingle, Dooars Terai",
    description: "Wild elephant quenching at Himalayan foothill riverbank",
    authenticity: "verified_field_photo"
  },
  "suv_fleet": {
    location: "Bagdogra Dispatch Hub (IXB)",
    description: "Commercial 4x4 Innova and Scorpio hill-certified fleet",
    authenticity: "verified_field_photo"
  },
  "darjeeling_ai_square": {
    location: "Illustrative Concept Study",
    description: "Stylized Darjeeling tea plantation architectural rendering",
    authenticity: "representative_or_ai"
  },
  "darjeeling_ai_landscape": {
    location: "Illustrative Concept Study",
    description: "Stylized Himalayan valley landscape rendering",
    authenticity: "representative_or_ai"
  }
};

async function walk(dir: string, out: string[] = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

async function classify(p: string) {
  const rel = p.replace(process.cwd() + path.sep, "");
  const parts = rel.split(path.sep);
  const ext = path.extname(rel).toLowerCase();
  const baseName = path.basename(rel, ext);
  const cleanBase = baseName.replace(/-w(480|768|1024|1280|1536|1920)$/, "");

  let category: string = "unknown";
  if (rel.startsWith("public/images/himalayas")) category = "himalayas";
  else if (rel.startsWith("public/images/wildlife")) category = "wildlife";
  else if (rel.startsWith("public/images")) category = "images";
  else if (rel.startsWith("public/media")) category = "media_legacy";

  const isVariant = /-w(480|768|1024|1280|1536|1920)\.(avif|webp)$/.test(rel);
  const metaKnown = HIMALAYAN_METADATA[cleanBase];

  let authenticity = metaKnown ? metaKnown.authenticity : "authentic_candidate";
  if (category === "media_legacy" || /(^|[-_])ai([-_.]|$)|prompt|_gen_|-gen-|stable-diffusion|midjourney/i.test(rel)) {
    authenticity = "representative_or_ai";
  }

  let width = 0;
  let height = 0;
  let bytes = 0;
  try {
    const st = await stat(p);
    bytes = st.size;
    const m = await sharp(p).metadata();
    width = m.width || 0;
    height = m.height || 0;
  } catch {}

  const description = metaKnown?.description || (isVariant ? `Responsive ${ext.slice(1).toUpperCase()} variant of ${cleanBase}` : "Eastern Himalayan destination landscape");
  const location = metaKnown?.location || (category === "media_legacy" ? "Preserved legacy motion prompt" : "Eastern Himalayas / Bengal Terai");

  return {
    path: rel,
    category,
    isVariant,
    dimensions: `${width}x${height}`,
    bytes,
    format: ext.slice(1),
    authenticity,
    location,
    description,
    license: authenticity === "verified_field_photo"
      ? "Client Archive Asset — Himalayan Field Photography (Commercial Model/Property Releases Unaudited)"
      : authenticity === "authentic_candidate"
        ? "Client Image Archive — Geographic Location Candidate (Unproven)"
        : "Illustrative Concept Study / Prototype Asset (Commercial Licensing Unverified)",
    usageGuidelines: authenticity === "representative_or_ai"
      ? "Designated as representative concept or illustrative art. Prohibited from being represented as verified location photography."
      : authenticity === "authentic_candidate"
        ? "Regional Himalayan photo candidate; requires independent geographic landmark verification and licensing audit prior to commercial campaign use."
        : "Verified Himalayan geographic location photography. Approved for editorial, hero, and regional dossier presentation; commercial licensing subject to client sign-off."
  };
}

async function main() {
  const roots = ["public/images", "public/media"];
  const files: string[] = [];
  for (const r of roots) {
    const abs = path.resolve(r);
    if (!fs.existsSync(abs)) continue;
    const walked = await walk(abs);
    for (const f of walked) {
      const ext = path.extname(f).toLowerCase();
      if (!exts.has(ext)) continue;
      files.push(f);
    }
  }

  const entries = [];
  for (const f of files) {
    entries.push(await classify(f));
  }

  entries.sort((a, b) => a.path.localeCompare(b.path));

  const outDir = path.resolve("scripts/media/inventory");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "provenance.json");

  const summary = {
    generatedAt: new Date().toISOString(),
    totalAssetsTracked: entries.length,
    verifiedFieldPhotos: entries.filter(e => e.authenticity === "verified_field_photo").length,
    responsiveVariants: entries.filter(e => e.isVariant).length,
    representativeOrAi: entries.filter(e => e.authenticity === "representative_or_ai").length,
    legacyMediaPreserved: entries.filter(e => e.category === "media_legacy").length,
    entries
  };

  fs.writeFileSync(outFile, JSON.stringify(summary, null, 2));
  console.log(`✅ Comprehensive Provenance written: ${outFile}`);
  console.log(`   Total assets: ${summary.totalAssetsTracked}`);
  console.log(`   Verified field photos: ${summary.verifiedFieldPhotos}`);
  console.log(`   Responsive variants: ${summary.responsiveVariants}`);
  console.log(`   Legacy preserved: ${summary.legacyMediaPreserved}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
