/**
 * Optional EQ/IQ tag for Parking Lot items. Pure (no imports) so it can be
 * unit-tested with plain `node --test`.
 *
 * EQ = emotional / "why" topics; IQ = business / "what and how" topics.
 */
export type EqIqTag = "EQ" | "IQ";

export const EQ_IQ_OPTIONS: { value: EqIqTag; label: string; hint: string }[] = [
  { value: "EQ", label: "EQ", hint: "Emotional / why topic" },
  { value: "IQ", label: "IQ", hint: "Business / what-and-how topic" },
];

/** Normalize untrusted input to "EQ", "IQ", or null (untagged). */
export function normalizeEqIq(value: unknown): EqIqTag | null {
  if (typeof value !== "string") return null;
  const upper = value.trim().toUpperCase();
  return upper === "EQ" || upper === "IQ" ? upper : null;
}
