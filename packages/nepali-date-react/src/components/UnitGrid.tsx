import type { KeyboardEvent } from "react";

export interface UnitItem {
  readonly value: number;
  readonly label: string;
  readonly selected: boolean;
  readonly current: boolean;
  readonly disabled: boolean;
}

const COLUMNS = 3;
const STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -COLUMNS,
  ArrowDown: COLUMNS,
};

function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  let step = STEPS[event.key];
  let next = index;
  if (event.key === "Home") [next, step] = [-1, 1];
  else if (event.key === "End") [next, step] = [buttons.length, -1];
  if (step === undefined) return;
  event.preventDefault();
  do next += step;
  while (buttons[next]?.disabled);
  buttons[next]?.focus();
}

/** Month and year lists. One item is tabbable; arrow keys move between the rest. */
export function UnitGrid({
  items,
  label,
  unstyled,
  onPick,
}: {
  items: readonly UnitItem[];
  label: string;
  unstyled: boolean | undefined;
  onPick: (value: number) => void;
}) {
  const enabled = items.filter((item) => !item.disabled);
  const tabStop = enabled.find((item) => item.selected) ?? enabled[0];

  return (
    <div
      role="group"
      aria-label={label}
      className={unstyled ? undefined : "axnd-units"}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          data-unit={item.value}
          data-selected={item.selected || undefined}
          data-current={item.current || undefined}
          className={unstyled ? undefined : "axnd-unit"}
          tabIndex={item === tabStop ? 0 : -1}
          aria-pressed={item.selected}
          disabled={item.disabled}
          onClick={() => onPick(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
