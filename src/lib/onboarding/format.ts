import { onboardingConfig } from "@/lib/config";
import {
  OTHER_OPTION,
  type AnswerValue,
  type FieldDef,
  type ItemAnswer,
  type MultiSelectAnswer,
  type Option,
  type SelectAnswer,
} from "@/lib/onboarding/types";

function optionLabel(options: Option[], value: string, other?: string) {
  if (value === OTHER_OPTION) return other?.trim() ?? "";
  return options.find((option) => option.value === value)?.label ?? value;
}

// Texto legible de una respuesta ("" si está vacía). Varias líneas para listas.
export function formatAnswer(
  field: FieldDef,
  value: AnswerValue | undefined
): string {
  const { yes, no } = onboardingConfig.fields;

  switch (field.type) {
    case "text":
    case "textarea":
      return typeof value === "string" ? value.trim() : "";
    case "select": {
      const answer = value as SelectAnswer | undefined;
      return answer?.value
        ? optionLabel(field.options, answer.value, answer.other)
        : "";
    }
    case "multiselect": {
      const answer = value as MultiSelectAnswer | undefined;
      return (answer?.values ?? [])
        .map((item) => optionLabel(field.options, item, answer?.other))
        .filter(Boolean)
        .join(", ");
    }
    case "boolean":
      return typeof value === "boolean" ? (value ? yes : no) : "";
    case "list":
      return Array.isArray(value)
        ? (value as string[])
            .map((text) => text.trim())
            .filter(Boolean)
            .map((text) => `• ${text}`)
            .join("\n")
        : "";
    case "items": {
      if (!Array.isArray(value)) return "";
      const [first, ...rest] = field.fields;

      return (value as ItemAnswer[])
        .map((item, index) => {
          const title = first ? formatAnswer(first, item[first.id]) : "";
          const details = rest
            .map((sub) => {
              const text = formatAnswer(sub, item[sub.id]);
              return text ? `${sub.label}: ${text}` : "";
            })
            .filter(Boolean);

          return `${index + 1}. ${title || "—"}${
            details.length > 0 ? ` — ${details.join(" · ")}` : ""
          }`;
        })
        .join("\n");
    }
  }
}
