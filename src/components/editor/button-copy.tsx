"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadConfig } from "@/lib/config";
import { copyText } from "@/lib/download";

type ButtonCopyProps = {
  text: string;
  // Nombre del archivo, para el texto accesible
  name: string;
};

export function ButtonCopy({ text, name }: ButtonCopyProps) {
  const { copy } = downloadConfig;
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyText(text);
    setState(ok ? "copied" : "error");

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={copy.ariaLabel.replace("{name}", name)}
        onClick={handleCopy}
      >
        {state === "copied" ? (
          <Check aria-hidden="true" />
        ) : (
          <Copy aria-hidden="true" />
        )}
        {state === "copied" ? copy.copied : copy.label}
      </Button>
      <span role="status" className="sr-only">
        {state === "copied" ? copy.copied : state === "error" ? copy.error : ""}
      </span>
      {state === "error" && (
        <span role="alert" className="text-sm text-destructive">
          {copy.error}
        </span>
      )}
    </>
  );
}
