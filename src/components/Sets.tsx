export default function Sets({ date, sets }: { date?: string; sets: string }) {
  // NOTE: a set is weight + reps, e.g., 135x10
  // date keys are YYYY-MM-DD (lib.ts::formatDate), T00:00:00 keeps the parse local
  const title = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'Today';

  // console.log({ date, sets });

  return (
    <div className="my-2 flex flex-row items-start">
      <div className="inline-block flex-grow max-w-20 mr-1">{title}</div>
      {sets.split(',').map((set, index) => (
        <div className="inline-block w-20 mx-1 text-center rounded bg-gray-300" key={index}>
          {set}
        </div>
      ))}
    </div>
  );
}
