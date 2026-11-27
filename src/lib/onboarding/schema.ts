import { z } from "zod";
import { onboardingStages } from "@/lib/onboarding/stages";
import {
  DEFAULT_MAX_LENGTH,
  OTHER_OPTION,
  type Answers,
  type FieldDef,
  type ItemSubFieldDef,
  type Option,
  type StageDef,
} from "@/lib/onboarding/types";

const otherSchema = z.string().max(100).optional();

function optionValues(options: Option[], allowOther?: boolean) {
  const values = options.map((option) => option.value);
  if (allowOther) values.push(OTHER_OPTION);
  return values as [string, ...string[]];
}

function fieldSchema(field: FieldDef | ItemSubFieldDef): z.ZodType {
  switch (field.type) {
    case "text":
      return z.string().max(field.maxLength ?? DEFAULT_MAX_LENGTH.text);
    case "textarea":
      return z.string().max(field.maxLength ?? DEFAULT_MAX_LENGTH.textarea);
    case "select":
      return z.object({
        value: z.enum(optionValues(field.options, field.allowOther)),
        other: otherSchema,
      });
    case "multiselect": {
      const values = optionValues(field.options, field.allowOther);
      return z.object({
        values: z.array(z.enum(values)).max(values.length),
        other: otherSchema,
      });
    }
    case "boolean":
      return z.boolean();
    case "list":
      return z.array(z.string().max(300)).max(field.maxItems ?? 50);
    case "items": {
      const shape: Record<string, z.ZodType> = { id: z.string().min(1) };
      for (const sub of field.fields) shape[sub.id] = fieldSchema(sub).optional();
      return z.array(z.object(shape)).max(field.maxItems ?? 50);
    }
  }
}

// Esquema "suave": todas las respuestas son opcionales (se guardan de a poco),
// pero la forma de cada una se valida y las claves desconocidas se descartan.
export function buildAnswersSchema(stages: StageDef[]) {
  const shape: Record<string, z.ZodType> = {};
  for (const stage of stages) {
    for (const field of stage.fields) {
      shape[field.id] = fieldSchema(field).optional();
    }
  }
  return z.object(shape);
}

export const answersSchema = buildAnswersSchema(onboardingStages);

export function parseAnswers(raw: unknown) {
  const result = answersSchema.safeParse(raw);
  if (!result.success) {
    return { success: false as const, error: result.error };
  }
  return { success: true as const, data: result.data as unknown as Answers };
}
