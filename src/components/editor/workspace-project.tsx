"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, RefreshCw } from "lucide-react";
import { ButtonCopy } from "@/components/editor/button-copy";
import {
  ButtonDownloadFile,
  ButtonDownloadZip,
} from "@/components/editor/button-download";
import { DialogRegenerate } from "@/components/editor/dialog-regenerate";
import { EditorMarkdown } from "@/components/editor/editor-markdown";
import { PreviewMarkdown } from "@/components/editor/preview-markdown";
import { StatusAutosave } from "@/components/onboarding/status-autosave";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateProjectFiles, saveFileContent } from "@/lib/actions/files";
import {
  downloadConfig,
  filesConfig,
  projectRoutes,
  workspaceConfig,
} from "@/lib/config";
import { FILE_KINDS, type FileKind } from "@/lib/generators/types";
import { useAutosave } from "@/lib/hooks/use-autosave";
import type { ProjectFile } from "@/lib/projects";

type Contents = Record<FileKind, string>;
type Flags = Record<FileKind, boolean>;
type Mode = "edit" | "preview";

type WorkspaceProjectProps = {
  project: { id: string; slug: string };
  files: ProjectFile[];
};

function toContents(files: ProjectFile[]): Contents {
  const contents = { agents: "", claude: "", spec: "", tasks: "" } as Contents;
  for (const file of files) contents[file.kind] = file.content;
  return contents;
}

function toFlags(files: ProjectFile[]): Flags {
  const flags = {
    agents: false,
    claude: false,
    spec: false,
    tasks: false,
  } as Flags;
  for (const file of files) flags[file.kind] = file.is_edited;
  return flags;
}

export function WorkspaceProject({ project, files }: WorkspaceProjectProps) {
  const { mode: modeText, regenerate, edited: editedLabel } = workspaceConfig;

  const [contents, setContents] = useState<Contents>(() => toContents(files));
  // Marcas de "editado" confirmadas por el servidor
  const [serverEdited, setServerEdited] = useState<Flags>(() => toFlags(files));
  const [modes, setModes] = useState<Record<FileKind, Mode>>({
    agents: "preview",
    claude: "preview",
    spec: "preview",
    tasks: "preview",
  });
  const [active, setActive] = useState<FileKind>(FILE_KINDS[0]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [regenerating, startRegenerating] = useTransition();

  // Último contenido que el servidor confirmó, por archivo
  const savedRef = useRef<Contents>(toContents(files));

  const save = useCallback(
    async (value: Contents) => {
      let ok = true;
      for (const kind of FILE_KINDS) {
        if (value[kind] === savedRef.current[kind]) continue;

        const result = await saveFileContent(project.id, kind, value[kind]);
        if (result.error) {
          ok = false;
          continue;
        }
        savedRef.current = { ...savedRef.current, [kind]: value[kind] };
        setServerEdited((current) => ({ ...current, [kind]: true }));
      }
      return ok;
    },
    [project.id],
  );
  const { status, flush } = useAutosave(contents, save, 1000);

  const isEdited = (kind: FileKind) =>
    serverEdited[kind] || contents[kind] !== savedRef.current[kind];
  const editedFiles = FILE_KINDS.filter(isEdited).map(
    (kind) => filesConfig[kind].name,
  );

  // Se descarga lo que hay en el editor, incluidos los cambios todavía sin guardar
  const downloadFiles = FILE_KINDS.map((kind) => ({
    name: filesConfig[kind].name,
    content: contents[kind],
  }));

  function handleChange(kind: FileKind, text: string) {
    setContents((current) => ({ ...current, [kind]: text }));
  }

  function runRegenerate(force: boolean) {
    setMessage(null);

    startRegenerating(async () => {
      // Primero se guardan las ediciones pendientes, para que el servidor las vea
      const saved = await flush();
      if (!saved) {
        setConfirmOpen(false);
        setMessage({ type: "error", text: workspaceConfig.errors.save });
        return;
      }

      const result = await generateProjectFiles(project.id, { force });

      if (result.code === "edited") {
        setConfirmOpen(true);
        return;
      }
      if (!result.success || !result.files) {
        setConfirmOpen(false);
        setMessage({
          type: "error",
          text: result.error ?? workspaceConfig.errors.regenerate,
        });
        return;
      }

      savedRef.current = { ...result.files };
      setContents(result.files);
      setServerEdited({
        agents: false,
        claude: false,
        spec: false,
        tasks: false,
      });
      setConfirmOpen(false);
      setMessage({ type: "success", text: regenerate.success });
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href={projectRoutes.onboarding(project.slug)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {workspaceConfig.page.editAnswers}
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={regenerating}
            onClick={() => runRegenerate(false)}
          >
            {regenerating ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw aria-hidden="true" />
            )}
            {regenerating ? regenerate.pending : regenerate.label}
          </Button>
          <ButtonDownloadZip
            files={downloadFiles}
            zipName={`${project.slug}${downloadConfig.zip.suffix}`}
          />
        </div>
        <StatusAutosave status={status} onRetry={() => void flush()} />
      </div>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={
            message.type === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {message.text}
        </p>
      )}

      <Tabs
        value={active}
        onValueChange={(value: unknown) => setActive(value as FileKind)}
      >
        <TabsList
          aria-label={workspaceConfig.tabsAriaLabel}
          className="h-auto w-full flex-wrap justify-start"
        >
          {FILE_KINDS.map((kind) => (
            <TabsTrigger key={kind} value={kind} className="gap-2">
              {filesConfig[kind].name}
              {isEdited(kind) && (
                <Badge variant="secondary">{editedLabel}</Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {FILE_KINDS.map((kind) => (
          <TabsContent
            key={kind}
            value={kind}
            className="flex flex-col gap-4 pt-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                {filesConfig[kind].description}
              </p>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <ButtonCopy
                  text={contents[kind]}
                  name={filesConfig[kind].name}
                />
                <ButtonDownloadFile
                  filename={filesConfig[kind].name}
                  content={contents[kind]}
                />
                <div
                  role="group"
                  aria-label={modeText.ariaLabel}
                  className="flex shrink-0 gap-2"
                >
                  {(["preview", "edit"] as const).map((mode) => (
                    <Button
                      key={mode}
                      type="button"
                      size="sm"
                      variant={modes[kind] === mode ? "secondary" : "outline"}
                      aria-pressed={modes[kind] === mode}
                      onClick={() =>
                        setModes((current) => ({ ...current, [kind]: mode }))
                      }
                    >
                      {modeText[mode]}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {modes[kind] === "edit" ? (
              <EditorMarkdown
                id={`editor-${kind}`}
                label={workspaceConfig.editorLabel.replace(
                  "{name}",
                  filesConfig[kind].name,
                )}
                value={contents[kind]}
                onChange={(text) => handleChange(kind, text)}
              />
            ) : (
              <div className="rounded-lg border border-border bg-card p-4 sm:p-6">
                {contents[kind].trim() ? (
                  <PreviewMarkdown content={contents[kind]} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {workspaceConfig.emptyFile}
                  </p>
                )}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <DialogRegenerate
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        editedFiles={editedFiles}
        pending={regenerating}
        onConfirm={() => runRegenerate(true)}
      />
    </div>
  );
}