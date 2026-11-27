import { onboardingConfig } from "@/lib/config";
import { onboardingStages } from "@/lib/onboarding/stages";
import {
  OTHER_OPTION,
  type Answers,
  type AnswerValue,
  type FieldDef,
  type ItemAnswer,
  type ItemsFieldDef,
  type MultiSelectAnswer,
  type SelectAnswer,
  type StageDef,
} from "@/lib/onboarding/types";

// fieldId -> mensaje de error
export type StageErrors = Record<string, string>;

function defaultValueOf(field: FieldDef): AnswerValue | undefined {
  switch (field.type) {
    case "select":
      return field.defaultValue ? { value: field.defaultValue } : undefined;
    case "multiselect":
      return field.defaultValue ? { values: field.defaultValue } : undefined;
    case "items":
      return undefined;
    default:
      return field.defaultValue;
  }
}

export function getDefaultAnswers(
  stages: StageDef[] = onboardingStages
): Answers {
  const answers: Answers = {};
  for (const stage of stages) {
    for (const field of stage.fields) {
      const value = defaultValueOf(field);
      if (value !== undefined) answers[field.id] = value;
    }
  }
  return answers;
}

export function isFieldVisible(field: FieldDef, answers: Answers) {
  if (!field.showIf) return true;

  const dependency = answers[field.showIf.field];
  const { equals } = field.showIf;

  if (typeof equals === "boolean") return dependency === equals;
  if (dependency && typeof dependency === "object" && "value" in dependency) {
    return (dependency as SelectAnswer).value === equals;
  }
  return false;
}

export function isFieldFilled(field: FieldDef, value: AnswerValue | undefined) {
  switch (field.type) {
    case "text":
    case "textarea":
      return typeof value === "string" && value.trim() !== "";
    case "select": {
      const answer = value as SelectAnswer | undefined;
      if (!answer?.value) return false;
      return answer.value !== OTHER_OPTION || Boolean(answer.other?.trim());
    }
    case "multiselect": {
      const answer = value as MultiSelectAnswer | undefined;
      if (!answer || answer.values.length === 0) return false;
      if (!answer.values.includes(OTHER_OPTION)) return true;
      return answer.values.length > 1 || Boolean(answer.other?.trim());
    }
    case "boolean":
      return typeof value === "boolean";
    case "list":
      return (
        Array.isArray(value) &&
        (value as string[]).some((text) => text.trim() !== "")
      );
    case "items":
      return Array.isArray(value) && value.length > 0;
  }
}

function itemsAreComplete(field: ItemsFieldDef, items: ItemAnswer[]) {
  return items.every((item) =>
    field.fields.every(
      (sub) => !sub.required || isFieldFilled(sub, item[sub.id])
    )
  );
}

// Valida solo lo obligatorio de una etapa (para poder avanzar en el wizard)
export function validateStage(stage: StageDef, answers: Answers): StageErrors {
  const errors: StageErrors = {};
  const { errors: messages } = onboardingConfig;

  for (const field of stage.fields) {
    if (!field.required || !isFieldVisible(field, answers)) continue;

    const value = answers[field.id];
    if (!isFieldFilled(field, value)) {
      errors[field.id] = messages.required;
    } else if (
      field.type === "items" &&
      !itemsAreComplete(field, value as ItemAnswer[])
    ) {
      errors[field.id] = messages.itemRequired;
    }
  }

  return errors;
}

export function createEmptyItem(field: ItemsFieldDef): ItemAnswer {
  const item: ItemAnswer = { id: crypto.randomUUID() };
  for (const sub of field.fields) {
    const value = defaultValueOf(sub);
    if (value !== undefined) {
      item[sub.id] = value as string | boolean | SelectAnswer;
    }
  }
  return item;
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
