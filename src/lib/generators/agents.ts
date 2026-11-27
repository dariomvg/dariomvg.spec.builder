import {
  bullets,
  codeBlock,
  finalize,
  heading,
  joinBlocks,
  section,
  table,
  todo,
} from "@/lib/generators/markdown";
import { buildContext, type Ctx } from "@/lib/generators/context";
import {
  designLines,
  globalsBlock,
  outOfScopeLines,
  securityLines,
  stackRows,
} from "@/lib/generators/shared";
import type { GeneratorInput } from "@/lib/generators/types";

const WEB_FRAMEWORKS = ["nextjs", "react_vite", "astro", "nuxt", "sveltekit"];

function summary(c: Ctx) {
  const intro = c.description || c.text("problem");
  const users = c.users.map((user) => user.name);

  return joinBlocks([
    intro ? `**${c.name}**: ${intro}` : `**${c.name}**`,
    bullets([
      c.text("app_type") && `Tipo: ${c.text("app_type")}`,
      c.text("niche") && `Nicho: ${c.text("niche")}`,
      users.length > 0 && `Usuarios: ${users.join(", ")}`,
      c.text("target_stage") && `Etapa objetivo: ${c.text("target_stage")}`,
    ].filter((line): line is string => Boolean(line))),
  ]);
}

function commands(c: Ctx) {
  if (!WEB_FRAMEWORKS.includes(c.framework)) {
    return todo("Definir los comandos de instalación, desarrollo, build y pruebas.");
  }

  const lines = [
    "npm install    # instalar dependencias",
    "npm run dev    # servidor de desarrollo",
    "npm run build  # build de producción",
    "npm run lint   # revisión de código",
  ];
  if (c.testing.includes("unit")) lines.push("npm test        # pruebas unitarias");
  if (c.testing.includes("e2e")) lines.push("npm run test:e2e  # pruebas end-to-end");
  return codeBlock(lines.join("\n"), "bash");
}

function workflow() {
  return bullets([
    "Lee SPEC.md (qué construir) y TASKS.md (en qué orden) antes de empezar.",
    "Antes de cada sección, lista los pasos y avanza parte por parte; no hagas todo de una vez.",
    "Al final de cada entrega, lista los archivos creados o modificados.",
    "No avances a la siguiente sección sin pasar las pruebas de la actual.",
    "No agregues funcionalidades ni dependencias que no estén en SPEC.md; si algo no está claro, pregunta.",
    "Si una decisión cambia el spec o la estructura, actualiza SPEC.md y TASKS.md en el mismo cambio.",
  ]);
}

export function generateAgents(input: GeneratorInput) {
  const c = buildContext(input);
  const globals = globalsBlock(c);
  const design = joinBlocks([
    bullets(designLines(c)),
    globals &&
      "Variables de diseño (`globals.css`). Úsalas siempre; no definas colores nuevos ni uses valores hardcodeados:",
    globals,
  ]);

  return finalize(
    joinBlocks([
      heading(1, `AGENTS.md: ${c.name}`),
      "Instrucciones para agentes de código (Claude Code, Codex y otros). Estas reglas aplican siempre. El detalle de qué construir está en SPEC.md y el orden de trabajo en TASKS.md.",
      section("Resumen del proyecto", summary(c)),
      section("Stack", table(["Capa", "Tecnología"], stackRows(c))),
      section("Comandos", commands(c)),
      section(
        "Estructura de carpetas",
        c.text("folder_structure") && codeBlock(c.text("folder_structure"))
      ),
      section("Nomenclatura", bullets(c.lines("naming_conventions"))),
      section("Reglas técnicas", bullets(c.list("tech_rules"))),
      section("Diseño", design),
      section("Seguridad", bullets(securityLines(c))),
      section("Cómo trabajar", workflow()),
      section("Fuera de alcance", bullets(outOfScopeLines(c))),
    ])
  );
}
