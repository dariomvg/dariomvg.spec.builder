"use client";

import { FieldRenderer } from "@/components/onboarding/field-renderer";
import { isFieldVisible, type StageErrors } from "@/lib/onboarding/helpers";
import type { Answers, AnswerValue, StageDef } from "@/lib/onboarding/types";

type FormStageProps = {
  stage: StageDef;
  answers: Answers;
  errors?: StageErrors;
  onChange: (fieldId: string, value: AnswerValue) => void;
};

// Una etapa completa del cuestionario. La reutiliza el wizard (Fase 5).
export function FormStage({
  stage,
  answers,
  errors = {},
  onChange,
}: FormStageProps) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-semibold">{stage.title}</h2>
        <p className="text-muted-foreground">{stage.description}</p>
      </header>

      {stage.fields
        .filter((field) => isFieldVisible(field, answers))
        .map((field) => (
          <FieldRenderer
            key={field.id}
            field={field}
            value={answers[field.id]}
            error={errors[field.id]}
            onChange={onChange}
          />
        ))}
    </div>
  );
}
