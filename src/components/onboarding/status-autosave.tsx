"use client";

import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { wizardConfig } from "@/lib/config";
import type { AutosaveStatus } from "@/lib/hooks/use-autosave";

type StatusAutosaveProps = {
  status: AutosaveStatus;
  onRetry: () => void;
};

export function StatusAutosave({ status, onRetry }: StatusAutosaveProps) {
  const { save } = wizardConfig;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-8 items-center gap-2 text-sm text-muted-foreground"
    >
      {status === "saving" && (
        <>
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          {save.saving}
        </>
      )}
      {status === "saved" && (
        <>
          <Check className="size-3.5 text-primary" aria-hidden="true" />
          {save.saved}
        </>
      )}
      {status === "error" && (
        <>
          <span className="text-destructive">{save.error}</span>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {save.retry}
          </Button>
        </>
      )}
    </div>
  );
}
