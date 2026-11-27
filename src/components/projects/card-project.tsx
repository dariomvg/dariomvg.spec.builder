import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DialogDeleteProject } from "@/components/projects/dialog-delete-project";
import { DialogRenameProject } from "@/components/projects/dialog-rename-project";
import { projectRoutes, projectsPageConfig } from "@/lib/config";
import type { Project } from "@/lib/projects";

const dateFormatter = new Intl.DateTimeFormat("es", { dateStyle: "medium" });

export function CardProject({ project }: { project: Project }) {
  const { card, status } = projectsPageConfig;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate font-heading">
          <Link
            href={
              project.status === "generated"
                ? projectRoutes.project(project.slug)
                : projectRoutes.onboarding(project.slug)
            }
            className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {project.name}
          </Link>
        </CardTitle>
        <CardDescription className="line-clamp-2 min-h-10">
          {project.description ?? card.noDescription}
        </CardDescription>
        <CardAction className="flex gap-1">
          <DialogRenameProject project={project} />
          <DialogDeleteProject project={project} />
        </CardAction>
      </CardHeader>
      <CardFooter className="justify-between gap-2 text-sm text-muted-foreground">
        <Badge variant={project.status === "generated" ? "default" : "secondary"}>
          {status[project.status]}
        </Badge>
        <span>
          {card.updated} {dateFormatter.format(new Date(project.updated_at))}
        </span>
      </CardFooter>
    </Card>
  );
}