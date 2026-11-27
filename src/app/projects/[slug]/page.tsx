import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { WorkspaceProject } from "@/components/editor/workspace-project";
import { projectRoutes, workspaceConfig } from "@/lib/config";
import { getProjectBySlug, getProjectFiles } from "@/lib/projects";

export const metadata: Metadata = {
  title: workspaceConfig.page.metaTitle,
};

export default async function PageProjectSlug({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  const files = await getProjectFiles(project.id);
  // Sin archivos generados todavía: falta completar el cuestionario
  if (files.length === 0) redirect(projectRoutes.onboarding(slug));

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link
          href={projectRoutes.list}
          className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {workspaceConfig.page.back}
        </Link>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          {project.name}
        </h1>
        {project.description && (
          <p className="max-w-prose text-muted-foreground">{project.description}</p>
        )}
      </header>

      <WorkspaceProject
        project={{ id: project.id, slug: project.slug }}
        files={files}
      />
    </section>
  );
}