export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function isReactNodeEmpty(value: unknown): value is null | undefined | false | "" {
  return value === null || value === undefined || value === false || value === "";
}
