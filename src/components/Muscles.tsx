import { useEffect, useState } from 'react';
import { back, CREDIT, find, front } from 'muscle-map';
import { MuscleMap } from 'muscle-map/react';

// muscle-map knows most of the names in muscles.json, but not these; map to what it does know
// (anconeus is not in the map at all — it's a secondary-only muscle in our data, so nothing is lost)
const RENAMES: Record<string, string> = {
  pectoralis: 'Pectorals',
};

// low intensity = blue, high intensity = red
function colorFor(value: number, max: number) {
  const t = value / Math.max(1, max);
  const hue = Math.round(220 * (1 - t));
  return `hsl(${hue}, 75%, 52%)`;
}

function titleCase(name: string) {
  return name.replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function MusclesV2() {
  // how often each muscle is a primary, across all exercises
  const [counts, setCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    fetch('/muscles.json')
      .then((res) => res.json())
      .then((data: Array<{ primary: string; secondary: string }>) => {
        const primaryCounts: Record<string, number> = {};
        Object.values(data).forEach(({ primary }) => {
          primary
            .split(',')
            .map((m) => m.trim().toLowerCase())
            .filter(Boolean)
            .forEach((muscle) => {
              primaryCounts[muscle] = (primaryCounts[muscle] || 0) + 1;
            });
        });
        setCounts(primaryCounts);
      });
  }, []);

  if (!counts) return <p className="text-center mt-4 text-gray-600">Loading...</p>;

  const max = Math.max(1, ...Object.values(counts));

  // each muscle gets its own color (blue → red by primary count); muscles the map doesn't know are skipped
  const highlight: Record<string, string> = {};
  Object.entries(counts).forEach(([muscle, count]) => {
    const key = RENAMES[muscle] ?? titleCase(muscle);
    if (find(key).length) highlight[key] = colorFor(count, max);
  });

  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <div className="flex flex-row justify-center gap-3">
        <figure className="flex flex-col items-center">
          <MuscleMap map={front} highlight={highlight} label="Muscle map, front view" className="h-80 w-auto" />
        </figure>
        <figure className="flex flex-col items-center">
          <MuscleMap map={back} highlight={highlight} label="Muscle map, back view" className="h-80 w-auto" />
        </figure>
      </div>

      {/* legend: how often a muscle is a primary, low = blue, high = red */}
      <div className="w-full max-w-xs flex flex-col gap-1">
        <ul className="mt-1 flex flex-col gap-0.5 text-sm text-gray-700">
          {ranked.map(([muscle, count]) => (
            <li key={muscle} className="flex flex-row items-center gap-2">
              <span className="h-3 w-3 rounded" style={{ background: colorFor(count, max) }} />
              <span className="flex-grow">{titleCase(muscle)}</span>
              <span className="text-gray-500">{count}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* required by the CC BY-SA 4.0 license of the map artwork */}
      <p className="text-xs text-gray-400 text-center max-w-md">{CREDIT}</p>
    </div>
  );
}
