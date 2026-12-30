import type { ReactNode } from "react";

const PATHS = {
  calendar:
    "M5 4.5h10A1.5 1.5 0 0 1 16.5 6v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5ZM3.5 8.5h13M7 3v3M13 3v3",
  clear: "m6 6 8 8M14 6l-8 8",
  previous: "m12 5-5 5 5 5",
  next: "m8 5 5 5-5 5",
  previousDouble: "m10 5-5 5 5 5M15.5 5l-5 5 5 5",
  nextDouble: "m10 5 5 5-5 5M4.5 5l5 5-5 5",
  chevronDown: "m6 8 4 4 4-4",
} as const;

export function Icon({ name }: { name: keyof typeof PATHS }): ReactNode {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="1.25em"
      height="1.25em"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
