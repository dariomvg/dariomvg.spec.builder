"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { projectsPageConfig, wizardConfig, workspaceConfig } from "@/lib/config";
import { generateAll } from "@/lib/generators";
import { FILE_KINDS, type GeneratedFiles } from "@/lib/generators/types";
import { getDefaultAnswers } from "@/lib/onboarding/helpers";
import { parseAnswers } from "@/lib/onboarding/schema";
import { onboardingStages } from "@/lib/onboarding/stages";
import { getMaxStep } from "@/lib/onboarding/wizard";
import { projectIdSchema } from "@/lib/schemas/project";

export type GenerateFilesResult = {
  success?: boolean;
  // Contenido recién generado, para refrescar el editor sin recargar
  files?: GeneratedFiles;
  error?: string;
  // "edited": hay archivos editados a mano que se sobrescribirían
  code?: "edited";
};

// Genera AGENTS.md, CLAUDE.md, SPEC.md y TASKS.md desde las respuestas guardadas
// y los guarda en project_files. Con `force` sobrescribe también lo editado a mano.
export async function generateProjectFiles(
  projectId: string,
  options: { force?: boolean } = {}
): Promise<GenerateFilesResult> {
  const { supabase } = await requireUser();
  const { generate } = wizardConfig;

  const id = projectIdSchema.safeParse(projectId);
  if (!id.success) return { error: projectsPageConfig.errors.generic };

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, name, description, answers")
    .eq("id", id.data)
    .maybeSingle();

  if (projectError) return { error: generate.error };
  if (!project) return { error: projectsPageConfig.errors.notFound };

  const parsed = parseAnswers(project.answers);
  const answers = { ...getDefaultAnswers(), ...(parsed.success ? parsed.data : {}) };

  // Todas las etapas deben tener sus obligatorios completos
  if (getMaxStep(onboardingStages, answers) <= onboardingStages.length) {
    return { error: generate.incomplete };
  }

  if (!options.force) {
    const { data: edited } = await supabase
      .from("project_files")
      .select("kind")
      .eq("project_id", project.id)
      .eq("is_edited", true);

    if (edited && edited.length > 0) {
      return { error: generate.edited, code: "edited" };
    }
  }

  const files = generateAll({
    projectName: project.name,
    projectDescription: project.description,
    answers,
  });
  const now = new Date().toISOString();
  const rows = Object.entries(files).map(([kind, content]) => ({
    project_id: project.id,
    kind,
    content,
    is_edited: false,
    generated_at: now,
  }));

  const { error: saveError } = await supabase
    .from("project_files")
    .upsert(rows, { onConflict: "project_id,kind" });
  if (saveError) return { error: generate.error };

  const { error: statusError } = await supabase
    .from("projects")
    .update({ status: "generated" })
    .eq("id", project.id);
  if (statusError) return { error: generate.error };

  revalidatePath("/projects");
  return { success: true, files };
}

const fileKindSchema = z.enum(FILE_KINDS);
const contentSchema = z.string().max(200_000);

export type SaveFileResult = {
  success?: boolean;
  error?: string;
};

// Guarda el contenido editado a mano de un archivo y lo marca como editado
export async function saveFileContent(
  projectId: string,
  kind: string,
  content: string
): Promise<SaveFileResult> {
  const { supabase } = await requireUser();

  const id = projectIdSchema.safeParse(projectId);
  const parsedKind = fileKindSchema.safeParse(kind);
  const parsedContent = contentSchema.safeParse(content);

  if (!id.success || !parsedKind.success || !parsedContent.success) {
    return { error: workspaceConfig.errors.save };
  }

  const { data, error } = await supabase
    .from("project_files")
    .update({ content: parsedContent.data, is_edited: true })
    .eq("project_id", id.data)
    .eq("kind", parsedKind.data)
    .select("id");

  if (error || !data || data.length === 0) {
    return { error: workspaceConfig.errors.save };
  }
  return { success: true };
}