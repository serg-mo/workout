// one name in a card row — the card decides what hovering it and leaving it highlight
type ChipProps = {
  name: string; // the name to display, e.g. 'triceps' or 'Bench Press'
  onMouseEnter: () => void; // what the card highlights while the chip is hovered
  onMouseLeave: () => void; // what the card falls back to when the chip is left
};

export default function Chip({ name, onMouseEnter, onMouseLeave }: ChipProps) {
  return (
    <span
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="cursor-pointer capitalize hover:underline"
    >
      {name}
    </span>
  );
}
