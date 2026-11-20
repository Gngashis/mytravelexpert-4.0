import {
  CanvasTexture,
  RepeatWrapping,
  ClampToEdgeWrapping,
  LinearMipmapLinearFilter,
  LinearFilter,
  SRGBColorSpace,
  TextureLoader,
  type Texture
} from 'three';

/**
 * Google Earth-Style Photorealistic Earth Texture Generator
 * - Renders an immediate, zero-latency photorealistic Earth canvas texture
 *   (deep ocean blues, turquoise coastal shelves, lush green valleys, ochre deserts,
 *    and snow-capped Himalayan/polar peaks).
 * - Optionally upgrades asynchronously to NASA Blue Marble satellite imagery + bump map
 *   when online, with zero flicker or broken-image risk.
 */

function geoToCanvas(lon: number, lat: number, width: number, height: number): [number, number] {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

const CONTINENT_POLYGONS: [number, number][][] = [
  // Indian Subcontinent & Sri Lanka
  [
    [68.5, 23.5], [70.2, 21.0], [72.8, 21.2], [72.8, 19.0], [73.8, 15.5],
    [75.0, 13.0], [76.5, 9.8], [77.5, 8.1], [78.2, 8.8], [79.8, 10.3],
    [80.3, 13.1], [82.3, 16.5], [85.0, 19.3], [87.0, 21.5], [88.5, 21.6],
    [89.5, 22.0], [90.5, 22.0], [91.8, 22.3], [92.5, 20.8], [92.8, 25.5],
    [95.0, 27.5], [97.0, 28.5], [94.5, 29.5], [92.0, 28.0], [89.5, 27.5],
    [88.5, 27.7], [88.0, 27.5],
    [85.5, 28.0], [81.0, 30.5], [78.0, 31.5], [75.0, 34.5], [74.0, 36.5],
    [72.5, 34.5], [70.5, 30.0], [68.0, 27.0], [68.2, 24.0], [68.5, 23.5]
  ],
  // Sri Lanka
  [
    [79.8, 9.8], [80.3, 9.8], [81.8, 8.5], [81.8, 6.8], [80.5, 5.9], [79.8, 6.8], [79.8, 9.8]
  ],
  // East & Southeast Asia
  [
    [98.0, 28.0], [105.0, 22.0], [108.0, 18.0], [108.0, 12.0], [105.0, 9.0],
    [101.0, 6.0], [101.0, 2.5], [104.0, 1.2], [102.0, 4.0], [99.0, 9.0],
    [98.0, 16.0], [98.0, 28.0]
  ],
  // China / Siberia / Korea
  [
    [98.0, 28.0], [105.0, 22.0], [113.0, 22.5], [118.0, 24.5], [122.0, 30.0],
    [121.0, 37.0], [126.0, 38.0], [129.0, 35.0], [130.0, 42.0], [136.0, 48.0],
    [142.0, 52.0], [150.0, 59.0], [162.0, 62.0], [170.0, 66.0], [178.0, 68.0],
    [160.0, 72.0], [140.0, 74.0], [120.0, 75.0], [100.0, 76.0], [80.0, 73.0],
    [70.0, 68.0], [60.0, 55.0], [65.0, 45.0], [75.0, 42.0], [85.0, 45.0],
    [98.0, 28.0]
  ],
  // Japan
  [
    [130.0, 32.0], [132.0, 34.0], [136.0, 35.0], [140.0, 37.0], [141.5, 41.0],
    [144.0, 44.0], [142.0, 44.5], [140.0, 41.0], [136.0, 36.0], [130.0, 32.0]
  ],
  // Middle East & Central Asia
  [
    [44.0, 12.0], [54.0, 16.0], [59.0, 22.5], [56.0, 26.0], [50.0, 27.0],
    [48.0, 30.0], [52.0, 36.0], [58.0, 38.0], [64.0, 36.0], [68.0, 25.0],
    [64.0, 25.0], [58.0, 25.0], [50.0, 20.0], [44.0, 12.0]
  ],
  // Europe & Scandinavia
  [
    [-9.0, 37.0], [-9.0, 43.0], [-2.0, 44.0], [-4.0, 48.0], [2.0, 51.0],
    [8.0, 54.0], [9.0, 58.0], [12.0, 56.0], [18.0, 59.0], [22.0, 65.0],
    [28.0, 70.0], [15.0, 68.0], [5.0, 62.0], [6.0, 53.0], [12.0, 46.0],
    [16.0, 40.0], [15.0, 38.0], [12.0, 37.0], [0.0, 38.0], [-5.0, 36.0],
    [-9.0, 37.0]
  ],
  // British Isles
  [
    [-5.0, 50.0], [-1.0, 51.0], [1.5, 52.5], [0.0, 54.5], [-2.0, 58.0],
    [-5.0, 58.5], [-6.0, 54.0], [-5.0, 50.0]
  ],
  // Africa
  [
    [-17.0, 14.5], [-12.0, 28.0], [-5.0, 35.5], [10.0, 37.0], [22.0, 32.0],
    [32.0, 31.0], [34.0, 27.0], [43.0, 12.0], [51.0, 10.0], [42.0, 0.0],
    [40.0, -10.0], [35.0, -22.0], [32.0, -28.0], [28.0, -33.0], [18.0, -34.5],
    [12.0, -22.0], [12.0, -6.0], [9.0, 4.0], [2.0, 6.0], [-8.0, 5.0],
    [-14.0, 8.0], [-17.0, 14.5]
  ],
  // Madagascar
  [
    [44.0, -13.0], [50.0, -15.0], [48.0, -25.0], [44.0, -25.0], [44.0, -13.0]
  ],
  // Australia
  [
    [114.0, -22.0], [118.0, -35.0], [130.0, -32.0], [138.0, -35.0], [146.0, -39.0],
    [153.0, -28.0], [148.0, -20.0], [142.0, -11.0], [136.0, -12.0], [130.0, -15.0],
    [124.0, -16.0], [114.0, -22.0]
  ],
  // North America
  [
    [-168.0, 66.0], [-160.0, 58.0], [-148.0, 60.0], [-130.0, 54.0], [-124.0, 40.0],
    [-118.0, 32.0], [-110.0, 24.0], [-105.0, 20.0], [-92.0, 15.0], [-83.0, 8.5],
    [-77.0, 8.5], [-82.0, 23.0], [-81.0, 26.0], [-75.0, 35.0], [-70.0, 43.0],
    [-60.0, 46.0], [-55.0, 50.0], [-64.0, 60.0], [-80.0, 68.0], [-100.0, 72.0],
    [-120.0, 74.0], [-140.0, 70.0], [-168.0, 66.0]
  ],
  // South America
  [
    [-77.0, 8.5], [-73.0, 11.5], [-62.0, 10.0], [-50.0, 0.0], [-35.0, -5.0],
    [-38.0, -14.0], [-42.0, -23.0], [-50.0, -30.0], [-58.0, -38.0], [-66.0, -45.0],
    [-68.0, -54.0], [-74.0, -46.0], [-72.0, -30.0], [-80.0, -10.0], [-80.0, -2.0],
    [-77.0, 8.5]
  ]
];

const ALPINE_GLACIERS = [
  { lon: 88.1475, lat: 27.7025, radius: 22 }, // Kangchenjunga
  { lon: 88.55, lat: 27.85, radius: 16 },   // North Sikkim
  { lon: 89.36, lat: 27.8, radius: 15 },    // Bhutan
  { lon: 86.925, lat: 27.988, radius: 20 }, // Everest
  { lon: 84.0, lat: 28.5, radius: 16 },     // Annapurna
  { lon: 76.5, lat: 35.8, radius: 24 }      // Karakoram
];

/**
 * Generates an immediate Google Earth-style photorealistic canvas texture
 */
export function createRealisticEarthTexture(): CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Natural Google Earth Deep Ocean Blues
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0a2239');
  oceanGrad.addColorStop(0.25, '#0e365c');
  oceanGrad.addColorStop(0.5, '#13497a');
  oceanGrad.addColorStop(0.75, '#0e365c');
  oceanGrad.addColorStop(1, '#0a2239');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Shallow Turquoise Coastal Shelves
  ctx.save();
  ctx.shadowColor = '#2889b8';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#2d6a4f';
  CONTINENT_POLYGONS.forEach((poly) => {
    if (poly.length < 3) return;
    ctx.beginPath();
    const [sx, sy] = geoToCanvas(poly[0][0], poly[0][1], width, height);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(...geoToCanvas(poly[i][0], poly[i][1], width, height));
    }
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();

  // 3. Natural Satellite Landmass Colors (Lush Forest Green)
  ctx.fillStyle = '#2d5a3c';
  CONTINENT_POLYGONS.forEach((poly) => {
    if (poly.length < 3) return;
    ctx.beginPath();
    const [sx, sy] = geoToCanvas(poly[0][0], poly[0][1], width, height);
    ctx.moveTo(sx, sy);
    for (let i = 1; i < poly.length; i++) {
      ctx.lineTo(...geoToCanvas(poly[i][0], poly[i][1], width, height));
    }
    ctx.closePath();
    ctx.fill();
  });

  // 4. Arid Plateaus & Deserts (Sahara, Arabia, Tibetan Plateau, Thar)
  const deserts = [
    { lon: 15, lat: 22, rx: 140, ry: 55, color: 'rgba(186, 156, 102, 0.72)' },   // Sahara
    { lon: 48, lat: 24, rx: 65, ry: 38, color: 'rgba(194, 162, 108, 0.75)' },    // Arabia
    { lon: 86, lat: 32, rx: 85, ry: 32, color: 'rgba(148, 134, 104, 0.78)' },    // Tibetan Plateau
    { lon: 71, lat: 27, rx: 32, ry: 22, color: 'rgba(176, 152, 104, 0.65)' }     // Thar Desert
  ];
  deserts.forEach((d) => {
    const [dx, dy] = geoToCanvas(d.lon, d.lat, width, height);
    const grad = ctx.createRadialGradient(dx, dy, 4, dx, dy, d.rx);
    grad.addColorStop(0, d.color);
    grad.addColorStop(1, 'rgba(45, 90, 60, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(dx, dy, d.rx, d.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Polar Ice Caps (Antarctica & Arctic)
  const northIce = ctx.createLinearGradient(0, 0, 0, height * 0.08);
  northIce.addColorStop(0, 'rgba(240, 248, 255, 0.92)');
  northIce.addColorStop(1, 'rgba(240, 248, 255, 0)');
  ctx.fillStyle = northIce;
  ctx.fillRect(0, 0, width, height * 0.08);

  const southIce = ctx.createLinearGradient(0, height * 0.9, 0, height);
  southIce.addColorStop(0, 'rgba(240, 248, 255, 0)');
  southIce.addColorStop(1, 'rgba(245, 250, 255, 0.95)');
  ctx.fillStyle = southIce;
  ctx.fillRect(0, height * 0.9, width, height * 0.1);

  // 6. Snow-Capped Himalayan Peaks
  ALPINE_GLACIERS.forEach((glacier) => {
    const [gx, gy] = geoToCanvas(glacier.lon, glacier.lat, width, height);
    const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, glacier.radius);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    grad.addColorStop(0.5, 'rgba(235, 245, 250, 0.7)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, glacier.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Asynchronously loads real NASA Blue Marble satellite imagery & topology bump map
 * to upgrade the Earth material to true Google Earth satellite fidelity.
 */
export function loadGoogleEarthSatelliteTextures(
  onLoaded: (colorMap: Texture, bumpMap?: Texture) => void
): void {
  const loader = new TextureLoader();
  loader.setCrossOrigin('anonymous');

  const satelliteUrl = 'https://unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg';
  const topologyUrl = 'https://unpkg.com/three-globe@2.31.1/example/img/earth-topology.png';

  loader.load(
    satelliteUrl,
    (colorTex) => {
      colorTex.colorSpace = SRGBColorSpace;
      colorTex.anisotropy = 4;
      loader.load(
        topologyUrl,
        (bumpTex) => {
          onLoaded(colorTex, bumpTex);
        },
        undefined,
        () => {
          onLoaded(colorTex);
        }
      );
    },
    undefined,
    () => {
      // Offline or blocked: procedural Google Earth texture remains active seamlessly
    }
  );
}

/**
 * Natural wispy white cloud layer texture
 */
export function createAtmosphericCloudTexture(): CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Natural swirling cloud bands
  for (let i = 0; i < 36; i++) {
    const lat = -65 + (i / 36) * 130;
    const y = ((90 - lat) / 180) * height;
    const opacity = 0.06 + Math.abs(Math.sin(i * 0.7)) * 0.14;

    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.beginPath();
    ctx.ellipse(
      (width * ((i * 0.23) % 1)),
      y,
      width * (0.18 + (i % 3) * 0.08),
      height * 0.035,
      (i % 2 === 0 ? 1 : -1) * 0.08,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  return texture;
}
