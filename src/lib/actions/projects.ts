"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/auth";
import { projectsPageConfig } from "@/lib/config";
import {
  projectIdSchema,
  projectInputSchema,
  projectRenameSchema,
} from "@/lib/schemas/project";
import { slugify } from "@/lib/slug";

const { errors } = projectsPageConfig;

export type ProjectFormState = {
  error?: string;
  success?: boolean;
  slug?: string;
};

export type ProjectActionResult = {
  error?: string;
  success?: boolean;
};

async function generateUniqueSlug(supabase: SupabaseClient, name: string) {
  const base = slugify(name);

  const { data } = await supabase
    .from("projects")
    .select("slug")
    .like("slug", `${base}%`);

  const taken = new Set((data ?? []).map((row: { slug: string }) => row.slug));
  if (!taken.has(base)) return base;

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix++;
  return `${base}-${suffix}`;
}

export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData
): Promise<ProjectFormState> {
  const { supabase } = await requireUser();

  const parsed = projectInputSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? errors.generic };
  }

  const { name, description } = parsed.data;
  let slug = await generateUniqueSlug(supabase, name);

  // El slug es único por usuario: si dos creaciones chocan, reintenta con sufijo
  for (let attempt = 0; attempt < 2; attempt++) {
    const { error } = await supabase
      .from("projects")
      .insert({ name, slug, description: description || null });

    if (!error) {
      revalidatePath("/projects");
      return { success: true, slug };
    }

    if (error.code !== "23505") break;
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  }

  return { error: errors.generic };
}

export async function renameProject(
  _prevState: ProjectFormState,
  formData: FormData
): Promise<ProjectFormState> {
  const { supabase } = await requireUser();

  const parsed = projectRenameSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    name: String(formData.get("name") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? errors.generic };
  }

  const { data, error } = await supabase
    .from("projects")
    .update({ name: parsed.data.name })
    .eq("id", parsed.data.id)
    .select("id");

  if (error) return { error: errors.generic };
  // Con RLS, un proyecto ajeno o inexistente simplemente no devuelve filas
  if (!data || data.length === 0) return { error: errors.notFound };

  revalidatePath("/projects");
  return { success: true };
}

export async function deleteProject(id: string): Promise<ProjectActionResult> {
  const { supabase } = await requireUser();

  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) return { error: errors.generic };

  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", parsedId.data)
    .select("id");

  if (error) return { error: errors.generic };
  if (!data || data.length === 0) return { error: errors.notFound };

  revalidatePath("/projects");
  return { success: true };
}