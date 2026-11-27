"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DEFAULT_MAX_LENGTH,
  type TextFieldDef,
  type TextareaFieldDef,
} from "@/lib/onboarding/types";

type FieldTextProps = {
  id: string;
  field: TextFieldDef | TextareaFieldDef;
  value?: string;
  onChange: (value: string) => void;
  invalid?: boolean;
};

export function FieldText({
  id,
  field,
  value = "",
  onChange,
  invalid,
}: FieldTextProps) {
  if (field.type === "textarea") {
    return (
      <Textarea
        id={id}
        value={value}
        rows={field.rows ?? 4}
        maxLength={field.maxLength ?? DEFAULT_MAX_LENGTH.textarea}
        placeholder={field.placeholder}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <Input
      id={id}
      value={value}
      maxLength={field.maxLength ?? DEFAULT_MAX_LENGTH.text}
      placeholder={field.placeholder}
      aria-invalid={invalid || undefined}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
