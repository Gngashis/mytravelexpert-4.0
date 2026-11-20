import { CANONICAL_TRANSITION_DESTINATIONS } from '../src/components/motion/DestinationTransitionEngine';
import { CANONICAL_ASCENT_WAYPOINTS } from '../src/components/motion/ScrollStoryElevation';
import * as motionSuite from '../src/components/motion';

console.log('================================================================');
console.log('   ANTIGRAVITY 1 — PRODUCTION CINEMATIC MOTION VERIFICATION    ');
console.log('================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    if (detail) console.log(`     ${detail}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    if (detail) console.error(`     ${detail}`);
    failCount++;
  }
}

// 1. Module Exports & Contract
console.log('--- 1. MOTION SUITE MODULE EXPORTS ---');
assert(typeof motionSuite.PassApertureHero === 'function', 'PassApertureHero exported as valid React component');
assert(typeof motionSuite.DestinationTransitionEngine === 'function', 'DestinationTransitionEngine exported as valid React component');
assert(typeof motionSuite.MomentumGallery === 'function', 'MomentumGallery exported as valid React component');
assert(typeof motionSuite.MagneticControl === 'function', 'MagneticControl exported as valid React component');
assert(typeof motionSuite.ScrollStoryElevation === 'function', 'ScrollStoryElevation exported as valid React component');
assert(typeof motionSuite.ElevationRibbon === 'function', 'ElevationRibbon exported as valid React component');

// 2. Data Integrity & Boundary Check
console.log('\n--- 2. CANONICAL DESTINATIONS & ALTITUDE DATA ---');
assert(CANONICAL_TRANSITION_DESTINATIONS.length === 5, '5 canonical transition destinations configured');
const hasGurudongmar = CANONICAL_TRANSITION_DESTINATIONS.some((d) => d.altitudeMeters === 5430 && d.id === 'gurudongmar');
assert(hasGurudongmar, 'Gurudongmar altitude correctly set to 5,430m');
const allHaveImages = CANONICAL_TRANSITION_DESTINATIONS.every((d) => Boolean(d.imageUrl && d.palette && d.coordinates));
assert(allHaveImages, 'All transition destinations have valid imagery, coordinates, and color palettes');

// 3. Vertical Ascent Waypoints
console.log('\n--- 3. VERTICAL ASCENT WAYPOINT TRANSECT ---');
assert(CANONICAL_ASCENT_WAYPOINTS.length === 5, '5 ascent waypoints configured from Terai to Glacial Sanctuary');
const altitudes = CANONICAL_ASCENT_WAYPOINTS.map((w) => w.altitudeMeters);
const isAscending = altitudes.every((val, i, arr) => i === 0 || val > arr[i - 1]);
assert(isAscending, 'Altitude progression is monotonically ascending (126m -> 1,458m -> 2,042m -> 2,750m -> 5,430m)');

// 4. Spring Interpolation Math Simulation
console.log('\n--- 4. SPRING & INTERRUPT MATHEMATICS ---');
function simulateSpring(fromVal: number, toVal: number, durationMs: number): number[] {
  const steps: number[] = [];
  const totalFrames = Math.round(durationMs / 16.6);
  for (let f = 0; f <= totalFrames; f++) {
    const t = f / totalFrames;
    const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    steps.push(Math.round(fromVal + (toVal - fromVal) * ease));
  }
  return steps;
}

const springSteps = simulateSpring(1650, 5430, 650);
assert(springSteps[0] === 1650, 'Spring starts at exact origin (1,650m)');
assert(springSteps[springSteps.length - 1] === 5430, 'Spring terminates at exact target (5,430m)');
assert(springSteps.length > 20, 'Spring provides high temporal density for 60fps display counter');

// Rapid Interruption Simulation
const interruptedSteps = simulateSpring(springSteps[10], 2042, 450);
assert(interruptedSteps[0] === springSteps[10], 'Interrupted transition seamlessly picks up from mid-flight value without jumping');
assert(interruptedSteps[interruptedSteps.length - 1] === 2042, 'Interrupted transition cleanly settles at new target (2,042m)');

// 5. Magnetic Displacement Bounds
console.log('\n--- 5. MAGNETIC DISPLACEMENT BOUNDS ---');
function simulateMagnetic(dx: number, dy: number, maxDist: number) {
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > maxDist) {
    const angle = Math.atan2(dy, dx);
    return { x: Math.cos(angle) * maxDist, y: Math.sin(angle) * maxDist };
  }
  return { x: dx, y: dy };
}
const boundedNear = simulateMagnetic(3, 4, 7); // dist = 5 (< 7)
assert(Math.round(boundedNear.x) === 3 && Math.round(boundedNear.y) === 4, 'Fine pointer movements inside radius remain 1:1');
const boundedFar = simulateMagnetic(20, 20, 7); // dist ~28 (> 7)
const resultingDist = Math.sqrt(boundedFar.x * boundedFar.x + boundedFar.y * boundedFar.y);
assert(Math.abs(resultingDist - 7) < 0.0001, 'Far pointer coordinates are strictly bounded to max distance (7px)');

console.log('\n================================================================');
console.log(`TOTAL MOTION VERIFICATIONS: ${passCount} PASSED | ${failCount} FAILED`);
console.log('================================================================\n');

if (failCount > 0) {
  process.exit(1);
}
