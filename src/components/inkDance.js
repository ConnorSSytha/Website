// Ink choreography for the contact section.
//
// Dancers made of thirteen joint markers perform a short routine in a
// shallow pool. Around its joints each one gives off smoke in the shape of
// a slim body, a ghost of the dancer that trails off as it moves. Their
// hands carry cobalt ink, and every joint drags the water along as it goes,
// so each routine leaves a trace that curls and drifts after the dancers
// have left. Moving the pointer stirs the water; a click or a tap brings in
// another dancer, in step with the first. The movement comes from
// choreography.js.
//
// The water is a small stable-fluids solver (Jos Stam, 1999), run on the GPU:
// carry the velocity along itself, add the dancers' pull, restore the small
// swirls a coarse grid loses (vorticity confinement), then make the flow
// incompressible with a Jacobi pressure solve. Ink rides on the result and on
// a slow curl-noise current, so the pool is never completely still.

import { INKED_JOINTS, JOINT_COUNT, ROUTINE, samplePose } from "./choreography";

const STEP = 1 / 60;
// Two dancers at once, plus one more that is still fading out.
const MAX_FIGURES = 3;
const MAX_JOINTS = MAX_FIGURES * JOINT_COUNT;
const MAX_WRITERS = MAX_FIGURES * INKED_JOINTS.length + 1;
// Each dancer's ghost goes to the GPU as vec4s: its joints two to a vec4,
// then its size and how much of it is on stage.
const BODY_VECTORS = (JOINT_COUNT * 2 + 2) / 4;
const CONTEXT = {
  // A software renderer can't keep up with the water: plain paper instead.
  failIfMajorPerformanceCaveat: true,
  alpha: false,
  antialias: false,
  depth: false,
  stencil: false,
  premultipliedAlpha: false,
  preserveDrawingBuffer: false,
  powerPreference: "low-power",
};

// Ink per step from a moving hand, before its speed is counted.
const INK_FLOW = 0.09;
const WATER = {
  velocityLoss: 1.6, // per second
  swirl: 5,
  current: 0.036, // the slow drift, in pool widths per second at full strength
  inkKeep: 0.9958, // per step: half the ink is gone after about 2.7 s
};
// A still print keeps almost all of its ink, like a long exposure.
const PRINT_KEEP = 0.9996;
// The ghosts: smoke given off across each dancer's body every step, which
// the water carries away and which rises a little as it thins.
const GHOST = {
  flow: 0.03, // smoke per step where the body is thickest
  arms: 1.2, // extra along the arms, shoulder to hand, so they show darker
  keep: 0.95, // per step: half of it is gone after about 0.23 s
  rise: 0.05, // pool heights per second
};

// The page's paper, then the hero print's cobalt from a pale wash to a deep
// pool, and the darker blue of the hero's pose trace for the joint markers.
const PAPER = [0.965, 0.961, 0.937];
const WASH = [0.76, 0.8, 0.95];
const COBALT = [0.161, 0.239, 0.714];
const DEEP = [0.055, 0.075, 0.27];
const TRACE = [0.086, 0.145, 0.494];

// Where dancers take the floor between visits, like tape marks on a stage:
// across the pool from the left, clear of the title.
const MARKS = [0.76, 0.63, 0.87];

const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

const VERTEX = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const NOISE = `
// Hash without Sine, by Dave Hoskins (MIT).
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), s.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), s.x),
    s.y
  );
}

// Three octaves: broad drift, then eddies, then the small curls at the edges.
float potential(vec2 p, float t) {
  return noise(p * 1.1 + vec2(t * 0.04, -t * 0.02))
    + 0.5 * noise(p * 2.7 + vec2(4.7 - t * 0.03, 1.9 + t * 0.05))
    + 0.22 * noise(p * 6.1 + vec2(2.3 + t * 0.07, 8.1 - t * 0.06));
}

// The curl of a smooth field moves the ink around without bunching it up.
vec2 current(vec2 p, float t) {
  float e = 0.01;
  float north = potential(p + vec2(0.0, e), t);
  float south = potential(p - vec2(0.0, e), t);
  float east = potential(p + vec2(e, 0.0), t);
  float west = potential(p - vec2(e, 0.0), t);
  return vec2(north - south, west - east) / (2.0 * e);
}

// Squared distance from p to the segment ab.
float segment(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
  vec2 d = p - a - ab * t;
  return dot(d, d);
}
`;

// A slim body drawn around a dancer's joints, as a signed distance: negative
// inside. The ghosts' smoke comes from it.
const BODY = `
// Distance to a capsule from a to b whose radius tapers from ra to rb.
float limb(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0.0, 1.0);
  return length(p - a - ab * t) - mix(ra, rb, t);
}

// Joins two shapes with a fillet about k wide, so the body reads as one form
// rather than a stack of tubes (Inigo Quilez's polynomial smooth minimum).
float join(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// Whether a ray from p to the right crosses the edge from a to b.
float crosses(vec2 p, vec2 a, vec2 b) {
  return (a.y > p.y) != (b.y > p.y)
      && p.x < a.x + (b.x - a.x) * (p.y - a.y) / (b.y - a.y)
    ? 1.0
    : 0.0;
}

// Distance to the quadrilateral abcd, negative inside.
float quad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  float edge = min(
    min(segment(p, a, b), segment(p, b, c)),
    min(segment(p, c, d), segment(p, d, a))
  );
  float crossings = crosses(p, a, b) + crosses(p, b, c)
    + crosses(p, c, d) + crosses(p, d, a);
  return (mod(crossings, 2.0) > 0.5 ? -1.0 : 1.0) * sqrt(edge);
}

float arm(vec2 p, vec2 shoulder, vec2 elbow, vec2 wrist, float s) {
  float d = limb(p, shoulder, elbow, 0.036 * s, 0.026 * s);
  return join(d, limb(p, elbow, wrist, 0.025 * s, 0.018 * s), 0.01 * s);
}

float leg(vec2 p, vec2 hip, vec2 knee, vec2 ankle, float s) {
  vec2 calf = mix(knee, ankle, 0.35);
  float d = limb(p, hip, knee, 0.053 * s, 0.034 * s);
  d = join(d, limb(p, knee, calf, 0.033 * s, 0.036 * s), 0.01 * s);
  return join(d, limb(p, calf, ankle, 0.036 * s, 0.02 * s), 0.01 * s);
}

// The distance from p to the whole body, then to its arms alone. The joints
// come two to a vec4 in choreography.js order: nose, shoulders, elbows,
// wrists, hips, knees and ankles, left before right. j6.z is the dancer's
// size.
vec2 figure(
  vec2 p, vec4 j0, vec4 j1, vec4 j2, vec4 j3, vec4 j4, vec4 j5, vec4 j6
) {
  float s = j6.z;
  float k = 0.02 * s;
  vec2 neck = (j0.zw + j1.xy) * 0.5;
  vec2 pelvis = (j3.zw + j4.xy) * 0.5;
  vec2 spine = normalize(neck - pelvis);
  vec2 tilt = normalize(j0.xy - neck);
  vec2 head = j0.xy + tilt * 0.01 * s;
  // The torso, from just inside the shoulders down to the hips, with the
  // shoulders across its top and the pelvis below. The chest keeps it full
  // when the dancer turns side-on.
  vec2 armpitL = mix(j0.zw, neck, 0.3);
  vec2 armpitR = mix(j1.xy, neck, 0.3);
  float d = quad(p, armpitL, armpitR, j4.xy, j3.zw) - 0.028 * s;
  d = join(d, limb(p, j0.zw, j1.xy, 0.028 * s, 0.028 * s), k);
  vec2 chest = neck - spine * 0.06 * s;
  d = join(d, limb(p, chest, pelvis + spine * 0.02 * s, 0.055 * s, 0.045 * s), k);
  d = join(d, limb(p, j3.zw, j4.xy, 0.045 * s, 0.045 * s), k);
  // The neck slopes out to the shoulders, and the head sits on it.
  d = join(d, limb(p, neck, head - tilt * 0.03 * s, 0.026 * s, 0.022 * s), 2.0 * k);
  vec2 crown = tilt * 0.02 * s;
  d = join(d, limb(p, head - crown, head + crown, 0.05 * s, 0.05 * s), k);
  d = join(d, leg(p, j3.zw, j4.zw, j5.zw, s), k);
  d = join(d, leg(p, j4.xy, j5.xy, j6.xy, s), k);
  float arms = min(arm(p, j0.zw, j1.zw, j2.zw, s), arm(p, j1.xy, j2.xy, j3.xy, s));
  return vec2(join(d, arms, k), arms);
}
`;

// Velocity is stored in grid cells per second; positions in the pool are
// measured in pool heights (uShape turns texture coordinates into those).
const VELOCITY_SHADER = `${PRECISION}
#define MAX_JOINTS ${MAX_JOINTS}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
uniform vec2 uShape;
uniform float uDt;
uniform float uKeep;
uniform float uTime;
uniform float uCurrent;
uniform vec4 uStir;        // pointer position, pointer velocity
uniform vec2 uStirReach;   // radius, grip
uniform int uJointCount;
uniform vec4 uJoints[MAX_JOINTS];      // previous position, position
uniform vec4 uJointMotion[MAX_JOINTS]; // velocity, radius, grip
varying vec2 vUv;
${NOISE}
void main() {
  vec2 drift = current(vUv * uShape, uTime) * uCurrent / uShape;
  vec2 here = texture2D(uVelocity, vUv).xy;
  vec2 velocity = texture2D(uVelocity, vUv - uDt * (here * uTexel + drift)).xy;
  velocity *= uKeep;

  // A hand or a pointer moving through water pulls the water near it along.
  vec2 p = vUv * uShape;
  vec2 toStir = p - uStir.xy * uShape;
  float stir = exp(-dot(toStir, toStir) / (uStirReach.x * uStirReach.x));
  velocity += (uStir.zw - velocity) * stir * uStirReach.y;
  for (int i = 0; i < MAX_JOINTS; i++) {
    if (i >= uJointCount) break;
    float radius = uJointMotion[i].z;
    float near = exp(
      -segment(p, uJoints[i].xy * uShape, uJoints[i].zw * uShape) / (radius * radius)
    );
    velocity += (uJointMotion[i].xy - velocity) * near * uJointMotion[i].w;
  }
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const CURL_SHADER = `${PRECISION}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float left = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float right = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float down = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float up = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  gl_FragColor = vec4(0.5 * (right - left - up + down), 0.0, 0.0, 1.0);
}
`;

// Nudges the flow around each eddy's centre, so small swirls survive.
const SWIRL_SHADER = `${PRECISION}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uSwirl;
uniform float uDt;
varying vec2 vUv;
void main() {
  float left = texture2D(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture2D(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float up = texture2D(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float curl = texture2D(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(up) - abs(down), abs(right) - abs(left));
  force *= uSwirl * curl / (length(force) + 1e-4);
  force.y = -force.y;
  vec2 velocity = texture2D(uVelocity, vUv).xy + force * uDt;
  gl_FragColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}
`;

const DIVERGENCE_SHADER = `${PRECISION}
uniform sampler2D uVelocity;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec2 centre = texture2D(uVelocity, vUv).xy;
  float left = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float up = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  // The pool has walls: water arriving at an edge turns back.
  if (vUv.x - uTexel.x < 0.0) left = -centre.x;
  if (vUv.x + uTexel.x > 1.0) right = -centre.x;
  if (vUv.y - uTexel.y < 0.0) down = -centre.y;
  if (vUv.y + uTexel.y > 1.0) up = -centre.y;
  gl_FragColor = vec4(0.5 * (right - left + up - down), 0.0, 0.0, 1.0);
}
`;

const PRESSURE_SHADER = `${PRECISION}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float left = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float up = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float divergence = texture2D(uDivergence, vUv).x;
  gl_FragColor = vec4(0.25 * (left + right + down + up - divergence), 0.0, 0.0, 1.0);
}
`;

const GRADIENT_SHADER = `${PRECISION}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  float left = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float down = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float up = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 velocity = texture2D(uVelocity, vUv).xy - 0.5 * vec2(right - left, up - down);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
`;

const SCALE_SHADER = `${PRECISION}
uniform sampler2D uSource;
uniform float uScale;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(uSource, vUv) * uScale;
}
`;

const INK_SHADER = `${PRECISION}
#define MAX_WRITERS ${MAX_WRITERS}
#define MAX_FIGURES ${MAX_FIGURES}
#define BODY_VECTORS ${BODY_VECTORS}
uniform sampler2D uInk; // r: ink, g: the ghosts' smoke
uniform sampler2D uVelocity;
uniform vec2 uVelocityTexel;
uniform vec2 uShape;
uniform float uDt;
uniform float uKeep;
uniform float uTime;
uniform float uCurrent;
uniform int uWriterCount;
uniform vec4 uWriters[MAX_WRITERS];   // previous position, position
uniform vec4 uWriterInk[MAX_WRITERS]; // ink per step, radius, seed
uniform vec4 uGhost; // smoke kept per step, rise, smoke per step, arm extra
uniform int uBodyCount;
uniform vec4 uBodies[MAX_FIGURES * BODY_VECTORS];
uniform vec4 uBounds[MAX_FIGURES]; // each body's reach: left, bottom, right, top
varying vec2 vUv;
${NOISE}
${BODY}
void main() {
  vec2 drift = current(vUv * uShape, uTime) * uCurrent / uShape;
  vec2 velocity = texture2D(uVelocity, vUv).xy * uVelocityTexel;
  vec2 back = vUv - uDt * (velocity + drift);
  float ink = texture2D(uInk, back).r;
  // The smoke rises a little as it goes.
  float ghost = texture2D(uInk, back - vec2(0.0, uDt * uGhost.y)).g;

  // Ink thins out at the edges instead of collecting there.
  vec2 margin = min(vUv, 1.0 - vUv) * uShape;
  float walls = smoothstep(0.0, 0.02, min(margin.x, margin.y));
  ink *= uKeep * walls;
  ghost *= uGhost.x * walls;

  // Each moving hand or foot lays down a stroke with a ragged, uneven body.
  vec2 p = vUv * uShape;
  for (int i = 0; i < MAX_WRITERS; i++) {
    if (i >= uWriterCount) break;
    float radius = uWriterInk[i].y;
    float d = segment(p, uWriters[i].xy * uShape, uWriters[i].zw * uShape);
    float grain = noise(p / radius * 0.8 + uWriterInk[i].z);
    ink += uWriterInk[i].x * exp(-d / (radius * radius)) * (0.4 + 1.2 * grain);
  }

  // Every dancer gives off smoke across a slim body drawn around its joints:
  // most well inside, thinning out to none at the outline, so the ghost has
  // no edge, and in slow puffs, so it never reads as a flat fill.
  for (int i = 0; i < MAX_FIGURES; i++) {
    if (i >= uBodyCount) break;
    vec4 box = uBounds[i];
    if (p.x < box.x || p.y < box.y || p.x > box.z || p.y > box.w) continue;
    vec4 last = uBodies[i * BODY_VECTORS + 6];
    float s = last.z;
    vec2 d = figure(
      p,
      uBodies[i * BODY_VECTORS],
      uBodies[i * BODY_VECTORS + 1],
      uBodies[i * BODY_VECTORS + 2],
      uBodies[i * BODY_VECTORS + 3],
      uBodies[i * BODY_VECTORS + 4],
      uBodies[i * BODY_VECTORS + 5],
      last
    );
    float body = 1.0 - smoothstep(-0.03 * s, 0.005 * s, d.x);
    // The arms, from shoulder to hand, give off more than the rest, so they
    // show darker, though never as dark as the ink from the hands.
    float arms = 1.0 - smoothstep(-0.025 * s, 0.005 * s, d.y);
    vec2 q = p / s - vec2(0.0, uTime * 0.2);
    float puff = 0.6 * noise(q * 6.0) + 0.4 * noise(q * 13.0 + 3.1);
    ghost += uGhost.z * last.w * (body + uGhost.w * arms) * (0.3 + 1.4 * puff);
  }
  gl_FragColor = vec4(min(ink, 4.0), min(ghost, 4.0), 0.0, 1.0);
}
`;

const DISPLAY_SHADER = `${PRECISION}
uniform sampler2D uInk;
uniform vec2 uResolution;
uniform vec2 uInkTexel;
uniform vec3 uPaper;
uniform vec3 uWash;
uniform vec3 uCobalt;
uniform vec3 uDeep;
${NOISE}
float density(vec2 uv) {
  return texture2D(uInk, uv).r;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float d = density(uv);
  vec2 e = uInkTexel * 1.5;
  vec2 slope = vec2(
    density(uv + vec2(e.x, 0.0)) - density(uv - vec2(e.x, 0.0)),
    density(uv + vec2(0.0, e.y)) - density(uv - vec2(0.0, e.y))
  );
  float wash = smoothstep(0.01, 0.2, d);
  float body = smoothstep(0.24, 0.46, d);
  float depth = smoothstep(0.8, 2.0, d);
  vec3 color = mix(uPaper, uWash, wash * 0.85);
  // The ghosts: a pale haze, a little deeper where the smoke is thick, with
  // no edge of its own. The ink shows in front of it.
  float ghost = texture2D(uInk, uv).g;
  float haze = 1.0 - exp(-1.8 * ghost);
  vec3 smoke = mix(uWash, uCobalt, 0.2 + 0.4 * smoothstep(0.3, 1.2, ghost));
  color = mix(color, smoke, haze * 0.85);
  color = mix(color, uCobalt, body);
  color = mix(color, uDeep, depth);
  // Pigment gathers along the edge of each cloud.
  float rim = clamp(length(slope) * 2.5, 0.0, 1.0) * (1.0 - body);
  color = mix(color, uCobalt, rim * 0.3);
  // A fine speckle keeps the ink from reading as a flat fill.
  color += (hash(floor(gl_FragCoord.xy)) - 0.5) * 0.045 * max(wash, haze);
  gl_FragColor = vec4(color, 1.0);
}
`;

// Joint markers: a paper dot in a dark ring, like the hero's pose trace.
const MARKER_VERTEX = `
attribute vec3 position;
uniform float uSize;
varying float vAlpha;
void main() {
  vAlpha = position.z;
  gl_PointSize = uSize;
  gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0);
}
`;

const MARKER_SHADER = `${PRECISION}
uniform vec3 uPaper;
uniform vec3 uRing;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  float shape = 1.0 - smoothstep(0.78, 1.0, r);
  float ring = smoothstep(0.38, 0.58, r);
  gl_FragColor = vec4(mix(uPaper, uRing, ring), shape * vAlpha);
}
`;

const random = (low, high) => low + Math.random() * (high - low);
// Writes one vec4 into a uniform array without making a temporary array.
function put(array, index, a, b, c, d) {
  const at = index * 4;
  array[at] = a;
  array[at + 1] = b;
  array[at + 2] = c;
  array[at + 3] = d;
}
const smoothstep = (low, high, value) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

/**
 * Starts the dancers on `canvas`, sized to and stirred from `host`. They
 * stand just above the `floor` element. Returns null when the device can't
 * run the water, so the section stays plain paper.
 */
export function createInkDance(canvas, host, { onStir, floor: ground } = {}) {
  const gl =
    canvas.getContext("webgl2", CONTEXT) || canvas.getContext("webgl", CONTEXT);
  if (!gl) return null;
  const webgl2 =
    typeof WebGL2RenderingContext !== "undefined" &&
    gl instanceof WebGL2RenderingContext;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let programs = null;
  let triangle = null;
  let markerBuffer = null;
  let format = null;
  let velocity = null;
  let pressure = null;
  let divergence = null;
  let curl = null;
  let ink = null;
  // Drops to a lighter grid if the device can't hold the frame rate.
  let detail = 1;
  let judged = false;
  let watched = 0;
  let watchedFrames = 0;
  let slowFrames = 0;
  let width = 1;
  let height = 1;
  let aspect = 1;
  let ratio = 1;
  // Where the dancers stand, in pool heights from the bottom.
  let floor = 0.25;
  let time = 0;
  let frame = 0;
  let settling = 0;
  let last = 0;
  let backlog = 0;
  let visible = false;
  let arrived = false;
  let lost = false;
  let stirred = false;
  let lastTouch = -Infinity;
  let nextTake = Infinity;
  let markIndex = 0;
  let pointerType = "mouse";
  let inside = false;
  const pointer = { x: 0, y: 0, previousX: 0, previousY: 0, vx: 0, vy: 0 };
  const takes = [];
  const jointData = new Float32Array(MAX_JOINTS * 4);
  const jointMotion = new Float32Array(MAX_JOINTS * 4);
  const writerData = new Float32Array(MAX_WRITERS * 4);
  const writerInk = new Float32Array(MAX_WRITERS * 4);
  const markers = new Float32Array(MAX_JOINTS * 3);
  const bodies = new Float32Array(MAX_FIGURES * BODY_VECTORS * 4);
  const bounds = new Float32Array(MAX_FIGURES * 4);
  let jointCount = 0;
  let writerCount = 0;
  let markerCount = 0;
  let bodyCount = 0;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    console.warn(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }

  function link(fragmentSource, vertexSource = VERTEX) {
    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertex || !fragment) return null;
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, "position");
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let index = 0; index < count; index++) {
      const { name } = gl.getActiveUniform(program, index);
      uniforms[name.replace(/\[0\]$/, "")] = gl.getUniformLocation(
        program,
        name,
      );
    }
    return { program, uniforms };
  }

  function createTarget(targetWidth, targetHeight) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      format.internal,
      targetWidth,
      targetHeight,
      0,
      gl.RGBA,
      format.type,
      null,
    );
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      texture,
      0,
    );
    const ok =
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return {
      texture,
      framebuffer,
      width: targetWidth,
      height: targetHeight,
      ok,
    };
  }

  function deleteTarget(target) {
    gl.deleteTexture(target.texture);
    gl.deleteFramebuffer(target.framebuffer);
  }

  const pair = (targetWidth, targetHeight) => [
    createTarget(targetWidth, targetHeight),
    createTarget(targetWidth, targetHeight),
  ];

  // The water needs signed, fractional values that 8-bit colour can't hold.
  function chooseFormat() {
    if (webgl2) {
      if (
        !gl.getExtension("EXT_color_buffer_float") &&
        !gl.getExtension("EXT_color_buffer_half_float")
      )
        return null;
      format = { internal: gl.RGBA16F, type: gl.HALF_FLOAT };
    } else {
      const half = gl.getExtension("OES_texture_half_float");
      if (!half || !gl.getExtension("OES_texture_half_float_linear"))
        return null;
      gl.getExtension("EXT_color_buffer_half_float");
      format = { internal: gl.RGBA, type: half.HALF_FLOAT_OES };
    }
    const probe = createTarget(4, 4);
    deleteTarget(probe);
    return probe.ok ? format : null;
  }

  function setup() {
    format = chooseFormat();
    if (!format) return false;
    const built = {
      velocity: link(VELOCITY_SHADER),
      curl: link(CURL_SHADER),
      swirl: link(SWIRL_SHADER),
      divergence: link(DIVERGENCE_SHADER),
      pressure: link(PRESSURE_SHADER),
      gradient: link(GRADIENT_SHADER),
      scale: link(SCALE_SHADER),
      ink: link(INK_SHADER),
      display: link(DISPLAY_SHADER),
      markers: link(MARKER_SHADER, MARKER_VERTEX),
    };
    if (Object.values(built).some((program) => !program)) return false;
    programs = built;
    triangle = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    markerBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, markerBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, markers.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    velocity = pressure = divergence = curl = ink = null;
    return true;
  }

  function beginPass(name, target) {
    const { program, uniforms } = programs[name];
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(
      0,
      0,
      target ? target.width : canvas.width,
      target ? target.height : canvas.height,
    );
    gl.useProgram(program);
    return uniforms;
  }

  function texture(unit, uniform, target) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, target.texture);
    gl.uniform1i(uniform, unit);
  }

  function fill() {
    gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function resize() {
    const box = host.getBoundingClientRect();
    width = Math.max(1, Math.round(box.width));
    height = Math.max(1, Math.round(box.height));
    aspect = width / height;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    if (ground) {
      const top = ground.getBoundingClientRect().top;
      floor = Math.min(0.5, Math.max(0.05, (box.bottom - top) / height + 0.03));
    }

    // A coarse grid is enough for the water; the ink needs finer detail.
    const flowScale = (detail < 1 ? 144 : 224) / Math.max(width, height);
    const flowWidth = Math.max(32, Math.round(width * flowScale));
    const flowHeight = Math.max(32, Math.round(height * flowScale));
    const inkScale = Math.min(0.75, 760 / Math.max(width, height)) * detail;
    const inkWidth = Math.max(32, Math.round(width * inkScale));
    const inkHeight = Math.max(32, Math.round(height * inkScale));

    if (
      !velocity ||
      velocity[0].width !== flowWidth ||
      velocity[0].height !== flowHeight
    ) {
      [velocity, pressure].forEach((targets) => targets?.forEach(deleteTarget));
      [divergence, curl].forEach((target) => target && deleteTarget(target));
      velocity = pair(flowWidth, flowHeight);
      pressure = pair(flowWidth, flowHeight);
      divergence = createTarget(flowWidth, flowHeight);
      curl = createTarget(flowWidth, flowHeight);
    }
    if (!ink || ink[0].width !== inkWidth || ink[0].height !== inkHeight) {
      const next = pair(inkWidth, inkHeight);
      // Carry the ink over, so a resize doesn't wipe the pool.
      if (ink) {
        const uniforms = beginPass("scale", next[0]);
        texture(0, uniforms.uSource, ink[0]);
        gl.uniform1f(uniforms.uScale, 1);
        fill();
        ink.forEach(deleteTarget);
      }
      ink = next;
    }
    // The figures keep their place in the pool, so skip one step of motion.
    for (const take of takes) take.jump = true;
    draw();
  }

  // Each take is one dancer on stage for one run of the routine. Everyone
  // keeps the same count: a dancer who comes in joins the one already
  // dancing, in step, or starts the routine on the next beat.
  function cue(x) {
    // Make room: two dancers at most, and one more on its way out.
    const dancing = takes.filter((take) => take.leaving === null);
    if (dancing.length >= 2) dancing[0].leaving = time;
    while (takes.length >= MAX_FIGURES) takes.shift();
    const lead = takes.findLast((take) => take.leaving === null);

    const { beat, duration, extent } = ROUTINE;
    // Smaller on narrow screens, and never taller than the room above the floor.
    const size =
      Math.min(
        0.56 * Math.min(1, (1.3 * width) / height),
        (0.95 - floor) / extent[3],
      ) * random(0.93, 1.03);
    // Keep the dancer's whole reach inside the pool.
    const fit = (value, min, max) =>
      min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));
    takes.push({
      start:
        lead && duration - (time - lead.start) > 3
          ? lead.start
          : time - ((time + beat.first) % beat.period),
      entered: time,
      x: fit(
        x,
        0.04 - (extent[0] * size) / aspect,
        0.96 - (extent[1] * size) / aspect,
      ),
      size,
      seed: random(0, 100),
      pose: new Float32Array(JOINT_COUNT * 2),
      previous: new Float32Array(JOINT_COUNT * 2),
      alpha: 0,
      jump: true,
      leaving: null,
    });
  }

  function cueNext() {
    cue(MARKS[markIndex % MARKS.length] + random(-0.03, 0.03));
    markIndex += 1;
  }

  function arrive() {
    if (arrived) return;
    arrived = true;
    cue(MARKS[0]);
    markIndex = 1;
    if (motion.matches) settle();
  }

  // Works out where every joint is this step, how much ink it leaves, and
  // where each dancer's ghost is.
  function choreograph() {
    jointCount = 0;
    writerCount = 0;
    markerCount = 0;
    bodyCount = 0;
    const { duration } = ROUTINE;
    for (let index = takes.length - 1; index >= 0; index--) {
      const take = takes[index];
      const elapsed = time - take.start;
      const leaving = take.leaving === null ? 0 : time - take.leaving;
      if (elapsed >= duration || leaving >= 0.4) {
        takes.splice(index, 1);
        continue;
      }
      take.alpha =
        smoothstep(0, 0.35, time - take.entered) *
        (1 - smoothstep(duration - 0.7, duration, elapsed)) *
        (1 - smoothstep(0, 0.4, leaving));
      take.previous.set(take.pose);
      samplePose(ROUTINE, elapsed, take.pose);
      const { pose } = take;
      for (let joint = 0; joint < pose.length; joint += 2) {
        pose[joint] = take.x + (pose[joint] * take.size) / aspect;
        pose[joint + 1] = floor + pose[joint + 1] * take.size;
      }
      if (take.jump) {
        take.previous.set(take.pose);
        take.jump = false;
      }
    }

    const cells = velocity[0].height;
    for (const take of takes) {
      const { pose, previous, alpha, size } = take;
      // The ghost is drawn in pool heights, like the water.
      const at = bodyCount * BODY_VECTORS * 4;
      let left = Infinity;
      let bottom = Infinity;
      let right = -Infinity;
      let top = -Infinity;
      for (let joint = 0; joint < JOINT_COUNT; joint++) {
        const x0 = previous[joint * 2];
        const y0 = previous[joint * 2 + 1];
        const x1 = pose[joint * 2];
        const y1 = pose[joint * 2 + 1];
        bodies[at + joint * 2] = x1 * aspect;
        bodies[at + joint * 2 + 1] = y1;
        left = Math.min(left, x1 * aspect);
        right = Math.max(right, x1 * aspect);
        bottom = Math.min(bottom, y1);
        top = Math.max(top, y1);
        // Speed in pool heights per second.
        const vx = ((x1 - x0) * aspect) / STEP;
        const vy = (y1 - y0) / STEP;
        const inked = INKED_JOINTS.indexOf(joint);
        put(jointData, jointCount, x0, y0, x1, y1);
        put(
          jointMotion,
          jointCount,
          vx * cells,
          vy * cells,
          size * (inked >= 0 ? 0.04 : 0.06),
          alpha * (inked >= 0 ? 0.14 : 0.05),
        );
        jointCount += 1;
        markers[markerCount * 3] = x1;
        markers[markerCount * 3 + 1] = y1;
        markers[markerCount * 3 + 2] = alpha;
        markerCount += 1;
        if (inked >= 0) {
          // Ink leaves a hand at a steady rate, so a quick flick spreads it
          // thin and a slow gesture lets it gather. A hand that is almost
          // still lets go of very little, so it never leaves a blot.
          const radius = size * 0.015;
          const travelled = Math.hypot(vx, vy) * STEP;
          const speed = Math.hypot(vx, vy) / size;
          const amount =
            alpha *
            INK_FLOW *
            Math.sqrt(Math.min(speed, 5)) *
            Math.min(1, speed / 0.6) *
            Math.min(1, (2 * radius) / Math.max(travelled, 1e-6));
          put(writerData, writerCount, x0, y0, x1, y1);
          const seed = take.seed + inked * 13;
          put(writerInk, writerCount, amount, radius, seed, 0);
          writerCount += 1;
        }
      }
      bodies[at + JOINT_COUNT * 2] = size;
      bodies[at + JOINT_COUNT * 2 + 1] = alpha;
      // Room around the joints for the head, the limbs and the soft edge.
      const pad = 0.15 * size;
      put(bounds, bodyCount, left - pad, bottom - pad, right + pad, top + pad);
      bodyCount += 1;
    }
  }

  function step(inkKeep = WATER.inkKeep) {
    time += STEP;
    // Between routines, the next dancer waits a moment, then takes a mark.
    if (frame && arrived && !takes.length) {
      if (nextTake === Infinity) nextTake = time + random(2.2, 3.6);
      if (time >= nextTake && time - lastTouch > 3) {
        nextTake = Infinity;
        cueNext();
      }
    }
    choreograph();

    const dx = inside ? pointer.x - pointer.previousX : 0;
    const dy = inside ? pointer.y - pointer.previousY : 0;
    pointer.previousX = pointer.x;
    pointer.previousY = pointer.y;
    // Smoothing gives the stir a little momentum after the pointer stops.
    pointer.vx += (dx - pointer.vx) * 0.35;
    pointer.vy += (dy - pointer.vy) * 0.35;
    const cells = velocity[0].height;
    const stirSpeed = Math.hypot(pointer.vx * aspect, pointer.vy) / STEP;
    if (inside && stirSpeed > 0.02) {
      // The pointer leaves a faint trail of its own.
      const trail = 0.012 * Math.min(1, stirSpeed / 1.2);
      put(
        writerData,
        writerCount,
        pointer.x - pointer.vx,
        pointer.y - pointer.vy,
        pointer.x,
        pointer.y,
      );
      put(writerInk, writerCount, trail, 0.014, 3.7, 0);
      writerCount += 1;
    }

    const flowTexel = [1 / velocity[0].width, 1 / velocity[0].height];
    let uniforms = beginPass("velocity", velocity[1]);
    texture(0, uniforms.uVelocity, velocity[0]);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    gl.uniform2f(uniforms.uShape, aspect, 1);
    gl.uniform1f(uniforms.uDt, STEP);
    gl.uniform1f(uniforms.uKeep, 1 / (1 + WATER.velocityLoss * STEP));
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uCurrent, WATER.current);
    gl.uniform4f(
      uniforms.uStir,
      pointer.x,
      pointer.y,
      ((pointer.vx * aspect) / STEP) * cells,
      (pointer.vy / STEP) * cells,
    );
    gl.uniform2f(uniforms.uStirReach, 0.06, inside ? 0.3 : 0);
    gl.uniform1i(uniforms.uJointCount, jointCount);
    gl.uniform4fv(uniforms.uJoints, jointData);
    gl.uniform4fv(uniforms.uJointMotion, jointMotion);
    fill();
    velocity.reverse();

    uniforms = beginPass("curl", curl);
    texture(0, uniforms.uVelocity, velocity[0]);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    fill();

    uniforms = beginPass("swirl", velocity[1]);
    texture(0, uniforms.uVelocity, velocity[0]);
    texture(1, uniforms.uCurl, curl);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    gl.uniform1f(uniforms.uSwirl, WATER.swirl);
    gl.uniform1f(uniforms.uDt, STEP);
    fill();
    velocity.reverse();

    uniforms = beginPass("divergence", divergence);
    texture(0, uniforms.uVelocity, velocity[0]);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    fill();

    // Start from most of the last step's pressure: it converges faster.
    uniforms = beginPass("scale", pressure[1]);
    texture(0, uniforms.uSource, pressure[0]);
    gl.uniform1f(uniforms.uScale, 0.8);
    fill();
    pressure.reverse();

    uniforms = beginPass("pressure", pressure[1]);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    texture(1, uniforms.uDivergence, divergence);
    for (let index = 0; index < (detail < 1 ? 10 : 18); index++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, pressure[1].framebuffer);
      texture(0, uniforms.uPressure, pressure[0]);
      fill();
      pressure.reverse();
    }

    uniforms = beginPass("gradient", velocity[1]);
    texture(0, uniforms.uPressure, pressure[0]);
    texture(1, uniforms.uVelocity, velocity[0]);
    gl.uniform2fv(uniforms.uTexel, flowTexel);
    fill();
    velocity.reverse();

    uniforms = beginPass("ink", ink[1]);
    texture(0, uniforms.uInk, ink[0]);
    texture(1, uniforms.uVelocity, velocity[0]);
    gl.uniform2fv(uniforms.uVelocityTexel, flowTexel);
    gl.uniform2f(uniforms.uShape, aspect, 1);
    gl.uniform1f(uniforms.uDt, STEP);
    gl.uniform1f(uniforms.uKeep, inkKeep);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uCurrent, WATER.current);
    gl.uniform1i(uniforms.uWriterCount, writerCount);
    gl.uniform4fv(uniforms.uWriters, writerData);
    gl.uniform4fv(uniforms.uWriterInk, writerInk);
    gl.uniform4f(
      uniforms.uGhost,
      GHOST.keep,
      GHOST.rise,
      GHOST.flow,
      GHOST.arms,
    );
    gl.uniform1i(uniforms.uBodyCount, bodyCount);
    gl.uniform4fv(uniforms.uBodies, bodies);
    gl.uniform4fv(uniforms.uBounds, bounds);
    fill();
    ink.reverse();
  }

  function draw() {
    if (!ink) return;
    let uniforms = beginPass("display", null);
    texture(0, uniforms.uInk, ink[0]);
    gl.uniform2f(uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uInkTexel, 1 / ink[0].width, 1 / ink[0].height);
    gl.uniform3fv(uniforms.uPaper, PAPER);
    gl.uniform3fv(uniforms.uWash, WASH);
    gl.uniform3fv(uniforms.uCobalt, COBALT);
    gl.uniform3fv(uniforms.uDeep, DEEP);
    fill();

    // A still print has no dancer in it: the markers only make sense moving.
    if (!markerCount || motion.matches) return;
    uniforms = beginPass("markers", null);
    gl.uniform1f(uniforms.uSize, (width < 600 ? 8 : 10) * ratio);
    gl.uniform3fv(uniforms.uPaper, PAPER);
    gl.uniform3fv(uniforms.uRing, TRACE);
    gl.bindBuffer(gl.ARRAY_BUFFER, markerBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, markers.subarray(0, markerCount * 3));
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, markerCount);
    gl.disable(gl.BLEND);
  }

  // With reduced motion, the routine on stage is danced out of sight, a few
  // dozen steps per frame, and only the finished long exposure is shown.
  function settle() {
    cancelAnimationFrame(settling);
    let remaining = Math.ceil(
      takes.reduce(
        (longest, take) =>
          Math.max(longest, ROUTINE.duration - (time - take.start)),
        0,
      ) / STEP,
    );
    const chunk = () => {
      settling = 0;
      if (lost || !ink) return;
      const steps = Math.min(remaining, 90);
      for (let index = 0; index < steps; index++) step(PRINT_KEEP);
      remaining -= steps;
      if (remaining > 0) settling = requestAnimationFrame(chunk);
      else {
        takes.length = 0;
        markerCount = 0;
        draw();
      }
    };
    settling = requestAnimationFrame(chunk);
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    // The first frame's timestamp can come from just before start().
    const elapsed = Math.max(0, now - last);
    last = now;
    // Over the first two seconds, count frames that took far too long.
    if (!judged) {
      watched += elapsed;
      watchedFrames += 1;
      if (elapsed > 28) slowFrames += 1;
      if (watched > 2000) {
        judged = true;
        if (slowFrames > watchedFrames / 2) {
          detail = 0.6;
          resize();
        }
      }
    }
    backlog = Math.min(backlog + elapsed / 1000, STEP * 4);
    let steps = 0;
    while (backlog >= STEP) {
      step();
      backlog -= STEP;
      steps += 1;
    }
    if (steps) draw();
  }

  function start() {
    if (frame || lost || !visible || document.hidden || motion.matches) return;
    last = performance.now();
    backlog = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function locate(event) {
    const box = host.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width,
      y: 1 - (event.clientY - box.top) / box.height,
    };
  }

  function noteStir() {
    lastTouch = time;
    if (stirred) return;
    stirred = true;
    onStir?.();
  }

  function cueAt(event) {
    if (!frame) return;
    // Dancers stand on the floor, so only the across position counts.
    cue(locate(event).x);
    noteStir();
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch" || !frame) return;
    const { x, y } = locate(event);
    if (!inside) {
      pointer.previousX = x;
      pointer.previousY = y;
      inside = true;
    }
    pointer.x = x;
    pointer.y = y;
    noteStir();
  }

  function onPointerLeave() {
    inside = false;
  }

  function onPointerDown(event) {
    pointerType = event.pointerType;
    // Taps cue on click instead, so scrolling never starts a dancer.
    if (event.pointerType === "touch") return;
    if (event.button !== 0 || event.target.closest("a, button")) return;
    cueAt(event);
  }

  function onClick(event) {
    if (pointerType !== "touch" || event.target.closest("a, button")) return;
    cueAt(event);
  }

  function onVisibility() {
    if (document.hidden) stop();
    else start();
  }

  function onMotionChange() {
    if (!motion.matches) {
      start();
      return;
    }
    stop();
    if (arrived) {
      // Finish whatever is on stage as a still print.
      if (!takes.length) cue(MARKS[0]);
      settle();
    } else if (visible) arrive();
  }

  function onContextLost(event) {
    event.preventDefault();
    lost = true;
    stop();
    cancelAnimationFrame(settling);
    velocity = pressure = divergence = curl = ink = null;
  }

  function onContextRestored() {
    if (!setup()) return;
    lost = false;
    resize();
    // The old ink went with the context, so the first dancer arrives again.
    takes.length = 0;
    arrived = false;
    if (visible) arrive();
    start();
  }

  // Software renderers can't keep up with the water either. Chrome and Safari
  // only name the real renderer through the debug extension.
  const named = gl.getParameter(gl.RENDERER) || "";
  const info =
    /webkit webgl/i.test(named) && gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : named;
  if (/swiftshader|llvmpipe|software/i.test(renderer)) return null;
  if (!setup()) return null;
  resize();

  const watcher = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && (entry.intersectionRatio >= 0.2 || motion.matches))
        arrive();
      if (visible) start();
      else stop();
    },
    { threshold: [0, 0.2] },
  );
  watcher.observe(host);
  const sizes = new ResizeObserver(() => {
    if (!lost) resize();
  });
  sizes.observe(host);
  host.addEventListener("pointermove", onPointerMove, { passive: true });
  host.addEventListener("pointerleave", onPointerLeave);
  host.addEventListener("pointerdown", onPointerDown, { passive: true });
  host.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibility);
  motion.addEventListener("change", onMotionChange);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  return {
    // The dancers' count, for the title: beats since the water started,
    // whole on each dip, and how much of a dancer is on stage.
    groove() {
      return {
        beat: time / ROUTINE.beat.period,
        energy: takes.reduce((most, take) => Math.max(most, take.alpha), 0),
      };
    },
    destroy() {
      stop();
      cancelAnimationFrame(settling);
      watcher.disconnect();
      sizes.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotionChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (gl.isContextLost()) return;
      [velocity, pressure, ink].forEach((targets) =>
        targets?.forEach(deleteTarget),
      );
      [divergence, curl].forEach((target) => target && deleteTarget(target));
      for (const { program } of Object.values(programs))
        gl.deleteProgram(program);
      gl.deleteBuffer(triangle);
      gl.deleteBuffer(markerBuffer);
    },
  };
}
