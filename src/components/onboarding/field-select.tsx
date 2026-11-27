"use client";

import { OptionPicker } from "@/components/onboarding/option-picker";
import { Input } from "@/components/ui/input";
import { onboardingConfig } from "@/lib/config";
import {
  OTHER_OPTION,
  type SelectAnswer,
  type SelectFieldDef,
} from "@/lib/onboarding/types";

type FieldSelectProps = {
  id: string;
  field: SelectFieldDef;
  value?: SelectAnswer;
  onChange: (value: SelectAnswer) => void;
  invalid?: boolean;
};

export function FieldSelect({
  id,
  field,
  value,
  onChange,
  invalid,
}: FieldSelectProps) {
  const { fields } = onboardingConfig;
  const options = field.allowOther
    ? [...field.options, { value: OTHER_OPTION, label: fields.otherLabel }]
    : field.options;
  const isOther = value?.value === OTHER_OPTION;

  function handlePick(selected: string[]) {
    const next = selected[0];
    if (!next) return;
    onChange({
      value: next,
      other: next === OTHER_OPTION ? value?.other : undefined,
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <OptionPicker
        options={options}
        value={value?.value ? [value.value] : []}
        onChange={handlePick}
        ariaLabel={field.label}
        invalid={invalid}
      />
      {isOther && (
        <Input
          id={`${id}-other`}
          value={value?.other ?? ""}
          maxLength={100}
          placeholder={fields.otherPlaceholder}
          aria-label={`${field.label}: ${fields.otherLabel}`}
          onChange={(event) =>
            onChange({ value: OTHER_OPTION, other: event.target.value })
          }
        />
      )}
    </div>
  );
}
