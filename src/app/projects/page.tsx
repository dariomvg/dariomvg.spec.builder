import { FolderOpen } from "lucide-react";
import { CardProject } from "@/components/projects/card-project";
import { DialogCreateProject } from "@/components/projects/dialog-create-project";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { projectsPageConfig } from "@/lib/config";
import { getProjects } from "@/lib/projects";

export default async function PageProjects() {
  const { title, description, empty } = projectsPageConfig;
  const projects = await getProjects();
  const hasProjects = projects.length > 0;

  return (
    <section className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-prose text-muted-foreground">{description}</p>
        </div>
        {hasProjects && (
          <div className="shrink-0">
            <DialogCreateProject />
          </div>
        )}
      </header>

      {hasProjects ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id}>
              <CardProject project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderOpen />
            </EmptyMedia>
            <EmptyTitle>{empty.title}</EmptyTitle>
            <EmptyDescription>{empty.description}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <DialogCreateProject label={empty.action} />
          </EmptyContent>
        </Empty>
      )}
    </section>
  );
}