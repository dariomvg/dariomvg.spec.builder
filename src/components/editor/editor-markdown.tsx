"use client";

import { Textarea } from "@/components/ui/textarea";

type EditorMarkdownProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function EditorMarkdown({ id, label, value, onChange }: EditorMarkdownProps) {
  return (
    <Textarea
      id={id}
      aria-label={label}
      value={value}
      maxLength={200000}
      spellCheck={false}
      className="min-h-96 font-mono text-sm"
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
