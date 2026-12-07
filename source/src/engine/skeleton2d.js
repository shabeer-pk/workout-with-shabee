// Side-view stick figure from the same joint angles as the 3D rig (engine/poses.js).
// Points are [y, z] in figure units: z is forward (the figure faces +z), y is up.
// Used when 3D is not available on the device.

export const R_FOOT = 0.085; // radius of the shin/foot capsule
export const R_HAND = 0.055; // radius of the forearm/hand capsule

// Rotate a [y, z] vector by angle a (same convention as rotation.x in three.js).
const rot = (v, a) => [
  v[0] * Math.cos(a) - v[1] * Math.sin(a),
  v[0] * Math.sin(a) + v[1] * Math.cos(a),
];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

// Returns named points in world-ish coordinates, grounded so the lowest hand or foot touches y = 0.
export function skeleton(pose) {
  const neck = rot([0.55, 0], pose.lean);
  const head = rot([0.82, 0], pose.lean);

  // Arms: abduction (sideways) is not visible from the side, so it is shown as a lift.
  const arm = (k) => {
    const flex = pose[`sh${k}`] + Math.max(0, pose[`ab${k}`] - 0.2) * 0.8;
    const rs = pose.lean - flex;
    const re = rs - pose[`el${k}`];
    const elbow = add(neck, rot([-0.3, 0], rs));
    const hand = add(elbow, rot([-0.28, 0], re));
    return { elbow, hand };
  };

  // Legs: hip and knee angles accumulate down the chain.
  const leg = (k) => {
    const rh = -pose[`hip${k}`];
    const rk = rh + pose[`knee${k}`];
    const knee = rot([-0.42, 0], rh);
    const ankle = add(knee, rot([-0.42, 0], rk));
    return { knee, ankle };
  };

  const armL = arm('L');
  const armR = arm('R');
  const legL = leg('L');
  const legR = leg('R');

  const raw = {
    hip: [0, 0],
    neck,
    head,
    elbowL: armL.elbow,
    handL: armL.hand,
    elbowR: armR.elbow,
    handR: armR.hand,
    kneeL: legL.knee,
    ankleL: legL.ankle,
    kneeR: legR.knee,
    ankleR: legR.ankle,
  };

  // Whole-body tilt (plank, lying down), then ground the lowest tip.
  const pts = {};
  for (const [key, value] of Object.entries(raw)) pts[key] = rot(value, pose.rootRot);

  const lowest = Math.min(
    pts.ankleL[0] - R_FOOT,
    pts.ankleR[0] - R_FOOT,
    pts.handL[0] - R_HAND,
    pts.handR[0] - R_HAND
  );
  const dy = -lowest + pose.lift;
  for (const key of Object.keys(pts)) pts[key] = [pts[key][0] + dy, pts[key][1]];
  return pts;
}
