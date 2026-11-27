import type { Answers } from "@/lib/onboarding/types";

export type GeneratorInput = {
  projectName: string;
  projectDescription?: string | null;
  answers: Answers;
};

// Coinciden con el enum file_kind de la base de datos
export const FILE_KINDS = ["agents", "claude", "spec", "tasks"] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export type GeneratedFiles = Record<FileKind, string>;