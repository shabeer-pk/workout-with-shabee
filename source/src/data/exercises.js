// Exercise library. Names and cues are in English (en), Malayalam (ml) and Arabic (ar).
export const EXERCISES = {
  jumping_jacks: {
    name: { en: 'Jumping Jacks', ml: 'ജമ്പിങ് ജാക്സ്', ar: 'قفزات جاك' },
    cue: {
      en: 'Arms up, feet wide, stay light',
      ml: 'കൈകൾ മുകളിലേക്ക്, കാലുകൾ അകറ്റി, ലഘുവായി ചാടൂ',
      ar: 'ارفع ذراعيك، افرد ساقيك، واقفز بخفة',
    },
  },
  high_knees: {
    name: { en: 'High Knees', ml: 'ഹൈ നീസ്', ar: 'رفع الركب' },
    cue: {
      en: 'Knees to hip height, fast arms',
      ml: 'കാൽമുട്ട് ഇടുപ്പിന്റെ ഉയരത്തിൽ, കൈകൾ വേഗത്തിൽ',
      ar: 'ارفع ركبتيك إلى مستوى الورك، وحرّك ذراعيك بسرعة',
    },
  },
  air_squat: {
    name: { en: 'Air Squat', ml: 'എയർ സ്ക്വാറ്റ്', ar: 'القرفصاء' },
    cue: {
      en: 'Hips back, chest up, knees track toes',
      ml: 'ഇടുപ്പ് പിന്നോട്ട്, നെഞ്ച് നിവർന്ന്, മുട്ട് കാൽവിരലിന്റെ ദിശയിൽ',
      ar: 'ادفع وركيك للخلف، وأبقِ صدرك مرفوعًا، والركبتان باتجاه أصابع القدم',
    },
  },
  push_up: {
    name: { en: 'Push-Up', ml: 'പുഷ്-അപ്', ar: 'تمرين الضغط' },
    cue: {
      en: 'Straight body line, elbows at 45 degrees',
      ml: 'ശരീരം നേരെ, കൈമുട്ട് 45 ഡിഗ്രിയിൽ',
      ar: 'جسم مستقيم، والمرفقان بزاوية 45 درجة',
    },
  },
  mountain_climbers: {
    name: { en: 'Mountain Climbers', ml: 'മൗണ്ടൻ ക്ലൈംബേഴ്സ്', ar: 'متسلق الجبال' },
    cue: {
      en: 'Hands planted, drive knees fast',
      ml: 'കൈകൾ ഉറപ്പിച്ച്, കാൽമുട്ടുകൾ വേഗത്തിൽ',
      ar: 'ثبّت يديك، واسحب ركبتيك بسرعة',
    },
  },
  reverse_lunge: {
    name: { en: 'Reverse Lunge', ml: 'റിവേഴ്സ് ലഞ്ച്', ar: 'الطعنة الخلفية' },
    cue: {
      en: 'Step back, lower until both knees bend',
      ml: 'ഒരു കാൽ പിന്നോട്ട്, ഇരു മുട്ടുകളും വളയുന്നതുവരെ താഴൂ',
      ar: 'خطوة للخلف، وانزل حتى تنحني الركبتان',
    },
  },
  plank: {
    name: { en: 'Plank', ml: 'പ്ലാങ്ക്', ar: 'البلانك' },
    cue: {
      en: 'Elbows under shoulders, squeeze core',
      ml: 'കൈമുട്ട് തോളിനു താഴെ, വയർ മുറുക്കൂ',
      ar: 'المرفقان تحت الكتفين، وشدّ عضلات البطن',
    },
  },
  kegel: {
    name: { en: 'Kegel Hold', ml: 'കീഗൽ ഹോൾഡ്', ar: 'تمرين كيغل' },
    cue: {
      en: 'Squeeze the pelvic floor as if stopping urine, hold 5 seconds, release. Keep breathing',
      ml: 'മൂത്രം പിടിച്ചുനിർത്തുന്നതുപോലെ പേശി മുറുക്കി 5 സെക്കൻഡ് പിടിക്കൂ, പിന്നെ വിടൂ. ശ്വാസം അടക്കരുത്',
      ar: 'اشدّ عضلات قاع الحوض كأنك تحبس البول، وامسك 5 ثوانٍ ثم أرخِ. لا تحبس أنفاسك',
    },
  },
  cat_cow: {
    name: { en: 'Cat-Cow', ml: 'ക്യാറ്റ്-കൗ', ar: 'القط والبقرة' },
    cue: {
      en: 'Arch the back up, then drop the belly and lift the chest slowly',
      ml: 'പുറം ഉയർത്തി, പിന്നെ വയർ താഴ്ത്തി നെഞ്ച് ഉയർത്തൂ, സാവധാനം',
      ar: 'ارفع ظهرك للأعلى، ثم أنزل بطنك وارفع صدرك ببطء',
    },
  },
  leg_swing: {
    name: { en: 'Standing Leg Swing', ml: 'ലെഗ് സ്വിങ്', ar: 'تأرجح الساق' },
    cue: {
      en: 'Hold a wall and swing one leg forward and back gently',
      ml: 'ചുവരിൽ പിടിച്ച്, ഒരു കാൽ മുന്നോട്ടും പിന്നോട്ടും മെല്ലെ ആട്ടൂ',
      ar: 'امسك الحائط وأرجح ساقًا للأمام والخلف بلطف',
    },
  },
  arm_circles: {
    name: { en: 'Arm Circles', ml: 'കൈ വൃത്തങ്ങൾ', ar: 'دوائر الذراعين' },
    cue: {
      en: 'Arms out wide, small circles, then big circles',
      ml: 'കൈകൾ വിടർത്തി ചെറുതും വലുതുമായ വൃത്തങ്ങൾ',
      ar: 'افرد ذراعيك، وارسم دوائر صغيرة ثم كبيرة',
    },
  },
  dead_bug: {
    name: { en: 'Dead Bug', ml: 'ഡെഡ് ബഗ്', ar: 'الحشرة الميتة' },
    cue: {
      en: 'Keep lower back flat, extend the opposite arm and leg slowly',
      ml: 'പുറം നിലത്ത് അമർത്തി, എതിർ കൈയും കാലും സാവധാനം നീട്ടൂ',
      ar: 'ثبّت أسفل ظهرك على الأرض، ومُدّ الذراع والساق المتقابلتين ببطء',
    },
  },
  crunch: {
    name: { en: 'Crunch', ml: 'ക്രഞ്ച്', ar: 'الكرانش' },
    cue: {
      en: 'Lift the shoulders off the floor, do not pull the neck',
      ml: 'തോളുകൾ നിലത്തുനിന്ന് ഉയർത്തൂ, കഴുത്ത് വലിക്കരുത്',
      ar: 'ارفع كتفيك عن الأرض، ولا تشد رقبتك',
    },
  },
  leg_raise: {
    name: { en: 'Leg Raise', ml: 'ലെഗ് റൈസ്', ar: 'رفع الساقين' },
    cue: {
      en: 'Legs straight, raise slowly, lower without touching the floor',
      ml: 'കാലുകൾ നേരെ, സാവധാനം ഉയർത്തി, നിലം തൊടാതെ താഴ്ത്തൂ',
      ar: 'ساقان مستقيمتان، ارفعهما ببطء وأنزلهما دون لمس الأرض',
    },
  },
  glute_bridge: {
    name: { en: 'Glute Bridge', ml: 'ഗ്ലൂട്ട് ബ്രിഡ്ജ്', ar: 'جسر الأرداف' },
    cue: {
      en: 'Push through the heels, squeeze the glutes at the top',
      ml: 'കുതികാലിൽ അമർത്തി ഇടുപ്പ് ഉയർത്തൂ, മുകളിൽ ഗ്ലൂട്ട്സ് മുറുക്കൂ',
      ar: 'ادفع بكعبيك وارفع وركيك، واشدّ الأرداف في الأعلى',
    },
  },
  donkey_kick: {
    name: { en: 'Donkey Kick', ml: 'ഡോങ്കി കിക്ക്', ar: 'ركلة الحمار' },
    cue: {
      en: 'Kick one leg back and up, keep the hips level',
      ml: 'ഒരു കാൽ പിന്നോട്ടും മുകളിലേക്കും, ഇടുപ്പ് നിരപ്പിൽ',
      ar: 'ارفع ساقًا للخلف وللأعلى، وأبقِ الوركين مستويين',
    },
  },
  superman: {
    name: { en: 'Superman', ml: 'സൂപ്പർമാൻ', ar: 'سوبرمان' },
    cue: {
      en: 'Lie face down, lift arms and legs together',
      ml: 'കമിഴ്ന്ന് കിടന്ന്, കൈകളും കാലുകളും ഒരുമിച്ച് ഉയർത്തൂ',
      ar: 'استلقِ على بطنك، وارفع الذراعين والساقين معًا',
    },
  },
  bird_dog: {
    name: { en: 'Bird Dog', ml: 'ബേർഡ് ഡോഗ്', ar: 'كلب الطيور' },
    cue: {
      en: 'Extend the opposite arm and leg, hold steady',
      ml: 'എതിർ കൈയും കാലും നീട്ടി, സ്ഥിരമായി പിടിക്കൂ',
      ar: 'مُدّ الذراع والساق المتقابلتين واثبت',
    },
  },
  rest: {
    name: { en: 'Rest', ml: 'വിശ്രമം', ar: 'راحة' },
    cue: {
      en: 'Breathe. Shake out the arms',
      ml: 'ശ്വാസം എടുക്കൂ, കൈകൾ കുടഞ്ഞ് അയക്കൂ',
      ar: 'تنفّس، وأرخِ ذراعيك',
    },
  },
};

// Name or cue in the chosen language, falling back to English.
export function exName(id, lang) {
  const e = EXERCISES[id] ?? EXERCISES.rest;
  return e.name[lang] ?? e.name.en;
}

export function exCue(id, lang) {
  const e = EXERCISES[id] ?? EXERCISES.rest;
  return e.cue[lang] ?? e.cue.en;
}
