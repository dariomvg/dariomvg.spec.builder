"use client";

import { Plus } from "lucide-react";
import { FieldControl } from "@/components/onboarding/field-control";
import { FieldLabel } from "@/components/onboarding/field-label";
import { RowActions } from "@/components/onboarding/row-actions";
import { Button } from "@/components/ui/button";
import { onboardingConfig } from "@/lib/config";
import { createEmptyItem, moveItem } from "@/lib/onboarding/helpers";
import type {
  ItemAnswer,
  ItemsFieldDef,
  SelectAnswer,
} from "@/lib/onboarding/types";

type FieldItemsProps = {
  id: string;
  field: ItemsFieldDef;
  value?: ItemAnswer[];
  onChange: (value: ItemAnswer[]) => void;
  invalid?: boolean;
};

export function FieldItems({
  id,
  field,
  value = [],
  onChange,
  invalid,
}: FieldItemsProps) {
  const atLimit = value.length >= (field.maxItems ?? 50);

  function updateItem(index: number, subId: string, next: unknown) {
    onChange(
      value.map((item, i) =>
        i === index
          ? { ...item, [subId]: next as string | boolean | SelectAnswer }
          : item
      )
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {value.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {onboardingConfig.fields.emptyList}
        </p>
      )}

      {value.map((item, index) => (
        <div
          key={item.id}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-sm font-medium">
              {field.itemLabel} {index + 1}
            </span>
            <RowActions
              index={index}
              total={value.length}
              onMove={(from, to) => onChange(moveItem(value, from, to))}
              onRemove={(i) => onChange(value.filter((_, j) => j !== i))}
            />
          </div>

          <div className="flex flex-col gap-4">
            {field.fields.map((sub) => {
              const subId = `${id}-${item.id}-${sub.id}`;
              const isTextual = sub.type === "text" || sub.type === "textarea";

              return (
                <div key={sub.id} className="flex flex-col gap-2">
                  <FieldLabel
                    htmlFor={isTextual ? subId : undefined}
                    optional={!sub.required}
                  >
                    {sub.label}
                  </FieldLabel>
                  {sub.description && (
                    <p className="text-sm text-muted-foreground">
                      {sub.description}
                    </p>
                  )}
                  <FieldControl
                    id={subId}
                    field={sub}
                    value={item[sub.id]}
                    onChange={(next) => updateItem(index, sub.id, next)}
                    invalid={invalid && sub.required && !item[sub.id]}
                  />
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={atLimit}
          onClick={() => onChange([...value, createEmptyItem(field)])}
        >
          <Plus aria-hidden="true" />
          {field.addLabel}
        </Button>
      </div>
    </div>
  );
}
