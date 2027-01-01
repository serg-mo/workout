import { type MouseEvent } from 'react';
import { back, CREDIT, find, front, groups } from 'muscle-map';
import { MuscleMap } from 'muscle-map/react';
import { coverageForMode, useMuscles, type Mode } from '../context/MusclesContext';
import MuscleCard from './MuscleCard';
import ExerciseCard from './ExerciseCard';

// the flat color a hovered muscle is isolated in on the map — darker than any grey-scale count
const HOVER_COLOR = '#000000';

// grey scale: darker = more exercises
const colorFor = (value: number, max: number) =>
  `hsl(0, 0%, ${Math.round(85 - 70 * (value / Math.max(1, max)))}%)`;

// region ids the artwork actually draws
const DRAWABLE = new Set([...front.regions, ...back.regions].map((r) => r.id));

// drawable regions a muscle covers — muscle-map's find() lowercases its keys, so raw names work
const regionsFor = (muscle: string) => find(muscle).filter((id) => DRAWABLE.has(id));

// muscle-map's own muscle groups — the uncovered list is one entry per group
const GROUPS = groups();
const TABS: Mode[] = ['primary', 'secondary', 'both'];

export default function Muscles() {
  const {
    mode,
    setMode,
    exercises,
    coverageForExercise,
    coverageForMuscle,
    highlightedMuscleGroups,
    setHighlightedMuscleGroups,
    setHighlightedExercises,
  } = useMuscles();

  // the muscles any exercise hits — the getter returns them lowercased, the same names the muscle cards and the map use
  const muscles: string[] = [
    ...new Set(
      exercises.flatMap((exercise) => coverageForMode(coverageForExercise(exercise), 'both'))
    ),
  ];

  // muscles hit in the current mode, ranked by how many exercises hit it
  const ranked = muscles.sort(
    (a, b) =>
      coverageForMode(coverageForMuscle(b), mode).length -
      coverageForMode(coverageForMuscle(a), mode).length
  );

  // base coverage: color each muscle by how many exercises hit it in this mode (darker = more)
  const baseMax = Math.max(
    1,
    ...muscles.map((muscle) => coverageForMode(coverageForMuscle(muscle), mode).length)
  );
  const baseHighlight = Object.fromEntries(
    ranked.map((muscle) => [
      muscle,
      colorFor(coverageForMode(coverageForMuscle(muscle), mode).length, baseMax),
    ])
  );

  // region -> muscle, so hovering the map can find the muscle that owns the region (only muscles with a card in this mode)
  const regionOwner: Record<string, string> = {};
  for (const muscle of ranked) for (const id of regionsFor(muscle)) regionOwner[id] ??= muscle;

  // a group is uncovered in this mode if none of its regions has a card
  const uncovered = Object.keys(GROUPS)
    .filter((name) => !GROUPS[name].some((id) => id in regionOwner))
    .sort();

  // the regions a highlighted name covers — its muscle regions plus the groups it sits in
  // (group ids and muscle names can share a name, but a group's regions are always a subset of the muscle's)
  const regionsForName = (name: string) => [
    ...new Set([...(GROUPS[name] ?? []), ...regionsFor(name)]),
  ];

  // the map isolates the highlighted names in full dark, otherwise it shows the base grey scale
  const mapHighlight =
    highlightedMuscleGroups.length > 0
      ? Object.fromEntries(
          highlightedMuscleGroups.flatMap((name) =>
            regionsForName(name).map((id) => [id, HOVER_COLOR])
          )
        )
      : baseHighlight;

  const onMapHover = (e: MouseEvent<HTMLElement>) => {
    const id =
      (e.target as Element | null)?.closest('[data-muscle]')?.getAttribute('data-muscle') ?? null;
    if (!id) {
      setHighlightedMuscleGroups([]);
      return;
    }
    const owner = regionOwner[id];
    if (owner) {
      setHighlightedMuscleGroups([owner]);
    } else {
      // a card-less region: highlight the groups it belongs to
      setHighlightedMuscleGroups(Object.keys(GROUPS).filter((name) => GROUPS[name].includes(id)));
    }
  };

  const uncoveredActive =
    uncovered.length > 0 && uncovered.every((name) => highlightedMuscleGroups.includes(name));

  return (
    <div className="flex flex-col gap-3">
      <div className="w-full flex flex-col items-center gap-3">
        {/* toggle between showing primary vs secondary coverage */}
        <div className="flex items-center gap-1 rounded-full bg-gray-200 p-1 text-sm">
          {TABS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setHighlightedMuscleGroups([]);
                setHighlightedExercises([]);
              }}
              className={`rounded-full px-4 py-1.5 capitalize transition-colors ${mode === m ? 'bg-white text-gray-900 shadow-sm' : 'bg-transparent font-medium text-gray-500 hover:text-gray-700'}`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex flex-row justify-center gap-3">
          {[
            { map: front, label: 'Front' },
            { map: back, label: 'Back' },
          ].map(({ map, label }) => (
            <figure
              key={label}
              className="flex flex-col items-center"
              onMouseOver={onMapHover}
              onMouseLeave={() => setHighlightedMuscleGroups([])}
            >
              <MuscleMap map={map} highlight={mapHighlight} label={label} className="h-80 w-auto" />
            </figure>
          ))}
        </div>

        {/* one chip per uncovered group: hover a chip to isolate its regions on the map,
            hover a card-less region on the map to underline the groups it belongs to */}
        {uncovered.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-gray-400">
            <span
              onMouseEnter={() => setHighlightedMuscleGroups(uncovered)}
              onMouseLeave={() => setHighlightedMuscleGroups([])}
              className={
                uncoveredActive ? 'cursor-pointer underline text-gray-900' : 'cursor-pointer'
              }
            >
              Uncovered:
            </span>
            {uncovered.map((name) => (
              <UncoveredMuscleChip key={name} name={name} />
            ))}
          </div>
        )}

        <ul className="w-full grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 text-sm text-gray-700">
          {ranked.map((muscle) => (
            <MuscleCard key={muscle} name={muscle} />
          ))}
        </ul>

        <hr className="w-full border-gray-300" />

        <ul className="w-full grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 text-sm text-gray-700">
          {exercises.map((exercise) => (
            <ExerciseCard key={exercise} name={exercise} />
          ))}
        </ul>

        {/* required by the CC BY-SA 4.0 license of the map artwork */}
        <p className="text-xs text-gray-400 text-center max-w-md">{CREDIT}</p>
      </div>
    </div>
  );
}

// one uncovered group chip: hovering isolates the group's regions on the map,
// leaving highlights nothing
function UncoveredMuscleChip({ name }: { name: string }) {
  const { highlightedMuscleGroups, setHighlightedMuscleGroups } = useMuscles();

  return (
    <span
      onMouseEnter={() => setHighlightedMuscleGroups([name])}
      onMouseLeave={() => setHighlightedMuscleGroups([])}
      className={`cursor-pointer capitalize ${highlightedMuscleGroups.includes(name) ? 'underline text-gray-900' : 'text-gray-500'}`}
    >
      {name.replace(/-/g, ' ')}{' '}
      {/* "upper-back" -> "upper back"; tailwind capitalize handles the case */}
    </span>
  );
}
