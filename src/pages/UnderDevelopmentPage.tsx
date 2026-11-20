import React, { useEffect, useRef, useState } from 'react';
import {
  Vector3,
  Scene,
  FogExp2,
  PerspectiveCamera,
  WebGLRenderer,
  Group,
  SphereGeometry,
  MeshBasicMaterial,
  Mesh,
  BufferGeometry,
  BufferAttribute,
  PointsMaterial,
  Points,
  RingGeometry,
  DoubleSide,
  QuadraticBezierCurve3,
  LineBasicMaterial,
  Line
} from 'three';
import {
  Compass,
  Sparkles,
  ShieldCheck,
  Cpu,
  Globe as GlobeIcon,
  Layers,
  ArrowUpRight,
  Clock,
  MapPin,
  Lock,
  Mail,
  ChevronRight,
  Activity
} from 'lucide-react';
import { COMPANY_INFO, buildWhatsAppUrl } from '../data/businessData';
import { buildBusinessEmailMailto } from '../services/businessCommunication';

// Verified Himalayan Nodes & Coordinates for the Technical Constellation
const NODES = [
  { name: 'Bagdogra Gateway', lat: 26.6812, lon: 88.3286, type: 'HUB', tag: 'IXB FLIGHT DESK' },
  { name: 'Darjeeling Ridge', lat: 27.041, lon: 88.2663, type: 'STATION', tag: '2,042m ELEV' },
  { name: 'Gangtok Valley', lat: 27.3389, lon: 88.6065, type: 'STATION', tag: '1,650m ELEV' },
  { name: 'Thimphu Kingdom', lat: 27.4728, lon: 89.6393, type: 'INTERNATIONAL', tag: 'BHUTAN SDF GATE' },
  { name: 'Zuluk Silk Route', lat: 27.2519, lon: 88.7818, type: 'BORDER', tag: 'PERMIT DESK' },
  { name: 'Lachung Alpine', lat: 27.6891, lon: 88.743, type: 'HIGH_PASS', tag: '2,700m ELEV' },
  { name: 'Nathula Frontier', lat: 27.3866, lon: 88.8309, type: 'BORDER', tag: '4,310m PASS' },
  { name: 'Kaziranga Forest', lat: 26.5775, lon: 93.1711, type: 'WILDLIFE', tag: 'ASSAM PLAINS' },
  { name: 'Shillong Plateau', lat: 25.5788, lon: 91.8933, type: 'HIGHLANDS', tag: 'MEGHALAYA' },
  { name: 'Tawang Monastery', lat: 27.5861, lon: 91.8594, type: 'SANCTUARY', tag: '3,048m ELEV' }
];

function latLonToVec3(lat: number, lon: number, radius: number): Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export const UnderDevelopmentPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeNode, setActiveNode] = useState(NODES[0]);
  const [uptime, setUptime] = useState('00:00:00');
  const [pulse, setPulse] = useState(1);
  const [systemLoad, setSystemLoad] = useState(94.8);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  // Time & telemetry ticker
  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      const diff = Date.now() - startTime;
      const secs = Math.floor((diff / 1000) % 60);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const hrs = Math.floor(diff / (1000 * 60 * 60));
      setUptime(
        `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      );
      setPulse((p) => (p === 1 ? 1.05 : 1));
      setSystemLoad(+(94.2 + Math.random() * 1.4).toFixed(1));
    }, 1200);

    return () => clearInterval(timer);
  }, []);

  // Three.js Interactive 3D Holographic Globe & Network
  useEffect(() => {
    // Probe WebGL availability cleanly on an offscreen canvas first
    try {
      const probeCanvas = document.createElement('canvas');
      const gl =
        probeCanvas.getContext('webgl2') ||
        probeCanvas.getContext('webgl') ||
        probeCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch {
      setWebglSupported(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new Scene();
    scene.fog = new FogExp2(0x060d0b, 0.0028);

    const camera = new PerspectiveCamera(45, (canvas.clientWidth || 800) / (canvas.clientHeight || 600), 0.1, 1000);
    camera.position.set(0, 30, 240);

    const existingGl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (existingGl) {
      existingGl.pixelStorei(existingGl.UNPACK_FLIP_Y_WEBGL, false);
      existingGl.pixelStorei(existingGl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }

    let renderer: WebGLRenderer | null = null;
    const origConsoleError = console.error;
    try {
      console.error = (...args: unknown[]) => {
        const msg = String(args[0] ?? '');
        if (msg.includes('WebGLRenderer')) return;
        origConsoleError.apply(console, args);
      };
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(canvas.clientWidth || 800, canvas.clientHeight || 600);
    } catch {
      setWebglSupported(false);
      return;
    } finally {
      console.error = origConsoleError;
    }

    const globeRadius = 78;
    const globeGroup = new Group();
    scene.add(globeGroup);

    // 1. Dark Technical Wireframe Sphere
    const sphereGeo = new SphereGeometry(globeRadius, 48, 48);
    const wireMat = new MeshBasicMaterial({
      color: 0x0f3b32,
      wireframe: true,
      transparent: true,
      opacity: 0.18
    });
    const wireSphere = new Mesh(sphereGeo, wireMat);
    globeGroup.add(wireSphere);

    // 2. Translucent Inner Core
    const coreGeo = new SphereGeometry(globeRadius * 0.985, 36, 36);
    const coreMat = new MeshBasicMaterial({
      color: 0x051310,
      transparent: true,
      opacity: 0.85
    });
    const coreSphere = new Mesh(coreGeo, coreMat);
    globeGroup.add(coreSphere);

    // 3. Dot Matrix Field on Sphere Surface
    const dotCount = 1200;
    const dotPositions = new Float32Array(dotCount * 3);
    for (let i = 0; i < dotCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / dotCount);
      const theta = Math.sqrt(dotCount * Math.PI) * phi;
      const x = globeRadius * 1.002 * Math.cos(theta) * Math.sin(phi);
      const y = globeRadius * 1.002 * Math.sin(theta) * Math.sin(phi);
      const z = globeRadius * 1.002 * Math.cos(phi);
      dotPositions[i * 3] = x;
      dotPositions[i * 3 + 1] = y;
      dotPositions[i * 3 + 2] = z;
    }
    const dotGeo = new BufferGeometry();
    dotGeo.setAttribute('position', new BufferAttribute(dotPositions, 3));
    const dotMat = new PointsMaterial({
      color: 0x14a38f,
      size: 1.6,
      transparent: true,
      opacity: 0.55
    });
    const dotMesh = new Points(dotGeo, dotMat);
    globeGroup.add(dotMesh);

    // 4. Glowing Equatorial Rings
    const ringGeo = new RingGeometry(globeRadius * 1.15, globeRadius * 1.158, 64);
    const ringMat = new MeshBasicMaterial({
      color: 0x0d7a6f,
      side: DoubleSide,
      transparent: true,
      opacity: 0.35
    });
    const ringMesh = new Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.42;
    globeGroup.add(ringMesh);

    const outerRingGeo = new RingGeometry(globeRadius * 1.28, globeRadius * 1.285, 64);
    const outerRingMat = new MeshBasicMaterial({
      color: 0xd96b27,
      side: DoubleSide,
      transparent: true,
      opacity: 0.22
    });
    const outerRing = new Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.48;
    outerRing.rotation.y = Math.PI * 0.12;
    globeGroup.add(outerRing);

    // 5. Himalayan Network Nodes & Animated Connecting Arcs
    const nodeCoords = NODES.map((n) => latLonToVec3(n.lat, n.lon, globeRadius * 1.006));
    const nodesGroup = new Group();
    globeGroup.add(nodesGroup);

    nodeCoords.forEach((pos, idx) => {
      // Station beacon marker
      const markerGeo = new SphereGeometry(1.4, 12, 12);
      const markerMat = new MeshBasicMaterial({
        color: idx === 0 ? 0xd96b27 : 0x14a38f
      });
      const marker = new Mesh(markerGeo, markerMat);
      marker.position.copy(pos);
      nodesGroup.add(marker);

      // Pulsing corona halo
      const haloGeo = new RingGeometry(2.0, 3.2, 16);
      const haloMat = new MeshBasicMaterial({
        color: idx === 0 ? 0xd96b27 : 0x0d7a6f,
        side: DoubleSide,
        transparent: true,
        opacity: 0.6
      });
      const halo = new Mesh(haloGeo, haloMat);
      halo.position.copy(pos.clone().multiplyScalar(1.002));
      halo.lookAt(pos.clone().multiplyScalar(2));
      nodesGroup.add(halo);
    });

    // Spline data arcs radiating between nodes
    const hubPos = nodeCoords[0]; // Bagdogra Gateway
    const arcCurves: Vector3[][] = [];
    const arcsGroup = new Group();
    globeGroup.add(arcsGroup);

    nodeCoords.slice(1).forEach((targetPos) => {
      const mid = hubPos.clone().lerp(targetPos, 0.5);
      const dist = hubPos.distanceTo(targetPos);
      const alt = dist * 0.35 + 8;
      mid.normalize().multiplyScalar(globeRadius + alt);

      const curve = new QuadraticBezierCurve3(hubPos, mid, targetPos);
      const points = curve.getPoints(36);
      arcCurves.push(points);

      const curveGeo = new BufferGeometry().setFromPoints(points);
      const curveMat = new LineBasicMaterial({
        color: 0x0d7a6f,
        transparent: true,
        opacity: 0.45
      });
      const line = new Line(curveGeo, curveMat);
      arcsGroup.add(line);
    });

    // Traveling Data Packets on Arcs
    const packetCount = arcCurves.length;
    const packetGeo = new SphereGeometry(1.2, 8, 8);
    const packetMat = new MeshBasicMaterial({ color: 0xffa459 });
    const packetMeshes: Mesh[] = [];

    for (let i = 0; i < packetCount; i++) {
      const pMesh = new Mesh(packetGeo, packetMat);
      arcsGroup.add(pMesh);
      packetMeshes.push(pMesh);
    }

    // Orient globe directly toward the Eastern Himalayas (lat: 27, lon: 88.5)
    globeGroup.rotation.y = -Math.PI * 0.58;
    globeGroup.rotation.x = 0.28;

    // Ambient floating spatial particles
    const particleCount = 280;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 450;
      particlePositions[i + 1] = (Math.random() - 0.5) * 450;
      particlePositions[i + 2] = (Math.random() - 0.5) * 450;
    }
    const particleGeo = new BufferGeometry();
    particleGeo.setAttribute('position', new BufferAttribute(particlePositions, 3));
    const particleMat = new PointsMaterial({
      color: 0x1f6655,
      size: 1.2,
      transparent: true,
      opacity: 0.4
    });
    const particleCloud = new Points(particleGeo, particleMat);
    scene.add(particleCloud);

    // Animation Loop
    let reqId: number;
    const startTimeMs = performance.now();

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const elapsedTime = (performance.now() - startTimeMs) * 0.001;

      // Gentle planetary rotation
      globeGroup.rotation.y += 0.0016;

      // Pulse traveling data packets along arcs
      packetMeshes.forEach((mesh, idx) => {
        const points = arcCurves[idx];
        const progress = ((elapsedTime * 0.4 + idx * 0.18) % 1);
        const pointIdx = Math.floor(progress * (points.length - 1));
        const nextIdx = Math.min(points.length - 1, pointIdx + 1);
        const sub = (progress * (points.length - 1)) - pointIdx;
        mesh.position.lerpVectors(points[pointIdx], points[nextIdx], sub);
      });

      // Slowly counter-rotate ambient particle field
      particleCloud.rotation.y -= 0.0004;

      renderer?.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas || !renderer) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', handleResize);
      renderer?.dispose();
    };
  }, []);

  const waUrl = buildWhatsAppUrl(
    'Namaste MyTravelExpert Concierge Desk! I am inquiring during the digital platform upgrade.'
  );
  const emailMailto = buildBusinessEmailMailto({
    subject: 'Platform Upgrade Inquiry · MyTravelExpert Concierge',
    body: 'Hello MyTravelExpert Operations Desk,\n\nI am contacting you while your digital platform upgrade is underway to plan my upcoming Himalayan journey.\n\nDestination / Dates:\nTravellers:\n\nPlease connect with me.'
  });

  return (
    <div className="relative min-h-screen bg-[#060D0B] text-[#FBF9F4] font-sans overflow-x-hidden selection:bg-[#0D7A6F] selection:text-white flex flex-col justify-between">
      {/* Background Interactive 3D Canvas / Technical Grid Fallback */}
      {webglSupported ? (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-80"
        />
      ) : (
        <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center opacity-20">
          <div className="w-[500px] h-[500px] rounded-full border border-[#0D7A6F]/40 animate-pulse" />
          <div className="absolute w-[360px] h-[360px] rounded-full border border-[#D96B27]/30" />
        </div>
      )}

      {/* Subtle Radial Glows & Technical Grid Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(13,122,111,0.22),transparent_70%)] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(217,107,39,0.12),transparent_60%)] pointer-events-none z-0" />
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.035]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.4) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }}
      />

      {/* TOP HEADER: Brand Identity & Telemetry Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 pt-8 pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#0D7A6F]/20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0D7A6F] to-[#0A2620] border border-[#00A99D]/40 flex items-center justify-center shadow-[0_0_24px_rgba(13,122,111,0.45)]">
            <Compass className="w-5 h-5 text-[#FBF9F4] animate-spin" style={{ animationDuration: '24s' }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-display text-xl sm:text-2xl font-bold tracking-tight text-[#FBF9F4]">
                MyTravelExpert
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#D96B27]/20 border border-[#D96B27]/40 text-[#D96B27] font-mono-tech text-[10px] uppercase tracking-wider font-semibold">
                SYSTEM TRANSFORMATION
              </span>
            </div>
            <p className="text-[11px] font-mono-tech text-[#0D7A6F] tracking-widest uppercase">
              Bagdogra (IXB) Operations Desk · Eastern Himalayas
            </p>
          </div>
        </div>

        {/* Live Operations Telemetry */}
        <div className="flex items-center gap-4 text-xs font-mono-tech text-[#FBF9F4]/75 bg-[#0F2922]/70 px-4 py-2 rounded-full border border-[#0D7A6F]/30 backdrop-blur-md">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14A38F] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#14A38F]" />
            </span>
            <span className="text-[11px] uppercase tracking-wider text-[#14A38F] font-semibold">Active Engine</span>
          </div>
          <span className="text-white/20">|</span>
          <div className="hidden md:flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#D96B27]" />
            <span className="text-[11px]">LOAD {systemLoad}%</span>
          </div>
          <span className="hidden md:inline text-white/20">|</span>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0D7A6F]" />
            <span className="text-[11px] text-[#FBF9F4]/90">{uptime}</span>
          </div>
        </div>
      </header>

      {/* HERO SECTION: Powerful Cinematic Narrative */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 lg:px-12 py-16 sm:py-24 flex flex-col items-center text-center">
        {/* Transformation Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#0D7A6F]/30 via-[#0F2922]/80 to-[#D96B27]/25 border border-[#0D7A6F]/50 text-[#FBF9F4] text-xs font-mono-tech uppercase tracking-[0.22em] mb-8 shadow-[0_0_30px_rgba(13,122,111,0.25)] animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
          <span>A New Journey Is Taking Shape</span>
        </div>

        {/* Primary Impact Headline */}
        <h1 className="font-serif-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight text-[#FBF9F4] max-w-5xl">
          We’re Engineering <br />
          <span className="italic font-normal bg-gradient-to-r from-[#FBF9F4] via-[#E8E2D5] to-[#D96B27] bg-clip-text text-transparent">
            Something Extraordinary.
          </span>
        </h1>

        {/* Supporting Message */}
        <p className="mt-8 text-base sm:text-lg md:text-xl text-[#FBF9F4]/80 max-w-3xl leading-relaxed font-light">
          MyTravelExpert is undergoing a comprehensive architecture and intelligence overhaul. We are integrating autonomous itinerary neural synthesis, real-time Himalayan permit clearance, and next-generation planetary visualization to deliver India’s most sophisticated Eastern Himalayan travel platform.
        </p>

        {/* Return Notice Banner */}
        <div className="mt-6 inline-flex items-center gap-2 text-sm sm:text-base font-mono-tech text-[#D96B27] font-semibold tracking-wide bg-[#D96B27]/10 px-5 py-2.5 rounded-xl border border-[#D96B27]/30">
          <Clock className="w-4 h-4 text-[#D96B27]" />
          <span>We’ll Be Back Soon · Digital Experience Relaunching Shortly</span>
        </div>

        {/* Live Interactive Node Radar / Circuit Monitor */}
        <div className="mt-14 w-full max-w-3xl bg-[#091714]/85 border border-[#0D7A6F]/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.65)] text-left">
          <div className="flex items-center justify-between pb-4 border-b border-[#0D7A6F]/25 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <Cpu className="w-4 h-4 text-[#0D7A6F]" />
              <span className="text-xs font-mono-tech uppercase tracking-widest text-[#FBF9F4]/90 font-bold">
                Himalayan Corridor Synapse Monitor
              </span>
            </div>
            <span className="text-[11px] font-mono-tech text-[#14A38F] bg-[#14A38F]/10 px-2.5 py-1 rounded-full border border-[#14A38F]/30">
              10 Hubs Synchronizing
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-5">
            {NODES.map((node, i) => {
              const isSelected = activeNode.name === node.name;
              return (
                <button
                  key={node.name}
                  onClick={() => setActiveNode(node)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0D7A6F]/30 border-[#14A38F] text-[#FBF9F4] shadow-[0_0_15px_rgba(20,163,143,0.3)]'
                      : 'bg-[#060D0B]/60 border-[#0D7A6F]/20 text-[#FBF9F4]/60 hover:border-[#0D7A6F]/50 hover:text-[#FBF9F4]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono-tech text-[#D96B27] font-bold">0{i + 1}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#14A38F]" />
                  </div>
                  <div className="text-xs font-semibold truncate text-[#FBF9F4]">{node.name.split(' ')[0]}</div>
                  <div className="text-[9px] font-mono-tech text-white/50 truncate mt-0.5">{node.tag}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 p-4 rounded-2xl bg-[#060D0B]/80 border border-[#0D7A6F]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-[#D96B27] shrink-0" />
              <div>
                <span className="text-xs font-bold text-[#FBF9F4]">{activeNode.name}</span>
                <span className="text-[11px] font-mono-tech text-white/60 ml-2">
                  [{activeNode.lat.toFixed(4)}° N, {activeNode.lon.toFixed(4)}° E]
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#14A38F]">
              <span className="w-2 h-2 rounded-full bg-[#14A38F] animate-ping" />
              <span>Telemetry Verified · Ready for Deployment</span>
            </div>
          </div>
        </div>

        {/* DIRECT ASSISTANCE ACTIONS (Preserving verified contact & zero pricing) */}
        <div className="mt-12 flex flex-col sm:flex-row items-center gap-4 w-full max-w-md">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-1/2 min-h-[50px] px-6 py-3 rounded-full bg-[#0D7A6F] hover:bg-[#149D8E] text-[#FBF9F4] font-mono-tech text-xs uppercase tracking-wider font-bold transition flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(13,122,111,0.4)] cursor-pointer group"
          >
            <span>WhatsApp Desk</span>
            <ArrowUpRight className="w-4 h-4 text-[#FBF9F4] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </a>

          <a
            href={emailMailto}
            className="w-full sm:w-1/2 min-h-[50px] px-6 py-3 rounded-full bg-[#0F2922] hover:bg-[#153D35] text-[#FBF9F4] border border-[#0D7A6F]/40 font-mono-tech text-xs uppercase tracking-wider font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Mail className="w-4 h-4 text-[#D96B27]" />
            <span>Email Flight Desk</span>
          </a>
        </div>

        <p className="mt-4 text-xs font-mono-tech text-white/50">
          Operating Hours: Monday–Saturday: 8 AM–8 PM IST (Sunday: Closed) · Urgent bookings via our Bagdogra Hub: {COMPANY_INFO.phone_display}
        </p>
      </main>

      {/* FOOTER: Verified Business Identity */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 py-8 border-t border-[#0D7A6F]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono-tech text-white/60">
        <div>
          <span>© {new Date().getFullYear()} {COMPANY_INFO.brand_name}. All rights reserved.</span>
          <span className="hidden sm:inline mx-2">·</span>
          <span className="block sm:inline mt-1 sm:mt-0 text-white/40">
            Bhujiapani, M.E.S. Colony, Bagdogra, West Bengal 734014
          </span>
        </div>

        <div className="flex items-center gap-2 text-white/50">
          <ShieldCheck className="w-4 h-4 text-[#14A38F]" />
          <span>ISO / Verified Travel Operator Desk</span>
        </div>
      </footer>
    </div>
  );
};
