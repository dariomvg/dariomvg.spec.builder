"use client";

import { useActionState, useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { renameProject, type ProjectFormState } from "@/lib/actions/projects";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { projectsPageConfig } from "@/lib/config";
import type { Project } from "@/lib/projects";

function FormRenameProject({
  project,
  onDone,
}: {
  project: Project;
  onDone: () => void;
}) {
  const { rename, cancel } = projectsPageConfig;

  const [state, formAction, pending] = useActionState(
    async (prev: ProjectFormState, formData: FormData) => {
      const result = await renameProject(prev, formData);
      if (result.success) onDone();
      return result;
    },
    {} as ProjectFormState
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={project.id} />

      <div className="flex flex-col gap-2">
        <Label htmlFor={`rename-${project.id}`}>{rename.label}</Label>
        <Input
          id={`rename-${project.id}`}
          name="name"
          defaultValue={project.name}
          maxLength={80}
          required
          autoFocus
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          {cancel}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {pending ? rename.submit.pending : rename.submit.label}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DialogRenameProject({ project }: { project: Project }) {
  const { rename } = projectsPageConfig;
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        aria-label={rename.ariaLabel}
        onClick={() => setOpen(true)}
      >
        <Pencil aria-hidden="true" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{rename.title}</DialogTitle>
            <DialogDescription>{rename.description}</DialogDescription>
          </DialogHeader>
          <FormRenameProject project={project} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
