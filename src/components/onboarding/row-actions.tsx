"use client";

import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { onboardingConfig } from "@/lib/config";

type RowActionsProps = {
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
};

export function RowActions({ index, total, onMove, onRemove }: RowActionsProps) {
  const { rows } = onboardingConfig;

  return (
    <div className="flex shrink-0 items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label={rows.moveUp}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ChevronUp aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label={rows.moveDown}
        disabled={index === total - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ChevronDown aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground hover:text-destructive"
        aria-label={rows.remove}
        onClick={() => onRemove(index)}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  );
}
