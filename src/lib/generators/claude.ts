import { bullets, finalize, joinBlocks } from "@/lib/generators/markdown";
import { buildContext } from "@/lib/generators/context";
import type { GeneratorInput } from "@/lib/generators/types";

// CLAUDE.md apunta a AGENTS.md: las reglas viven en un solo lugar
export function generateClaude(input: GeneratorInput) {
  const c = buildContext(input);
  const speaksSpanish = c.list("tech_rules").some((rule) => /español/i.test(rule));

  return finalize(
    joinBlocks([
      "@AGENTS.md",
      "## Claude Code",
      bullets([
        "Antes de codificar, lee SPEC.md y TASKS.md.",
        "Trabaja una sección de TASKS.md por vez y marca cada tarea con [x] al terminarla.",
        speaksSpanish && "Responde en español.",
      ].filter((line): line is string => Boolean(line))),
    ])
  );
}
