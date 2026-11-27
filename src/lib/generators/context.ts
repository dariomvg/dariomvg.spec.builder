import { formatAnswer } from "@/lib/onboarding/format";
import {
  getDefaultAnswers,
  isFieldFilled,
  isFieldVisible,
} from "@/lib/onboarding/helpers";
import { onboardingStages } from "@/lib/onboarding/stages";
import type {
  Answers,
  FieldDef,
  ItemAnswer,
  ItemsFieldDef,
  MultiSelectAnswer,
  SelectAnswer,
} from "@/lib/onboarding/types";
import type { GeneratorInput } from "@/lib/generators/types";

const fieldMap = new Map<string, FieldDef>(
  onboardingStages.flatMap((stage) =>
    stage.fields.map((field) => [field.id, field] as const)
  )
);

function getField(id: string): FieldDef {
  const field = fieldMap.get(id);
  if (!field) throw new Error(`Campo desconocido en los generadores: ${id}`);
  return field;
}

function cleanStep(line: string) {
  return line.replace(/^\s*(\d+[.)]|[-•*])\s*/, "").trim();
}

export const PRIORITY_ORDER = ["must", "should", "could", "wont"] as const;
export type Priority = (typeof PRIORITY_ORDER)[number];

export const PRIORITY_LABELS: Record<Priority, string> = {
  must: "Imprescindibles (Must)",
  should: "Importantes (Should)",
  could: "Deseables (Could)",
  wont: "Fuera por ahora (Won't)",
};

// Aplana las respuestas en datos listos para escribir los archivos.
// Los campos vacíos nunca rompen: devuelven "" o listas vacías.
export function buildContext(input: GeneratorInput) {
  const answers: Answers = { ...getDefaultAnswers() };
  for (const [id, value] of Object.entries(input.answers)) {
    if (value !== undefined) answers[id] = value;
  }

  const text = (id: string) => formatAnswer(getField(id), answers[id]);
  const key = (id: string) =>
    (answers[id] as SelectAnswer | undefined)?.value ?? "";
  const keys = (id: string) =>
    (answers[id] as MultiSelectAnswer | undefined)?.values ?? [];
  const list = (id: string) =>
    ((answers[id] as string[] | undefined) ?? [])
      .map((value) => value.trim())
      .filter(Boolean);
  const bool = (id: string) =>
    typeof answers[id] === "boolean" ? (answers[id] as boolean) : undefined;
  const lines = (id: string) =>
    text(id)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  // Elementos de una lista, descartando los que no tienen su primer campo
  const rawItems = (id: string): ItemAnswer[] => {
    const field = getField(id) as ItemsFieldDef;
    const first = field.fields[0];
    return ((answers[id] as ItemAnswer[] | undefined) ?? []).filter(
      (item) => formatAnswer(first, item[first.id]) !== ""
    );
  };
  const itemText = (id: string, item: ItemAnswer, subId: string) => {
    const sub = (getField(id) as ItemsFieldDef).fields.find(
      (candidate) => candidate.id === subId
    );
    return sub ? formatAnswer(sub, item[subId]) : "";
  };
  const itemKey = (item: ItemAnswer, subId: string) =>
    (item[subId] as SelectAnswer | undefined)?.value ?? "";
  const itemLines = (id: string, item: ItemAnswer, subId: string) =>
    itemText(id, item, subId)
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const users = rawItems("users").map((item) => ({
    name: itemText("users", item, "name"),
    description: itemText("users", item, "description"),
    permissions: itemText("users", item, "permissions"),
  }));

  const features = rawItems("features").map((item, index) => {
    const priority = itemKey(item, "priority");
    return {
      id: `F${index + 1}`,
      name: itemText("features", item, "name"),
      description: itemText("features", item, "description"),
      role: itemText("features", item, "role"),
      acceptance: itemLines("features", item, "acceptance"),
      priority: (PRIORITY_ORDER as readonly string[]).includes(priority)
        ? (priority as Priority)
        : "must",
    };
  });

  const pages = rawItems("pages").map((item) => ({
    route: itemText("pages", item, "route"),
    purpose: itemText("pages", item, "purpose"),
    access: itemKey(item, "access"),
    accessLabel: itemText("pages", item, "access"),
    features: itemText("pages", item, "features"),
  }));

  const flows = rawItems("flows").map((item) => ({
    name: itemText("flows", item, "name"),
    steps: itemLines("flows", item, "steps").map(cleanStep).filter(Boolean),
  }));

  const entities = rawItems("entities").map((item) => ({
    name: itemText("entities", item, "name"),
    fields: itemLines("entities", item, "fields").map(cleanStep).filter(Boolean),
    relations: itemText("entities", item, "relations"),
  }));

  const integrations = rawItems("integrations").map((item) => ({
    name: itemText("integrations", item, "name"),
    purpose: itemText("integrations", item, "purpose"),
  }));

  const appType = key("app_type");
  const database = key("database");
  const auth = key("auth");
  const roles = list("roles");

  // Preguntas esenciales u obligatorias que quedaron sin responder
  const openQuestions = onboardingStages.flatMap((stage) =>
    stage.fields
      .filter(
        (field) =>
          (field.required || field.essential) &&
          isFieldVisible(field, answers) &&
          !isFieldFilled(field, answers[field.id])
      )
      .map((field) => `${field.label} (${stage.title})`)
  );

  return {
    name: input.projectName.trim() || "Proyecto sin nombre",
    description: (input.projectDescription ?? "").trim(),
    answers,
    text,
    key,
    keys,
    list,
    bool,
    lines,
    users,
    features,
    pages,
    flows,
    entities,
    integrations,
    openQuestions,
    appType,
    // Todo salvo CLI y API tiene interfaz web
    web: appType !== "cli" && appType !== "api",
    database,
    hasDb: database !== "" && database !== "none",
    auth,
    hasAuth: auth !== "" && auth !== "none",
    rbac: bool("rbac") === true,
    roleNames: roles.length > 0 ? roles : users.map((user) => user.name),
    rlsLevel: key("rls_level"),
    validation: key("validation"),
    testing: keys("testing"),
    framework: key("framework"),
    ui: key("ui"),
    payments: key("payments"),
    emails: key("emails"),
    aiProviders: keys("ai_providers"),
    hosting: key("hosting"),
    colorMode: key("color_mode"),
  };
}

export type Ctx = ReturnType<typeof buildContext>;
