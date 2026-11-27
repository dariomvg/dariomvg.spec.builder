"use client";

import { OptionPicker } from "@/components/onboarding/option-picker";
import { onboardingConfig } from "@/lib/config";
import type { BooleanFieldDef } from "@/lib/onboarding/types";

type FieldBooleanProps = {
  field: BooleanFieldDef;
  value?: boolean;
  onChange: (value: boolean) => void;
  invalid?: boolean;
};

export function FieldBoolean({
  field,
  value,
  onChange,
  invalid,
}: FieldBooleanProps) {
  const { fields } = onboardingConfig;
  const options = [
    { value: "yes", label: fields.yes },
    { value: "no", label: fields.no },
  ];

  return (
    <OptionPicker
      options={options}
      value={value === undefined ? [] : [value ? "yes" : "no"]}
      onChange={([next]) => onChange(next === "yes")}
      ariaLabel={field.label}
      invalid={invalid}
    />
  );
}
