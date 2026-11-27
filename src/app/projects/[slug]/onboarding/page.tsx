import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FormOnboarding } from "@/components/onboarding/form-onboarding";
import { projectRoutes, wizardConfig } from "@/lib/config";
import { getProjectBySlug } from "@/lib/projects";

export const metadata: Metadata = {
  title: wizardConfig.page.metaTitle,
};

export default async function PageOnboardingSlug({
  params,
}: PageProps<"/projects/[slug]/onboarding">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Link
          href={projectRoutes.list}
          className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {wizardConfig.page.back}
        </Link>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
          {project.name}
        </h1>
        <p className="max-w-prose text-muted-foreground">
          {wizardConfig.page.subtitle}
        </p>
      </header>

      <FormOnboarding
        project={{
          id: project.id,
          slug: project.slug,
          currentStep: project.current_step,
          answers: project.answers,
        }}
      />
    </section>
  );
}