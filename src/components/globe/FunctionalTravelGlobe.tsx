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
  MapPin,
  Sparkles,
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  MessageSquare,
  Plane,
  Mountain,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  DESTINATIONS,
  TourPackage,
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
  TRAVEL_ARCS,
  GlobeDestinationMarker,
  latLonToVector3,
  create3DCurve,
  getLinkedPackages
} from './globeData';
import { AtlasElevationHorizon } from './AtlasElevationHorizon';
import './livingAtlas.css';

const GLOBE_RADIUS = 85;

// Pre-calculated destination positions for 60fps screen-projected HTML markers
const MARKER_VECTORS = GLOBE_DESTINATIONS.map((d) =>
  latLonToVector3(d.lat, d.lon, GLOBE_RADIUS)
);
const tempVecA = new Vector3();
const tempVecB = new Vector3();

const REGION_ATMOSPHERE: Record<string, string> = {
  Sikkim: 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(164, 198, 214, 0.16), rgba(184, 139, 74, 0.06) 48%, transparent 74%)',
  Bhutan: 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(200, 90, 50, 0.18), rgba(184, 139, 74, 0.08) 48%, transparent 74%)',
  'West Bengal': 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(184, 139, 74, 0.18), rgba(22, 38, 32, 0.14) 48%, transparent 74%)',
  Assam: 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(92, 148, 110, 0.18), rgba(184, 139, 74, 0.06) 48%, transparent 74%)',
  Meghalaya: 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(120, 168, 178, 0.18), rgba(184, 139, 74, 0.06) 48%, transparent 74%)',
  'Arunachal Pradesh': 'radial-gradient(ellipse 68% 58% at 32% 48%, rgba(214, 152, 82, 0.18), rgba(200, 90, 50, 0.07) 48%, transparent 74%)'
};

export interface FunctionalTravelGlobeProps {
  initialSlug?: string;
  onDestinationChange?: (slug: string) => void;
  className?: string;
}

export const FunctionalTravelGlobe: React.FC<FunctionalTravelGlobeProps> = ({
  initialSlug = 'gangtok-nathula-lachung-lachen-pelling-zuluk',
  onDestinationChange,
  className = ''
}) => {
  const [activeSlug, setActiveSlug] = useState<string>(initialSlug);
  const [regionFilter, setRegionFilter] = useState<'All' | 'Sikkim' | 'Bengal & Hills' | 'Bhutan' | 'Northeast'>('All');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [hoveredMarker, setHoveredMarker] = useState<GlobeDestinationMarker | null>(null);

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

  const isPointerDownRef = useRef<boolean>(false);
  const previousPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetQuaternionRef = useRef<Quaternion | null>(null);
  const targetCameraZRef = useRef<number>(200);
  const slerpProgressRef = useRef<number>(1);
  const touchPinchDistRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);
  const activeSlugRef = useRef<string>(activeSlug);
  const isRotatingRef = useRef<boolean>(isRotating);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
  }, [activeSlug]);

  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  const handleSelectDestination = useCallback(
    (slug: string) => {
      triggerTactileFeedback('click');
      setActiveSlug(slug);
      onDestinationChange?.(slug);

      const marker = GLOBE_DESTINATIONS.find((d) => d.slug === slug);
      if (marker && globeGroupRef.current) {
        const destVec = latLonToVector3(marker.lat, marker.lon, GLOBE_RADIUS).normalize();
        const targetQuat = new Quaternion().setFromUnitVectors(
          destVec,
          new Vector3(0, 0.14, 0.99).normalize()
        );
        targetQuaternionRef.current = targetQuat;
        slerpProgressRef.current = 0;
      }
    },
    [onDestinationChange]
  );

  const activeDest = useMemo(() => {
    return (
      DESTINATIONS.find((d) => d.slug === activeSlug) ||
      DESTINATIONS.find((d) => d.slug.includes(activeSlug)) ||
      DESTINATIONS[1] ||
      DESTINATIONS[0]
    );
  }, [activeSlug]);

  const activeMarker = useMemo(() => {
    return GLOBE_DESTINATIONS.find((m) => m.slug === activeDest.slug) || GLOBE_DESTINATIONS[1];
  }, [activeDest.slug]);

  const activeIndex = useMemo(() => {
    return DESTINATIONS.findIndex((d) => d.slug === activeDest.slug);
  }, [activeDest]);

  const linkedPackages: TourPackage[] = useMemo(() => {
    return getLinkedPackages(activeDest.slug);
  }, [activeDest.slug]);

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

  const stepDestination = useCallback(
    (delta: number) => {
      const list = visibleDestinations.length > 0 ? visibleDestinations : DESTINATIONS;
      const currIdx = Math.max(0, list.findIndex((d) => d.slug === activeDest.slug));
      const nextIdx = (currIdx + delta + list.length) % list.length;
      handleSelectDestination(list[nextIdx].slug);
    },
    [visibleDestinations, activeDest.slug, handleSelectDestination]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      const prefersReduced = mediaQuery.matches;
      reducedMotionRef.current = prefersReduced;
      if (prefersReduced) setIsRotating(false);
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

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = mountRef.current;
    if (!canvas || !container) return;

    const scene = new Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;

    const camera = new PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 200);
    cameraRef.current = camera;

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

    const rawGetContext = canvas.getContext.bind(canvas);
    (canvas as any).getContext = function (contextId: string, options?: any) {
      const gl = rawGetContext(contextId as any, options);
      if (gl && typeof (gl as any).texImage3D === 'function') {
        const rawTexImage3D = (gl as any).texImage3D.bind(gl);
        (gl as any).texImage3D = function (...args: any[]) {
          const isFlipY = (gl as any).getParameter?.(0x9240);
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

    const isMobileScreen = typeof window !== 'undefined' && window.innerWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileScreen ? 1.0 : 1.5));
    renderer.setSize(width, height);
    rendererRef.current = renderer;

    // Warm Golden-Hour Solar Lighting + Cool Himalayan Rim Scatter
    const ambientLight = new AmbientLight(0xdbeafe, 1.12);
    scene.add(ambientLight);

    const sunLight = new DirectionalLight(0xfff1dc, 2.4);
    sunLight.position.set(185, 105, 200);
    scene.add(sunLight);

    const rimFillLight = new PointLight(0xb88b4a, 1.35, 420);
    rimFillLight.position.set(-120, -60, 140);
    scene.add(rimFillLight);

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
      color: 0xe9d7b7,
      size: 1.05,
      transparent: true,
      opacity: 0.55
    });
    const starField = new Points(starGeom, starMat);
    scene.add(starField);

    const globeGroup = new Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    const initialFocusVec = latLonToVector3(27.2, 88.5, GLOBE_RADIUS).normalize();
    const initQuat = new Quaternion().setFromUnitVectors(
      initialFocusVec,
      new Vector3(0, 0.14, 0.99).normalize()
    );
    globeGroup.quaternion.copy(initQuat);

    const earthTexture = createRealisticEarthTexture();
    const earthGeometry = new SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMaterial = new MeshPhongMaterial({
      map: earthTexture,
      specular: new Color('#2c3e50'),
      shininess: 14
    });
    const earthMesh = new Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    loadGoogleEarthSatelliteTextures((satMap, bumpMap) => {
      earthMaterial.map = satMap;
      if (bumpMap) {
        earthMaterial.bumpMap = bumpMap;
        earthMaterial.bumpScale = 1.9;
      }
      earthMaterial.needsUpdate = true;
    });

    const cloudTexture = createAtmosphericCloudTexture();
    const cloudGeometry = new SphereGeometry(GLOBE_RADIUS * 1.012, 48, 48);
    const cloudMaterial = new MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: NormalBlending
    });
    const cloudsMesh = new Mesh(cloudGeometry, cloudMaterial);
    globeGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // Delicate Rayleigh + Golden-Brass Atmospheric Limb Scattering
    const atmosphereGeometry = new SphereGeometry(GLOBE_RADIUS * 1.028, 64, 64);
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
          float rim = 1.0 - max(0.0, abs(dot(normal, viewDir)));
          float glow = pow(rim, 3.8) * 0.42;
          vec3 atmosphereColor = mix(vec3(0.45, 0.72, 0.96), vec3(0.84, 0.68, 0.42), rim * 0.45);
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

      const curveGeom = new BufferGeometry().setFromPoints(curvePoints);
      const curveMat = new LineBasicMaterial({
        color: new Color(arc.color),
        transparent: true,
        opacity: 0.52,
        linewidth: 1.5
      });
      const line = new Line(curveGeom, curveMat);
      arcsGroup.add(line);

      const pulseGeom = new SphereGeometry(1.3, 12, 12);
      const pulseMat = new MeshBasicMaterial({
        color: new Color('#E9D7B7'),
        transparent: true,
        opacity: 0.95
      });
      const pulseMesh = new Mesh(pulseGeom, pulseMat);
      arcsGroup.add(pulseMesh);

      cometPulses.push({
        mesh: pulseMesh,
        curvePoints,
        speed: 0.0032 + (i % 3) * 0.001,
        offset: (i * 0.18) % 1
      });
    });
    cometPulsesRef.current = cometPulses;

    const markersGroup = new Group();
    globeGroup.add(markersGroup);
    const markerMeshes: { mesh: Mesh; marker: GlobeDestinationMarker }[] = [];
    const pulseRings: Mesh[] = [];

    GLOBE_DESTINATIONS.forEach((dest) => {
      const markerPos = latLonToVector3(dest.lat, dest.lon, GLOBE_RADIUS);
      const normal = markerPos.clone().normalize();

      const ringGeom = new RingGeometry(1.9, 3.5, 24);
      const ringMat = new MeshBasicMaterial({
        color: new Color('#B88B4A'),
        side: DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new Mesh(ringGeom, ringMat);
      ringMesh.position.copy(markerPos.clone().multiplyScalar(1.002));
      ringMesh.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), normal);
      markersGroup.add(ringMesh);

      const stalkHeight = 5.6;
      const stalkGeom = new CylinderGeometry(0.45, 0.45, stalkHeight, 8);
      const stalkMat = new MeshStandardMaterial({
        color: new Color(dest.color),
        emissive: new Color(dest.color),
        emissiveIntensity: 0.75,
        roughness: 0.25
      });
      const stalkMesh = new Mesh(stalkGeom, stalkMat);
      const stalkCenter = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight / 2));
      stalkMesh.position.copy(stalkCenter);
      stalkMesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), normal);
      markersGroup.add(stalkMesh);

      const headGeom = new SphereGeometry(2.8, 16, 16);
      const headMat = new MeshStandardMaterial({
        color: new Color(dest.color),
        emissive: new Color(dest.color),
        emissiveIntensity: 1.0,
        roughness: 0.15
      });
      const headMesh = new Mesh(headGeom, headMat);
      const headPos = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight + 1.4));
      headMesh.position.copy(headPos);

      const coreGeom = new SphereGeometry(1.3, 12, 12);
      const coreMat = new MeshBasicMaterial({ color: 0xfaf8f3 });
      const coreMesh = new Mesh(coreGeom, coreMat);
      headMesh.add(coreMesh);
      markersGroup.add(headMesh);

      const hitGeom = new SphereGeometry(14.0, 12, 12);
      const hitMat = new MeshBasicMaterial({ visible: false });
      const hitMesh = new Mesh(hitGeom, hitMat);
      hitMesh.position.copy(headPos);
      markersGroup.add(hitMesh);

      markerMeshes.push({ mesh: hitMesh, marker: dest });

      const pulseGeom = new RingGeometry(3.6, 5.8, 32);
      const pulseMat = new MeshBasicMaterial({
        color: new Color('#C85A32'),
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

    const ixbPos = latLonToVector3(BAGDOGRA_GATEWAY.lat, BAGDOGRA_GATEWAY.lon, GLOBE_RADIUS);
    const ixbNormal = ixbPos.clone().normalize();
    const ixbGeom = new OctahedronGeometry(2.4, 0);
    const ixbMat = new MeshStandardMaterial({
      color: new Color('#E9D7B7'),
      emissive: new Color('#B88B4A'),
      emissiveIntensity: 1.0,
      roughness: 0.1
    });
    const ixbMesh = new Mesh(ixbGeom, ixbMat);
    ixbMesh.position.copy(ixbPos.clone().add(ixbNormal.clone().multiplyScalar(4.8)));
    markersGroup.add(ixbMesh);

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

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

      if (cloudsMeshRef.current && !reducedMotionRef.current) {
        cloudsMeshRef.current.rotation.y += 0.0004;
      }

      if (cameraRef.current) {
        const diffZ = targetCameraZRef.current - cameraRef.current.position.z;
        if (Math.abs(diffZ) > 0.05) {
          cameraRef.current.position.z += reducedMotionRef.current ? diffZ : diffZ * 0.14;
        }
      }

      if (targetQuaternionRef.current && globeGroupRef.current) {
        slerpProgressRef.current = Math.min(1, slerpProgressRef.current + delta * 2.6);
        globeGroupRef.current.quaternion.slerp(targetQuaternionRef.current, 0.11);
        if (slerpProgressRef.current >= 0.99) {
          targetQuaternionRef.current = null;
        }
      } else if (isRotatingRef.current && !isPointerDownRef.current && !reducedMotionRef.current && globeGroupRef.current) {
        globeGroupRef.current.rotation.y += 0.00055;
      } else if (globeGroupRef.current) {
        globeGroupRef.current.rotation.y += pointerVelocityRef.current.x;
        globeGroupRef.current.rotation.x += pointerVelocityRef.current.y;
        pointerVelocityRef.current.x *= 0.91;
        pointerVelocityRef.current.y *= 0.91;
      }

      cometPulsesRef.current.forEach((comet) => {
        const t = (elapsed * comet.speed * 40 + comet.offset) % 1;
        const pts = comet.curvePoints;
        const idx = Math.floor(t * (pts.length - 1));
        const nextIdx = Math.min(pts.length - 1, idx + 1);
        const subT = t * (pts.length - 1) - idx;
        comet.mesh.position.lerpVectors(pts[idx], pts[nextIdx], subT);
      });

      pulseRingsRef.current.forEach((ring) => {
        const isCurrentActive = ring.userData.slug === activeSlugRef.current;
        if (isCurrentActive) {
          const wave = reducedMotionRef.current ? 0.25 : (Math.sin(elapsed * 3.2) + 1) / 2;
          const scale = 1.0 + wave * 0.95;
          ring.scale.set(scale, scale, 1);
          (ring.material as MeshBasicMaterial).opacity = (1 - wave) * 0.85;
        } else {
          (ring.material as MeshBasicMaterial).opacity = 0;
        }
      });

      if (mountRef.current && cameraRef.current && globeGroupRef.current) {
        const w = mountRef.current.clientWidth;
        const h = mountRef.current.clientHeight;
        const cam = cameraRef.current;
        const quat = globeGroupRef.current.quaternion;

        MARKER_VECTORS.forEach((mVec, idx) => {
          const el = pinOverlayRefs.current[idx];
          if (!el) return;

          const worldPos = tempVecA.copy(mVec).multiplyScalar(1.08).applyQuaternion(quat);
          const isFacing = worldPos.z > 8;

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

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isVisible = entry ? entry.isIntersecting : true;
        isSuspended = !isVisible;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (!isSuspended) startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };
    const handleContextRestored = () => startLoop();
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
            mesh.geometry?.dispose();
            if (mesh.material) {
              if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
              else mesh.material.dispose();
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

  const handlePointerDown = (e: React.PointerEvent) => {
    isPointerDownRef.current = true;
    targetQuaternionRef.current = null;
    previousPointerPosRef.current = { x: e.clientX, y: e.clientY };
    pointerVelocityRef.current = { x: 0, y: 0 };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const container = mountRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    if (isPointerDownRef.current && globeGroupRef.current) {
      const deltaX = (e.clientX - previousPointerPosRef.current.x) * 0.005;
      const deltaY = (e.clientY - previousPointerPosRef.current.y) * 0.005;
      previousPointerPosRef.current = { x: e.clientX, y: e.clientY };

      pointerVelocityRef.current = { x: deltaX * 0.32, y: deltaY * 0.32 };

      const rotY = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), deltaX);
      const rotX = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), deltaY);
      globeGroupRef.current.quaternion.premultiply(rotY);
      globeGroupRef.current.quaternion.premultiply(rotX);
      return;
    }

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
        container.style.cursor = 'pointer';
        return;
      }
    }

    setHoveredMarker(null);
    container.style.cursor = isPointerDownRef.current ? 'grabbing' : 'grab';
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isPointerDownRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchPinchDistRef.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && cameraRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (touchPinchDistRef.current > 0) {
        const delta = touchPinchDistRef.current - dist;
        const nextZ = Math.max(145, Math.min(280, cameraRef.current.position.z + delta * 0.45));
        cameraRef.current.position.z = nextZ;
        setZoomLevel(+(200 / nextZ).toFixed(2));
      }
      touchPinchDistRef.current = dist;
    }
  };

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

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const nextZ = Math.max(145, Math.min(280, targetCameraZRef.current + e.deltaY * 0.15));
    targetCameraZRef.current = nextZ;
    setZoomLevel(+(200 / nextZ).toFixed(2));
  };

  const handleResetView = () => {
    handleSelectDestination('gangtok-nathula-lachung-lachen-pelling-zuluk');
    targetCameraZRef.current = 200;
    setZoomLevel(1);
  };

  const handleZoomIn = () => {
    const nextZ = Math.max(145, targetCameraZRef.current - 22);
    targetCameraZRef.current = nextZ;
    setZoomLevel(+(200 / nextZ).toFixed(2));
  };

  const handleZoomOut = () => {
    const nextZ = Math.min(280, targetCameraZRef.current + 22);
    targetCameraZRef.current = nextZ;
    setZoomLevel(+(200 / nextZ).toFixed(2));
  };

  const atmosphereGradient =
    REGION_ATMOSPHERE[activeDest.state_region] || REGION_ATMOSPHERE['Sikkim'];

  return (
    <section
      id="himalayas-interactive-map"
      data-testid="himalayan-map"
      className={`la-stage py-12 sm:py-18 rounded-3xl border border-[#B88B4A]/28 ${className}`}
    >
      {/* Dynamic Atmospheric Scattering Backdrop */}
      <div
        aria-hidden="true"
        className="la-atmosphere-glow"
        style={{ background: atmosphereGradient }}
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Living Atlas Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#FAF8F3]/14">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#162620] border border-[#B88B4A]/40 text-[#E9D7B7] font-mono-tech text-[11px] uppercase tracking-[0.2em] mb-2.5">
              <GlobeIcon className="w-3.5 h-3.5 text-[#C85A32]" />
              <span>Living Himalayan Atlas · 15 Verified Territories</span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#FAF8F3] leading-[0.98] tracking-tight">
              Orbital Corridor &amp; <em className="italic text-[#E9D7B7]">Territory Explorer</em>
            </h2>
            <p className="text-sm text-[#FAF8F3]/76 mt-2 max-w-2xl font-light">
              Drag, zoom, or step through all 15 Eastern Himalayan and Northeast destinations converging on Bagdogra (IXB).
            </p>
          </div>

          {/* Region Filter Tabs & Orbit Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Sikkim', 'Bengal & Hills', 'Bhutan', 'Northeast'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  triggerTactileFeedback('snap');
                  setRegionFilter(tab);
                }}
                className={`cc-tactile-press min-h-[42px] px-3.5 py-2 rounded-full font-mono-tech text-[11px] uppercase tracking-wider transition cursor-pointer ${
                  regionFilter === tab
                    ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-md'
                    : 'bg-[#121C18] text-[#FAF8F3]/80 hover:border-[#B88B4A] border border-[#FAF8F3]/14'
                }`}
              >
                {tab === 'All' ? 'All 15 Hubs' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Main 12-Column Interactive Cinema Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch mt-7">
          {/* Left 7 Cols: Clean 3D Living Globe Stage + Territory Index */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="la-reticle rounded-3xl bg-[#04080B] border border-[#B88B4A]/32 p-3 sm:p-4 shadow-[0_32px_90px_rgba(0,0,0,0.72)]">
              {/* Top Minimal Telemetry Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-[#FAF8F3]/10">
                <div className="flex items-center gap-2 font-mono-tech text-[11px]">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#C85A32]" aria-hidden="true" />
                  <span className="text-[#E9D7B7] font-semibold uppercase tracking-wider">
                    {activeMarker.shortName}
                  </span>
                  <span className="text-[#FAF8F3]/40">·</span>
                  <span className="text-[#FAF8F3]/75 hidden sm:inline">{activeDest.coordinates.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepDestination(-1)}
                    aria-label="Previous destination on globe"
                    className="min-h-[38px] min-w-[38px] rounded-full bg-[#121C18] hover:bg-[#162620] border border-[#FAF8F3]/14 text-[#FAF8F3] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepDestination(1)}
                    aria-label="Next destination on globe"
                    className="min-h-[38px] min-w-[38px] rounded-full bg-[#121C18] hover:bg-[#162620] border border-[#FAF8F3]/14 text-[#FAF8F3] flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomIn}
                    aria-label="Zoom In 3D Globe"
                    className="min-h-[38px] min-w-[38px] rounded-full bg-[#121C18] hover:bg-[#162620] border border-[#FAF8F3]/14 text-[#FAF8F3] flex items-center justify-center transition cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleZoomOut}
                    aria-label="Zoom Out 3D Globe"
                    className="min-h-[38px] min-w-[38px] rounded-full bg-[#121C18] hover:bg-[#162620] border border-[#FAF8F3]/14 text-[#FAF8F3] flex items-center justify-center transition cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRotating((r) => !r)}
                    aria-label={isRotating ? 'Pause globe auto-rotation' : 'Resume globe auto-rotation'}
                    className="min-h-[38px] px-3 rounded-full bg-[#121C18] hover:bg-[#162620] border border-[#FAF8F3]/14 text-[#E9D7B7] font-mono-tech text-[10px] uppercase inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {isRotating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span className="hidden sm:inline">{isRotating ? 'Pause' : 'Orbit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset globe to Eastern Himalayas view"
                    className="min-h-[38px] min-w-[38px] rounded-full bg-[#121C18] hover:bg-[#C85A32] border border-[#FAF8F3]/14 text-[#FAF8F3] flex items-center justify-center transition cursor-pointer"
                    title="Reset View"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Clean Uncluttered 3D WebGL Globe Canvas */}
              <div
                ref={mountRef}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    stepDestination(1);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    stepDestination(-1);
                  }
                }}
                className="relative aspect-[4/3] sm:aspect-[760/500] w-full rounded-2xl bg-[#02060B] overflow-hidden select-none cursor-grab active:cursor-grabbing touch-none flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#B88B4A]"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onClick={handleClick}
                onWheel={handleWheel}
                role="region"
                aria-label="Interactive 3D Earth globe showing Himalayan destinations. Use left and right arrow keys to cycle hubs."
              >
                {webglSupported ? (
                  <canvas ref={canvasRef} className="w-full h-full block" />
                ) : (
                  <div className="p-8 text-center space-y-3">
                    <GlobeIcon className="w-14 h-14 text-[#B88B4A] mx-auto opacity-75" />
                    <h3 className="font-serif-display text-2xl text-[#FAF8F3]">
                      Eastern Himalayas Orbital Atlas
                    </h3>
                    <p className="text-sm text-[#FAF8F3]/75 max-w-md mx-auto">
                      WebGL acceleration is unavailable on this display. Select any of the 15 Himalayan territories below to explore routes and elevation profiles.
                    </p>
                  </div>
                )}

                {/* Screen-Projected Living Pins */}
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
                          aria-label={`Explore ${dest.name}`}
                          className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md shadow-xl transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold ring-2 ring-[#E9D7B7]/80 scale-110 z-30'
                              : isHovered
                              ? 'bg-[#E9D7B7] text-[#080C0E] font-semibold scale-105 z-20'
                              : 'bg-[#080C0E]/88 hover:bg-[#162620] text-[#FAF8F3] border border-[#B88B4A]/45 text-[10.5px]'
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: isSelected ? '#FAF8F3' : '#B88B4A' }}
                          />
                          <span className="font-mono-tech whitespace-nowrap text-[10.5px]">
                            {dest.shortName}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Subtle Desktop Hover Preview Card */}
                {hoveredMarker && hoveredMarker.slug !== activeDest.slug && (
                  <div className="hidden sm:flex items-center gap-3 absolute top-3.5 right-3.5 z-30 p-2.5 pr-4 rounded-2xl bg-[#080C0E]/92 backdrop-blur-md border border-[#B88B4A]/45 shadow-2xl pointer-events-none max-w-[260px]">
                    <img
                      src={hoveredMarker.image}
                      alt={hoveredMarker.shortName}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[#FAF8F3]/15"
                    />
                    <div className="min-w-0">
                      <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#B88B4A] block truncate">
                        {hoveredMarker.altitude}
                      </span>
                      <span className="font-serif-display text-base text-[#FAF8F3] leading-tight block truncate">
                        {hoveredMarker.shortName}
                      </span>
                    </div>
                  </div>
                )}

                {/* Minimal Bottom Legend */}
                <div className="absolute bottom-3 left-3 right-3 px-3.5 py-2 rounded-xl bg-[#080C0E]/84 backdrop-blur-md border border-[#FAF8F3]/12 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FAF8F3]/75 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 text-[#E9D7B7]">
                    <Plane className="w-3.5 h-3.5 text-[#B88B4A]" />
                    <span>IXB Gateways · Drag / Pinch / Arrow Keys · {zoomLevel}x</span>
                  </span>
                  <span className="text-[#FAF8F3]/50">
                    Illustrative orbital projection · Verified coordinates
                  </span>
                </div>
              </div>
            </div>

            {/* Orbital-to-Summit Elevation Horizon & Native-Touch Mobile Story Rail */}
            <AtlasElevationHorizon
              activeDest={activeDest}
              visibleDestinations={visibleDestinations}
              onSelect={handleSelectDestination}
            />

            {/* 15-Territory Architectural Quick-Select Matrix (Desktop & Tablet) */}
            <div className="hidden md:block rounded-2xl bg-[#0E1318] border border-[#FAF8F3]/12 p-4">
              <div className="flex items-center justify-between mb-3 font-mono-tech text-[10px] uppercase tracking-[0.18em]">
                <span className="text-[#B88B4A]">
                  {visibleDestinations.length} {regionFilter === 'All' ? 'Himalayan Territories' : `${regionFilter} Territories`}
                </span>
                <span className="text-[#FAF8F3]/55">
                  #{String(activeIndex + 1).padStart(2, '0')} / {DESTINATIONS.length}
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
                      className={`cc-tactile-press min-h-[42px] px-3 py-2 rounded-xl text-left font-mono-tech text-[11px] flex items-center justify-between gap-1.5 transition cursor-pointer ${
                        isSelected
                          ? 'bg-[#C85A32] text-[#FAF8F3] font-semibold shadow-md'
                          : 'bg-[#121C18] text-[#FAF8F3]/80 hover:border-[#B88B4A]/50 border border-[#FAF8F3]/10'
                      }`}
                    >
                      <span className="truncate">
                        {String(globalIdx + 1).padStart(2, '0')}. {dest.name.split('–')[0].split('-')[0].trim()}
                      </span>
                      <span className="text-[9.5px] opacity-80 shrink-0">
                        {dest.package_count > 0 ? `${dest.package_count}P` : 'Hub'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Editorial Destination Dossier & Linked Circuits */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="rounded-3xl bg-[#F4F0E8] text-[#162620] border border-[#B88B4A]/45 shadow-[0_28px_80px_rgba(0,0,0,0.55)] overflow-hidden flex-1 flex flex-col justify-between">
              <div>
                {/* Full-Bleed Photographic Header */}
                <div className="relative h-56 sm:h-64 overflow-hidden bg-[#080C0E]">
                  <img
                    key={activeDest.image}
                    src={activeDest.image}
                    alt={activeDest.name}
                    className="la-photo-fade w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080C0E]/94 via-[#080C0E]/32 to-transparent" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#080C0E]/80 backdrop-blur-md text-[#FAF8F3] font-mono-tech text-[10px] uppercase tracking-wider border border-[#B88B4A]/40">
                      {activeDest.country} · {activeDest.state_region}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#C85A32] text-[#FAF8F3] font-mono-tech text-[10px] font-semibold inline-flex items-center gap-1">
                      <Mountain className="w-3 h-3" />
                      {activeDest.altitude || 'Eastern Himalayas'}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-5 right-5 text-[#FAF8F3]">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#E9D7B7]">
                      {activeDest.coordinates.label} · {activeDest.best_time || 'Mar–Jun & Oct–Dec'}
                    </div>
                    <h3 className="font-serif-display text-2xl sm:text-3xl font-light leading-tight mt-0.5">
                      {activeDest.name}
                    </h3>
                  </div>
                </div>

                {/* Editorial Summary & Landmarks */}
                <div className="p-5 sm:p-6 space-y-4">
                  <p className="text-sm text-[#4E5A55] leading-relaxed font-light">
                    {activeDest.overview}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {activeDest.attractions.slice(0, 5).map((attr) => (
                      <span
                        key={attr}
                        className="px-2.5 py-1 rounded-lg bg-[#FAF8F3] border border-[#162620]/12 text-[#162620] text-[11px] font-medium"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>

                  {/* Linked Tour Packages */}
                  <div className="pt-3 border-t border-[#162620]/14">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#162620] font-bold">
                        Linked Expedition Circuits ({linkedPackages.length})
                      </span>
                      <Link
                        to="/packages"
                        className="font-mono-tech text-[10px] text-[#C85A32] font-bold hover:underline"
                      >
                        View All 16 →
                      </Link>
                    </div>

                    <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                      {linkedPackages.length > 0 ? (
                        linkedPackages.map((pkg) => (
                          <div
                            key={pkg.slug}
                            className="p-3.5 rounded-2xl bg-[#FAF8F3] hover:bg-white border border-[#162620]/14 space-y-2 transition"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <Link to={`/packages/${pkg.slug}`} className="min-w-0 flex-1 group">
                                <div className="text-xs sm:text-[13px] font-semibold text-[#162620] group-hover:text-[#C85A32] transition-colors leading-snug">
                                  {pkg.name}
                                </div>
                              </Link>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#162620] text-[#FAF8F3] font-mono-tech text-[10px] font-semibold shrink-0">
                                {pkg.duration}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#162620]/10">
                              <span className="text-[10.5px] font-mono-tech text-[#4E5A55] truncate">
                                {pkg.days.length - 1} Nights · Bespoke Quotation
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
                                  className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#C85A32] text-[#FAF8F3] hover:bg-[#B04C27] font-mono-tech text-[10px] font-semibold uppercase transition flex items-center gap-1 cursor-pointer"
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
                                  className="min-h-[38px] min-w-[38px] rounded-lg bg-[#162620] text-[#E9D7B7] hover:bg-[#1E332B] flex items-center justify-center transition cursor-pointer"
                                  title="Chat on WhatsApp"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </a>

                                <Link
                                  to={`/packages/${pkg.slug}`}
                                  aria-label={`View full details of ${pkg.name}`}
                                  className="min-h-[38px] min-w-[38px] rounded-lg border border-[#162620]/20 text-[#162620] hover:border-[#B88B4A] flex items-center justify-center transition"
                                  title="View Package Itinerary"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#162620]/14 text-xs text-[#4E5A55]">
                          Custom overland itineraries for {activeDest.name} are coordinated directly by our Bagdogra desk.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Destination Action Footer */}
              <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-[#162620]/12 space-y-2.5 bg-[#FAF8F3]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                    className="cc-btn-vermilion min-h-[44px] py-2.5 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Enquire Hub
                  </button>

                  <Link
                    to={`/destinations/${activeDest.slug}`}
                    className="cc-btn-cedar min-h-[44px] py-2.5 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    <span>Territory Guide</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#B88B4A]" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono-tech">
                  <button
                    type="button"
                    onClick={() => {
                      triggerTactileFeedback('click');
                      window.dispatchEvent(
                        new CustomEvent('mte-open-concierge', {
                          detail: {
                            tab: 'chat',
                            prompt: `Tell me the best route, season, and permit rules for ${activeDest.name}`
                          }
                        })
                      );
                    }}
                    className="text-[#C85A32] hover:underline inline-flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Ask Aria AI about {activeMarker.shortName}</span>
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      `Hello MyTravelExpert! I am planning a journey to ${activeDest.name} (${activeDest.state_region}). Please share season advisories and custom quote.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#162620] hover:text-[#C85A32] inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3 text-[#B88B4A]" />
                    <span>WhatsApp Desk →</span>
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
