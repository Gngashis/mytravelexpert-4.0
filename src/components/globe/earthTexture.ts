import * as THREE from 'three';

let cachedEarthTexture: THREE.CanvasTexture | null = null;
let cachedCloudTexture: THREE.CanvasTexture | null = null;

/**
 * Procedural Realistic Earth Texture Generator for Three.js
 * Generates high-resolution equirectangular texture maps featuring:
 * - Deep oceanic bathymetric gradients (#081824 to #0F2922)
 * - Accurate world continental landmasses with special high-resolution focus on the Indian Subcontinent & Himalayas
 * - Hypsometric terrain relief (Emerald lowlands -> Ochre plateaus -> Brilliant Alpine Snow Caps across Kangchenjunga/Sikkim/Bhutan)
 * - Subtle graticule grid lines (Latitude & Longitude)
 * - Aceternity-inspired continental Fibonacci / micro-dot matrix overlay
 */

// Equirectangular projection coordinates: [lon, lat] degrees -> [0..1, 0..1]
function geoToCanvas(lon: number, lat: number, width: number, height: number): [number, number] {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

// Major continental land polygons in [lon, lat] coordinates
const CONTINENT_POLYGONS: [number, number][][] = [
  // 1. Indian Subcontinent & Sri Lanka (High Detail)
  [
    [68.5, 23.5], [70.2, 21.0], [72.8, 21.2], [72.8, 19.0], [73.8, 15.5],
    [75.0, 13.0], [76.5, 9.8], [77.5, 8.1], [78.2, 8.8], [79.8, 10.3],
    [80.3, 13.1], [82.3, 16.5], [85.0, 19.3], [87.0, 21.5], [88.5, 21.6],
    [89.5, 22.0], [90.5, 22.0], [91.8, 22.3], [92.5, 20.8], [92.8, 25.5],
    [95.0, 27.5], [97.0, 28.5], [94.5, 29.5], [92.0, 28.0], [89.5, 27.5], // Bhutan
    [88.5, 27.7], [88.0, 27.5], // Sikkim
    [85.5, 28.0], [81.0, 30.5], [78.0, 31.5], [75.0, 34.5], [74.0, 36.5],
    [72.5, 34.5], [70.5, 30.0], [68.0, 27.0], [68.2, 24.0], [68.5, 23.5]
  ],
  // Sri Lanka
  [
    [79.8, 9.8], [80.3, 9.8], [81.8, 8.5], [81.8, 6.8], [80.5, 5.9], [79.8, 6.8], [79.8, 9.8]
  ],
  // 2. High Himalayas & Tibetan Plateau Massif (Relief zone)
  [
    [74.0, 36.0], [78.0, 35.5], [82.0, 34.5], [88.0, 33.0], [94.0, 32.5],
    [98.0, 31.0], [96.0, 28.0], [92.0, 27.5], [88.5, 27.8], [85.0, 27.8],
    [81.0, 29.8], [77.0, 32.0], [74.0, 36.0]
  ],
  // 3. East Asia & Southeast Asia
  [
    [98.0, 28.0], [105.0, 22.0], [108.0, 18.0], [108.0, 12.0], [105.0, 9.0],
    [101.0, 6.0], [101.0, 2.5], [104.0, 1.2], [102.0, 4.0], [99.0, 9.0],
    [98.0, 16.0], [98.0, 28.0]
  ],
  // China / East Coast / Siberia / Korea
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
  // 4. Middle East & Central Asia
  [
    [44.0, 12.0], [54.0, 16.0], [59.0, 22.5], [56.0, 26.0], [50.0, 27.0],
    [48.0, 30.0], [52.0, 36.0], [58.0, 38.0], [64.0, 36.0], [68.0, 25.0],
    [64.0, 25.0], [58.0, 25.0], [50.0, 20.0], [44.0, 12.0]
  ],
  // 5. Europe & Scandinavia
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
  // 6. Africa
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
  // 7. Australia & New Zealand
  [
    [114.0, -22.0], [118.0, -35.0], [130.0, -32.0], [138.0, -35.0], [146.0, -39.0],
    [153.0, -28.0], [148.0, -20.0], [142.0, -11.0], [136.0, -12.0], [130.0, -15.0],
    [124.0, -16.0], [114.0, -22.0]
  ],
  // 8. North America
  [
    [-168.0, 66.0], [-160.0, 58.0], [-148.0, 60.0], [-130.0, 54.0], [-124.0, 40.0],
    [-118.0, 32.0], [-110.0, 24.0], [-105.0, 20.0], [-92.0, 15.0], [-83.0, 8.5],
    [-77.0, 8.5], [-82.0, 23.0], [-81.0, 26.0], [-75.0, 35.0], [-70.0, 43.0],
    [-60.0, 46.0], [-55.0, 50.0], [-64.0, 60.0], [-80.0, 68.0], [-100.0, 72.0],
    [-120.0, 74.0], [-140.0, 70.0], [-168.0, 66.0]
  ],
  // 9. South America
  [
    [-77.0, 8.5], [-73.0, 11.5], [-62.0, 10.0], [-50.0, 0.0], [-35.0, -5.0],
    [-38.0, -14.0], [-42.0, -23.0], [-50.0, -30.0], [-58.0, -38.0], [-66.0, -45.0],
    [-68.0, -54.0], [-74.0, -46.0], [-72.0, -30.0], [-80.0, -10.0], [-80.0, -2.0],
    [-77.0, 8.5]
  ]
];

// Snow-capped peak clusters (Himalayas, Pamirs, Alps, Andes)
const ALPINE_GLACIERS = [
  // Kangchenjunga / Sikkim / Nepal
  { lon: 88.1475, lat: 27.7025, radius: 24, name: 'Kangchenjunga' },
  { lon: 88.55, lat: 27.85, radius: 18, name: 'North Sikkim Glaciers' },
  { lon: 89.36, lat: 27.8, radius: 16, name: 'Bhutan Chomolhari' },
  { lon: 86.925, lat: 27.988, radius: 22, name: 'Mt. Everest Massif' },
  { lon: 84.0, lat: 28.5, radius: 18, name: 'Annapurna Range' },
  { lon: 76.5, lat: 35.8, radius: 26, name: 'Karakoram K2' }
];

/**
 * Creates high-res 2048x1024 equirectangular realistic Earth canvas texture
 */
export function createRealisticEarthTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // 1. Deep Oceanic Gradient with bathymetric shelf glow
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0A1D18'); // Arctic Navy
  oceanGrad.addColorStop(0.3, '#081c26');
  oceanGrad.addColorStop(0.5, '#0a232f'); // Tropical Equatorial Deep Teal
  oceanGrad.addColorStop(0.7, '#081c26');
  oceanGrad.addColorStop(1, '#0A1D18'); // Antarctic Navy
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ocean bathymetric currents
  ctx.strokeStyle = 'rgba(0, 196, 180, 0.04)';
  ctx.lineWidth = 1.2;
  for (let lat = -60; lat <= 60; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 30) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // 2. Continents: Base Landmass Fill
  ctx.fillStyle = '#18382E'; // Deep Himalayan Pine & Evergreen Forest
  CONTINENT_POLYGONS.forEach((poly) => {
    if (poly.length < 3) return;
    ctx.beginPath();
    const [startX, startY] = geoToCanvas(poly[0][0], poly[0][1], width, height);
    ctx.moveTo(startX, startY);
    for (let i = 1; i < poly.length; i++) {
      const [px, py] = geoToCanvas(poly[i][0], poly[i][1], width, height);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  });

  // 3. Highland Plateaus and Mountain Foothills (Warm Ochre / Terracotta)
  ctx.fillStyle = '#263b2f';
  // Central Asian & Deccan Plateaus
  ctx.beginPath();
  const [tX, tY] = geoToCanvas(74, 36, width, height);
  ctx.moveTo(tX, tY);
  ctx.lineTo(...geoToCanvas(98, 33, width, height));
  ctx.lineTo(...geoToCanvas(94, 27, width, height));
  ctx.lineTo(...geoToCanvas(85, 27.5, width, height));
  ctx.lineTo(...geoToCanvas(74, 36, width, height));
  ctx.closePath();
  ctx.fill();

  // 4. Kangchenjunga, North Sikkim & Great Himalayan Snow Ridges (Icy White-Cyan)
  ALPINE_GLACIERS.forEach((glacier) => {
    const [gx, gy] = geoToCanvas(glacier.lon, glacier.lat, width, height);
    const grad = ctx.createRadialGradient(gx, gy, 1, gx, gy, glacier.radius);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.4, 'rgba(226, 248, 245, 0.85)');
    grad.addColorStop(0.7, 'rgba(13, 122, 111, 0.35)');
    grad.addColorStop(1, 'rgba(15, 49, 40, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, glacier.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Eastern Himalayan River Corridors (Teesta, Rangeet, Brahmaputra, Ganges)
  ctx.strokeStyle = '#0D7A6F';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Teesta River from North Sikkim to Bengal Delta
  ctx.moveTo(...geoToCanvas(88.6, 27.9, width, height));
  ctx.quadraticCurveTo(
    ...geoToCanvas(88.5, 27.1, width, height),
    ...geoToCanvas(89.6, 25.3, width, height)
  );
  // Brahmaputra corridor
  ctx.moveTo(...geoToCanvas(95.0, 27.5, width, height));
  ctx.quadraticCurveTo(
    ...geoToCanvas(92.0, 26.2, width, height),
    ...geoToCanvas(89.8, 25.2, width, height)
  );
  ctx.stroke();

  // 6. Aceternity-inspired Continental Micro-Dot Matrix
  // Generates glowing micro-dots on landmasses
  const dotCanvas = document.createElement('canvas');
  dotCanvas.width = width;
  dotCanvas.height = height;
  const dotCtx = dotCanvas.getContext('2d')!;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Grid step: 7px for rich, crisp density
  const step = 7;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      const g = data[idx + 1];
      const b = data[idx + 2];
      // Check if pixel is on land (green > blue or green > 35)
      if (g > 38 && g > b) {
        // High Himalayas get gold/cyan glow; other land gets soft teal/amber
        const lon = (x / width) * 360 - 180;
        const lat = 90 - (y / height) * 180;
        const isHimalayas = lat >= 25 && lat <= 30 && lon >= 86 && lon <= 92;

        if (isHimalayas) {
          dotCtx.fillStyle = '#D96B27';
          dotCtx.beginPath();
          dotCtx.arc(x, y, 2.2, 0, Math.PI * 2);
          dotCtx.fill();
        } else {
          dotCtx.fillStyle = 'rgba(13, 122, 111, 0.40)';
          dotCtx.beginPath();
          dotCtx.arc(x, y, 1.3, 0, Math.PI * 2);
          dotCtx.fill();
        }
      }
    }
  }

  // Blend dots onto main canvas
  ctx.drawImage(dotCanvas, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Creates a semi-transparent procedural cloud texture
 */
export function createAtmosphericCloudTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Soft atmospheric swirling cloud bands
  const bands = 24;
  for (let i = 0; i < bands; i++) {
    const lat = -60 + (i / bands) * 120;
    const y = ((90 - lat) / 180) * height;
    const opacity = 0.08 + Math.sin((i / bands) * Math.PI) * 0.16;

    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.beginPath();
    ctx.ellipse(
      (width * (i * 0.17)) % width,
      y,
      width * 0.35,
      height * 0.04,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Himalayan cloud plumes over Bay of Bengal & foothills
  const [hx, hy] = geoToCanvas(88.5, 26.5, width, height);
  const cloudGlow = ctx.createRadialGradient(hx, hy, 10, hx, hy, 80);
  cloudGlow.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
  cloudGlow.addColorStop(0.5, 'rgba(226, 248, 245, 0.2)');
  cloudGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = cloudGlow;
  ctx.beginPath();
  ctx.arc(hx, hy, 80, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  cachedCloudTexture = texture;
  return texture;
}