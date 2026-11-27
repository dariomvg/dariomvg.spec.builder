"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadConfig } from "@/lib/config";
import {
  downloadTextFile,
  downloadZip,
  type DownloadFile,
} from "@/lib/download";

type ButtonDownloadFileProps = {
  filename: string;
  content: string;
};

export function ButtonDownloadFile({
  filename,
  content,
}: ButtonDownloadFileProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={downloadConfig.file.ariaLabel.replace("{name}", filename)}
      onClick={() => downloadTextFile(filename, content)}
    >
      <Download aria-hidden="true" />
      {downloadConfig.file.label}
    </Button>
  );
}

type ButtonDownloadZipProps = {
  files: DownloadFile[];
  zipName: string;
};

export function ButtonDownloadZip({ files, zipName }: ButtonDownloadZipProps) {
  const { zip } = downloadConfig;
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setPending(true);
    setFailed(false);
    try {
      await downloadZip(files, zipName);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={handleClick}
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <Download aria-hidden="true" />
        )}
        {pending ? zip.pending : zip.label}
      </Button>
      {failed && (
        <span role="alert" className="text-sm text-destructive">
          {zip.error}
        </span>
      )}
    </>
  );
}
