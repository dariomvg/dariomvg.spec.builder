import { validateStage } from "@/lib/onboarding/helpers";
import { onboardingStages } from "@/lib/onboarding/stages";
import type { Answers, StageDef } from "@/lib/onboarding/types";

// Modo rápido: solo los campos marcados como esenciales
export function getWizardStages(quick: boolean): StageDef[] {
  if (!quick) return onboardingStages;

  return onboardingStages
    .map((stage) => ({
      ...stage,
      fields: stage.fields.filter((field) => field.essential),
    }))
    .filter((stage) => stage.fields.length > 0);
}

// Último paso al que se puede llegar: el primero con obligatorios sin completar
// o, si todo está completo, la revisión (stages.length + 1).
export function getMaxStep(stages: StageDef[], answers: Answers) {
  const blocked = stages.findIndex(
    (stage) => Object.keys(validateStage(stage, answers)).length > 0
  );
  return blocked === -1 ? stages.length + 1 : blocked + 1;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
