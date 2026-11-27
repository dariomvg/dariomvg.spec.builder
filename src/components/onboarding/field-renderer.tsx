"use client";

import { FieldControl } from "@/components/onboarding/field-control";
import { FieldItems } from "@/components/onboarding/field-items";
import { FieldLabel } from "@/components/onboarding/field-label";
import type {
  AnswerValue,
  FieldDef,
  ItemAnswer,
} from "@/lib/onboarding/types";

type FieldRendererProps = {
  field: FieldDef;
  value: AnswerValue | undefined;
  onChange: (fieldId: string, value: AnswerValue) => void;
  error?: string;
};

// Una pregunta completa: etiqueta, ayuda, control y error
export function FieldRenderer({
  field,
  value,
  onChange,
  error,
}: FieldRendererProps) {
  const id = `field-${field.id}`;
  const invalid = Boolean(error);
  const isTextual = field.type === "text" || field.type === "textarea";

  return (
    <div className="flex flex-col gap-2">
      <FieldLabel htmlFor={isTextual ? id : undefined} optional={!field.required}>
        {field.label}
      </FieldLabel>

      {field.description && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}

      {field.type === "items" ? (
        <FieldItems
          id={id}
          field={field}
          value={value as ItemAnswer[] | undefined}
          onChange={(next) => onChange(field.id, next)}
          invalid={invalid}
        />
      ) : (
        <FieldControl
          id={id}
          field={field}
          value={value}
          onChange={(next) => onChange(field.id, next)}
          invalid={invalid}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
