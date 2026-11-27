"use client";

import { Progress } from "@/components/ui/progress";
import { wizardConfig } from "@/lib/config";
import type { StageDef } from "@/lib/onboarding/types";
import { cn } from "@/lib/utils";

type StepperOnboardingProps = {
  stages: StageDef[];
  step: number;
  maxStep: number;
  onSelect: (step: number) => void;
};

export function StepperOnboarding({
  stages,
  step,
  maxStep,
  onSelect,
}: StepperOnboardingProps) {
  const { stepper } = wizardConfig;
  const titles = [...stages.map((stage) => stage.title), stepper.reviewTitle];
  const total = titles.length;

  return (
    <nav aria-label={stepper.ariaLabel} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {stepper.stepOf
            .replace("{current}", String(step))
            .replace("{total}", String(total))}
        </p>
        <p className="font-medium">{titles[step - 1]}</p>
      </div>

      <Progress value={(step / total) * 100} />

      <ol className="hidden flex-wrap gap-2 md:flex">
        {titles.map((title, index) => {
          const number = index + 1;
          const isCurrent = number === step;

          return (
            <li key={title}>
              <button
                type="button"
                disabled={number > maxStep}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onSelect(number)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
                  isCurrent
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border text-muted-foreground enabled:hover:bg-accent enabled:hover:text-accent-foreground"
                )}
              >
                {number}. {title}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
