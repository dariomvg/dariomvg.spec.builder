"use client";

import { FieldBoolean } from "@/components/onboarding/field-boolean";
import { FieldList } from "@/components/onboarding/field-list";
import { FieldMultiSelect } from "@/components/onboarding/field-multiselect";
import { FieldSelect } from "@/components/onboarding/field-select";
import { FieldText } from "@/components/onboarding/field-text";
import type {
  AnswerValue,
  FieldDef,
  ItemsFieldDef,
  MultiSelectAnswer,
  SelectAnswer,
} from "@/lib/onboarding/types";

type FieldControlProps = {
  id: string;
  field: Exclude<FieldDef, ItemsFieldDef>;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  invalid?: boolean;
};

// Renderiza el control de un campo según su tipo (sin etiqueta ni errores)
export function FieldControl({
  id,
  field,
  value,
  onChange,
  invalid,
}: FieldControlProps) {
  switch (field.type) {
    case "text":
    case "textarea":
      return (
        <FieldText
          id={id}
          field={field}
          value={value as string | undefined}
          onChange={onChange}
          invalid={invalid}
        />
      );
    case "select":
      return (
        <FieldSelect
          id={id}
          field={field}
          value={value as SelectAnswer | undefined}
          onChange={onChange}
          invalid={invalid}
        />
      );
    case "multiselect":
      return (
        <FieldMultiSelect
          id={id}
          field={field}
          value={value as MultiSelectAnswer | undefined}
          onChange={onChange}
          invalid={invalid}
        />
      );
    case "boolean":
      return (
        <FieldBoolean
          field={field}
          value={value as boolean | undefined}
          onChange={onChange}
          invalid={invalid}
        />
      );
    case "list":
      return (
        <FieldList
          id={id}
          field={field}
          value={value as string[] | undefined}
          onChange={onChange}
          invalid={invalid}
        />
      );
  }
}
