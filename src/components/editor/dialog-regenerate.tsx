"use client";

import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { projectsPageConfig, workspaceConfig } from "@/lib/config";

type DialogRegenerateProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Nombres de los archivos que se sobrescribirían
  editedFiles: string[];
  pending: boolean;
  onConfirm: () => void;
};

export function DialogRegenerate({
  open,
  onOpenChange,
  editedFiles,
  pending,
  onConfirm,
}: DialogRegenerateProps) {
  const { confirm, regenerate } = workspaceConfig;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirm.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {confirm.description.replace("{files}", editedFiles.join(", "))}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            {projectsPageConfig.cancel}
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {pending ? regenerate.pending : confirm.confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
