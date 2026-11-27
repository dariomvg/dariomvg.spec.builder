import {
  bullets,
  finalize,
  heading,
  joinBlocks,
  section,
  table,
  todo,
} from "@/lib/generators/markdown";
import {
  PRIORITY_LABELS,
  PRIORITY_ORDER,
  buildContext,
  type Ctx,
} from "@/lib/generators/context";
import {
  designLines,
  outOfScopeLines,
  securityLines,
  stackRows,
} from "@/lib/generators/shared";
import type { GeneratorInput } from "@/lib/generators/types";

function overview(c: Ctx) {
  return joinBlocks([
    c.description && c.description,
    c.text("problem") && `**Problema.** ${c.text("problem")}`,
    c.text("solution") && `**Solución y propuesta de valor.** ${c.text("solution")}`,
    c.text("main_goal") && `**Objetivo principal del usuario.** ${c.text("main_goal")}`,
    c.text("success_metrics") && `**Cómo se mide el éxito.** ${c.text("success_metrics")}`,
  ]);
}

function context(c: Ctx) {
  return bullets(
    [
      c.text("app_type") && `Tipo de aplicación: ${c.text("app_type")}`,
      c.text("niche") && `Nicho: ${c.text("niche")}`,
      c.text("target_stage") && `Etapa objetivo: ${c.text("target_stage")}`,
      c.text("timeline") && `Plazo: ${c.text("timeline")}`,
    ].filter((line): line is string => Boolean(line))
  );
}

function users(c: Ctx) {
  if (c.users.length === 0) return "";
  return table(
    ["Rol", "Descripción", "Qué puede hacer"],
    c.users.map((user) => [user.name, user.description, user.permissions])
  );
}

function features(c: Ctx) {
  const groups = PRIORITY_ORDER.map((priority) => {
    const items = c.features.filter((feature) => feature.priority === priority);
    if (items.length === 0) return "";

    const body = items
      .map((feature) =>
        joinBlocks([
          `- **${feature.id} · ${feature.name}**${feature.description ? `: ${feature.description}` : ""}`,
          feature.role && `  - Rol: ${feature.role}`,
          feature.acceptance.length > 0 &&
            joinBlocks([
              "  - Criterios de aceptación:",
              bullets(feature.acceptance, 4),
            ]).replace("\n\n", "\n"),
        ]).replace(/\n\n/g, "\n")
      )
      .join("\n");

    return joinBlocks([heading(3, PRIORITY_LABELS[priority]), body]);
  });

  return joinBlocks(groups);
}

function pages(c: Ctx) {
  if (c.pages.length === 0) return "";
  return table(
    ["Ruta", "Propósito", "Acceso", "Contiene"],
    c.pages.map((page) => [
      `\`${page.route}\``,
      page.purpose,
      page.accessLabel,
      page.features,
    ])
  );
}

function flows(c: Ctx) {
  return joinBlocks(
    c.flows.map((flow) =>
      joinBlocks([
        heading(3, flow.name),
        flow.steps.length > 0
          ? flow.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")
          : todo("Detallar los pasos de este flujo."),
      ])
    )
  );
}

function dataModel(c: Ctx) {
  return joinBlocks(
    c.entities.map((entity) =>
      joinBlocks([
        heading(3, entity.name),
        entity.fields.length > 0
          ? joinBlocks(["Campos:", bullets(entity.fields)]).replace("\n\n", "\n")
          : todo("Definir los campos de esta entidad."),
        entity.relations && `Relaciones: ${entity.relations}`,
      ])
    )
  );
}

function architecture(c: Ctx) {
  const integrations = c.integrations.map((item) => [item.name, item.purpose]);

  return joinBlocks([
    table(["Capa", "Tecnología"], stackRows(c)),
    c.hasAuth &&
      `**Autenticación y roles.** ${c.text("auth")}${
        c.rbac
          ? `, con control de acceso por roles${
              c.roleNames.length > 0 ? ` (${c.roleNames.join(", ")})` : ""
            }`
          : ""
      }.`,
    integrations.length > 0 &&
      joinBlocks([
        "**Integraciones externas.**",
        table(["Servicio", "Para qué"], integrations),
      ]),
  ]);
}

function designAndUx(c: Ctx) {
  return joinBlocks([
    bullets(designLines(c)),
    "El detalle de variables y reglas de estilo está en AGENTS.md.",
  ]);
}

function nonFunctional(c: Ctx) {
  const lines: string[] = [];

  if (c.web) {
    lines.push(
      "Responsive: cada página y componente funciona en móvil, tablet y escritorio.",
      "Accesibilidad: HTML semántico, foco visible, etiquetas en formularios y contraste suficiente.",
      "SEO: título y descripción por página; metadatos centralizados."
    );
  }
  lines.push(
    "Rendimiento: sin dependencias innecesarias; cargar solo lo que cada pantalla necesita."
  );
  if (c.testing.length > 0) lines.push(`Pruebas: ${c.text("testing")}.`);

  return bullets(lines);
}

function futureAndScope(c: Ctx) {
  return bullets(outOfScopeLines(c));
}

function openQuestions(c: Ctx) {
  if (c.openQuestions.length === 0) {
    return "No hay preguntas abiertas: todas las preguntas esenciales fueron respondidas.";
  }
  return joinBlocks([
    "Faltó responder lo siguiente; complétalo antes de construir:",
    bullets(c.openQuestions),
  ]);
}

export function generateSpec(input: GeneratorInput) {
  const c = buildContext(input);

  // Las secciones opcionales (como los flujos) no dejan huecos en la numeración
  const sections: [string, string, boolean?][] = [
    ["Resumen y problema", overview(c)],
    ["Tipo de aplicación y etapa", context(c)],
    ["Usuarios y roles", users(c)],
    ["Funcionalidades", features(c)],
    ["Páginas y rutas", pages(c)],
    ["Flujos clave", flows(c), c.flows.length > 0],
    ["Modelo de datos", dataModel(c)],
    ["Arquitectura técnica", architecture(c)],
    ["Diseño y UX", designAndUx(c)],
    ["Seguridad y privacidad", bullets(securityLines(c))],
    ["Requisitos no funcionales", nonFunctional(c)],
    ["Fuera de alcance y futuro", futureAndScope(c)],
    ["Preguntas abiertas", openQuestions(c)],
  ];

  return finalize(
    joinBlocks([
      heading(1, `SPEC: ${c.name}`),
      "Qué debe hacer la aplicación, para quién y cómo se construye. TASKS.md define el orden de construcción y AGENTS.md las reglas del proyecto.",
      ...sections
        .filter(([, , include]) => include !== false)
        .map(([title, body], index) => section(`${index + 1}. ${title}`, body)),
    ])
  );
}
