// UI text in three languages. Add keys here; every language needs the same keys.
export const LANGS = [
  { code: 'ml', label: 'മലയാളം' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'العربية' },
];

// Text direction and speech voice per language.
export const DIR = { ml: 'ltr', en: 'ltr', ar: 'rtl' };
export const SPEECH_TAG = { ml: 'ml-IN', en: 'en-US', ar: 'ar-SA' };

export const STRINGS = {
  ml: {
    chooseWorkout: 'വർക്കൗട്ട് തിരഞ്ഞെടുക്കൂ',
    home: 'വീട്',
    gym: 'ജിം',
    warmup: 'വാം-അപ്',
    work: 'വ്യായാമം',
    rest: 'വിശ്രമം',
    cooldown: 'കൂൾ-ഡൗൺ',
    round: 'റൗണ്ട്',
    elapsed: 'ചെലവഴിച്ചത്',
    left: 'ബാക്കി',
    upNext: 'അടുത്തത്',
    done: 'വർക്കൗട്ട് പൂർത്തിയായി! 💪',
    figureFallback: '3D ആനിമേഷൻ ഈ ഉപകരണത്തിൽ ലഭ്യമല്ല',
    restSpeech: (name) => `വിശ്രമം. അടുത്തത്: ${name}`,
    doneSpeech: 'വർക്കൗട്ട് പൂർത്തിയായി, നന്നായി!',
    steps: 'ഘട്ടങ്ങൾ',
  },
  en: {
    chooseWorkout: 'Choose a workout',
    home: 'HOME',
    gym: 'GYM',
    warmup: 'Warm-up',
    work: 'WORK',
    rest: 'Rest',
    cooldown: 'Cool-down',
    round: 'Round',
    elapsed: 'ELAPSED',
    left: 'LEFT',
    upNext: 'UP NEXT',
    done: 'Workout complete! 💪',
    figureFallback: '3D animation is not available on this device',
    restSpeech: (name) => `Rest. Next: ${name}`,
    doneSpeech: 'Workout complete. Well done!',
    steps: 'steps',
  },
  ar: {
    chooseWorkout: 'اختر تمرينك',
    home: 'منزل',
    gym: 'جيم',
    warmup: 'الإحماء',
    work: 'تمرين',
    rest: 'راحة',
    cooldown: 'تهدئة',
    round: 'الجولة',
    elapsed: 'المنقضي',
    left: 'المتبقي',
    upNext: 'التالي',
    done: 'اكتمل التمرين! 💪',
    figureFallback: 'الرسوم ثلاثية الأبعاد غير متاحة على هذا الجهاز',
    restSpeech: (name) => `راحة. التالي: ${name}`,
    doneSpeech: 'اكتمل التمرين، أحسنت!',
    steps: 'خطوات',
  },
};
