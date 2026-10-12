"use client";

import * as React from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  label: string;
  value: T;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  /** Pass `null` when no option should render as active yet. */
  value: T | null;
  onValueChange: (value: T) => void;
  /** Options rendered with a lock icon; clicking one calls `onLockedSelect` instead of `onValueChange`. */
  lockedValues?: T[];
  onLockedSelect?: (value: T) => void;
  className?: string;
  "aria-label"?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  lockedValues,
  onLockedSelect,
  className,
  "aria-label": ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex gap-1 rounded-pill border border-divider bg-neutral-100 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value;
        const locked = lockedValues?.includes(option.value) ?? false;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() =>
              locked ? onLockedSelect?.(option.value) : onValueChange(option.value)
            }
            className={cn(
              "inline-flex items-center gap-1.5 rounded-pill px-4 py-1.5 text-[13px] font-medium transition-colors",
              "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active
                ? "bg-accent text-on-accent shadow-elev-sm"
                : "text-text hover:bg-[color-mix(in_srgb,var(--color-text)_8%,transparent)]",
            )}
          >
            {option.label}
            {locked && <Lock className="h-3 w-3" strokeWidth={2} />}
          </button>
        );
      })}
    </div>
  );
}
