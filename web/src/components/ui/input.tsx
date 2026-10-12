"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "w-full min-h-10 rounded-xl border border-divider bg-surface px-3.5 py-2 text-sm text-text caret-accent",
          "transition-colors placeholder:text-muted",
          "hover:border-[color-mix(in_srgb,var(--color-text)_45%,transparent)]",
          "focus-visible:border-accent focus-visible:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-60",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";
