"use client";

import { Plus } from "lucide-react";
import { RowActions } from "@/components/onboarding/row-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { onboardingConfig } from "@/lib/config";
import { moveItem } from "@/lib/onboarding/helpers";
import type { ListFieldDef } from "@/lib/onboarding/types";

type FieldListProps = {
  id: string;
  field: ListFieldDef;
  value?: string[];
  onChange: (value: string[]) => void;
  invalid?: boolean;
};

export function FieldList({
  id,
  field,
  value = [],
  onChange,
  invalid,
}: FieldListProps) {
  const atLimit = value.length >= (field.maxItems ?? 50);

  function updateText(index: number, text: string) {
    onChange(value.map((current, i) => (i === index ? text : current)));
  }

  return (
    <div className="flex flex-col gap-2">
      {value.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {onboardingConfig.fields.emptyList}
        </p>
      )}

      {value.map((text, index) => (
        <div key={index} className="flex items-center gap-1">
          <Input
            id={index === 0 ? id : undefined}
            value={text}
            maxLength={300}
            aria-label={`${field.label} ${index + 1}`}
            aria-invalid={invalid || undefined}
            onChange={(event) => updateText(index, event.target.value)}
          />
          <RowActions
            index={index}
            total={value.length}
            onMove={(from, to) => onChange(moveItem(value, from, to))}
            onRemove={(i) => onChange(value.filter((_, j) => j !== i))}
          />
        </div>
      ))}

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={atLimit}
          onClick={() => onChange([...value, ""])}
        >
          <Plus aria-hidden="true" />
          {field.addLabel}
        </Button>
      </div>
    </div>
  );
}
