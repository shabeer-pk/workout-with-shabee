// Joint angles (radians) for each exercise, as a function of phase (0..1 = one repetition).
// Pure math, no three.js, so it can be tested with node.
//
// Conventions (applied in Figure3D):
//   hipL/hipR, shL/shR  forward flex (positive = forward from hanging)
//   kneeL/kneeR         knee bend (positive = shin swings back)
//   elL/elR             elbow bend (positive = forearm bends further forward)
//   hipAbL/hipAbR, abL/abR  out-to-side abduction
//   lean                torso forward lean
//   rootRot             whole-body tilt around the hips (about PLANK for floor exercises)
//   lift                extra height after grounding (jump bounce)

const TAU = Math.PI * 2;
const PLANK = 1.25; // body tilt for plank-type exercises
const PI_2 = Math.PI / 2; // lying on the back (supine)

const bell = (p) => (1 - Math.cos(TAU * p)) / 2; // 0 -> 1 -> 0 over one cycle
const wave = (p) => Math.sin(TAU * p); // -1 -> 1 -> -1 over one cycle

const base = () => ({
  lean: 0, rootRot: 0, lift: 0,
  hipL: 0, hipR: 0, kneeL: 0, kneeR: 0,
  shL: 0.12, shR: 0.12, elL: 0.15, elR: 0.15,
  abL: 0.1, abR: 0.1, hipAbL: 0, hipAbR: 0,
});

export const POSES = {
  rest: (p) => ({ ...base(), lean: 0.03 * wave(p), lift: 0.01 * wave(p) }),

  jumping_jacks: (p) => {
    const k = bell(p);
    return {
      ...base(),
      abL: 0.1 + 2.7 * k, abR: 0.1 + 2.7 * k, // arms sweep up overhead
      shL: 0.1, shR: 0.1, elL: 0.1, elR: 0.1,
      hipAbL: 0.3 * k, hipAbR: 0.3 * k, // legs spread
      lift: 0.12 * Math.abs(wave(p)),
    };
  },

  high_knees: (p) => {
    const s = wave(p);
    return {
      ...base(),
      lean: 0.08,
      hipL: 1.4 * Math.max(0, s), kneeL: 1.4 * Math.max(0, s),
      hipR: 1.4 * Math.max(0, -s), kneeR: 1.4 * Math.max(0, -s),
      shL: 1.1 - 0.5 * s, shR: 1.1 + 0.5 * s,
      elL: 1.5, elR: 1.5,
      lift: 0.05 * Math.abs(s),
    };
  },

  air_squat: (p) => {
    const k = bell(p);
    return {
      ...base(),
      lean: 0.45 * k,
      hipL: 1.3 * k, hipR: 1.3 * k,
      kneeL: 1.1 * k, kneeR: 1.1 * k,
      shL: 1.6, shR: 1.6, elL: 0.2, elR: 0.2,
    };
  },

  push_up: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: PLANK,
      shL: PLANK - 0.85 * k, shR: PLANK - 0.85 * k, // upper arm moves back at the bottom
      elL: 0.85 * k, elR: 0.85 * k, // forearm stays vertical
      abL: 0.25, abR: 0.25,
    };
  },

  mountain_climbers: (p) => {
    const s = wave(p);
    return {
      ...base(),
      rootRot: PLANK,
      shL: PLANK, shR: PLANK, elL: 0, elR: 0,
      hipL: 1.0 * Math.max(0, s), kneeL: 1.0 * Math.max(0, s),
      hipR: 1.0 * Math.max(0, -s), kneeR: 1.0 * Math.max(0, -s),
      abL: 0.2, abR: 0.2,
    };
  },

  reverse_lunge: (p) => {
    const k = bell(p);
    return {
      ...base(),
      lean: 0.12,
      hipL: 1.2 * k, kneeL: 1.45 * k, // front leg bends
      hipR: -0.6 * k, kneeR: 1.3 * k, // back leg steps behind
      shL: 0.2, shR: 0.2, elL: 0.1, elR: 0.1,
    };
  },

  kegel: () => ({ ...base(), lean: 0.02 }), // standing hold; the cue explains the squeeze

  cat_cow: (p) => {
    const s = wave(p);
    return {
      ...base(),
      rootRot: PLANK, shL: PLANK, shR: PLANK, elL: 0, elR: 0,
      hipL: 1.57, hipR: 1.57, kneeL: 1.57, kneeR: 1.57,
      lean: 0.25 * s, abL: 0.2, abR: 0.2,
    };
  },

  leg_swing: (p) => {
    const s = wave(p);
    return { ...base(), lean: 0.05, hipL: 0.6 * s, hipR: -0.6 * s, kneeL: 0.05, kneeR: 0.05 };
  },

  arm_circles: (p) => {
    const s = Math.sin(TAU * p), c = Math.cos(TAU * p);
    return { ...base(), shL: 1.5 + 0.9 * s, shR: 1.5 + 0.9 * s, abL: 1.3 + 0.4 * c, abR: 1.3 + 0.4 * c };
  },

  dead_bug: (p) => {
    const s = wave(p);
    const a = Math.max(0, s), b = Math.max(0, -s);
    return {
      ...base(),
      rootRot: -PI_2,
      shL: Math.PI / 2 - 1.2 * b, shR: Math.PI / 2 - 1.2 * a, elL: 0, elR: 0,
      hipL: 1.5 - 1.2 * a, kneeL: 1.5 - 1.5 * a,
      hipR: 1.5 - 1.2 * b, kneeR: 1.5 - 1.5 * b,
    };
  },

  crunch: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: -PI_2, lean: 0.55 * k,
      hipL: 1.4, hipR: 1.4, kneeL: 1.5, kneeR: 1.5,
      shL: -0.4, shR: -0.4, elL: 0.5, elR: 0.5,
    };
  },

  leg_raise: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: -PI_2,
      hipL: 1.5 * k, hipR: 1.5 * k, kneeL: 0, kneeR: 0,
      shL: 0, shR: 0, abL: 0.3, abR: 0.3,
    };
  },

  glute_bridge: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: -PI_2 + 0.5 * k,
      hipL: 1.2, hipR: 1.2, kneeL: 1.2, kneeR: 1.2,
      shL: 0, shR: 0, abL: 0.6, abR: 0.6,
    };
  },

  donkey_kick: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: PLANK, shL: PLANK, shR: PLANK, elL: 0, elR: 0,
      hipL: 1.5, kneeL: 1.5,
      hipR: 1.5 - 1.8 * k, kneeR: 1.5 - 1.5 * k,
    };
  },

  superman: (p) => {
    const k = bell(p);
    return {
      ...base(),
      rootRot: Math.PI / 2, lean: -0.3 * k,
      shL: 2.6, shR: 2.6, elL: 0, elR: 0,
      hipL: -1.0 * k, hipR: -1.0 * k,
      abL: 0.1, abR: 0.1,
    };
  },

  bird_dog: (p) => {
    const s = wave(p);
    const a = Math.max(0, s), b = Math.max(0, -s);
    return {
      ...base(),
      rootRot: PLANK,
      shL: PLANK + 1.2 * a, shR: PLANK, elL: 0, elR: 0,
      hipL: 1.57, kneeL: 1.57,
      hipR: 1.57 - 1.8 * b, kneeR: 1.57 - 1.5 * b,
    };
  },

  plank: () => ({
    ...base(),
    rootRot: PLANK,
    shL: PLANK, shR: PLANK, elL: 0, elR: 0,
    abL: 0.2, abR: 0.2,
  }),
};

// Seconds for one full repetition of each exercise.
export const PERIOD = {
  rest: 4,
  jumping_jacks: 1.0,
  high_knees: 0.8,
  air_squat: 2.4,
  push_up: 2.4,
  mountain_climbers: 1.0,
  reverse_lunge: 2.6,
  plank: 2.0,
  kegel: 4,
  cat_cow: 4,
  leg_swing: 1.6,
  arm_circles: 2.4,
  dead_bug: 2.4,
  crunch: 2.0,
  leg_raise: 2.6,
  glute_bridge: 2.4,
  donkey_kick: 2.4,
  superman: 2.6,
  bird_dog: 3.0,
};

// Pose for an exercise at a given phase (any number; wrapped into 0..1).
export function poseFor(exerciseId, phase) {
  const fn = POSES[exerciseId] ?? POSES.rest;
  const p = phase - Math.floor(phase);
  return fn(p);
}
