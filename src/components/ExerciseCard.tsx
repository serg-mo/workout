import { coverageForMode, useMuscles, type ParsedCoverage } from '../context/MusclesContext';
import Chip from './Chip';

export default function ExerciseCard({ name }: { name: string }) {
  const {
    mode,
    highlightedExercises,
    setHighlightedMuscleGroups,
    setHighlightedExercises,
    coverageForExercise,
  } = useMuscles();

  const coverage: ParsedCoverage = coverageForExercise(name);
  const all: string[] = coverageForMode(coverage, mode);

  const rows: { label: string; names: string[] }[] = (
    mode === 'both'
      ? [
          { label: 'Primary', names: coverage.primary },
          { label: 'Secondary', names: coverage.secondary },
        ]
      : [{ label: mode, names: all }]
  ).filter(({ names }) => names.length > 0);

  const isHighlighted = highlightedExercises.includes(name);

  return (
    <li
      className={`flex flex-col gap-1 rounded-lg border p-3 ${isHighlighted ? 'bg-gray-200 border-black' : 'bg-gray-100 border-transparent'}`}
      onMouseEnter={() => {
        setHighlightedMuscleGroups(all);
        setHighlightedExercises([]);
      }}
      onMouseLeave={() => {
        setHighlightedMuscleGroups([]);
        setHighlightedExercises([]);
      }}
    >
      <span>{name}</span>
      <span className="text-xs leading-relaxed text-gray-500">
        {rows.map(({ label, names }) => (
          <div key={label}>
            {mode === 'both' && (
              <>
                <span
                  className="font-semibold capitalize mr-2 hover:underline"
                  onMouseEnter={() => setHighlightedMuscleGroups(names)}
                  onMouseLeave={() => setHighlightedMuscleGroups(all)}
                >
                  {label}
                </span>{' '}
              </>
            )}
            {names.map((name, j) => (
              <span key={name}>
                <Chip
                  name={name}
                  onMouseEnter={() => setHighlightedMuscleGroups([name])}
                  onMouseLeave={() => setHighlightedMuscleGroups(names)}
                />
                {j < names.length - 1 && <span className="text-gray-400">,</span>}{' '}
              </span>
            ))}
          </div>
        ))}
      </span>
    </li>
  );
}
