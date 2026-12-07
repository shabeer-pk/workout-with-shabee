// Workout plans. Gym workouts (sets/reps/weight) come in Phase 3.
export const WORKOUTS = [
  {
    id: 'home-full-body',
    name: { en: 'Home Full Body', ml: 'വീട്ടിലെ ഫുൾ ബോഡി', ar: 'تمرين الجسم كامل في المنزل' },
    mode: 'home',
    warmup: [
      { exercise: 'jumping_jacks', seconds: 30 },
      { exercise: 'high_knees', seconds: 30 },
    ],
    circuit: {
      rounds: 3,
      restBetweenExercises: 10,
      restBetweenRounds: 60,
      exercises: [
        { exercise: 'air_squat', seconds: 40 },
        { exercise: 'push_up', seconds: 30 },
        { exercise: 'mountain_climbers', seconds: 30 },
        { exercise: 'reverse_lunge', seconds: 40 },
      ],
    },
    cooldown: [{ exercise: 'plank', seconds: 30 }],
  },
  {
    id: 'home-quick-hiit',
    name: { en: 'Quick HIIT (15 min)', ml: 'വേഗത്തിലുള്ള HIIT (15 മിനിറ്റ്)', ar: 'HIIT سريع (15 دقيقة)' },
    mode: 'home',
    warmup: [{ exercise: 'jumping_jacks', seconds: 30 }],
    circuit: {
      rounds: 2,
      restBetweenExercises: 10,
      restBetweenRounds: 45,
      exercises: [
        { exercise: 'mountain_climbers', seconds: 40 },
        { exercise: 'air_squat', seconds: 40 },
        { exercise: 'push_up', seconds: 40 },
        { exercise: 'high_knees', seconds: 40 },
      ],
    },
    cooldown: [{ exercise: 'plank', seconds: 20 }],
  },
  {
    id: 'kegel-mobility',
    name: { en: 'Kegel & Mobility', ml: 'കീഗൽ & മൊബിലിറ്റി', ar: 'كيغل والمرونة' },
    mode: 'home',
    warmup: [
      { exercise: 'arm_circles', seconds: 30 },
      { exercise: 'leg_swing', seconds: 30 },
    ],
    circuit: {
      rounds: 2,
      restBetweenExercises: 15,
      restBetweenRounds: 30,
      exercises: [
        { exercise: 'cat_cow', seconds: 40 },
        { exercise: 'kegel', seconds: 30 },
        { exercise: 'glute_bridge', seconds: 40 },
        { exercise: 'superman', seconds: 30 },
      ],
    },
    cooldown: [{ exercise: 'rest', seconds: 30 }],
  },
  {
    id: 'core-strength',
    name: { en: 'Core & Belly Strength', ml: 'കോർ & വയർ സ്ട്രെങ്ത്ത്', ar: 'قوة الجذع والبطن' },
    mode: 'home',
    warmup: [{ exercise: 'high_knees', seconds: 30 }],
    circuit: {
      rounds: 3,
      restBetweenExercises: 15,
      restBetweenRounds: 45,
      exercises: [
        { exercise: 'crunch', seconds: 40 },
        { exercise: 'dead_bug', seconds: 40 },
        { exercise: 'leg_raise', seconds: 40 },
        { exercise: 'bird_dog', seconds: 40 },
        { exercise: 'plank', seconds: 30 },
      ],
    },
    cooldown: [{ exercise: 'rest', seconds: 30 }],
  },
  {
    id: 'glutes-back',
    name: { en: 'Glutes & Back', ml: 'ഗ്ലൂട്ട്സും ബാക്കും', ar: 'الأرداف والظهر' },
    mode: 'home',
    warmup: [
      { exercise: 'leg_swing', seconds: 30 },
      { exercise: 'cat_cow', seconds: 30 },
    ],
    circuit: {
      rounds: 3,
      restBetweenExercises: 15,
      restBetweenRounds: 60,
      exercises: [
        { exercise: 'glute_bridge', seconds: 40 },
        { exercise: 'donkey_kick', seconds: 40 },
        { exercise: 'superman', seconds: 40 },
        { exercise: 'reverse_lunge', seconds: 40 },
      ],
    },
    cooldown: [{ exercise: 'rest', seconds: 30 }],
  },
  {
    id: 'full-strength',
    name: { en: 'Full Body Strength', ml: 'ഫുൾ ബോഡി സ്ട്രെങ്ത്ത്', ar: 'قوة الجسم كامل' },
    mode: 'home',
    warmup: [{ exercise: 'jumping_jacks', seconds: 30 }],
    circuit: {
      rounds: 3,
      restBetweenExercises: 15,
      restBetweenRounds: 60,
      exercises: [
        { exercise: 'air_squat', seconds: 40 },
        { exercise: 'push_up', seconds: 30 },
        { exercise: 'glute_bridge', seconds: 40 },
        { exercise: 'mountain_climbers', seconds: 30 },
        { exercise: 'plank', seconds: 30 },
      ],
    },
    cooldown: [{ exercise: 'rest', seconds: 30 }],
  },
];
