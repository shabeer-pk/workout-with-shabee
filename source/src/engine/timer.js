// Pure timer logic: no React, no DOM. Easy to test with `node --test`.

// Turn a workout definition into a flat list of timed steps.
// Workout shape:
// {
//   warmup:   [{ exercise, seconds }],
//   circuit:  { rounds, exercises: [{ exercise, seconds }], restBetweenExercises, restBetweenRounds },
//   cooldown: [{ exercise, seconds }],
// }
export function buildTimeline(workout) {
  const steps = [];

  (workout.warmup ?? []).forEach((item) =>
    steps.push({ kind: 'warmup', exercise: item.exercise, seconds: item.seconds })
  );

  const circuit = workout.circuit;
  if (circuit) {
    const { rounds, exercises, restBetweenExercises = 0, restBetweenRounds = 0 } = circuit;
    for (let round = 1; round <= rounds; round++) {
      exercises.forEach((item, i) => {
        steps.push({
          kind: 'work',
          exercise: item.exercise,
          seconds: item.seconds,
          round,
          rounds,
          index: i + 1,
          count: exercises.length,
        });

        const isLastInRound = i === exercises.length - 1;
        const isLastRound = round === rounds;

        if (!isLastInRound && restBetweenExercises > 0) {
          steps.push({
            kind: 'rest',
            seconds: restBetweenExercises,
            nextExercise: exercises[i + 1].exercise,
            round,
            rounds,
          });
        }
        if (isLastInRound && !isLastRound && restBetweenRounds > 0) {
          steps.push({
            kind: 'rest',
            seconds: restBetweenRounds,
            nextExercise: exercises[0].exercise,
            round: round + 1,
            rounds,
          });
        }
      });
    }
  }

  (workout.cooldown ?? []).forEach((item) =>
    steps.push({ kind: 'cooldown', exercise: item.exercise, seconds: item.seconds })
  );

  return steps.filter((s) => s.seconds > 0);
}

export function totalSeconds(steps) {
  return steps.reduce((sum, s) => sum + s.seconds, 0);
}

// Session state. status: 'ready' | 'running' | 'paused' | 'done'
export function createSession(steps) {
  return {
    steps,
    index: 0,
    remaining: steps.length ? steps[0].seconds : 0,
    elapsed: 0,
    status: steps.length ? 'ready' : 'done',
  };
}

export function start(s) {
  if (s.status === 'done' || s.status === 'running') return s;
  return { ...s, status: 'running' };
}

export function pause(s) {
  return s.status === 'running' ? { ...s, status: 'paused' } : s;
}

export function toggle(s) {
  return s.status === 'running' ? pause(s) : start(s);
}

export function goTo(s, index) {
  if (index < 0 || index >= s.steps.length) return s;
  return { ...s, index, remaining: s.steps[index].seconds };
}

export function next(s) {
  if (s.index >= s.steps.length - 1) {
    return { ...s, remaining: 0, status: 'done' };
  }
  return goTo(s, s.index + 1);
}

export function prev(s) {
  return goTo(s, Math.max(0, s.index - 1));
}

// Advance the clock by `dt` seconds. Moves through steps when a step runs out.
export function tick(s, dt) {
  if (s.status !== 'running') return s;

  const last = s.steps.length - 1;
  let { index, remaining } = s;
  const elapsed = s.elapsed + dt;
  remaining -= dt;

  while (remaining <= 0) {
    if (index >= last) {
      return { ...s, index, remaining: 0, elapsed, status: 'done' };
    }
    index += 1;
    remaining += s.steps[index].seconds;
  }

  return { ...s, index, remaining, elapsed };
}
