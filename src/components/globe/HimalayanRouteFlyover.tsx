import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Mountain, Pause, Play, RotateCcw, MapPin } from 'lucide-react';
import { useGpuProfile, useInViewport } from '../../utils/gpuTier';
import { triggerTactileFeedback } from '../../utils/tactileFeedback';

interface HimalayanWaypoint {
  id: string;
  name: string;
  region: string;
  altitudeM: number;
  coords: string;
  summary: string;
  t: number; // Position along spline [0..1]
  worldPos: [number, number, number];
}

const HIMALAYAN_WAYPOINTS: HimalayanWaypoint[] = [
  {
    id: 'bagdogra',
    name: 'Bagdogra Gateway (IXB)',
    region: 'Foothills & Dooars',
    altitudeM: 126,
    coords: '26.6812° N, 88.3286° E',
    summary: 'Operations desk & chauffeur dispatch hub for Darjeeling, Sikkim, Dooars, and Bhutan.',
    t: 0.04,
    worldPos: [-28, 1.4, 24]
  },
  {
    id: 'darjeeling',
    name: 'Darjeeling Ridge',
    region: 'Cloudline Tea Belt',
    altitudeM: 2042,
    coords: '27.0360° N, 88.2627° E',
    summary: 'First-flush tea ridges (2,042 m), UNESCO steam railway, and nearby Tiger Hill (2,590 m) dawn panorama.',
    t: 0.24,
    worldPos: [-16, 6.2, 12]
  },
  {
    id: 'gangtok',
    name: 'Gangtok Ridge',
    region: 'Sikkim Capital',
    altitudeM: 1650,
    coords: '27.3389° N, 88.6065° E',
    summary: 'Acclimatization staging hub for Tsomgo Lake, Nathula, and North Sikkim permits.',
    t: 0.44,
    worldPos: [-4, 4.8, 3]
  },
  {
    id: 'zuluk',
    name: 'Zuluk 32 Hairpins',
    region: 'Old Silk Route · East Sikkim',
    altitudeM: 3000,
    coords: '27.2528° N, 88.7819° E',
    summary: 'Historic Lhasa–Kalimpong trade switchbacks and Thambi View Point sunrise.',
    t: 0.62,
    worldPos: [10, 7.8, -4]
  },
  {
    id: 'paro',
    name: 'Paro Taktsang',
    region: 'Kingdom of Bhutan',
    altitudeM: 3120,
    coords: '27.4919° N, 89.3635° E',
    summary: 'Cliffside monastic sanctuary across the Phuentsholing–Thimphu–Paro corridor.',
    t: 0.80,
    worldPos: [20, 8.2, -14]
  },
  {
    id: 'gurudongmar',
    name: 'Gurudongmar Pass',
    region: 'North Sikkim Glacial Line',
    altitudeM: 5425,
    coords: '28.0258° N, 88.7097° E',
    summary: 'High glacial lake above the timberline reached via Lachen acclimatized pacing.',
    t: 0.96,
    worldPos: [4, 13.5, -24]
  }
];

function terrainHeight(x: number, z: number): number {
  // Deterministic sculpted ridge field rising from southern foothills (z>0) to high passes (z<0)
  const northSlope = Math.max(0, (24 - z) * 0.22);
  const ridge1 = Math.sin(x * 0.14 + z * 0.08) * 2.4;
  const ridge2 = Math.cos(x * 0.27 - z * 0.21) * 1.35;
  const ridge3 = Math.sin((x + z) * 0.42) * 0.65;
  const massif = Math.exp(-((x - 4) * (x - 4) + (z + 24) * (z + 24)) / 260) * 6.5;
  return Math.max(0.2, northSlope + ridge1 + ridge2 + ridge3 + massif);
}

/**
 * Experience A — Cinematic Himalayan Route Theater (#050 Camera Path + #039 Cloudscape Layer).
 * Illustrative 3D Three.js spline flyover across Eastern Himalayan corridors with
 * adaptive GPU tiering, offscreen suspension, clean WebGL disposal, and 2D fallback.
 */
export const HimalayanRouteFlyover: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const gpu = useGpuProfile();
  const inView = useInViewport(containerRef, '150px 0px');

  const [activeIdx, setActiveIdx] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const progressRef = useRef(HIMALAYAN_WAYPOINTS[1].t);
  const targetTRef = useRef<number | null>(null);
  const isPlayingRef = useRef(true);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const use3D = gpu.hasWebGL && gpu.tier >= 2 && !gpu.reducedMotion;

  useEffect(() => {
    if (!use3D || !canvasHostRef.current) return;
    const host = canvasHostRef.current;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#080C0E');
    scene.fog = new THREE.FogExp2('#0B1215', 0.0175);

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
      0.5,
      180
    );

    const renderer = new THREE.WebGLRenderer({ antialias: gpu.tier === 3, powerPreference: 'high-performance' });
    renderer.setPixelRatio(gpu.recommendedDpr);
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    // Lighting — Kanchenjunga warm dawn key + glacial twilight fill
    const ambient = new THREE.AmbientLight('#8CA4B0', 0.55);
    scene.add(ambient);

    const dawnSun = new THREE.DirectionalLight('#F2C587', 1.85);
    dawnSun.position.set(28, 32, -18);
    scene.add(dawnSun);

    const valleyFill = new THREE.DirectionalLight('#2D5446', 0.85);
    valleyFill.position.set(-25, 10, 26);
    scene.add(valleyFill);

    // Sculpted Himalayan Terrain Mesh
    const segments = gpu.tier === 3 ? 96 : 64;
    const terrainGeo = new THREE.PlaneGeometry(88, 76, segments, segments);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors: number[] = [];
    const lowCol = new THREE.Color('#13241D');   // Deodar cedar foothills
    const midCol = new THREE.Color('#273532');   // Alpine slate
    const highCol = new THREE.Color('#6C7A82');  // High pass stone
    const snowCol = new THREE.Color('#EAE4D8');  // Parchment snowline

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const h = terrainHeight(vx, vz);
      posAttr.setY(i, h);

      const c = new THREE.Color();
      if (h < 4.5) {
        c.lerpColors(lowCol, midCol, h / 4.5);
      } else if (h < 9.5) {
        c.lerpColors(midCol, highCol, (h - 4.5) / 5);
      } else {
        c.lerpColors(highCol, snowCol, Math.min(1, (h - 9.5) / 5.5));
      }
      colors.push(c.r, c.g, c.b);
    }
    terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.08,
      flatShading: true
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // Subtle Topographic Wireframe Overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#B88B4A',
      wireframe: true,
      transparent: true,
      opacity: 0.08
    });
    const wireMesh = new THREE.Mesh(terrainGeo, wireMat);
    wireMesh.position.y = 0.06;
    scene.add(wireMesh);

    // #050 CatmullRom Spline Corridor + Golden Brass Route Tube
    const routePoints = HIMALAYAN_WAYPOINTS.map((wp) => {
      const [wx, , wz] = wp.worldPos;
      return new THREE.Vector3(wx, terrainHeight(wx, wz) + 1.4, wz);
    });
    const routeCurve = new THREE.CatmullRomCurve3(routePoints, false, 'catmullrom', 0.45);
    const tubeGeo = new THREE.TubeGeometry(routeCurve, 120, 0.16, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({ color: '#E9C482', transparent: true, opacity: 0.9 });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(tubeMesh);

    // Camera Flight Path elevated smoothly above the corridor
    const camPoints = routePoints.map((p, idx) =>
      new THREE.Vector3(p.x + (idx % 2 === 0 ? 7 : -6), p.y + 6.5, p.z + 11)
    );
    const cameraCurve = new THREE.CatmullRomCurve3(camPoints, false, 'catmullrom', 0.5);

    // Waypoint Beacons
    const beaconGeo = new THREE.SphereGeometry(0.42, 16, 16);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#C85A32' });
    const beaconMeshes: THREE.Mesh[] = [];
    for (const pt of routePoints) {
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.copy(pt);
      scene.add(beacon);
      beaconMeshes.push(beacon);
    }

    // #039 Soft Procedural Cloudscape Layer (Drifting Alpine Mist Wisps)
    const cloudCount = gpu.tier === 3 ? 28 : 16;
    const cloudGeo = new THREE.PlaneGeometry(14, 6);
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 128;
    cloudCanvas.height = 64;
    const cctx = cloudCanvas.getContext('2d');
    if (cctx) {
      const grad = cctx.createRadialGradient(64, 32, 4, 64, 32, 60);
      grad.addColorStop(0, 'rgba(244, 240, 232, 0.34)');
      grad.addColorStop(0.55, 'rgba(233, 215, 183, 0.14)');
      grad.addColorStop(1, 'rgba(244, 240, 232, 0)');
      cctx.fillStyle = grad;
      cctx.fillRect(0, 0, 128, 64);
    }
    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const clouds: THREE.Mesh[] = [];
    for (let i = 0; i < cloudCount; i++) {
      const mesh = new THREE.Mesh(cloudGeo, cloudMat);
      mesh.position.set(
        (Math.random() - 0.5) * 68,
        8 + Math.random() * 7,
        (Math.random() - 0.5) * 56
      );
      mesh.rotation.x = -Math.PI / 2.2;
      mesh.scale.setScalar(0.8 + Math.random() * 1.3);
      scene.add(mesh);
      clouds.push(mesh);
    }

    // Resize handling
    const handleResize = () => {
      if (!host) return;
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop (paused automatically when offscreen)
    let rafId = 0;
    let lastTime = performance.now();
    let lastSyncedIdx = activeIdx;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!inView) return;

      if (targetTRef.current !== null) {
        const diff = targetTRef.current - progressRef.current;
        progressRef.current += diff * Math.min(1, dt * 3.2);
        if (Math.abs(diff) < 0.002) {
          progressRef.current = targetTRef.current;
          targetTRef.current = null;
        }
      } else if (isPlayingRef.current) {
        progressRef.current += dt * 0.032;
        if (progressRef.current > 0.98) progressRef.current = 0.02;
      }

      const t = Math.max(0.01, Math.min(0.99, progressRef.current));
      const camPos = cameraCurve.getPointAt(t);
      const lookT = Math.min(0.995, t + 0.06);
      const lookPos = routeCurve.getPointAt(lookT);

      camera.position.lerp(camPos, 0.1);
      camera.lookAt(lookPos);

      // Drift cloudline gently
      for (let i = 0; i < clouds.length; i++) {
        clouds[i].position.x += dt * (0.4 + (i % 4) * 0.14);
        if (clouds[i].position.x > 38) clouds[i].position.x = -38;
      }

      // Sync nearest waypoint HUD
      let nearest = 0;
      let minDist = Infinity;
      for (let i = 0; i < HIMALAYAN_WAYPOINTS.length; i++) {
        const d = Math.abs(HIMALAYAN_WAYPOINTS[i].t - t);
        if (d < minDist) {
          minDist = d;
          nearest = i;
        }
      }
      if (nearest !== lastSyncedIdx && targetTRef.current === null) {
        lastSyncedIdx = nearest;
        setActiveIdx(nearest);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      terrainGeo.dispose();
      terrainMat.dispose();
      wireMat.dispose();
      tubeGeo.dispose();
      tubeMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [use3D, gpu.tier, gpu.recommendedDpr, inView]);

  const current = HIMALAYAN_WAYPOINTS[activeIdx];

  const handleSelectWaypoint = (idx: number) => {
    triggerTactileFeedback('light');
    setActiveIdx(idx);
    targetTRef.current = HIMALAYAN_WAYPOINTS[idx].t;
  };

  return (
    <div ref={containerRef} className="relative rounded-2xl overflow-hidden bg-[#080C0E] border border-[#B88B4A]/30">
      {/* 3D Canvas or Graceful Lightweight Elevation Fallback */}
      {use3D ? (
        <div ref={canvasHostRef} className="w-full h-[460px] sm:h-[520px] relative" />
      ) : (
        <div className="w-full h-[380px] sm:h-[440px] relative flex flex-col justify-between p-6 sm:p-8 bg-gradient-to-b from-[#0E1318] via-[#13221C] to-[#080C0E]">
          <div className="mte-mist-layer" aria-hidden="true" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#B88B4A]">
              Corridor Elevation Profile · Lightweight Mode
            </span>
            <span className="font-mono-tech text-xs text-[#E9D7B7]">{current.altitudeM.toLocaleString()} M</span>
          </div>
          <svg viewBox="0 0 600 180" className="relative z-10 w-full h-44" aria-hidden="true">
            <defs>
              <linearGradient id="mteRidgeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B88B4A" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#080C0E" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path
              d="M 20 160 L 120 96 L 230 118 L 350 76 L 465 72 L 575 24 L 575 170 L 20 170 Z"
              fill="url(#mteRidgeFill)"
            />
            <path
              d="M 20 160 L 120 96 L 230 118 L 350 76 L 465 72 L 575 24"
              fill="none"
              stroke="#E9C482"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      )}

      {/* Top-Left Telemetry HUD (#005 Spatial Glass) */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-md mte-spatial-glass rounded-2xl p-4 sm:p-5 pointer-events-auto">
        <div className="flex items-center justify-between gap-3 mb-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#B88B4A]">
            <Compass className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>3D Pass Flyover · Stage 0{activeIdx + 1}</span>
          </span>
          <span className="font-mono-tech text-xs font-bold text-[#E9D7B7]">
            {current.altitudeM.toLocaleString()} M MSL
          </span>
        </div>
        <h3 className="font-serif-display text-2xl text-[#FAF8F3] leading-tight">
          {current.name}
        </h3>
        <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B88B4A]/90 mt-0.5">
          {current.region} · {current.coords}
        </p>
        <p className="text-xs text-[#FAF8F3]/80 mt-2 leading-relaxed font-light">
          {current.summary}
        </p>
      </div>

      {/* Top-Right Transparency Disclaimer */}
      <div className="hidden md:flex absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#080C0E]/80 backdrop-blur-md border border-[#FAF8F3]/15 font-mono-tech text-[10px] uppercase tracking-wider text-[#FAF8F3]/75 items-center gap-1.5">
        <Mountain className="w-3 h-3 text-[#B88B4A]" />
        <span>Illustrative 3D Terrain Simulation</span>
      </div>

      {/* Bottom Interactive Waypoint Dock */}
      <div className="absolute bottom-4 left-4 right-4 mte-spatial-glass rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {HIMALAYAN_WAYPOINTS.map((wp, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={wp.id}
                type="button"
                onClick={() => handleSelectWaypoint(idx)}
                className={`min-h-[36px] px-3 py-1.5 rounded-full font-mono-tech text-[11px] uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-sm'
                    : 'bg-[#FAF8F3]/8 text-[#FAF8F3]/80 hover:bg-[#FAF8F3]/16 hover:text-[#FAF8F3]'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>{wp.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {use3D && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerTactileFeedback('light');
                setIsPlaying((p) => !p);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#FAF8F3]/10 hover:bg-[#FAF8F3]/20 text-[#FAF8F3] font-mono-tech text-[11px] uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              aria-label={isPlaying ? 'Pause 3D flyover' : 'Play 3D flyover'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Fly'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectWaypoint(0)}
              className="min-h-[36px] px-2.5 py-1.5 rounded-full bg-[#FAF8F3]/10 hover:bg-[#FAF8F3]/20 text-[#FAF8F3]/85 font-mono-tech text-[11px] inline-flex items-center gap-1 cursor-pointer"
              aria-label="Reset flyover to Bagdogra"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
