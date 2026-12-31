import { useEffect, useState, type MouseEvent } from 'react';
import { back, CREDIT, find, front, groups } from 'muscle-map';
import { MuscleMap } from 'muscle-map/react';
import { getLocalStorage, MusclesJson, Workouts } from '../lib';

// low = blue, high = red
function colorFor(value: number, max: number) {
  const t = value / Math.max(1, max);
  const hue = Math.round(220 * (1 - t));
  return `hsl(${hue}, 75%, 52%)`;
}

function titleCase(name: string) {
  return name.replace(/\b\w/g, (c) => c.toUpperCase());
}

// primary hits count 4, secondary hits count 1, summed across your workouts
const WEIGHTS: Record<'primary' | 'secondary', number> = {
  primary: 4,
  secondary: 1,
};

// how often each muscle is hit, and which exercises hit it as primary or secondary
function collectMuscles(muscles: MusclesJson, workouts: Workouts) {
  const counts: Record<string, number> = {};
  const details: Record<string, { primary: string[]; secondary: string[] }> = {};
  Object.values(workouts).forEach((exercises) => {
    Object.keys(exercises).forEach((exercise) => {
      const entry = muscles[exercise];
      if (!entry) {
        console.error(`Muscles: no entry for exercise "${exercise}"`);
        return;
      }
      (['primary', 'secondary'] as const).forEach((kind) => {
        entry[kind]
          .split(',')
          .map((m) => m.trim().toLowerCase())
          .filter(Boolean)
          .forEach((muscle) => {
            counts[muscle] = (counts[muscle] || 0) + WEIGHTS[kind];
            const detail = (details[muscle] ??= { primary: [], secondary: [] });
            if (!detail[kind].includes(exercise)) detail[kind].push(exercise);
          });
      });
    });
  });
  return { counts, details };
}

// muscle-map's own universe of muscle groups — the uncovered list is drawn from here, not from muscles.json
const GROUPS = groups();

export default function Muscles() {
  const [muscles, setMuscles] = useState<MusclesJson | null>(null); // exercise -> primary and secondary muscles
  const [hovered, setHovered] = useState<string | null>(null); // hovered muscle, in muscle-map names

  useEffect(() => {
    fetch('/muscles.json')
      .then((res) => res.json())
      .then((muscles: MusclesJson) => setMuscles(muscles));
  }, []);

  const { workouts } = getLocalStorage(); // workoutName -> exercise -> initWeight

  if (!muscles) return <p className="text-center mt-4 text-gray-600">Loading...</p>;

  const { counts, details } = collectMuscles(muscles, workouts);
  const max = Math.max(1, ...Object.values(counts));
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  // each muscle gets its own color (blue..red by count); muscles the map doesn't know are skipped;
  // muscleGroup remembers which row owns each map region, so hovering the map can find the row
  const highlight: Record<string, string> = {};
  const muscleGroup: Record<string, string> = {};
  Object.entries(counts).forEach(([muscle, count]) => {
    const key = titleCase(muscle);
    const regions = find(key);
    if (regions.length) {
      highlight[key] = colorFor(count, max);
      regions.forEach((id) => {
        muscleGroup[id] ??= key;
      });
    }
  });

  // hovering (from the map or the list) isolates that muscle on the map and bolds its row
  const mapHighlight = hovered !== null && highlight[hovered] !== undefined
    ? { [hovered]: highlight[hovered] }
    : highlight;
  const onMapHover = (e: MouseEvent<HTMLElement>) => {
    const id = (e.target as Element | null)?.closest('[data-muscle]')?.getAttribute('data-muscle') ?? null;
    console.log(`onMapHover: ${id}, muscleGroup: ${id && muscleGroup[id]}`)
    setHovered(id !== null && muscleGroup[id] !== undefined ? muscleGroup[id] : null);
  };

  // a group counts as covered if any of its regions is highlighted
  const uncovered = Object.entries(GROUPS)
    .filter(([, regions]) => !regions.some((id) => id in muscleGroup))
    .map(([name]) => name)
    .sort();

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full flex flex-col items-center gap-3">
        <div className="flex flex-row justify-center gap-3">
          <figure className="flex flex-col items-center" onMouseOver={onMapHover} onMouseLeave={() => setHovered(null)}>
            <MuscleMap map={front} highlight={mapHighlight} label="Front" className="h-80 w-auto" />
          </figure>
          <figure className="flex flex-col items-center" onMouseOver={onMapHover} onMouseLeave={() => setHovered(null)}>
            <MuscleMap map={back} highlight={mapHighlight} label="Back" className="h-80 w-auto" />
          </figure>
        </div>

        {/* legend: which exercises hit each muscle, low = blue, high = red */}
        <div className="w-full flex flex-col gap-1">
          <ul className="flex flex-col gap-2 text-sm text-gray-700">
            {ranked.map(([muscle, count]) => {
              const key = titleCase(muscle);
              return (
                <li
                  key={muscle}
                  className={`flex flex-col gap-1 rounded-lg p-3 ${hovered === key ? 'bg-gray-200' : 'bg-gray-100'}`}
                  onMouseEnter={() => setHovered(key)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div className="flex flex-row items-center gap-2">
                    <span className="h-3 w-3 rounded" style={{ background: colorFor(count, max) }} />
                    <span className="flex-grow">{titleCase(muscle)}</span>
                  </div>
                  <div className="flex flex-col gap-0.5 pl-5 text-xs text-gray-500">
                    {details[muscle].primary.length > 0 && (
                      <span>
                        <span className="text-gray-400">Primary: </span>
                        {details[muscle].primary.join(', ')}
                      </span>
                    )}
                    {details[muscle].secondary.length > 0 && (
                      <span>
                        <span className="text-gray-400">Secondary: </span>
                        {details[muscle].secondary.join(', ')}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {uncovered.length > 0 && (
            <div className="mt-2 text-xs tracking-wide text-gray-400">Uncovered: {uncovered.map((muscle) => titleCase(muscle.replace(/-/g, ' '))).join(', ')}</div>
          )}
        </div>

        {/* required by the CC BY-SA 4.0 license of the map artwork */}
        <p className="text-xs text-gray-400 text-center max-w-md">{CREDIT}</p>
      </div>
    </div >
  );
}
