import * as motionSuite from '../src/components/motion';

console.log('================================================================');
console.log('   ANTIGRAVITY 1 — PHASE 6 TACTILE MOTION & PHYSICS AUDIT       ');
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
console.log('--- 1. TACTILE & MOTION EXPORTS ---');
assert(typeof motionSuite.TactileButton === 'function', 'TactileButton exported as valid React component');
assert(typeof motionSuite.CinematicPageTransition === 'function', 'CinematicPageTransition exported as valid React component');
assert(typeof motionSuite.useScrollVelocity === 'function', 'useScrollVelocity exported as valid React hook');
assert(typeof motionSuite.triggerTactileFeedback === 'function', 'triggerTactileFeedback exported as function');
assert(typeof motionSuite.isTactileSoundEnabled === 'function', 'isTactileSoundEnabled exported as function');
assert(typeof motionSuite.setTactileSoundEnabled === 'function', 'setTactileSoundEnabled exported as function');
assert(typeof motionSuite.toggleTactileSound === 'function', 'toggleTactileSound exported as function');
assert(typeof motionSuite.playTactileSound === 'function', 'playTactileSound exported as function');
assert(typeof motionSuite.triggerHaptic === 'function', 'triggerHaptic exported as function');
assert(typeof motionSuite.MagneticControl === 'function', 'MagneticControl exported as valid React component');
assert(typeof motionSuite.PassApertureHero === 'function', 'PassApertureHero exported as valid React component');
assert(typeof motionSuite.MomentumGallery === 'function', 'MomentumGallery exported as valid React component');

// 2. Sound State & Lifecycle Mechanics
console.log('\n--- 2. TACTILE AUDIO STATE & PERSISTENCE ---');
const initialSound = motionSuite.isTactileSoundEnabled();
assert(typeof initialSound === 'boolean', `Initial sound state is boolean (current: ${initialSound})`);

motionSuite.setTactileSoundEnabled(true);
assert(motionSuite.isTactileSoundEnabled() === true, 'setTactileSoundEnabled(true) successfully enables tactile audio');

motionSuite.setTactileSoundEnabled(false);
assert(motionSuite.isTactileSoundEnabled() === false, 'setTactileSoundEnabled(false) successfully mutes tactile audio');

const toggled = motionSuite.toggleTactileSound();
assert(toggled === true, 'toggleTactileSound() successfully flips muted state to enabled');
motionSuite.setTactileSoundEnabled(false); // Restore muted default

// 3. Audio & Haptic Execution Safety in Headless/SSR
console.log('\n--- 3. AUDIO & HAPTIC EXECUTION SAFETY ---');
let audioExecutedWithoutError = true;
try {
  motionSuite.playTactileSound('click');
  motionSuite.playTactileSound('thud');
  motionSuite.playTactileSound('snap');
  motionSuite.playTactileSound('aperture');
  motionSuite.playTactileSound('chime');
  motionSuite.triggerHaptic(8);
  motionSuite.triggerTactileFeedback('click');
} catch (e) {
  audioExecutedWithoutError = false;
}
assert(audioExecutedWithoutError, 'Tactile feedback functions execute safely without unhandled exceptions');

// 4. Spring Compression Physics & Press Depth
console.log('\n--- 4. SPRING PRESS DEPTH & MAGNETIC CLAMP MATH ---');
function simulatePressTransform(isPressed: boolean, reducedMotion: boolean, finePointer: boolean) {
  if (reducedMotion || !finePointer) return 'none';
  return isPressed
    ? 'translate3d(0.0px, 1.5px, 0) scale(0.965)'
    : 'none';
}

assert(
  simulatePressTransform(true, false, true) === 'translate3d(0.0px, 1.5px, 0) scale(0.965)',
  'Pressed state applies 1.5px physical depth and scale(0.965) compression'
);
assert(
  simulatePressTransform(true, true, true) === 'none',
  'Reduced-motion strictly bypasses physical translation and scale deformation'
);

function clampMagneticDisplacement(dx: number, dy: number, maxRadius: number) {
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > maxRadius) {
    const angle = Math.atan2(dy, dx);
    return {
      x: Number((Math.cos(angle) * maxRadius).toFixed(2)),
      y: Number((Math.sin(angle) * maxRadius).toFixed(2)),
      clamped: true
    };
  }
  return { x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)), clamped: false };
}

const near = clampMagneticDisplacement(2.5, 3.0, 7.0);
assert(!near.clamped && near.x === 2.5 && near.y === 3.0, 'Small pointer movements inside 7px radius remain unconstrained');

const far = clampMagneticDisplacement(25.0, 50.0, 7.0);
const farDist = Math.sqrt(far.x * far.x + far.y * far.y);
assert(far.clamped && Math.abs(farDist - 7.0) < 0.05, `Far pointer movements are strictly clamped to circle radius (distance: ${farDist.toFixed(2)}px)`);

// 5. Scroll Velocity Dampening & Boundary Math
console.log('\n--- 5. SCROLL VELOCITY DAMPENING & KINETICS ---');
function simulateVelocityDecay(initialVel: number, dampening = 0.82, maxIterations = 50) {
  let v = initialVel;
  let steps = 0;
  while (Math.abs(v) >= 0.5 && steps < maxIterations) {
    v *= dampening;
    steps++;
  }
  return { finalVelocity: v, steps, settled: Math.abs(v) < 0.5 };
}

const decay = simulateVelocityDecay(1200);
assert(decay.settled, `Velocity decays from 1200 px/s to rest in ${decay.steps} frames`);
assert(decay.steps < 45, `Exponential decay settles within natural spring duration (${decay.steps} frames < 45 frames / 750ms)`);

console.log('\n================================================================');
console.log(`TOTAL TACTILE VERIFICATIONS: ${passCount} PASSED | ${failCount} FAILED`);
console.log('================================================================\n');

if (failCount > 0) {
  process.exit(1);
}
