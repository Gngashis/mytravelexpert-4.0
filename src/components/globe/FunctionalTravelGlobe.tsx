import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  AmbientLight,
  DirectionalLight,
  PointLight,
  BufferGeometry,
  BufferAttribute,
  PointsMaterial,
  Points,
  Group,
  Vector3,
  Vector2,
  Quaternion,
  SphereGeometry,
  MeshPhongMaterial,
  Color,
  Mesh,
  MeshStandardMaterial,
  NormalBlending,
  ShaderMaterial,
  AdditiveBlending,
  BackSide,
  LineBasicMaterial,
  Line,
  MeshBasicMaterial,
  RingGeometry,
  DoubleSide,
  CylinderGeometry,
  OctahedronGeometry,
  Raycaster
} from 'three';
import {
  Globe as GlobeIcon,
  Compass,
  MapPin,
  Sparkles,
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Send,
  MessageSquare,
  Plane,
  Layers,
  ChevronRight,
  Mountain,
  Info
} from 'lucide-react';
import {
  DESTINATIONS,
  PACKAGES,
  DestinationItem,
  TourPackage,
  formatINR,
  buildWhatsAppUrl
} from '../../data/businessData';
import { openQuickEnquiry } from '../booking/QuickEnquiryModal';
import { triggerTactileFeedback } from '../motion/TactileFeedback';
import {
  createRealisticEarthTexture,
  createAtmosphericCloudTexture,
  loadGoogleEarthSatelliteTextures
} from './earthTexture';
import {
  GLOBE_DESTINATIONS,
  BAGDOGRA_GATEWAY,
  FEEDER_AIRPORTS,
  TRAVEL_ARCS,
  GlobeDestinationMarker,
  latLonToVector3,
  create3DCurve,
  getLinkedPackages
} from './globeData';

const GLOBE_RADIUS = 85;

// Pre-calculated destination positions for 60fps screen-projected HTML markers
const MARKER_VECTORS = GLOBE_DESTINATIONS.map((d) =>
  latLonToVector3(d.lat, d.lon, GLOBE_RADIUS)
);
const tempVecA = new Vector3();
const tempVecB = new Vector3();

export interface FunctionalTravelGlobeProps {
  initialSlug?: string;
  onDestinationChange?: (slug: string) => void;
  className?: string;
}

export const FunctionalTravelGlobe: React.FC<FunctionalTravelGlobeProps> = ({
  initialSlug = 'gangtok-nathula-lachung-lachen-pelling-zuluk', // Defaults to Sikkim as requested
  onDestinationChange,
  className = ''
}) => {
  // Destination synchronization state
  const [activeSlug, setActiveSlug] = useState<string>(initialSlug);
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Bengal & Hills' | 'Bhutan' | 'Northeast'>('All');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [hoveredMarker, setHoveredMarker] = useState<GlobeDestinationMarker | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [showPackageDrawer, setShowPackageDrawer] = useState<boolean>(true);

  // Canvas & Three.js refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinOverlayRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sceneRef = useRef<Scene | null>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const globeGroupRef = useRef<Group | null>(null);
  const markerMeshesRef = useRef<{ mesh: Mesh; marker: GlobeDestinationMarker }[]>([]);
  const pulseRingsRef = useRef<Mesh[]>([]);
  const cometPulsesRef = useRef<{ mesh: Mesh; curvePoints: Vector3[]; speed: number; offset: number }[]>([]);
  const cloudsMeshRef = useRef<Mesh | null>(null);

  // Interaction & Rotation physics refs
  const isPointerDownRef = useRef<boolean>(false);
  const previousPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetQuaternionRef = useRef<Quaternion | null>(null);
  const slerpProgressRef = useRef<number>(1);
  const touchStartDistRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);
  const activeSlugRef = useRef<string>(activeSlug);
  const isRotatingRef = useRef<boolean>(isRotating);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
  }, [activeSlug]);

  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  // Synchronize state changes to parent if provided
  const handleSelectDestination = useCallback(
    (slug: string) => {
      triggerTactileFeedback('click');
      setActiveSlug(slug);
      onDestinationChange?.(slug);

      // Rotate globe to face this destination smoothly
      const marker = GLOBE_DESTINATIONS.find((d) => d.slug === slug);
      if (marker && globeGroupRef.current) {
        const destVec = latLonToVector3(marker.lat, marker.lon, GLOBE_RADIUS).normalize();
        // Target orientation places destVec facing +Z towards camera
        const targetQuat = new Quaternion().setFromUnitVectors(
          destVec,
          new Vector3(0, 0.15, 0.98).normalize()
        );
        targetQuaternionRef.current = targetQuat;
        slerpProgressRef.current = 0;
      }
    },
    [onDestinationChange]
  );

  // Find active destination details
  const activeDest = useMemo(() => {
    return (
      DESTINATIONS.find((d) => d.slug === activeSlug) ||
      DESTINATIONS.find((d) => d.slug.includes(activeSlug)) ||
      DESTINATIONS[1] || // Default Sikkim
      DESTINATIONS[0]
    );
  }, [activeSlug]);

  const activeIndex = useMemo(() => {
    return DESTINATIONS.findIndex((d) => d.slug === activeDest.slug);
  }, [activeDest]);

  // Linked tour package variations for the active destination
  const linkedPackages: TourPackage[] = useMemo(() => {
    return getLinkedPackages(activeDest.slug);
  }, [activeDest.slug]);

  // Filtered destination chips
  const visibleDestinations = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      if (regionFilter === 'All') return true;
      if (regionFilter === 'Sikkim') return d.state_region.toLowerCase().includes('sikkim');
      if (regionFilter === 'Bengal & Hills') return d.state_region.toLowerCase().includes('bengal');
      if (regionFilter === 'Bhutan')
        return d.country.toLowerCase().includes('bhutan') || d.state_region.toLowerCase().includes('bhutan');
      if (regionFilter === 'Northeast')
        return ['assam', 'meghalaya', 'arunachal pradesh'].includes(d.state_region.toLowerCase());
      return true;
    });
  }, [regionFilter]);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      const prefersReduced = mediaQuery.matches;
      reducedMotionRef.current = prefersReduced;
      if (prefersReduced) {
        setIsRotating(false);
      }
    };
    updateMotion();
    try {
      mediaQuery.addEventListener('change', updateMotion);
      return () => mediaQuery.removeEventListener('change', updateMotion);
    } catch {
      mediaQuery.addListener(updateMotion);
      return () => mediaQuery.removeListener(updateMotion);
    }
  }, []);

  // Initialize Three.js 3D Globe
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = mountRef.current;
    if (!canvas || !container) return;

    // 1. Scene, Camera, Renderer
    const scene = new Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;

    const camera = new PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 205);
    cameraRef.current = camera;

    // Probe WebGL availability cleanly on an offscreen canvas first so headless environments never emit noisy WebGLRenderer console errors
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

    // Intercept canvas getContext to safely correct Chromium texImage3D UNPACK_FLIP_Y_WEBGL warning
    const rawGetContext = canvas.getContext.bind(canvas);
    (canvas as any).getContext = function (contextId: string, options?: any) {
      const gl = rawGetContext(contextId as any, options);
      if (gl && typeof (gl as any).texImage3D === 'function') {
        const rawTexImage3D = (gl as any).texImage3D.bind(gl);
        (gl as any).texImage3D = function (...args: any[]) {
          const isFlipY = (gl as any).getParameter?.(0x9240); // UNPACK_FLIP_Y_WEBGL
          if (isFlipY) (gl as any).pixelStorei(0x9240, false);
          try {
            return rawTexImage3D(...args);
          } finally {
            if (isFlipY) (gl as any).pixelStorei(0x9240, true);
          }
        };
      }
      return gl;
    };

    // Console warning filter for any residual WebGL driver warning
    const origConsoleWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      const msg = String(args[0] ?? '');
      if (msg.includes('texImage3D') || msg.includes('UNPACK_FLIP_Y_WEBGL')) return;
      origConsoleWarn.apply(console, args);
    };

    let renderer: WebGLRenderer;
    const origConsoleError = console.error;
    try {
      console.error = (...args: unknown[]) => {
        const msg = String(args[0] ?? '');
        if (msg.includes('WebGLRenderer')) return;
        origConsoleError.apply(console, args);
      };
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglSupported(false);
      return;
    } finally {
      console.error = origConsoleError;
    }
    // Device-pixel-ratio management: Capped to 1.5 (1.0 on mobile) to eliminate fill-rate saturation and preserve battery
    const isMobileScreen = typeof window !== 'undefined' && window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen ? 1.0 : 1.5));
    renderer.setSize(width, height);
    rendererRef.current = renderer;

    // 2. Lighting (Natural Solar Illumination for Google Earth look)
    const ambientLight = new AmbientLight(0xdbeafe, 1.15);
    scene.add(ambientLight);

    const sunLight = new DirectionalLight(0xffffff, 2.35);
    sunLight.position.set(180, 100, 200);
    scene.add(sunLight);

    const rimFillLight = new PointLight(0x4da6ff, 1.2, 420);
    rimFillLight.position.set(-120, -60, 140);
    scene.add(rimFillLight);

    // Subtle 3D Space Starfield (Google Earth backdrop)
    const starCount = 900;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 360 + Math.random() * 240;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeom = new BufferGeometry();
    starGeom.setAttribute('position', new BufferAttribute(starPositions, 3));
    const starMat = new PointsMaterial({
      color: 0xe2e8f0,
      size: 1.1,
      transparent: true,
      opacity: 0.65
    });
    const starField = new Points(starGeom, starMat);
    scene.add(starField);

    // 3. Globe Parent Group
    const globeGroup = new Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Orient initially to Eastern Himalayas (27.2°N, 88.5°E)
    const initialFocusVec = latLonToVector3(27.2, 88.5, GLOBE_RADIUS).normalize();
    const initQuat = new Quaternion().setFromUnitVectors(
      initialFocusVec,
      new Vector3(0, 0.15, 0.98).normalize()
    );
    globeGroup.quaternion.copy(initQuat);

    // 4. Google Earth Satellite Sphere
    const earthTexture = createRealisticEarthTexture();
    const earthGeometry = new SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMaterial = new MeshPhongMaterial({
      map: earthTexture,
      specular: new Color('#224466'),
      shininess: 14
    });
    const earthMesh = new Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    // Upgrade asynchronously to NASA Blue Marble satellite imagery + 3D terrain bump map
    loadGoogleEarthSatelliteTextures((satMap, bumpMap) => {
      earthMaterial.map = satMap;
      if (bumpMap) {
        earthMaterial.bumpMap = bumpMap;
        earthMaterial.bumpScale = 1.8;
      }
      earthMaterial.needsUpdate = true;
    });

    // 5. Cloud Layer Sphere
    const cloudTexture = createAtmosphericCloudTexture();
    const cloudGeometry = new SphereGeometry(GLOBE_RADIUS * 1.012, 48, 48);
    const cloudMaterial = new MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: NormalBlending
    });
    const cloudsMesh = new Mesh(cloudGeometry, cloudMaterial);
    globeGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // 6. Natural Earth Atmospheric Horizon Glow (Mild, thin, translucent horizon glow)
    const atmosphereGeometry = new SphereGeometry(GLOBE_RADIUS * 1.02, 64, 64);
    const atmosphereMaterial = new ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          // Very mild, delicate thin limb falloff
          float rim = 1.0 - max(0.0, abs(dot(normal, viewDir)));
          float glow = pow(rim, 4.0) * 0.35;
          vec3 atmosphereColor = vec3(0.42, 0.76, 1.0);
          gl_FragColor = vec4(atmosphereColor, glow);
        }
      `,
      blending: AdditiveBlending,
      side: BackSide,
      transparent: true,
      depthWrite: false
    });
    const atmosphereMesh = new Mesh(atmosphereGeometry, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // 7. 3D Flight & Corridor Arcs with Animated Comet Pulses
    const arcsGroup = new Group();
    globeGroup.add(arcsGroup);
    const cometPulses: { mesh: Mesh; curvePoints: Vector3[]; speed: number; offset: number }[] = [];

    TRAVEL_ARCS.forEach((arc, i) => {
      const curvePoints = create3DCurve(
        arc.from.lat,
        arc.from.lon,
        arc.to.lat,
        arc.to.lon,
        GLOBE_RADIUS,
        arc.altitudeRatio
      );

      // Trajectory curve line
      const curveGeom = new BufferGeometry().setFromPoints(curvePoints);
      const curveMat = new LineBasicMaterial({
        color: new Color(arc.color),
        transparent: true,
        opacity: 0.55,
        linewidth: 1.5
      });
      const line = new Line(curveGeom, curveMat);
      arcsGroup.add(line);

      // Animated glowing pulse packet traveling along the curve
      const pulseGeom = new SphereGeometry(1.4, 12, 12);
      const pulseMat = new MeshBasicMaterial({
        color: new Color(arc.color),
        transparent: true,
        opacity: 0.95
      });
      const pulseMesh = new Mesh(pulseGeom, pulseMat);
      arcsGroup.add(pulseMesh);

      cometPulses.push({
        mesh: pulseMesh,
        curvePoints,
        speed: 0.0035 + (i % 3) * 0.0012,
        offset: (i * 0.18) % 1
      });
    });
    cometPulsesRef.current = cometPulses;

    // 8. 12 Verified Destination Markers + Bagdogra Gateway Hub
    const markersGroup = new Group();
    globeGroup.add(markersGroup);
    const markerMeshes: { mesh: Mesh; marker: GlobeDestinationMarker }[] = [];
    const pulseRings: Mesh[] = [];

    GLOBE_DESTINATIONS.forEach((dest) => {
      const markerPos = latLonToVector3(dest.lat, dest.lon, GLOBE_RADIUS);
      const normal = markerPos.clone().normalize();

      // Base ring on surface
      const ringGeom = new RingGeometry(2.0, 3.8, 24);
      const ringMat = new MeshBasicMaterial({
        color: new Color(dest.color),
        side: DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new Mesh(ringGeom, ringMat);
      ringMesh.position.copy(markerPos.clone().multiplyScalar(1.002));
      ringMesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
      markersGroup.add(ringMesh);

      // Vertical altitude pin stalk
      const stalkHeight = 6.0;
      const stalkGeom = new CylinderGeometry(0.5, 0.5, stalkHeight, 8);
      const stalkMat = new MeshStandardMaterial({
        color: new Color(dest.color),
        emissive: new Color(dest.color),
        emissiveIntensity: 0.8,
        roughness: 0.2
      });
      const stalkMesh = new Mesh(stalkGeom, stalkMat);
      const stalkCenter = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight / 2));
      stalkMesh.position.copy(stalkCenter);
      stalkMesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), normal);
      markersGroup.add(stalkMesh);

      // Top glowing gemstone beacon (Prominent, high-luminance)
      const headGeom = new SphereGeometry(3.0, 16, 16);
      const headMat = new MeshStandardMaterial({
        color: new Color(dest.color),
        emissive: new Color(dest.color),
        emissiveIntensity: 1.1,
        roughness: 0.15
      });
      const headMesh = new Mesh(headGeom, headMat);
      const headPos = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight + 1.5));
      headMesh.position.copy(headPos);

      // Inner high-luminance white core
      const coreGeom = new SphereGeometry(1.4, 12, 12);
      const coreMat = new MeshBasicMaterial({ color: 0xffffff });
      const coreMesh = new Mesh(coreGeom, coreMat);
      headMesh.add(coreMesh);
      markersGroup.add(headMesh);

      // Large hit-test mesh for frictionless clicking/hovering
      const hitGeom = new SphereGeometry(14.0, 12, 12);
      const hitMat = new MeshBasicMaterial({ visible: false });
      const hitMesh = new Mesh(hitGeom, hitMat);
      hitMesh.position.copy(headPos);
      markersGroup.add(hitMesh);

      markerMeshes.push({ mesh: hitMesh, marker: dest });

      // Pulsating reticle for active selection
      const pulseGeom = new RingGeometry(3.6, 6.0, 32);
      const pulseMat = new MeshBasicMaterial({
        color: new Color('#FF704F'),
        side: DoubleSide,
        transparent: true,
        opacity: 0
      });
      const pulseMesh = new Mesh(pulseGeom, pulseMat);
      pulseMesh.position.copy(markerPos.clone().multiplyScalar(1.004));
      pulseMesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
      pulseMesh.userData = { slug: dest.slug };
      markersGroup.add(pulseMesh);
      pulseRings.push(pulseMesh);
    });

    markerMeshesRef.current = markerMeshes;
    pulseRingsRef.current = pulseRings;

    // Also add Bagdogra Airport (IXB) Gateway Star
    const ixbPos = latLonToVector3(BAGDOGRA_GATEWAY.lat, BAGDOGRA_GATEWAY.lon, GLOBE_RADIUS);
    const ixbNormal = ixbPos.clone().normalize();
    const ixbGeom = new OctahedronGeometry(2.4, 0);
    const ixbMat = new MeshStandardMaterial({
      color: new Color(BAGDOGRA_GATEWAY.color),
      emissive: new Color(BAGDOGRA_GATEWAY.color),
      emissiveIntensity: 1.0,
      roughness: 0.1
    });
    const ixbMesh = new Mesh(ixbGeom, ixbMat);
    ixbMesh.position.copy(ixbPos.clone().add(ixbNormal.clone().multiplyScalar(4.8)));
    markersGroup.add(ixbMesh);

    // 9. Resize Listener
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // 10. Animation Render Loop with Demand-Based Suspension & Visibility Gating
    let animationFrameId: number;
    let isSuspended = false;
    let isLoopRunning = false;
    const startTimeMs = performance.now();
    let lastFrameMs = startTimeMs;

    const stopLoop = () => {
      if (isLoopRunning) {
        cancelAnimationFrame(animationFrameId);
        isLoopRunning = false;
      }
    };

    const startLoop = () => {
      if (!isLoopRunning && !isSuspended && !document.hidden) {
        isLoopRunning = true;
        animate();
      }
    };

    const animate = () => {
      if (isSuspended || document.hidden) {
        isLoopRunning = false;
        return;
      }
      animationFrameId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const delta = Math.min(0.1, (nowMs - lastFrameMs) * 0.001);
      lastFrameMs = nowMs;
      const elapsed = (nowMs - startTimeMs) * 0.001;

      // Atmospheric cloud drift (paused on reduced motion)
      if (cloudsMeshRef.current && !reducedMotionRef.current) {
        cloudsMeshRef.current.rotation.y += 0.00045;
      }

      // Smooth Slerp Interpolation when focusing on a destination
      if (targetQuaternionRef.current && globeGroupRef.current) {
        slerpProgressRef.current = Math.min(1, slerpProgressRef.current + delta * 2.8);
        globeGroupRef.current.quaternion.slerp(targetQuaternionRef.current, 0.1);
        if (slerpProgressRef.current >= 0.99) {
          targetQuaternionRef.current = null;
        }
      } else if (isRotatingRef.current && !isPointerDownRef.current && !reducedMotionRef.current && globeGroupRef.current) {
        // Gentle horizontal auto-rotation (calm pacing)
        globeGroupRef.current.rotation.y += 0.0006;
      } else if (globeGroupRef.current) {
        // Momentum damping
        globeGroupRef.current.rotation.y += pointerVelocityRef.current.x;
        globeGroupRef.current.rotation.x += pointerVelocityRef.current.y;
        pointerVelocityRef.current.x *= 0.92;
        pointerVelocityRef.current.y *= 0.92;
      }

      // Animated Flight Arcs (Flowing light comets)
      cometPulsesRef.current.forEach((comet) => {
        const t = (elapsed * comet.speed * 40 + comet.offset) % 1;
        const pts = comet.curvePoints;
        const idx = Math.floor(t * (pts.length - 1));
        const nextIdx = Math.min(pts.length - 1, idx + 1);
        const subT = t * (pts.length - 1) - idx;
        comet.mesh.position.lerpVectors(pts[idx], pts[nextIdx], subT);
      });

      // Animated Pulsing Beacon Reticle for Active Destination
      pulseRingsRef.current.forEach((ring) => {
        const isCurrentActive = ring.userData.slug === activeSlugRef.current;
        if (isCurrentActive) {
          const wave = (Math.sin(elapsed * 3.5) + 1) / 2; // 0 to 1
          const scale = 1.0 + wave * 0.9;
          ring.scale.set(scale, scale, 1);
          (ring.material as MeshBasicMaterial).opacity = (1 - wave) * 0.85;
          (ring.material as MeshBasicMaterial).color.set('#FF704F');
        } else {
          (ring.material as MeshBasicMaterial).opacity = 0;
        }
      });

      // Update screen-projected HTML destination & package pins
      if (mountRef.current && cameraRef.current && globeGroupRef.current) {
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        const cam = cameraRef.current;
        const quat = globeGroupRef.current.quaternion;

        MARKER_VECTORS.forEach((mVec, idx) => {
          const el = pinOverlayRefs.current[idx];
          if (!el) return;

          // Lift slightly off surface for pin head position
          const worldPos = tempVecA.copy(mVec).multiplyScalar(1.08).applyQuaternion(quat);
          // Only show when in front hemisphere facing camera
          const isFacing = worldPos.z > 6;

          if (!isFacing) {
            if (el.style.opacity !== '0') {
              el.style.opacity = '0';
              el.style.pointerEvents = 'none';
            }
            return;
          }

          const proj = tempVecB.copy(worldPos).project(cam);
          const px = (proj.x * 0.5 + 0.5) * w;
          const py = (-proj.y * 0.5 + 0.5) * h;

          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
          el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        });
      }

      renderer.render(scene, camera);
    };

    // IntersectionObserver for offscreen suspension (0% idle GPU usage when scrolled out of view)
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isVisible = entry ? entry.isIntersecting : true;
        isSuspended = !isVisible;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    // Tab visibility listener (pauses rendering when browser tab is inactive)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!isSuspended) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // WebGL Context Loss & Restoration Listeners
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };
    const handleContextRestored = () => {
      startLoop();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    startLoop();

    return () => {
      stopLoop();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);
      if (globeGroupRef.current) {
        globeGroupRef.current.traverse((child) => {
          if ((child as Mesh).isMesh || (child as Line).isLine) {
            const mesh = child as Mesh;
            if (mesh.geometry) {
              mesh.geometry.dispose();
            }
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach((mat) => mat.dispose());
              } else {
                mesh.material.dispose();
              }
            }
          }
        });
      }
      earthTexture.dispose();
      cloudTexture.dispose();
      renderer.dispose();
      console.warn = origConsoleWarn;
    };
  }, []);

  // Pointer Interaction Handlers (Mouse & Touch Drag-to-Rotate)
  const handlePointerDown = (e: React.PointerEvent) => {
    isPointerDownRef.current = true;
    targetQuaternionRef.current = null; // Cancel any ongoing auto-orientation on user grab
    previousPointerPosRef.current = { x: e.clientX, y: e.clientY };
    pointerVelocityRef.current = { x: 0, y: 0 };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const container = mountRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    // Handle Drag Rotation
    if (isPointerDownRef.current && globeGroupRef.current) {
      const deltaX = (e.clientX - previousPointerPosRef.current.x) * 0.005;
      const deltaY = (e.clientY - previousPointerPosRef.current.y) * 0.005;
      previousPointerPosRef.current = { x: e.clientX, y: e.clientY };

      pointerVelocityRef.current = { x: deltaX * 0.3, y: deltaY * 0.3 };

      // Apply rotation around world axes
      const rotY = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), deltaX);
      const rotX = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), deltaY);
      globeGroupRef.current.quaternion.premultiply(rotY);
      globeGroupRef.current.quaternion.premultiply(rotX);
      return;
    }

    // Raycast for Hover Tooltips over 12 Destination Markers
    const rect = container.getBoundingClientRect();
    const mouse = new Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitTargets = markerMeshesRef.current.map((m) => m.mesh);
    const intersects = raycaster.intersectObjects(hitTargets, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as Mesh;
      const match = markerMeshesRef.current.find((m) => m.mesh === hitMesh);
      if (match) {
        setHoveredMarker(match.marker);
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        container.style.cursor = 'pointer';
        return;
      }
    }

    setHoveredMarker(null);
    setTooltipPos(null);
    container.style.cursor = isPointerDownRef.current ? 'grabbing' : 'grab';
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isPointerDownRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }
  };

  // Raycast Click Handler to Select Destinations directly on 3D Earth
  const handleClick = (e: React.MouseEvent) => {
    const container = mountRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    const rect = container.getBoundingClientRect();
    const mouse = new Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitTargets = markerMeshesRef.current.map((m) => m.mesh);
    const intersects = raycaster.intersectObjects(hitTargets, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as Mesh;
      const match = markerMeshesRef.current.find((m) => m.mesh === hitMesh);
      if (match) {
        handleSelectDestination(match.marker.slug);
      }
    }
  };

  // Wheel Zoom Control
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!cameraRef.current) return;
    const currentZ = cameraRef.current.position.z;
    const nextZ = Math.max(145, Math.min(280, currentZ + e.deltaY * 0.15));
    cameraRef.current.position.z = nextZ;
    setZoomLevel(+(205 / nextZ).toFixed(2));
  };

  // Reset Globe View to Eastern Himalayas
  const handleResetView = () => {
    handleSelectDestination('gangtok-nathula-lachung-lachen-pelling-zuluk');
    if (cameraRef.current) {
      cameraRef.current.position.z = 205;
      setZoomLevel(1);
    }
  };

  const handleZoomIn = () => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.max(145, cameraRef.current.position.z - 20);
    setZoomLevel(+(205 / cameraRef.current.position.z).toFixed(2));
  };

  const handleZoomOut = () => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.min(280, cameraRef.current.position.z + 20);
    setZoomLevel(+(205 / cameraRef.current.position.z).toFixed(2));
  };

  return (
    <section
      id="himalayas-interactive-map"
      data-testid="himalayan-map"
      className={`py-12 sm:py-20 bg-[#0E1318] text-[#F4F0E8] border-y border-[#B88B4A]/25 relative overflow-hidden ${className}`}
    >
      {/* Background ambient lighting gradients */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#B88B4A]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#C85A32]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Atlas Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#F4F0E8]/15">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#B88B4A]/20 border border-[#B88B4A]/40 text-[#B88B4A] font-mono-tech text-[11px] uppercase tracking-[0.2em] mb-2.5">
              <GlobeIcon className="w-3.5 h-3.5" /> 3D Commercial Travel Globe · All 15 Himalayan Territories
            </div>
            <h2 className="font-serif-display text-4xl sm:text-6xl text-[#F4F0E8] leading-[0.95] tracking-tight">
              Interactive 3D Earth <span className="italic text-[#E9D7B7]">Himalayan Gateway</span>
            </h2>
            <p className="text-sm text-[#F4F0E8]/80 mt-2 max-w-2xl font-light">
              Explore authentic high-altitude destinations across Sikkim, Darjeeling, Dooars, Bhutan, Assam, Meghalaya, and Arunachal Pradesh.
              Rotate the 3D globe, select any marker to inspect elevation profiles, and directly enquire or plan curated journeys.
            </p>
          </div>

          {/* Region Tabs & View Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Sikkim', 'Bengal & Hills', 'Bhutan', 'Northeast'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionFilter(tab)}
                className={`min-h-[44px] px-4 py-2 rounded-full font-mono-tech text-xs uppercase tracking-wider transition cursor-pointer ${
                  regionFilter === tab
                    ? 'bg-[#B88B4A] text-[#0E1318] font-bold shadow-lg'
                    : 'bg-[#F4F0E8]/10 text-[#F4F0E8]/80 hover:bg-[#B88B4A]/20 border border-[#B88B4A]/30'
                }`}
              >
                {tab === 'All' ? 'All 15 Hubs' : tab}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setIsRotating((r) => !r)}
              aria-label={isRotating ? 'Pause globe auto-rotation' : 'Resume globe auto-rotation'}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#F4F0E8]/10 hover:bg-[#B88B4A]/30 text-[#F4F0E8] border border-[#B88B4A]/30 font-mono-tech text-xs uppercase flex items-center gap-1.5 transition cursor-pointer"
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 text-[#E9D7B7]" /> : <Play className="w-3.5 h-3.5 text-[#B88B4A]" />}
              <span className="hidden sm:inline">{isRotating ? 'Pause Orbit' : 'Resume Orbit'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset globe to Eastern Himalayas view"
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#F4F0E8]/10 hover:bg-[#C85A32] text-[#F4F0E8] border border-[#C85A32]/40 font-mono-tech text-xs uppercase flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Main 12-Column Layout: Left 7 Cols 3D Globe / Right 5 Cols Critical Destination Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-8">
          {/* Left 7 Columns: 3D Earth Globe Stage & Quick-Select Chips */}
          <div className="lg:col-span-7 bg-[#162620] rounded-3xl p-4 sm:p-6 shadow-2xl relative">
            {/* Top Toolbar Telemetry */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#F4F0E8]/15">
              <div className="flex items-center gap-2 font-mono-tech text-xs">
                <span className="px-3 py-1 rounded-md bg-[#B88B4A]/25 text-[#B88B4A] font-bold">
                  ACTIVE: {activeDest.name.split('–')[0].split('-')[0].trim()}
                </span>
                <span className="hidden sm:inline text-[#C85A32]">{activeDest.coordinates.label}</span>
              </div>

              {/* Globe Zoom Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom In 3D Globe"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#F4F0E8]/10 hover:bg-[#B88B4A] text-[#F4F0E8] flex items-center justify-center transition cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom Out 3D Globe"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#F4F0E8]/10 hover:bg-[#B88B4A] text-[#F4F0E8] flex items-center justify-center transition cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono-tech text-[11px] text-[#F4F0E8]/60 px-1">{zoomLevel}x</span>
              </div>
            </div>

            {/* 3D WebGL Canvas Viewport */}
            <div
              ref={mountRef}
              className="relative aspect-[760/520] w-full rounded-2xl bg-[#02060d] overflow-hidden select-none cursor-grab active:cursor-grabbing touch-none flex items-center justify-center"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={handleClick}
              onWheel={handleWheel}
              role="region"
              aria-label="Interactive 3D Earth globe showing Himalayan destinations"
            >
              {webglSupported ? (
                <canvas ref={canvasRef} className="w-full h-full block" />
              ) : (
                /* Accessible Graceful WebGL Fallback */
                <div className="p-8 text-center space-y-4">
                  <GlobeIcon className="w-16 h-16 text-[#B88B4A] mx-auto opacity-70 animate-pulse" />
                  <h3 className="font-serif-display text-2xl text-[#F4F0E8]">
                    Eastern Himalayas Geographic Gateway
                  </h3>
                  <p className="text-sm text-[#F4F0E8]/80 max-w-md mx-auto">
                    WebGL acceleration is currently disabled or unavailable on this display. You can still explore all 15 destinations and linked tour packages using the quick-select system below.
                  </p>
                </div>
              )}

              {/* Screen-Projected Floating Interactive Destination & Package Badges */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
                {GLOBE_DESTINATIONS.map((dest, idx) => {
                  const isSelected = dest.slug === activeDest.slug;
                  const isHovered = hoveredMarker?.slug === dest.slug;
                  return (
                    <div
                      key={dest.slug}
                      ref={(el) => {
                        pinOverlayRefs.current[idx] = el;
                      }}
                      className="absolute top-0 left-0 -translate-x-1/2 -translate-y-full transition-opacity duration-150 will-change-transform"
                      style={{ opacity: 0, pointerEvents: 'none' }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectDestination(dest.slug);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onMouseEnter={() => setHoveredMarker(dest)}
                        onMouseLeave={() => setHoveredMarker(null)}
                        aria-label={`Explore holiday packages in ${dest.name}`}
                        className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md shadow-2xl transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-[#C85A32] text-[#F4F0E8] font-bold ring-2 ring-[#F4F0E8]/70 scale-110 z-30'
                            : isHovered
                            ? 'bg-[#B88B4A] text-[#0E1318] font-bold ring-2 ring-[#B88B4A]/50 scale-105 z-20'
                            : 'bg-[#0E1318]/90 hover:bg-[#B88B4A] text-[#F4F0E8] hover:text-[#0E1318] border border-[#B88B4A]/40 text-[10.5px]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: isSelected ? '#F4F0E8' : dest.color }}
                        />
                        <span className="font-mono-tech whitespace-nowrap text-[10.5px]">
                          {dest.shortName}
                        </span>
                        <span
                          className={`text-[9px] font-mono-tech font-bold px-1.5 py-0.2 rounded-full ${
                            isSelected ? 'bg-black/25 text-[#F4F0E8]' : 'bg-[#F4F0E8]/15 text-[#F4F0E8]'
                          }`}
                        >
                          {dest.packageCount > 0 ? `${dest.packageCount}P` : 'Hub'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Floating Interactive Holiday Packages Drawer directly on Globe */}
              <div className="absolute top-3 left-3 z-30 max-w-[92%] sm:max-w-[340px] transition-all">
                {showPackageDrawer ? (
                  <div className="p-3.5 rounded-2xl bg-[#0E1318]/95 backdrop-blur-md border border-[#B88B4A]/40 shadow-2xl space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#B88B4A] animate-pulse shrink-0" />
                        <h4 className="font-serif-display text-base text-[#F4F0E8] leading-tight truncate">
                          {activeDest.name.split('–')[0].split('-')[0].trim()}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-[#C85A32] text-[#F4F0E8] text-[9.5px] font-mono-tech font-bold">
                          {linkedPackages.length} Holiday Tours
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPackageDrawer(false)}
                          aria-label="Collapse holiday packages card"
                          className="w-5 h-5 rounded-md hover:bg-white/10 text-white/70 hover:text-white flex items-center justify-center text-xs transition cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <div className="text-[10.5px] text-[#F4F0E8]/75 font-light leading-snug">
                      Click any holiday package below to explore or enquire directly:
                    </div>

                    {/* Direct Package List */}
                    <div className="space-y-1.5 max-h-[145px] overflow-y-auto pr-1">
                      {linkedPackages.length > 0 ? (
                        linkedPackages.map((pkg) => (
                          <div
                            key={pkg.slug}
                            className="p-2 rounded-xl bg-[#F4F0E8]/10 hover:bg-[#B88B4A]/20 border border-[#F4F0E8]/10 flex items-center justify-between gap-2 transition group"
                          >
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/packages/${pkg.slug}`}
                                className="text-xs font-bold text-[#F4F0E8] group-hover:text-[#B88B4A] transition block truncate"
                                title={pkg.name}
                              >
                                {pkg.name}
                              </Link>
                              <div className="text-[9.5px] font-mono-tech text-[#F4F0E8]/70">
                                {pkg.duration} · {pkg.days.length - 1} Nights Stay
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                openQuickEnquiry({
                                  type: 'package',
                                  title: pkg.name,
                                  subtitle: `${pkg.duration} · ${pkg.days.length - 1} Nights Stay`,
                                  priceLabel: pkg.price_current,
                                  defaultDestination: activeDest.name
                                })
                              }
                              className="px-2.5 py-1 rounded-lg bg-[#C85A32] hover:bg-[#B04C27] text-[#F4F0E8] text-[9.5px] font-mono-tech font-bold uppercase shrink-0 transition cursor-pointer"
                            >
                              Enquire
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="p-2 text-xs text-[#F4F0E8]/70 italic">
                          Bespoke tours available on request for this hub.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPackageDrawer(true)}
                    className="px-3 py-1.5 rounded-xl bg-[#0E1318]/90 hover:bg-[#B88B4A] text-[#F4F0E8] hover:text-[#0E1318] backdrop-blur-md border border-[#B88B4A]/40 font-mono-tech text-[10.5px] flex items-center gap-1.5 shadow-xl transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E9D7B7]" />
                    <span>View {linkedPackages.length} Tours for {activeDest.name.split('–')[0].split('-')[0].trim()}</span>
                  </button>
                )}
              </div>

              {/* Bottom Flight & Regional Corridor Legend */}
              <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-[#0E1318]/90 backdrop-blur-md border border-[#F4F0E8]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[#F4F0E8]/85">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-[#E9D7B7]">
                    <Plane className="w-3.5 h-3.5" /> Metro Feeder Arcs (DEL/CCU/BOM/BLR/GAU)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#B88B4A]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B88B4A] inline-block" /> Sikkim, Bengal, Bhutan &amp; Northeast
                  </span>
                </div>
                <span className="text-[#C85A32]">Click any pin or drag globe</span>
              </div>
            </div>

            {/* All 15 Destination Quick-Select Chips (Connected to Region Filter Tabs) */}
            <div className="mt-5 pt-4 border-t border-[#F4F0E8]/15">
              <div className="flex items-center justify-between mb-2.5 font-mono-tech text-[10px] uppercase tracking-wider">
                <span className="text-[#B88B4A]">
                  SELECT ANY OF OUR {visibleDestinations.length} {regionFilter === 'All' ? 'HIMALAYAN TERRITORIES' : `${regionFilter.toUpperCase()} TERRITORIES`}
                </span>
                <span className="text-[#C85A32]">
                  #{activeIndex + 1} of {DESTINATIONS.length} · {activeDest.package_count > 0 ? `${activeDest.package_count} Fixed Tours` : 'Custom Hub'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {visibleDestinations.map((dest) => {
                  const globalIdx = DESTINATIONS.findIndex((d) => d.slug === dest.slug);
                  const isSelected = dest.slug === activeDest.slug;
                  return (
                    <button
                      key={dest.slug}
                      type="button"
                      onClick={() => handleSelectDestination(dest.slug)}
                      aria-pressed={isSelected}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-left font-mono-tech text-[11px] flex items-center justify-between gap-1.5 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#C85A32] text-[#F4F0E8] font-bold shadow-md scale-[1.02]'
                          : 'bg-[#F4F0E8]/10 text-[#F4F0E8]/80 hover:bg-[#B88B4A]/30 border border-[#F4F0E8]/10'
                      }`}
                    >
                      <span className="truncate">
                        {String(globalIdx + 1).padStart(2, '0')}. {dest.name.split('–')[0].split('-')[0].trim()}
                      </span>
                      <span className="text-[9.5px] opacity-85 shrink-0">
                        {dest.package_count > 0 ? `${dest.package_count}P` : 'Guide'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: CRITICAL PRESERVED DESTINATION & TOUR PACKAGES PANEL */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="rounded-3xl bg-[#F4F0E8] text-[#162620] border-2 border-[#B88B4A]/40 shadow-2xl overflow-hidden">
              {/* Destination Cover Photograph & Badges */}
              <div className="relative h-52 sm:h-56 overflow-hidden bg-[#162620]">
                <img
                  src={activeDest.image}
                  alt={activeDest.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E1318]/95 via-[#0E1318]/35 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#0E1318]/85 text-[#F4F0E8] font-mono-tech text-[10px] uppercase tracking-wider border border-[#B88B4A]/40">
                    {activeDest.country} · {activeDest.state_region}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#C85A32] text-[#F4F0E8] font-mono-tech text-[10px] font-bold">
                    {activeDest.altitude || 'Eastern Himalayas'}
                  </span>
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 text-[#F4F0E8]">
                  <div className="font-mono-tech text-[10px] text-[#C85A32]">
                    {activeDest.coordinates.label} · Best Season: {activeDest.best_time || 'Mar–Jun & Oct–Dec'}
                  </div>
                  <h3 className="font-serif-display text-2xl sm:text-3xl leading-tight mt-0.5">
                    {activeDest.name}
                  </h3>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-5 sm:p-6 space-y-4">
                <p className="text-xs sm:text-sm text-[#162620]/85 leading-relaxed font-light">
                  {activeDest.overview}
                </p>

                {/* Key Landmarks & Checkpoints */}
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#162620] font-bold block mb-2">
                    Key Landmarks &amp; Checkpoints:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDest.attractions.slice(0, 6).map((attr) => (
                      <span
                        key={attr}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF8F3] text-[#162620] text-[11px] font-medium"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Linked Tour Packages for this Destination */}
                <div className="pt-3 border-t border-[#162620]/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#162620] font-bold">
                      Linked Tour Packages ({linkedPackages.length}):
                    </span>
                    <Link
                      to="/packages"
                      className="font-mono-tech text-[10px] text-[#C85A32] font-bold hover:underline min-h-[44px] px-2 flex items-center"
                    >
                      View All 16 →
                    </Link>
                  </div>

                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {linkedPackages.map((pkg) => (
                      <div
                        key={pkg.slug}
                        className="p-3.5 rounded-2xl bg-[#FAF8F3] hover:bg-[#EFE9DC] border border-[#162620]/25 space-y-2 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <Link to={`/packages/${pkg.slug}`} className="min-w-0 flex-1 group">
                            <div className="text-xs sm:text-[13px] font-bold text-[#162620] group-hover:text-[#162620] transition-colors leading-snug">
                              {pkg.name}
                            </div>
                          </Link>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#162620] text-[#F4F0E8] font-mono-tech text-[10px] font-bold shrink-0">
                            {pkg.duration}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#162620]/10">
                          <span className="text-[10.5px] font-mono-tech text-[#162620]/75 truncate">
                            {pkg.days.length - 1} Nights Stay · Bespoke Circuit
                          </span>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                openQuickEnquiry({
                                  type: 'package',
                                  title: pkg.name,
                                  subtitle: `${pkg.duration} · ${pkg.days.length - 1} Nights Stay`,
                                  priceLabel: 'Bespoke Tour Quotation',
                                  defaultDestination: activeDest.name
                                })
                              }
                              aria-label={`Enquire about package ${pkg.name}`}
                              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#C85A32] text-[#F4F0E8] hover:bg-[#B04C27] font-mono-tech text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" /> Enquire
                            </button>

                            <a
                              href={buildWhatsAppUrl(
                                `Hello MyTravelExpert! I am interested in ${pkg.name} for ${activeDest.name}. Please share itinerary details and departure dates.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`WhatsApp enquiry for ${pkg.name}`}
                              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#25D366] text-white hover:brightness-110 flex items-center justify-center transition cursor-pointer"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                            </a>

                            <Link
                              to={`/packages/${pkg.slug}`}
                              aria-label={`View full details of ${pkg.name}`}
                              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#162620] text-[#F4F0E8] hover:bg-[#162620] flex items-center justify-center transition"
                              title="View Package Itinerary"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Primary Destination Action Workflow */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      openQuickEnquiry({
                        type: 'destination',
                        title: activeDest.name,
                        subtitle: `${activeDest.state_region} · ${activeDest.altitude || 'Himalayan Hub'}`,
                        priceLabel: 'Bespoke Hub Itinerary',
                        defaultDestination: activeDest.name
                      })
                    }
                    className="cc-btn-vermilion min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" /> Enquire This Hub
                  </button>

                  <Link
                    to={`/destinations/${activeDest.slug}`}
                    className="cc-btn-cedar min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    <span>Full Hub Guide</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* WhatsApp Quick Desk Link */}
                <div className="pt-2 text-center">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello MyTravelExpert! I am planning a journey to ${activeDest.name} (${activeDest.state_region}). Please share season advisories and custom quote.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#162620] hover:text-[#C85A32] font-mono-tech transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>Or chat instantly with our Bagdogra Ground Desk on WhatsApp →</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
