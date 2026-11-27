"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormStage } from "@/components/onboarding/form-stage";
import { ReviewOnboarding } from "@/components/onboarding/review-onboarding";
import { StatusAutosave } from "@/components/onboarding/status-autosave";
import { StepperOnboarding } from "@/components/onboarding/stepper-onboarding";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveAnswers } from "@/lib/actions/answers";
import { generateProjectFiles } from "@/lib/actions/files";
import { projectRoutes, wizardConfig } from "@/lib/config";
import { useAutosave } from "@/lib/hooks/use-autosave";
import { getDefaultAnswers, validateStage } from "@/lib/onboarding/helpers";
import type { StageErrors } from "@/lib/onboarding/helpers";
import { onboardingStages } from "@/lib/onboarding/stages";
import type { Answers, AnswerValue } from "@/lib/onboarding/types";
import { clamp, getMaxStep, getWizardStages } from "@/lib/onboarding/wizard";

type FormOnboardingProps = {
  project: {
    id: string;
    slug: string;
    currentStep: number;
    answers: Answers;
  };
};

export function FormOnboarding({ project }: FormOnboardingProps) {
  const { nav, quickMode } = wizardConfig;
  const searchParams = useSearchParams();
  const router = useRouter();

  const isQuick = searchParams.get("mode") === "quick";
  const stages = useMemo(() => getWizardStages(isQuick), [isQuick]);
  const reviewStep = stages.length + 1;

  // Los valores por defecto se mezclan con lo guardado
  const [answers, setAnswers] = useState<Answers>(() => ({
    ...getDefaultAnswers(),
    ...project.answers,
  }));
  const [errors, setErrors] = useState<StageErrors>({});
  const [generating, startGenerating] = useTransition();
  const [generateMessage, setGenerateMessage] = useState<{
    type: "error";
    text: string;
  } | null>(null);

  // El paso sale de la URL (?step=n); sin ella, se retoma el último guardado
  const requested = Number(searchParams.get("step")) || project.currentStep;
  const maxStep = getMaxStep(stages, answers);
  const step = clamp(requested, 1, maxStep);
  const stage = stages[step - 1];

  const save = useCallback(
    async (value: { answers: Answers; step: number }) => {
      const result = await saveAnswers(project.id, value.answers, value.step);
      return !result.error;
    },
    [project.id]
  );
  const autosaveValue = useMemo(() => ({ answers, step }), [answers, step]);
  const { status, flush } = useAutosave(autosaveValue, save);

  function updateUrl(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    window.history.pushState(null, "", `?${params.toString()}`);
    window.scrollTo({ top: 0 });
  }

  function goTo(nextStep: number) {
    setErrors({});
    updateUrl({ step: String(nextStep) });
  }

  function handleChange(fieldId: string, value: AnswerValue) {
    setAnswers((current) => ({ ...current, [fieldId]: value }));
    setErrors((current) => {
      if (!current[fieldId]) return current;
      const { [fieldId]: _removed, ...rest } = current;
      return rest;
    });
  }

  function handleNext() {
    const stageErrors = validateStage(stage, answers);

    if (Object.keys(stageErrors).length > 0) {
      setErrors(stageErrors);
      requestAnimationFrame(() => {
        document
          .querySelector('[role="alert"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    goTo(step + 1);
  }

  function handleGenerate() {
    setGenerateMessage(null);

    startGenerating(async () => {
      // La acción lee las respuestas de la base: primero hay que guardarlas
      const saved = await flush();
      if (!saved) {
        setGenerateMessage({ type: "error", text: wizardConfig.generate.notSaved });
        return;
      }

      const result = await generateProjectFiles(project.id);
      if (result.success) {
        router.push(projectRoutes.project(project.slug));
        return;
      }
      setGenerateMessage({
        type: "error",
        text: result.error ?? wizardConfig.generate.error,
      });
    });
  }

  function toggleQuickMode() {
    setErrors({});
    updateUrl({ mode: isQuick ? null : "quick", step: "1" });
  }

  // Desde la revisión: edita una etapa (si el modo rápido no la muestra, pasa al modo completo)
  function handleEdit(stageId: string) {
    const visibleIndex = stages.findIndex((item) => item.id === stageId);
    if (visibleIndex !== -1) {
      goTo(visibleIndex + 1);
      return;
    }
    const fullIndex = onboardingStages.findIndex((item) => item.id === stageId);
    setErrors({});
    updateUrl({ mode: null, step: String(fullIndex + 1) });
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={isQuick}
              onClick={toggleQuickMode}
            >
              {isQuick ? quickMode.disable : quickMode.enable}
            </Button>
          </div>
          {isQuick && (
            <p className="text-sm text-muted-foreground">{quickMode.hint}</p>
          )}
        </div>
        <StatusAutosave status={status} onRetry={() => void flush()} />
      </div>

      <StepperOnboarding
        stages={stages}
        step={step}
        maxStep={maxStep}
        onSelect={goTo}
      />

      {step <= stages.length ? (
        <FormStage
          stage={stage}
          answers={answers}
          errors={errors}
          onChange={handleChange}
        />
      ) : (
        <ReviewOnboarding answers={answers} onEdit={handleEdit} />
      )}

      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={step === 1}
            onClick={() => goTo(step - 1)}
          >
            {nav.back}
          </Button>

          {step < reviewStep ? (
            <Button type="button" onClick={handleNext}>
              {step === stages.length ? nav.review : nav.next}
            </Button>
          ) : (
            <Button type="button" disabled={generating} onClick={handleGenerate}>
              {generating && (
                <Loader2 className="animate-spin" aria-hidden="true" />
              )}
              {generating
                ? wizardConfig.generate.pending
                : wizardConfig.review.generate}
            </Button>
          )}
        </div>

        {generateMessage && (
          <p role="alert" className="text-sm text-destructive">
            {generateMessage.text}
          </p>
        )}
      </div>
    </div>
  );
}