const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export function uuidArray(value: unknown, max = 100): string[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  if (!value.every(isUuid)) return null;
  return Array.from(new Set(value as string[]));
}
