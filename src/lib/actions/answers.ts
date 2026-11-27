"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { wizardConfig } from "@/lib/config";
import { parseAnswers } from "@/lib/onboarding/schema";
import { onboardingStages } from "@/lib/onboarding/stages";
import { projectIdSchema } from "@/lib/schemas/project";

const stepSchema = z
  .number()
  .int()
  .min(1)
  .max(onboardingStages.length + 1);

export type SaveAnswersResult = {
  error?: string;
  success?: boolean;
};

export async function saveAnswers(
  projectId: string,
  answers: unknown,
  step: number
): Promise<SaveAnswersResult> {
  const { supabase } = await requireUser();

  const id = projectIdSchema.safeParse(projectId);
  const parsedStep = stepSchema.safeParse(step);
  const parsedAnswers = parseAnswers(answers);

  if (!id.success || !parsedStep.success || !parsedAnswers.success) {
    return { error: wizardConfig.errors.save };
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ answers: parsedAnswers.data, current_step: parsedStep.data })
    .eq("id", id.data)
    .select("id");

  if (error || !data || data.length === 0) {
    return { error: wizardConfig.errors.save };
  }

  return { success: true };
}
