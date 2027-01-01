import { coverageForMode, useMuscles, type ParsedCoverage } from '../context/MusclesContext';
import Chip from './Chip';

export default function MuscleCard({ name }: { name: string }) {
  const {
    mode,
    highlightedMuscleGroups,
    setHighlightedMuscleGroups,
    setHighlightedExercises,
    coverageForMuscle,
  } = useMuscles();

  const coverage: ParsedCoverage = coverageForMuscle(name);
  const allExercises: string[] = coverageForMode(coverage, mode);

  const rows: { label: string; names: string[] }[] = (
    mode === 'both'
      ? [
          { label: 'Primary', names: coverage.primary },
          { label: 'Secondary', names: coverage.secondary },
        ]
      : [{ label: mode, names: allExercises }]
  ).filter(({ names }) => names.length > 0);
  const isHighlighted = highlightedMuscleGroups.includes(name);

  return (
    <li
      className={`flex flex-col gap-1 rounded-lg border p-3 ${isHighlighted ? 'bg-gray-200 border-black' : 'bg-gray-100 border-transparent'}`}
      onMouseEnter={() => {
        setHighlightedMuscleGroups([name]);
        setHighlightedExercises(allExercises);
      }}
      onMouseLeave={() => {
        setHighlightedMuscleGroups([]);
        setHighlightedExercises([]);
      }}
    >
      <span className="capitalize">{name}</span>
      <span className="text-xs leading-relaxed text-gray-500">
        {rows.map(({ label, names }) => (
          <div key={label}>
            {mode === 'both' && (
              <>
                <span
                  className="font-semibold capitalize mr-2 hover:underline"
                  onMouseEnter={() => setHighlightedExercises(names)}
                  onMouseLeave={() => setHighlightedExercises(allExercises)}
                >
                  {label}
                </span>{' '}
              </>
            )}
            {names.map((name, j) => (
              <span key={name}>
                <Chip
                  name={name}
                  onMouseEnter={() => setHighlightedExercises([name])}
                  onMouseLeave={() => setHighlightedExercises(names)}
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
