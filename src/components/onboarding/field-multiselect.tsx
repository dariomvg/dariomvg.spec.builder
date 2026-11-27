"use client";

import { OptionPicker } from "@/components/onboarding/option-picker";
import { Input } from "@/components/ui/input";
import { onboardingConfig } from "@/lib/config";
import {
  OTHER_OPTION,
  type MultiSelectAnswer,
  type MultiSelectFieldDef,
} from "@/lib/onboarding/types";

type FieldMultiSelectProps = {
  id: string;
  field: MultiSelectFieldDef;
  value?: MultiSelectAnswer;
  onChange: (value: MultiSelectAnswer) => void;
  invalid?: boolean;
};

export function FieldMultiSelect({
  id,
  field,
  value,
  onChange,
  invalid,
}: FieldMultiSelectProps) {
  const { fields } = onboardingConfig;
  const values = value?.values ?? [];
  const options = field.allowOther
    ? [...field.options, { value: OTHER_OPTION, label: fields.otherLabel }]
    : field.options;
  const hasOther = values.includes(OTHER_OPTION);

  function handlePick(selected: string[]) {
    onChange({
      values: selected,
      other: selected.includes(OTHER_OPTION) ? value?.other : undefined,
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <OptionPicker
        multiple
        options={options}
        value={values}
        onChange={handlePick}
        ariaLabel={field.label}
        invalid={invalid}
      />
      {hasOther && (
        <Input
          id={`${id}-other`}
          value={value?.other ?? ""}
          maxLength={100}
          placeholder={fields.otherPlaceholder}
          aria-label={`${field.label}: ${fields.otherLabel}`}
          onChange={(event) =>
            onChange({ values, other: event.target.value })
          }
        />
      )}
    </div>
  );
}
