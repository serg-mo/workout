import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getLocalStorage } from '../lib';

export type Mode = 'primary' | 'secondary' | 'both';

export type JsonCoverage = { primary: string; secondary: string }; // csv
export type ParsedCoverage = { primary: string[]; secondary: string[] }; // array

type MusclesContextValue = {
  mode: Mode;
  setMode: (mode: Mode) => void;
  exercises: string[]; // all exercises across all workouts
  coverageForExercise: (exercise: string) => ParsedCoverage;
  coverageForMuscle: (muscle: string) => ParsedCoverage;
  highlightedMuscleGroups: string[]; // lowercased muscle names or group ids
  setHighlightedMuscleGroups: (names: string[]) => void;
  highlightedExercises: string[]; // exercise names, in their display case
  setHighlightedExercises: (names: string[]) => void;
};

const MusclesContext = createContext<MusclesContextValue | null>(null);

const emptyCoverage: ParsedCoverage = { primary: [], secondary: [] };

const parseNames = (value: string): string[] =>
  value
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);

// the names a coverage hits in a mode — the union of primary and secondary in 'both', the active kind otherwise
export const coverageForMode = (coverage: ParsedCoverage, mode: Mode): string[] =>
  mode === 'both' ? [...coverage.primary, ...coverage.secondary] : coverage[mode];

// the exercises across all workouts, from local storage
const getExercises = () => [
  ...new Set(
    Object.values(getLocalStorage().workouts).flatMap((exercises) => Object.keys(exercises))
  ),
];

// for each muscle, the exercises that hit it — primary and secondary kept separate
const buildMuscleExerciseMap = (
  exercises: string[],
  exerciseMuscleMap: Record<string, ParsedCoverage>
): Record<string, ParsedCoverage> => {
  const byMuscle: Record<string, ParsedCoverage> = {};

  const addHit = (muscle: string, kind: 'primary' | 'secondary', exercise: string) => {
    const coverage: ParsedCoverage = (byMuscle[muscle] ??= { primary: [], secondary: [] });
    if (!coverage[kind].includes(exercise)) coverage[kind].push(exercise);
  };

  for (const exercise of exercises) {
    const coverage = exerciseMuscleMap[exercise];
    if (!coverage) {
      console.error(`exerciseMuscleMap missing for "${exercise}"`);
      continue;
    }
    for (const muscle of coverage.primary) addHit(muscle, 'primary', exercise);
    for (const muscle of coverage.secondary) addHit(muscle, 'secondary', exercise);
  }
  return byMuscle;
};

export function MusclesProvider({ children }: { children: ReactNode }) {
  const [exerciseMuscleMap, setExerciseMuscleMap] = useState<Record<string, ParsedCoverage> | null>(
    null
  );
  const [mode, setMode] = useState<Mode>('both');
  const [highlightedMuscleGroups, setHighlightedMuscleGroups] = useState<string[]>([]);
  const [highlightedExercises, setHighlightedExercises] = useState<string[]>([]);

  useEffect(() => {
    fetch('/muscles.json')
      .then((res) => res.json())
      .then((map: Record<string, JsonCoverage>) => {
        setExerciseMuscleMap(
          Object.fromEntries(
            Object.entries(map).map(
              ([exercise, { primary, secondary }]): [string, ParsedCoverage] => [
                exercise,
                { primary: parseNames(primary), secondary: parseNames(secondary) },
              ]
            )
          )
        );
      });
  }, []);

  const exercises: string[] = getExercises(); // all the exercises across all workouts

  // render only once the data is ready
  if (!exerciseMuscleMap) return <p className="text-center mt-4 text-gray-600">Loading...</p>;

  const muscleExerciseMap: Record<string, ParsedCoverage> = buildMuscleExerciseMap(
    exercises,
    exerciseMuscleMap
  );

  return (
    <MusclesContext.Provider
      value={{
        mode,
        setMode,
        exercises,
        coverageForExercise: (exercise: string) => exerciseMuscleMap[exercise] ?? emptyCoverage,
        coverageForMuscle: (muscle: string) => muscleExerciseMap[muscle] ?? emptyCoverage,
        highlightedMuscleGroups,
        setHighlightedMuscleGroups,
        highlightedExercises,
        setHighlightedExercises,
      }}
    >
      {children}
    </MusclesContext.Provider>
  );
}

export function useMuscles() {
  const value = useContext(MusclesContext);
  if (!value) throw new Error('useMuscles must be used within a MusclesContext.Provider');
  return value;
}
