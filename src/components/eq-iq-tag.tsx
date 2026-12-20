"use client";

import { EqIqTag, normalizeEqIq } from "@/lib/eq-iq";

interface EqIqTagBadgeProps {
  value: EqIqTag | null | undefined;
  size?: "sm" | "md";
}

export function EqIqTagBadge({ value, size = "sm" }: EqIqTagBadgeProps) {
  const normalized = normalizeEqIq(value);
  if (!normalized) return null;

  const sizeClasses = size === "sm" ? "text-xs px-1.5 py-0.5" : "text-sm px-2 py-1";
  const colorClasses =
    normalized === "EQ"
      ? "bg-rose-100 text-rose-700"
      : "bg-blue-100 text-blue-700";

  return (
    <span className={`inline-block rounded font-medium ${sizeClasses} ${colorClasses}`}>
      {normalized}
    </span>
  );
}

interface EqIqToggleProps {
  value: EqIqTag | null;
  onChange: (value: EqIqTag | null) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function EqIqToggle({
  value,
  onChange,
  disabled = false,
  size = "sm",
}: EqIqToggleProps) {
  const sizeClasses = size === "sm" ? "text-xs px-2 py-1" : "text-sm px-3 py-1.5";

  const getButtonClasses = (tag: EqIqTag | null) => {
    const isActive = value === tag;
    const baseClasses = `${sizeClasses} rounded font-medium transition-colors`;

    if (tag === null) {
      return `${baseClasses} ${
        isActive ? "bg-stone-200 text-stone-900" : "bg-stone-50 text-stone-500 hover:bg-stone-100"
      }`;
    }
    if (tag === "EQ") {
      return `${baseClasses} ${
        isActive ? "bg-rose-500 text-white" : "bg-rose-50 text-rose-600 hover:bg-rose-100"
      }`;
    }
    return `${baseClasses} ${
      isActive ? "bg-blue-500 text-white" : "bg-blue-50 text-blue-600 hover:bg-blue-100"
    }`;
  };

  return (
    <div className="inline-flex gap-1 p-0.5 bg-stone-100 rounded">
      <button
        type="button"
        onClick={() => onChange(null)}
        disabled={disabled}
        className={getButtonClasses(null)}
        title="No tag"
      >
        —
      </button>
      <button
        type="button"
        onClick={() => onChange("EQ")}
        disabled={disabled}
        className={getButtonClasses("EQ")}
        title="Emotional / personal topic"
      >
        EQ
      </button>
      <button
        type="button"
        onClick={() => onChange("IQ")}
        disabled={disabled}
        className={getButtonClasses("IQ")}
        title="Business / intellectual topic"
      >
        IQ
      </button>
    </div>
  );
}

interface EqIqSelectProps {
  value: EqIqTag | null;
  onChange: (value: EqIqTag | null) => void;
  disabled?: boolean;
  className?: string;
}

export function EqIqSelect({
  value,
  onChange,
  disabled = false,
  className = "",
}: EqIqSelectProps) {
  return (
    <select
      value={value ?? ""}
      onChange={(e) => onChange(normalizeEqIq(e.target.value))}
      disabled={disabled}
      className={className}
    >
      <option value="">No tag</option>
      <option value="EQ">EQ (Emotional)</option>
      <option value="IQ">IQ (Business)</option>
    </select>
  );
}
