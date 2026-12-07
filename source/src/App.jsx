import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { WORKOUTS } from './data/workouts.js';
import { exName, exCue } from './data/exercises.js';
import {
  buildTimeline,
  totalSeconds,
  createSession,
  toggle,
  next,
  prev,
  tick,
} from './engine/timer.js';
import Figure3D from './components/Figure3D.jsx';
import { unlockAudio, beep, speak } from './sound.js';
import { LANGS, DIR, SPEECH_TAG, STRINGS } from './i18n.js';

const fmt = (sec) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// Unique exercise ids in the order they appear in a workout.
function exercisesOf(workout) {
  const ids = [
    ...(workout.warmup ?? []).map((i) => i.exercise),
    ...(workout.circuit?.exercises ?? []).map((i) => i.exercise),
    ...(workout.cooldown ?? []).map((i) => i.exercise),
  ];
  return [...new Set(ids)];
}

// Shows the error on screen instead of a blank page.
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="app-error">
          <strong>Error / پیش آمد خطا</strong>
          <pre>{String(this.state.error?.stack || this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [lang, setLang] = useState('ml');
  const [workout, setWorkout] = useState(null);

  // Language sets text direction for the whole page (Arabic reads right to left).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = DIR[lang];
  }, [lang]);

  return workout ? (
    <Session workout={workout} lang={lang} onExit={() => setWorkout(null)} />
  ) : (
    <Home lang={lang} onLang={setLang} onPick={setWorkout} />
  );
}

function LangSwitch({ lang, onLang }) {
  return (
    <div className="lang-switch">
      {LANGS.map((l) => (
        <button
          key={l.code}
          className={l.code === lang ? 'active' : ''}
          onClick={() => onLang(l.code)}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

function Home({ lang, onLang, onPick }) {
  const t = STRINGS[lang];
  return (
    <main className="home">
      <p className="creator">Created by Shabee</p>
      <header className="home-top">
        <h1>Workout with Shabee</h1>
        <LangSwitch lang={lang} onLang={onLang} />
      </header>
      <p className="muted">{t.chooseWorkout}</p>
      <ul className="workout-list">
        {WORKOUTS.map((w) => {
          const steps = buildTimeline(w);
          const ids = exercisesOf(w);
          return (
            <li key={w.id}>
              <button className="workout-card" onClick={() => onPick(w)}>
                <Figure3D
                  exercises={ids}
                  cycleSeconds={2.5}
                  height={170}
                  fallback={t.figureFallback}
                />
                <span className="card-body">
                  <span className="tag">{w.mode === 'home' ? t.home : t.gym}</span>
                  <span className="workout-name">{w.name[lang] ?? w.name.en}</span>
                  <span className="muted">
                    {fmt(totalSeconds(steps))} · {ids.map((id) => exName(id, lang)).join(' · ')}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

// Announce a step: a beep, then the spoken cue in the chosen language.
function announce(step, voiceOn, lang) {
  const t = STRINGS[lang];
  const tag = SPEECH_TAG[lang];
  if (step.kind === 'rest') {
    beep(440, 300);
    speak(t.restSpeech(exName(step.nextExercise, lang)), voiceOn, tag);
  } else {
    beep(880, 300);
    speak(`${exName(step.exercise, lang)}. ${exCue(step.exercise, lang)}`, voiceOn, tag);
  }
}

function Session({ workout, lang, onExit }) {
  const t = STRINGS[lang];
  const steps = useMemo(() => buildTimeline(workout), [workout]);
  const total = useMemo(() => totalSeconds(steps), [steps]);
  const [session, setSession] = useState(() => createSession(steps));
  const [voice, setVoice] = useState(true);

  // The clock and the timer callbacks read the latest state through refs,
  // so the interval never works on a stale copy.
  const sessionRef = useRef(session);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const langRef = useRef(lang);
  langRef.current = lang;
  const lastTick = useRef(null);

  // Apply a new state and handle the sound for the change.
  const commit = (prev, n) => {
    sessionRef.current = n;
    setSession(n);
    if (n === prev) return;
    if (n.status === 'done' && prev.status !== 'done') {
      beep(660, 180);
      speak(STRINGS[langRef.current].doneSpeech, voiceRef.current, SPEECH_TAG[langRef.current]);
    } else if (n.status !== 'done' && (n.index !== prev.index || (prev.status !== 'running' && n.status === 'running'))) {
      announce(n.steps[n.index], voiceRef.current, langRef.current);
    }
  };

  const update = (fn) => {
    const prev = sessionRef.current;
    commit(prev, fn(prev));
  };

  // Clock: advance by real elapsed time, so the timer stays accurate.
  useEffect(() => {
    if (session.status !== 'running') {
      lastTick.current = null;
      return;
    }
    const id = setInterval(() => {
      const now = performance.now();
      const dt = lastTick.current == null ? 0 : (now - lastTick.current) / 1000;
      lastTick.current = now;
      const prev = sessionRef.current;
      const n = tick(prev, dt);
      if (n === prev) return;
      // Countdown beeps for the last three seconds of a step.
      if (n.status === 'running' && n.index === prev.index) {
        const c = Math.ceil(n.remaining);
        if (c >= 1 && c <= 3 && c !== Math.ceil(prev.remaining)) beep(990, 120);
      }
      commit(prev, n);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.status]);

  // Keep the screen on while running (where supported).
  useEffect(() => {
    if (session.status !== 'running' || !('wakeLock' in navigator)) return;
    let lock;
    navigator.wakeLock.request('screen').then((l) => (lock = l)).catch(() => {});
    return () => lock?.release();
  }, [session.status]);

  const current = steps[session.index];
  if (!current) return null;

  const isRest = current.kind === 'rest';
  const exId = isRest ? 'rest' : current.exercise;
  const shownId = isRest ? current.nextExercise : current.exercise;
  const elapsed = Math.min(session.elapsed, total);
  const upcoming = steps.slice(session.index + 1, session.index + 4);
  const progress = 1 - session.remaining / current.seconds;
  const kindLabel = { warmup: t.warmup, work: t.work, rest: t.rest, cooldown: t.cooldown }[current.kind];

  const onPlay = () => {
    unlockAudio(); // must run inside a tap for iOS/Android to allow sound
    update((s) => {
      if (s.status === 'done') return createSession(steps);
      return toggle(s);
    });
  };

  return (
    <main className={`session ${isRest ? 'is-rest' : ''}`}>
      <header className="session-top">
        <button className="ghost" onClick={onExit}>✕</button>
        <div className="session-title">
          <strong>{workout.name[lang] ?? workout.name.en}</strong>
          <span className="muted">
            {current.kind === 'work' && `${t.round} ${current.round}/${current.rounds} · ${current.index}/${current.count}`}
            {current.kind === 'rest' && `${t.round} ${current.round}/${current.rounds} · ${t.rest}`}
            {(current.kind === 'warmup' || current.kind === 'cooldown') && kindLabel}
          </span>
        </div>
        <div className="clock">
          <span>{t.elapsed} {fmt(elapsed)}</span>
          <span>{t.left} {fmt(total - elapsed)}</span>
        </div>
      </header>

      <div className="progress-bar"><div style={{ width: `${(elapsed / total) * 100}%` }} /></div>

      <section className="stage">
        <Figure3D exercises={[exId]} height={280} fallback={t.figureFallback} />
        <div className="timer-block">
          <div className="ring" style={{ '--p': Math.min(1, Math.max(0, progress)) }}>
            <span className="big">{fmt(session.remaining)}</span>
            <span className="muted">{kindLabel}</span>
          </div>
          <h2>{exName(shownId, lang)}</h2>
          <p className="cue">{exCue(shownId, lang)}</p>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section className="up-next">
          <span className="muted">{t.upNext}</span>
          {upcoming.map((s, i) => (
            <span key={session.index + 1 + i} className="chip">
              {exName(s.kind === 'rest' ? s.nextExercise : s.exercise, lang)}
              {s.kind !== 'rest' && ` · ${fmt(s.seconds)}`}
            </span>
          ))}
        </section>
      )}

      <footer className="controls">
        <button className="ghost" onClick={() => setVoice((v) => !v)}>{voice ? '🔊' : '🔇'}</button>
        <button className="ghost" onClick={() => update((s) => prev(s))}>⏮</button>
        <button className="play" onClick={onPlay}>
          {session.status === 'running' ? '⏸' : session.status === 'done' ? '↺' : '▶'}
        </button>
        <button className="ghost" onClick={() => update((s) => next(s))}>⏭</button>
      </footer>

      {session.status === 'done' && <p className="done">{t.done}</p>}
    </main>
  );
}
