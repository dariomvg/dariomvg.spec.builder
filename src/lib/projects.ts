import { requireUser } from "@/lib/auth";
import { parseAnswers } from "@/lib/onboarding/schema";
import { FILE_KINDS, type FileKind } from "@/lib/generators/types";
import type { Answers } from "@/lib/onboarding/types";

export type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: "draft" | "generated";
  current_step: number;
  updated_at: string;
};

export async function getProjects(): Promise<Project[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("projects")
    .select("id, name, slug, description, status, current_step, updated_at")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudieron cargar los proyectos: ${error.message}`);
  }

  return (data ?? []) as Project[];
}

export type ProjectDetail = Project & { answers: Answers };

export async function getProjectBySlug(
  slug: string
): Promise<ProjectDetail | null> {
  const { supabase } = await requireUser();

  // El slug es único por usuario y RLS limita las filas al usuario actual
  const { data, error } = await supabase
    .from("projects")
    .select(
      "id, name, slug, description, status, current_step, updated_at, answers"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`No se pudo cargar el proyecto: ${error.message}`);
  }
  if (!data) return null;

  const parsed = parseAnswers(data.answers);
  return {
    ...(data as Omit<ProjectDetail, "answers">),
    answers: parsed.success ? parsed.data : {},
  };
}

export type ProjectFile = {
  kind: FileKind;
  content: string;
  is_edited: boolean;
  generated_at: string | null;
  updated_at: string;
};

export async function getProjectFiles(projectId: string): Promise<ProjectFile[]> {
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("project_files")
    .select("kind, content, is_edited, generated_at, updated_at")
    .eq("project_id", projectId);

  if (error) {
    throw new Error(`No se pudieron cargar los archivos: ${error.message}`);
  }

  const files = (data ?? []) as ProjectFile[];
  return files.sort(
    (a, b) => FILE_KINDS.indexOf(a.kind) - FILE_KINDS.indexOf(b.kind)
  );
}