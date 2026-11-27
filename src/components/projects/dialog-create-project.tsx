"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { createProject, type ProjectFormState } from "@/lib/actions/projects";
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
import { Textarea } from "@/components/ui/textarea";
import { projectRoutes, projectsPageConfig } from "@/lib/config";

function FormCreateProject({ onDone }: { onDone: (slug?: string) => void }) {
  const { create, cancel } = projectsPageConfig;

  const [state, formAction, pending] = useActionState(
    async (prev: ProjectFormState, formData: FormData) => {
      const result = await createProject(prev, formData);
      if (result.success) onDone(result.slug);
      return result;
    },
    {} as ProjectFormState
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="create-name">{create.fields.name.label}</Label>
        <Input
          id="create-name"
          name="name"
          placeholder={create.fields.name.placeholder}
          maxLength={80}
          required
          autoFocus
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="create-description">
          {create.fields.description.label}
        </Label>
        <Textarea
          id="create-description"
          name="description"
          placeholder={create.fields.description.placeholder}
          maxLength={200}
          rows={3}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onDone()}>
          {cancel}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {pending ? create.submit.pending : create.submit.label}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DialogCreateProject({ label }: { label?: string }) {
  const { create } = projectsPageConfig;
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" />
        {label ?? create.trigger}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{create.title}</DialogTitle>
            <DialogDescription>{create.description}</DialogDescription>
          </DialogHeader>
          <FormCreateProject
            onDone={(slug) => {
              setOpen(false);
              if (slug) router.push(projectRoutes.onboarding(slug));
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}