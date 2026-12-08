// The routine the dancers perform in the contact section.
//
// The movement is real: Dance Vision tracked one of the two dancers in a
// short TikTok routine (see ../assets/contact-dance/SOURCES.md). The video
// stops at the dancers' shins, so the recording holds the head, arms and
// hips. Here the feet stand on the floor under the hips and the knees bend
// as the hips bounce. Gaps where the tracker lost the dancer are bridged, a
// short Gaussian takes out its frame-to-frame jitter, and the routine is
// measured in body heights so it can be placed at any size.

import recording from "../assets/contact-dance/tracks.json";

const SMOOTHING = 1.6; // frames
// The feet follow the hips this slowly, so the hips sway over planted feet.
const STANCE_SMOOTHING = 9; // frames
// Thigh and shin, each as a share of the head-to-hip length.
const BONE = 0.58;

// Head, shoulders, elbows, wrists, hips, knees and ankles: the thirteen
// points of a classic point-light figure. The recording supplies the first
// nine, in this order.
export const JOINT_COUNT = 13;
const HEAD = 0;
const HIPS = [7, 8];
// The joints that carry ink: the wrists. The rest of the body only moves
// the water.
export const INKED_JOINTS = [5, 6];

function bridgeGaps(points) {
  const known = points.flatMap((point, index) => (point ? [index] : []));
  return points.map((point, index) => {
    if (point) return point;
    const before = known.findLast((frame) => frame < index);
    const after = known.find((frame) => frame > index);
    if (before === undefined) return points[after];
    if (after === undefined) return points[before];
    const t = (index - before) / (after - before);
    const [ax, ay] = points[before];
    const [bx, by] = points[after];
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  });
}

function smooth(values, sigma = SMOOTHING) {
  const radius = Math.ceil(sigma * 2.5);
  const weights = [];
  for (let offset = -radius; offset <= radius; offset++)
    weights.push(Math.exp(-(offset * offset) / (2 * sigma * sigma)));
  return values.map((_, index) => {
    let sum = 0;
    let total = 0;
    for (let offset = -radius; offset <= radius; offset++) {
      const frame = Math.min(values.length - 1, Math.max(0, index + offset));
      sum += values[frame] * weights[offset + radius];
      total += weights[offset + radius];
    }
    return sum / total;
  });
}

const percentile = (values, share) =>
  [...values].sort((a, b) => a - b)[Math.round((values.length - 1) * share)];

function buildRoutine({ fps, frames: recorded, beat }) {
  const frames = recorded.length;
  // Image coordinates, x right and y down, per joint and frame.
  const xs = [];
  const ys = [];
  for (let joint = 0; joint < recorded.find(Boolean).length; joint++) {
    const filled = bridgeGaps(recorded.map((frame) => frame && frame[joint]));
    xs.push(smooth(filled.map(([x]) => x)));
    ys.push(smooth(filled.map(([, y]) => y)));
  }

  const hipY = ys[HIPS[0]].map((y, frame) => (y + ys[HIPS[1]][frame]) / 2);
  const torso = percentile(
    hipY.map((y, frame) => y - ys[HEAD][frame]),
    0.5,
  );
  const bone = BONE * torso;
  // The floor is a straight leg below the hips at their highest, so the
  // knees bend whenever the hips drop.
  const floor = percentile(hipY, 0.05) + 2 * bone * 0.985;
  // Which way is outward for each hip, and where each foot stands.
  const outward = Math.sign(
    percentile(
      xs[HIPS[0]].map((x, frame) => x - xs[HIPS[1]][frame]),
      0.5,
    ),
  );
  const sides = HIPS.map((hip, side) => {
    const away = side === 0 ? outward : -outward;
    const feet = smooth(xs[hip], STANCE_SMOOTHING);
    return { hip, away, feet: feet.map((x) => x + away * 0.06 * torso) };
  });
  for (const joint of [9, 10, 11, 12]) {
    xs[joint] = new Array(frames);
    ys[joint] = new Array(frames);
  }
  for (let frame = 0; frame < frames; frame++) {
    sides.forEach(({ hip, away, feet }, side) => {
      const hx = xs[hip][frame];
      const hy = ys[hip][frame];
      let ax = feet[frame];
      let ay = floor;
      let reach = Math.hypot(ax - hx, ay - hy);
      // A hip that rises past a straight leg lifts the heel with it.
      if (reach > 2 * bone) {
        ax = hx + ((ax - hx) * 2 * bone) / reach;
        ay = hy + ((ay - hy) * 2 * bone) / reach;
        reach = 2 * bone;
      }
      // Seen from the front, a bending knee comes forward and a little out.
      const bend = Math.sqrt(Math.max(0, bone * bone - (reach * reach) / 4));
      xs[9 + side][frame] = (hx + ax) / 2 + away * 0.35 * bend;
      ys[9 + side][frame] = (hy + ay) / 2;
      xs[11 + side][frame] = ax;
      ys[11 + side][frame] = ay;
    });
  }

  // One body height, floor to head, is the routine's unit of length, and
  // it is placed by the middle of the hips standing on the floor.
  const height = percentile(
    ys[HEAD].map((y) => floor - y),
    0.5,
  );
  const originX = percentile(
    xs[HIPS[0]].map((x, frame) => (x + xs[HIPS[1]][frame]) / 2),
    0.5,
  );
  const stride = JOINT_COUNT * 2;
  const data = new Float32Array(frames * stride);
  const extent = [Infinity, -Infinity, Infinity, -Infinity];
  for (let frame = 0; frame < frames; frame++) {
    for (let joint = 0; joint < JOINT_COUNT; joint++) {
      const x = (xs[joint][frame] - originX) / height;
      // Image rows run down the page; the pool measures up from the floor.
      const y = (floor - ys[joint][frame]) / height;
      data[frame * stride + joint * 2] = x;
      data[frame * stride + joint * 2 + 1] = y;
      extent[0] = Math.min(extent[0], x);
      extent[1] = Math.max(extent[1], x);
      extent[2] = Math.min(extent[2], y);
      extent[3] = Math.max(extent[3], y);
    }
  }
  return {
    fps,
    frames,
    duration: (frames - 1) / fps,
    data,
    extent,
    // The music's beat, in seconds, placed where the dancer dips.
    beat,
  };
}

export const ROUTINE = buildRoutine(recording);

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  return (
    0.5 *
    (2 * p1 +
      (p2 - p0) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (3 * p1 - p0 - 3 * p2 + p3) * t2 * t)
  );
}

/**
 * Writes every joint of the routine at `time` seconds into `out`, as x, y
 * pairs in body heights from the middle of the dancer's feet.
 */
export function samplePose(routine, time, out) {
  const { data, frames, fps } = routine;
  const stride = JOINT_COUNT * 2;
  const position = Math.min(Math.max(time * fps, 0), frames - 1);
  const frame = Math.min(Math.floor(position), frames - 2);
  const t = position - frame;
  const a = Math.max(frame - 1, 0) * stride;
  const b = frame * stride;
  const c = (frame + 1) * stride;
  const d = Math.min(frame + 2, frames - 1) * stride;
  for (let index = 0; index < stride; index++)
    out[index] = catmullRom(
      data[a + index],
      data[b + index],
      data[c + index],
      data[d + index],
      t,
    );
  return out;
}
