import { generateAgents } from "@/lib/generators/agents";
import { generateClaude } from "@/lib/generators/claude";
import { generateSpec } from "@/lib/generators/spec";
import { generateTasks } from "@/lib/generators/tasks";
import type { GeneratedFiles, GeneratorInput } from "@/lib/generators/types";

export function generateAll(input: GeneratorInput): GeneratedFiles {
  return {
    agents: generateAgents(input),
    claude: generateClaude(input),
    spec: generateSpec(input),
    tasks: generateTasks(input),
  };
}

export type { GeneratedFiles, GeneratorInput } from "@/lib/generators/types";
