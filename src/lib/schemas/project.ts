import { z } from "zod";
import { projectsPageConfig } from "@/lib/config";

const { errors } = projectsPageConfig;

const nameSchema = z
  .string()
  .trim()
  .min(1, errors.nameRequired)
  .max(80, errors.nameTooLong);

export const projectInputSchema = z.object({
  name: nameSchema,
  description: z.string().trim().max(200, errors.descriptionTooLong),
});

export const projectRenameSchema = z.object({
  id: z.uuid(errors.generic),
  name: nameSchema,
});

export const projectIdSchema = z.uuid(errors.generic);
