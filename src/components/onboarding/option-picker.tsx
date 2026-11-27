"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Option } from "@/lib/onboarding/types";

type OptionPickerProps = {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  ariaLabel: string;
  multiple?: boolean;
  invalid?: boolean;
};

export function OptionPicker({
  options,
  value,
  onChange,
  ariaLabel,
  multiple = false,
  invalid = false,
}: OptionPickerProps) {
  function toggle(optionValue: string) {
    if (!multiple) {
      onChange([optionValue]);
      return;
    }
    onChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue]
    );
  }

  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      aria-label={ariaLabel}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => {
        const selected = value.includes(option.value);

        return (
          <button
            key={option.value}
            type="button"
            role={multiple ? undefined : "radio"}
            aria-checked={multiple ? undefined : selected}
            aria-pressed={multiple ? selected : undefined}
            onClick={() => toggle(option.value)}
            className={cn(
              "rounded-lg border px-3 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              invalid && !selected && "border-destructive/60"
            )}
          >
            <span className="flex items-center gap-1.5">
              {selected && (
                <Check className="size-3.5 text-primary" aria-hidden="true" />
              )}
              {option.label}
            </span>
            {option.description && (
              <span className="block text-xs text-muted-foreground">
                {option.description}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
