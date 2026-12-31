export const LOCAL_STORAGE_KEY = 'workout';

export type Workout = Record<string, string>; // exercise -> "135x10, 140x8"
export type Workouts = Record<string, Record<string, number>>; // workoutName -> exercise -> initWeight
export type History = Record<string, Workout>; // date -> exercise -> "135x10, 140x8"
export type MusclesJson = Record<string, { primary: string; secondary: string }>; // exercise -> primary and secondary muscles
type DataShape = { workouts: Workouts; history: History };

export function formatDate(when: Date | number = new Date()) {
  return new Date(when).toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
}

export function getPreviousWorkoutSet(exercise: string, setIndex = 0) {
  const { history } = getLocalStorage(); // most recent first

  const today = formatDate();
  const [, prev] =
    Object.entries(history).find(([date, workout]) => date !== today && !!workout?.[exercise]) ||
    [];

  const sets = prev?.[exercise] ? prev[exercise].split(',') : [];
  // console.log({ sets, setIndex, value: sets?.[setIndex] })
  return parseSet(sets[setIndex]);
}

export function parseSet(str?: string): { weight: number; reps: number } {
  if (!str) {
    return { weight: 0, reps: 0 };
  }

  const [weight, reps] = str.split('x');
  return { weight: parseFloat(weight), reps: parseInt(reps) };
}

export function formatSet({ weight, reps }: { weight: number | string; reps: number | string }) {
  return `${weight}x${reps}`;
}

export function arrayRange(min: number, max: number, step: number): number[] {
  let array = [];
  for (let i = min; i <= max; i += step) {
    array.push(i);
  }
  return array;
}

export function setLocalStorage(payload?: DataShape | null) {
  if (!payload || !('workouts' in payload) || !('history' in payload)) {
    return;
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
}

export function getLocalStorage(size = 0) {
  const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
  const data: DataShape | null = raw ? JSON.parse(raw) : null;
  if (!data) {
    return { workouts: {}, history: {} };
  }

  const { workouts, history } = data;

  return {
    workouts,
    history: formatHistory(history, size),
  };
}

export function formatHistory(history: History, size = 0): History {
  const entries = Object.entries(history)
    .sort((a, b) => {
      const dateA = new Date(a[0]);
      const dateB = new Date(b[0]);
      return dateB.getTime() - dateA.getTime(); // most recent first
    })
    .filter(([, workout]) => workout && Object.keys(workout).length > 0); // skip empties

  return Object.fromEntries(entries.slice(0, size || entries.length));
}

export function makeWeightOptions(name: string): number[] {
  // default to barbell, two plates max, empty bar min
  let [length, multiple, min] = [21, 5, 45];

  if (name.toLowerCase().includes('dumb')) {
    // 5..60 are the options on my REP adjustable dumbbell (lb)
    // front/lateral raises are light, just a single 2.5lb plate
    [length, multiple, min] = name.toLowerCase().includes('raise') ? [3, 2.5, 5] : [12, 5, 5];
  }

  if (name.toLowerCase().includes('kettle')) {
    // 8-16 and 16-24 are the options on my REP adjustable kettlebell (kg)
    [length, multiple, min] = [9, 2, 8];
  }

  // console.log({ name, length, multiple })
  return Array.from({ length }, (_, i) => min + i * multiple);
}
