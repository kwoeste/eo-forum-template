export const FIVE_PERCENT_UPLOAD_PREFIX = "/uploads/five-percent/upload-";
const FIVE_PERCENT_UPLOAD_MARKER = "five-percent/upload-";

function urlLooksLikeUpload(url: string): boolean {
  return url.includes(FIVE_PERCENT_UPLOAD_PREFIX) || url.includes(FIVE_PERCENT_UPLOAD_MARKER);
}

export function getReflectionFileUrls(pdfUrl: string | null | undefined): string[] {
  if (!pdfUrl) {
    return [];
  }

  const trimmed = pdfUrl.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.every((value) => typeof value === "string")) {
        return parsed.filter((value) => value.length > 0);
      }
    } catch {
      return [];
    }
  }

  return [trimmed];
}

export function isUploadedReflection(pdfUrl: string | null | undefined): boolean {
  if (!pdfUrl) {
    return false;
  }

  return urlLooksLikeUpload(pdfUrl) || getReflectionFileUrls(pdfUrl).some(urlLooksLikeUpload);
}

export function isImageFileUrl(url: string): boolean {
  const pathOnly = url.split("?")[0]?.toLowerCase() ?? "";
  return /\.(jpe?g|png|gif|webp|heic|heif)$/.test(pathOnly);
}

export function serializeUploadedFileUrls(urls: string[]): string {
  return JSON.stringify(urls);
}

export const FIVE_PERCENT_RATING_FIELDS = [
  { key: "ratingWork", label: "Work", shortLabel: "Work" },
  { key: "ratingFamily", label: "Family", shortLabel: "Family" },
  { key: "ratingPersonal", label: "Personal", shortLabel: "Personal" },
  { key: "ratingPresent", label: "How present am I today", shortLabel: "Present" },
] as const;

export type FivePercentRatingKey = (typeof FIVE_PERCENT_RATING_FIELDS)[number]["key"];

/** Normalize an optional 1-10 rating. Anything else becomes null. */
export function normalizeRating(value: unknown): number | null {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  return rounded >= 1 && rounded <= 10 ? rounded : null;
}

export function hasAnyRating(row: Partial<Record<FivePercentRatingKey, number | null | undefined>>): boolean {
  return FIVE_PERCENT_RATING_FIELDS.some(({ key }) => typeof row[key] === "number");
}
