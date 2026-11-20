import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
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
const tempVecA = new THREE.Vector3();
const tempVecB = new THREE.Vector3();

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
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const markerMeshesRef = useRef<{ mesh: THREE.Mesh; marker: GlobeDestinationMarker }[]>([]);
  const pulseRingsRef = useRef<THREE.Mesh[]>([]);
  const cometPulsesRef = useRef<{ mesh: THREE.Mesh; curvePoints: THREE.Vector3[]; speed: number; offset: number }[]>([]);
  const cloudsMeshRef = useRef<THREE.Mesh | null>(null);

  // Interaction & Rotation physics refs
  const isPointerDownRef = useRef<boolean>(false);
  const previousPointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const targetQuaternionRef = useRef<THREE.Quaternion | null>(null);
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
      setActiveSlug(slug);
      onDestinationChange?.(slug);

      // Rotate globe to face this destination smoothly
      const marker = GLOBE_DESTINATIONS.find((d) => d.slug === slug);
      if (marker && globeGroupRef.current) {
        const destVec = latLonToVector3(marker.lat, marker.lon, GLOBE_RADIUS).normalize();
        // Target orientation places destVec facing +Z towards camera
        const targetQuat = new THREE.Quaternion().setFromUnitVectors(
          destVec,
          new THREE.Vector3(0, 0.15, 0.98).normalize()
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
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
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

    let renderer: THREE.WebGLRenderer;
    const origConsoleError = console.error;
    try {
      console.error = (...args: unknown[]) => {
        const msg = String(args[0] ?? '');
        if (msg.includes('THREE.WebGLRenderer')) return;
        origConsoleError.apply(console, args);
      };
      renderer = new THREE.WebGLRenderer({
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
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 1.15);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.35);
    sunLight.position.set(180, 100, 200);
    scene.add(sunLight);

    const rimFillLight = new THREE.PointLight(0x4da6ff, 1.2, 420);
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
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe2e8f0,
      size: 1.1,
      transparent: true,
      opacity: 0.65
    });
    const starField = new THREE.Points(starGeom, starMat);
    scene.add(starField);

    // 3. Globe Parent Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Orient initially to Eastern Himalayas (27.2°N, 88.5°E)
    const initialFocusVec = latLonToVector3(27.2, 88.5, GLOBE_RADIUS).normalize();
    const initQuat = new THREE.Quaternion().setFromUnitVectors(
      initialFocusVec,
      new THREE.Vector3(0, 0.15, 0.98).normalize()
    );
    globeGroup.quaternion.copy(initQuat);

    // 4. Google Earth Satellite Sphere
    const earthTexture = createRealisticEarthTexture();
    const earthGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
    const earthMaterial = new THREE.MeshPhongMaterial({
      map: earthTexture,
      specular: new THREE.Color('#224466'),
      shininess: 14
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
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
    const cloudGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.012, 48, 48);
    const cloudMaterial = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const cloudsMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
    globeGroup.add(cloudsMesh);
    cloudsMeshRef.current = cloudsMesh;

    // 6. Natural Earth Atmospheric Horizon Glow (Mild, thin, translucent horizon glow)
    const atmosphereGeometry = new THREE.SphereGeometry(GLOBE_RADIUS * 1.02, 64, 64);
    const atmosphereMaterial = new THREE.ShaderMaterial({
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
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // 7. 3D Flight & Corridor Arcs with Animated Comet Pulses
    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);
    const cometPulses: { mesh: THREE.Mesh; curvePoints: THREE.Vector3[]; speed: number; offset: number }[] = [];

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
      const curveGeom = new THREE.BufferGeometry().setFromPoints(curvePoints);
      const curveMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(arc.color),
        transparent: true,
        opacity: 0.55,
        linewidth: 1.5
      });
      const line = new THREE.Line(curveGeom, curveMat);
      arcsGroup.add(line);

      // Animated glowing pulse packet traveling along the curve
      const pulseGeom = new THREE.SphereGeometry(1.4, 12, 12);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(arc.color),
        transparent: true,
        opacity: 0.95
      });
      const pulseMesh = new THREE.Mesh(pulseGeom, pulseMat);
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
    const markersGroup = new THREE.Group();
    globeGroup.add(markersGroup);
    const markerMeshes: { mesh: THREE.Mesh; marker: GlobeDestinationMarker }[] = [];
    const pulseRings: THREE.Mesh[] = [];

    GLOBE_DESTINATIONS.forEach((dest) => {
      const markerPos = latLonToVector3(dest.lat, dest.lon, GLOBE_RADIUS);
      const normal = markerPos.clone().normalize();

      // Base ring on surface
      const ringGeom = new THREE.RingGeometry(2.0, 3.8, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(dest.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.position.copy(markerPos.clone().multiplyScalar(1.002));
      ringMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      markersGroup.add(ringMesh);

      // Vertical altitude pin stalk
      const stalkHeight = 6.0;
      const stalkGeom = new THREE.CylinderGeometry(0.5, 0.5, stalkHeight, 8);
      const stalkMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(dest.color),
        emissive: new THREE.Color(dest.color),
        emissiveIntensity: 0.8,
        roughness: 0.2
      });
      const stalkMesh = new THREE.Mesh(stalkGeom, stalkMat);
      const stalkCenter = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight / 2));
      stalkMesh.position.copy(stalkCenter);
      stalkMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      markersGroup.add(stalkMesh);

      // Top glowing gemstone beacon (Prominent, high-luminance)
      const headGeom = new THREE.SphereGeometry(3.0, 16, 16);
      const headMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(dest.color),
        emissive: new THREE.Color(dest.color),
        emissiveIntensity: 1.1,
        roughness: 0.15
      });
      const headMesh = new THREE.Mesh(headGeom, headMat);
      const headPos = markerPos.clone().add(normal.clone().multiplyScalar(stalkHeight + 1.5));
      headMesh.position.copy(headPos);

      // Inner high-luminance white core
      const coreGeom = new THREE.SphereGeometry(1.4, 12, 12);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      headMesh.add(coreMesh);
      markersGroup.add(headMesh);

      // Large hit-test mesh for frictionless clicking/hovering
      const hitGeom = new THREE.SphereGeometry(14.0, 12, 12);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeom, hitMat);
      hitMesh.position.copy(headPos);
      markersGroup.add(hitMesh);

      markerMeshes.push({ mesh: hitMesh, marker: dest });

      // Pulsating reticle for active selection
      const pulseGeom = new THREE.RingGeometry(3.6, 6.0, 32);
      const pulseMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FF704F'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      });
      const pulseMesh = new THREE.Mesh(pulseGeom, pulseMat);
      pulseMesh.position.copy(markerPos.clone().multiplyScalar(1.004));
      pulseMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      pulseMesh.userData = { slug: dest.slug };
      markersGroup.add(pulseMesh);
      pulseRings.push(pulseMesh);
    });

    markerMeshesRef.current = markerMeshes;
    pulseRingsRef.current = pulseRings;

    // Also add Bagdogra Airport (IXB) Gateway Star
    const ixbPos = latLonToVector3(BAGDOGRA_GATEWAY.lat, BAGDOGRA_GATEWAY.lon, GLOBE_RADIUS);
    const ixbNormal = ixbPos.clone().normalize();
    const ixbGeom = new THREE.OctahedronGeometry(2.4, 0);
    const ixbMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(BAGDOGRA_GATEWAY.color),
      emissive: new THREE.Color(BAGDOGRA_GATEWAY.color),
      emissiveIntensity: 1.0,
      roughness: 0.1
    });
    const ixbMesh = new THREE.Mesh(ixbGeom, ixbMat);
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
    const clock = (THREE as any).Timer ? new (THREE as any).Timer() : new THREE.Clock();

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
      if ((clock as any).update) (clock as any).update();
      const delta = (clock as any).getDelta ? (clock as any).getDelta() : 0.016;
      const elapsed = (clock as any).getElapsedTime ? (clock as any).getElapsedTime() : performance.now() * 0.001;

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
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.85;
          (ring.material as THREE.MeshBasicMaterial).color.set('#FF704F');
        } else {
          (ring.material as THREE.MeshBasicMaterial).opacity = 0;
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
          if ((child as THREE.Mesh).isMesh || (child as THREE.Line).isLine) {
            const mesh = child as THREE.Mesh;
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
      const rotY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), deltaX);
      const rotX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), deltaY);
      globeGroupRef.current.quaternion.premultiply(rotY);
      globeGroupRef.current.quaternion.premultiply(rotX);
      return;
    }

    // Raycast for Hover Tooltips over 12 Destination Markers
    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitTargets = markerMeshesRef.current.map((m) => m.mesh);
    const intersects = raycaster.intersectObjects(hitTargets, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as THREE.Mesh;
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
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitTargets = markerMeshesRef.current.map((m) => m.mesh);
    const intersects = raycaster.intersectObjects(hitTargets, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as THREE.Mesh;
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
      className={`py-12 sm:py-20 bg-[#071922] text-[#FBF9F4] border-y border-[#00C4B4]/25 relative overflow-hidden ${className}`}
    >
      {/* Background ambient lighting gradients */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#00C4B4]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#D96B27]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Atlas Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#FBF9F4]/15">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#00A99D]/20 border border-[#00C4B4]/40 text-[#00C4B4] font-mono-tech text-[11px] uppercase tracking-[0.2em] mb-2.5">
              <GlobeIcon className="w-3.5 h-3.5" /> 3D Commercial Travel Globe · All 15 Himalayan Territories
            </div>
            <h2 className="font-serif-display text-4xl sm:text-6xl text-[#FBF9F4] leading-[0.95] tracking-tight">
              Interactive 3D Earth <span className="italic text-[#F5B82E]">Himalayan Gateway</span>
            </h2>
            <p className="text-sm text-[#FBF9F4]/80 mt-2 max-w-2xl font-light">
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
                    ? 'bg-[#00C4B4] text-[#071922] font-bold shadow-lg'
                    : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#00C4B4]/20 border border-[#00C4B4]/30'
                }`}
              >
                {tab === 'All' ? 'All 15 Hubs' : tab}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setIsRotating((r) => !r)}
              aria-label={isRotating ? 'Pause globe auto-rotation' : 'Resume globe auto-rotation'}
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#FBF9F4]/10 hover:bg-[#00C4B4]/30 text-[#FBF9F4] border border-[#00C4B4]/30 font-mono-tech text-xs uppercase flex items-center gap-1.5 transition cursor-pointer"
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 text-[#F5B82E]" /> : <Play className="w-3.5 h-3.5 text-[#00C4B4]" />}
              <span className="hidden sm:inline">{isRotating ? 'Pause Orbit' : 'Resume Orbit'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset globe to Eastern Himalayas view"
              className="min-h-[44px] px-3.5 py-2 rounded-full bg-[#FBF9F4]/10 hover:bg-[#D96B27] text-[#FBF9F4] border border-[#D96B27]/40 font-mono-tech text-xs uppercase flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Main 12-Column Layout: Left 7 Cols 3D Globe / Right 5 Cols Critical Destination Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mt-8">
          {/* Left 7 Columns: 3D Earth Globe Stage & Quick-Select Chips */}
          <div className="lg:col-span-7 bg-[#0B2129] rounded-3xl p-4 sm:p-6 shadow-2xl relative">
            {/* Top Toolbar Telemetry */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#FBF9F4]/15">
              <div className="flex items-center gap-2 font-mono-tech text-xs">
                <span className="px-3 py-1 rounded-md bg-[#00C4B4]/25 text-[#00C4B4] font-bold">
                  ACTIVE: {activeDest.name.split('–')[0].split('-')[0].trim()}
                </span>
                <span className="hidden sm:inline text-[#D96B27]">{activeDest.coordinates.label}</span>
              </div>

              {/* Globe Zoom Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom In 3D Globe"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#00C4B4] text-[#FBF9F4] flex items-center justify-center transition cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom Out 3D Globe"
                  className="min-h-[44px] min-w-[44px] rounded-lg bg-[#FBF9F4]/10 hover:bg-[#00C4B4] text-[#FBF9F4] flex items-center justify-center transition cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono-tech text-[11px] text-[#FBF9F4]/60 px-1">{zoomLevel}x</span>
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
                  <GlobeIcon className="w-16 h-16 text-[#00C4B4] mx-auto opacity-70 animate-pulse" />
                  <h3 className="font-serif-display text-2xl text-[#FBF9F4]">
                    Eastern Himalayas Geographic Gateway
                  </h3>
                  <p className="text-sm text-[#FBF9F4]/80 max-w-md mx-auto">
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
                            ? 'bg-[#D96B27] text-[#FBF9F4] font-bold ring-2 ring-[#FBF9F4]/70 scale-110 z-30'
                            : isHovered
                            ? 'bg-[#00C4B4] text-[#071922] font-bold ring-2 ring-[#00C4B4]/50 scale-105 z-20'
                            : 'bg-[#071922]/90 hover:bg-[#00C4B4] text-[#FBF9F4] hover:text-[#071922] border border-[#00C4B4]/40 text-[10.5px]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: isSelected ? '#FBF9F4' : dest.color }}
                        />
                        <span className="font-mono-tech whitespace-nowrap text-[10.5px]">
                          {dest.shortName}
                        </span>
                        <span
                          className={`text-[9px] font-mono-tech font-bold px-1.5 py-0.2 rounded-full ${
                            isSelected ? 'bg-black/25 text-[#FBF9F4]' : 'bg-[#FBF9F4]/15 text-[#FBF9F4]'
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
                  <div className="p-3.5 rounded-2xl bg-[#071922]/95 backdrop-blur-md border border-[#00C4B4]/40 shadow-2xl space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#00C4B4] animate-pulse shrink-0" />
                        <h4 className="font-serif-display text-base text-[#FBF9F4] leading-tight truncate">
                          {activeDest.name.split('–')[0].split('-')[0].trim()}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-[#D96B27] text-[#FBF9F4] text-[9.5px] font-mono-tech font-bold">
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

                    <div className="text-[10.5px] text-[#FBF9F4]/75 font-light leading-snug">
                      Click any holiday package below to explore or enquire directly:
                    </div>

                    {/* Direct Package List */}
                    <div className="space-y-1.5 max-h-[145px] overflow-y-auto pr-1">
                      {linkedPackages.length > 0 ? (
                        linkedPackages.map((pkg) => (
                          <div
                            key={pkg.slug}
                            className="p-2 rounded-xl bg-[#FBF9F4]/10 hover:bg-[#00C4B4]/20 border border-[#FBF9F4]/10 flex items-center justify-between gap-2 transition group"
                          >
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/packages/${pkg.slug}`}
                                className="text-xs font-bold text-[#FBF9F4] group-hover:text-[#00C4B4] transition block truncate"
                                title={pkg.name}
                              >
                                {pkg.name}
                              </Link>
                              <div className="text-[9.5px] font-mono-tech text-[#FBF9F4]/70">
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
                              className="px-2.5 py-1 rounded-lg bg-[#D96B27] hover:bg-[#bf5a1c] text-[#FBF9F4] text-[9.5px] font-mono-tech font-bold uppercase shrink-0 transition cursor-pointer"
                            >
                              Enquire
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="p-2 text-xs text-[#FBF9F4]/70 italic">
                          Bespoke tours available on request for this hub.
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPackageDrawer(true)}
                    className="px-3 py-1.5 rounded-xl bg-[#071922]/90 hover:bg-[#00C4B4] text-[#FBF9F4] hover:text-[#071922] backdrop-blur-md border border-[#00C4B4]/40 font-mono-tech text-[10.5px] flex items-center gap-1.5 shadow-xl transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F5B82E]" />
                    <span>View {linkedPackages.length} Tours for {activeDest.name.split('–')[0].split('-')[0].trim()}</span>
                  </button>
                )}
              </div>

              {/* Bottom Flight & Regional Corridor Legend */}
              <div className="absolute bottom-3 left-3 right-3 px-3 py-2 rounded-xl bg-[#071922]/90 backdrop-blur-md border border-[#FBF9F4]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[#FBF9F4]/85">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-[#F5B82E]">
                    <Plane className="w-3.5 h-3.5" /> Metro Feeder Arcs (DEL/CCU/BOM/BLR/GAU)
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#00C4B4]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00C4B4] inline-block" /> Sikkim, Bengal, Bhutan &amp; Northeast
                  </span>
                </div>
                <span className="text-[#D96B27]">Click any pin or drag globe</span>
              </div>
            </div>

            {/* All 15 Destination Quick-Select Chips (Connected to Region Filter Tabs) */}
            <div className="mt-5 pt-4 border-t border-[#FBF9F4]/15">
              <div className="flex items-center justify-between mb-2.5 font-mono-tech text-[10px] uppercase tracking-wider">
                <span className="text-[#00C4B4]">
                  SELECT ANY OF OUR {visibleDestinations.length} {regionFilter === 'All' ? 'HIMALAYAN TERRITORIES' : `${regionFilter.toUpperCase()} TERRITORIES`}
                </span>
                <span className="text-[#D96B27]">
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
                          ? 'bg-[#D96B27] text-[#FBF9F4] font-bold shadow-md scale-[1.02]'
                          : 'bg-[#FBF9F4]/10 text-[#FBF9F4]/80 hover:bg-[#00C4B4]/30 border border-[#FBF9F4]/10'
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
            <div className="rounded-3xl bg-[#FBF9F4] text-[#14211D] border-2 border-[#00C4B4]/40 shadow-2xl overflow-hidden">
              {/* Destination Cover Photograph & Badges */}
              <div className="relative h-52 sm:h-56 overflow-hidden bg-[#14211D]">
                <img
                  src={activeDest.image}
                  alt={activeDest.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F2922]/95 via-[#0F2922]/35 to-transparent" />

                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#0F2922]/85 text-[#FBF9F4] font-mono-tech text-[10px] uppercase tracking-wider border border-[#00C4B4]/40">
                    {activeDest.country} · {activeDest.state_region}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#D96B27] text-[#FBF9F4] font-mono-tech text-[10px] font-bold">
                    {activeDest.altitude || 'Eastern Himalayas'}
                  </span>
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 text-[#FBF9F4]">
                  <div className="font-mono-tech text-[10px] text-[#D96B27]">
                    {activeDest.coordinates.label} · Best Season: {activeDest.best_time || 'Mar–Jun & Oct–Dec'}
                  </div>
                  <h3 className="font-serif-display text-2xl sm:text-3xl leading-tight mt-0.5">
                    {activeDest.name}
                  </h3>
                </div>
              </div>

              {/* Body Content */}
              <div className="p-5 sm:p-6 space-y-4">
                <p className="text-xs sm:text-sm text-[#14211D]/85 leading-relaxed font-light">
                  {activeDest.overview}
                </p>

                {/* Key Landmarks & Checkpoints */}
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0D7A6F] font-bold block mb-2">
                    Key Landmarks &amp; Checkpoints:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDest.attractions.slice(0, 6).map((attr) => (
                      <span
                        key={attr}
                        className="px-2.5 py-1 rounded-lg bg-[#F3EFE6] text-[#14211D] text-[11px] font-medium"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Linked Tour Packages for this Destination */}
                <div className="pt-3 border-t border-[#0D7A6F]/20">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0D7A6F] font-bold">
                      Linked Tour Packages ({linkedPackages.length}):
                    </span>
                    <Link
                      to="/packages"
                      className="font-mono-tech text-[10px] text-[#D96B27] font-bold hover:underline min-h-[44px] px-2 flex items-center"
                    >
                      View All 16 →
                    </Link>
                  </div>

                  <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                    {linkedPackages.map((pkg) => (
                      <div
                        key={pkg.slug}
                        className="p-3.5 rounded-2xl bg-[#F3EFE6] hover:bg-[#EAE5DC] border border-[#0D7A6F]/25 space-y-2 transition"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <Link to={`/packages/${pkg.slug}`} className="min-w-0 flex-1 group">
                            <div className="text-xs sm:text-[13px] font-bold text-[#14211D] group-hover:text-[#0D7A6F] transition-colors leading-snug">
                              {pkg.name}
                            </div>
                          </Link>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#0D7A6F] text-[#FBF9F4] font-mono-tech text-[10px] font-bold shrink-0">
                            {pkg.duration}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#14211D]/10">
                          <span className="text-[10.5px] font-mono-tech text-[#14211D]/75 truncate">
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
                              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#D96B27] text-[#FBF9F4] hover:bg-[#bf5a1c] font-mono-tech text-[10px] font-bold uppercase transition flex items-center gap-1 cursor-pointer"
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
                              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#14211D] text-[#FBF9F4] hover:bg-[#0D7A6F] flex items-center justify-center transition"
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
                    className="btn-himalayan-coral min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" /> Enquire This Hub
                  </button>

                  <Link
                    to={`/destinations/${activeDest.slug}`}
                    className="btn-himalayan-teal min-h-[44px] py-3 px-4 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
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
                    className="inline-flex items-center gap-1.5 text-xs text-[#0D7A6F] hover:text-[#D96B27] font-mono-tech transition-colors"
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
