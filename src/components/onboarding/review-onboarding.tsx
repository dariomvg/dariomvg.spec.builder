"use client";

import { Button } from "@/components/ui/button";
import { wizardConfig } from "@/lib/config";
import { formatAnswer } from "@/lib/onboarding/format";
import { isFieldVisible } from "@/lib/onboarding/helpers";
import { onboardingStages } from "@/lib/onboarding/stages";
import type { Answers } from "@/lib/onboarding/types";

type ReviewOnboardingProps = {
  answers: Answers;
  onEdit: (stageId: string) => void;
};

export function ReviewOnboarding({ answers, onEdit }: ReviewOnboardingProps) {
  const { review } = wizardConfig;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-semibold">{review.title}</h2>
        <p className="text-muted-foreground">{review.description}</p>
      </header>

      {onboardingStages.map((stage) => (
        <section
          key={stage.id}
          className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium">{stage.title}</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(stage.id)}
            >
              {review.edit}
            </Button>
          </div>

          <dl className="flex flex-col gap-3">
            {stage.fields
              .filter((field) => isFieldVisible(field, answers))
              .map((field) => {
                const text = formatAnswer(field, answers[field.id]);

                return (
                  <div key={field.id} className="flex flex-col gap-0.5">
                    <dt className="text-sm text-muted-foreground">
                      {field.label}
                    </dt>
                    <dd
                      className={
                        text
                          ? "text-sm whitespace-pre-line"
                          : "text-sm text-muted-foreground"
                      }
                    >
                      {text || review.empty}
                    </dd>
                  </div>
                );
              })}
          </dl>
        </section>
      ))}
    </div>
  );
}
