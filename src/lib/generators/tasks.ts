import {
  bullets,
  checklist,
  finalize,
  heading,
  joinBlocks,
} from "@/lib/generators/markdown";
import { buildContext, type Ctx } from "@/lib/generators/context";
import type { GeneratorInput } from "@/lib/generators/types";

// Una sección de la ruta de construcción
type Section = {
  key: string;
  title: string;
  goal: string;
  needs: string[];
  tasks: string[];
  tests: string[];
  security: string[];
};

type Feature = Ctx["features"][number];
type Page = Ctx["pages"][number];

const SMALL_GROUP_SIZE = 4;

function featureTask(c: Ctx, feature: Feature) {
  void c;
  return `Implementar ${feature.id} · ${feature.name}${
    feature.description ? `: ${feature.description}` : ""
  }`;
}

function acceptanceTests(feature: Feature) {
  return feature.acceptance.length > 0
    ? feature.acceptance.map((line) => `${feature.id}: ${line}`)
    : [`${feature.id} · ${feature.name} funciona de punta a punta`];
}

function validationTest(c: Ctx) {
  return c.validation && c.validation !== "none"
    ? `Las entradas se validan en el servidor con ${c.text("validation")} y los datos inválidos se rechazan`
    : "Las entradas se validan en el servidor y los datos inválidos se rechazan";
}

// ─── Secciones fijas ─────────────────────────────────────────────

function setupSection(c: Ctx): Section {
  const tasks: string[] = [];

  tasks.push(
    c.framework === "nextjs"
      ? "Crear el proyecto con `npx create-next-app@latest` (TypeScript, App Router, ESLint y carpeta `src/`)"
      : `Inicializar el proyecto con ${c.text("framework") || "el framework elegido"}`
  );
  if (c.web) {
    tasks.push(
      c.ui === "tailwind_shadcn"
        ? "Configurar Tailwind CSS v4 e inicializar shadcn/ui (`npx shadcn@latest init`)"
        : `Configurar la capa de UI: ${c.text("ui") || "la elegida"}`
    );
  }
  tasks.push(
    "Activar TypeScript estricto y configurar ESLint",
    "Crear la estructura de carpetas definida en AGENTS.md",
    "Crear `.env.example` con las variables necesarias (sin valores secretos) y `.env.local` para desarrollo",
    "Inicializar Git y confirmar que `.env*` está en `.gitignore`"
  );

  return {
    key: "setup",
    title: "Setup del proyecto",
    goal: "Dejar el proyecto base creado y funcionando.",
    needs: [],
    tasks,
    tests: [
      "`npm run dev` levanta sin errores",
      "`npm run build` y `npm run lint` pasan",
    ],
    security: [
      "`.env.local` no está en el repositorio y ningún secreto aparece en el código",
    ],
  };
}

function baseSection(c: Ctx): Section {
  const tasks: string[] = [];

  tasks.push(
    c.text("globals_css")
      ? "Aplicar las variables de diseño de `globals.css` incluidas en AGENTS.md, sin modificar sus valores"
      : "Definir las variables de color, radios y tipografía en `globals.css`"
  );
  if (c.text("fonts")) tasks.push(`Configurar las fuentes: ${c.text("fonts")}`);
  tasks.push(
    c.colorMode === "dark_only"
      ? "Dejar el dark mode fijo, sin selector de tema"
      : c.colorMode === "light_only"
        ? "Dejar el light mode fijo, sin selector de tema"
        : c.colorMode === "both"
          ? "Implementar dark y light mode con selector de tema"
          : "Hacer que el tema siga la preferencia del sistema"
  );
  if (c.list("tech_rules").some((rule) => /config\.tsx?/i.test(rule))) {
    tasks.push("Crear `lib/config.tsx` con el contenido, los textos y el SEO base");
  }
  tasks.push("Crear el layout raíz (idioma, fuentes, metadatos) y la navegación general");
  if (c.ui === "tailwind_shadcn") {
    tasks.push("Instalar los componentes de shadcn/ui que se vayan a necesitar");
  }

  return {
    key: "base",
    title: "Config, globals y layout base",
    goal: "Tener el diseño base y la configuración central listos para construir páginas.",
    needs: ["setup"],
    tasks,
    tests: [
      "El layout se ve bien en móvil (360 px), tablet (768 px) y escritorio (1280 px)",
      "Los colores y las fuentes salen de las variables del globals, sin valores hardcodeados",
    ],
    security: [],
  };
}

function dataSection(c: Ctx): Section {
  const tasks: string[] = [];
  const sqlLike = c.database === "supabase" || c.database === "postgres_prisma";

  tasks.push(
    `Crear el proyecto de ${c.text("database")} y guardar sus credenciales en variables de entorno`,
    "Crear el cliente de acceso a datos para el servidor"
  );

  if (c.entities.length === 0) {
    tasks.push("Definir las entidades de datos (SPEC.md no las detalla) y crear sus tablas");
  }
  for (const entity of c.entities) {
    const fields = entity.fields.length > 0 ? ` con: ${entity.fields.join("; ")}` : "";
    const relations = entity.relations ? `. Relaciones: ${entity.relations}` : "";
    tasks.push(`Crear ${sqlLike ? "la tabla" : "el modelo"} \`${entity.name}\`${fields}${relations}`);
  }

  if (c.rlsLevel === "basic" && sqlLike) {
    tasks.push(
      "Activar RLS en todas las tablas",
      "Crear políticas simples por `user_id` (cada usuario solo accede a sus filas)"
    );
  } else if (c.rlsLevel === "roles" && sqlLike) {
    tasks.push(
      "Activar RLS en todas las tablas",
      "Crear políticas por rol u organización"
    );
  } else if ((c.rlsLevel === "basic" || c.rlsLevel === "roles") && !sqlLike) {
    tasks.push(`Definir las reglas de acceso a datos propias de ${c.text("database")}`);
  }
  tasks.push("Escribir los tipos de TypeScript de las entidades");

  const security: string[] = [];
  if (c.rlsLevel === "basic" || c.rlsLevel === "roles") {
    security.push("Sin sesión, las consultas a las tablas no devuelven datos");
  }
  if (c.rlsLevel === "basic") {
    security.push(
      "Con dos cuentas distintas, cada una ve y modifica solo sus propias filas"
    );
  }
  if (c.rlsLevel === "roles") {
    security.push("Cada rol accede únicamente a los datos que le corresponden");
  }
  if (c.database === "supabase") {
    security.push("Ninguna clave secreta aparece en el código ni en el bundle del cliente");
  }

  return {
    key: "data",
    title: "Datos y seguridad",
    goal: "Definir las tablas, sus relaciones y las reglas de acceso.",
    needs: ["setup"],
    tasks,
    tests: [
      "Crear, leer, actualizar y borrar funciona en cada entidad",
      "Las restricciones (únicos y claves foráneas) se cumplen",
    ],
    security,
  };
}

function authSection(c: Ctx): Section {
  const tasks: string[] = [];
  const privatePages = c.pages.filter(
    (page) => page.access === "private" || page.access === "by_role"
  );

  if (c.hasAuth) {
    tasks.push(
      `Configurar ${c.text("auth")}`,
      "Implementar registro, inicio y cierre de sesión",
      "Verificar la sesión en el servidor en cada acción y consulta"
    );
  }
  if (privatePages.length > 0) {
    tasks.push(
      `Proteger las rutas privadas: ${privatePages.map((page) => `\`${page.route}\``).join(", ")}`
    );
  } else if (c.hasAuth) {
    tasks.push("Proteger las rutas privadas y redirigir a inicio de sesión sin sesión");
  }
  if (c.rbac) {
    tasks.push(
      c.roleNames.length > 0
        ? `Definir los roles (${c.roleNames.join(", ")}) y aplicar sus permisos en el servidor y en la interfaz`
        : "Definir los roles y aplicar sus permisos en el servidor y en la interfaz"
    );
  }

  const tests: string[] = [];
  if (c.hasAuth) {
    tests.push(
      "Registro, inicio y cierre de sesión funcionan",
      "Sin sesión, las rutas privadas redirigen al inicio de sesión"
    );
  }
  if (c.rbac) tests.push("Cada rol ve solo las opciones que le corresponden");

  const security: string[] = [];
  if (c.hasAuth) {
    security.push(
      "Sin sesión no se accede a rutas ni a datos privados, tampoco llamando a las acciones directamente"
    );
    security.push("Las contraseñas y los tokens no aparecen en logs ni en respuestas");
  }
  if (c.rbac) {
    security.push("Un rol sin permiso no puede ejecutar acciones de otro rol (probar en el servidor)");
  }

  return {
    key: "auth",
    title: "Autenticación y roles",
    goal: "Controlar quién entra y qué puede hacer cada rol.",
    needs: ["setup", "data"],
    tasks,
    tests,
    security,
  };
}

// ─── Secciones por páginas y funcionalidades ─────────────────────

function includesFeature(page: Page, feature: Feature) {
  return page.features.toLowerCase().includes(feature.name.toLowerCase());
}

function pageSection(c: Ctx, page: Page, index: number): Section {
  const linked = c.features.filter(
    (feature) => feature.priority === "must" && includesFeature(page, feature)
  );
  const restricted = page.access === "private" || page.access === "by_role";
  const touchesData = c.hasDb && (linked.length > 0 || page.features !== "");

  const tasks = [`Crear la página \`${page.route}\`: ${page.purpose}`];
  if (restricted) tasks.push(`Restringir el acceso: ${page.accessLabel.toLowerCase()}`);
  if (page.features) tasks.push(`Implementar el contenido: ${page.features}`);
  for (const feature of linked) tasks.push(featureTask(c, feature));
  if (touchesData) tasks.push("Conectar la página a los datos (lectura y escritura)");

  const tests = linked.flatMap(acceptanceTests);
  if (c.web) {
    tests.push(
      `\`${page.route}\` se ve bien y funciona en móvil, tablet y escritorio`,
      "Muestra estados de carga, vacío y error"
    );
  }

  const security: string[] = [];
  if (restricted) {
    security.push(
      page.access === "by_role"
        ? `Sin sesión, o con un rol sin permiso, \`${page.route}\` no es accesible`
        : `Sin sesión, \`${page.route}\` no es accesible`
    );
  }
  if (touchesData) security.push(validationTest(c));

  return {
    key: `page-${index}`,
    title: `Página ${page.route}`,
    goal: page.purpose,
    needs: ["base", "data", "auth"],
    tasks,
    tests,
    security,
  };
}

function orphanFeatureSection(c: Ctx, feature: Feature, index: number): Section {
  const tasks = [featureTask(c, feature)];
  if (feature.role) tasks.push(`Restringir su uso al rol: ${feature.role}`);
  if (c.hasDb) tasks.push("Conectar la funcionalidad a los datos");

  const security: string[] = [];
  if (feature.role && c.hasAuth) {
    security.push(`Solo el rol ${feature.role} puede usar ${feature.id} (verificar en el servidor)`);
  }
  if (c.hasDb) security.push(validationTest(c));

  return {
    key: `feature-${index}`,
    title: `${feature.id} · ${feature.name}`,
    goal: feature.description || `Construir ${feature.name}.`,
    needs: ["base", "data", "auth"],
    tasks,
    tests: acceptanceTests(feature),
    security,
  };
}

function groupSections(
  key: string,
  title: string,
  goal: string,
  members: Section[]
): Section {
  return {
    key,
    title,
    goal,
    needs: ["base", "data", "auth"],
    tasks: members.flatMap((member) => member.tasks),
    tests: unique(members.flatMap((member) => member.tests)),
    security: unique(members.flatMap((member) => member.security)),
  };
}

function unique(items: string[]) {
  return [...new Set(items)];
}

function chunk<T>(items: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

function featureSections(c: Ctx): Section[] {
  const musts = c.features.filter((feature) => feature.priority === "must");
  const sections: Section[] = [];

  // Páginas: las simples se agrupan; las demás tienen su propia sección
  const pageSections = c.pages.map((page, index) => ({
    section: pageSection(c, page, index),
    simple: !page.features && musts.every((feature) => !includesFeature(page, feature)),
    page,
  }));
  const simplePages = pageSections.filter((entry) => entry.simple);

  for (const entry of pageSections) {
    if (!entry.simple) sections.push(entry.section);
  }
  chunk(simplePages, SMALL_GROUP_SIZE).forEach((group, index) => {
    if (group.length === 1) {
      sections.push(group[0].section);
      return;
    }
    sections.push(
      groupSections(
        `pages-group-${index}`,
        `Páginas simples (${group.map((entry) => `\`${entry.page.route}\``).join(", ")})`,
        "Construir las páginas que no tienen lógica propia.",
        group.map((entry) => entry.section)
      )
    );
  });

  // Funcionalidades Must que ninguna página menciona
  const orphans = musts.filter(
    (feature) => !c.pages.some((page) => includesFeature(page, feature))
  );
  const detailed = orphans.filter(
    (feature) => feature.description || feature.acceptance.length > 0
  );
  const minor = orphans.filter((feature) => !detailed.includes(feature));

  detailed.forEach((feature, index) =>
    sections.push(orphanFeatureSection(c, feature, index))
  );
  chunk(minor, SMALL_GROUP_SIZE).forEach((group, index) => {
    const members = group.map((feature, i) => orphanFeatureSection(c, feature, 100 + i));
    sections.push(
      members.length === 1
        ? { ...members[0], key: `feature-minor-${index}` }
        : groupSections(
            `feature-group-${index}`,
            "Funcionalidades menores",
            "Construir las funcionalidades pequeñas.",
            members
          )
    );
  });

  if (sections.length === 0) {
    sections.push({
      key: "feature-core",
      title: "Funcionalidades principales",
      goal: "Construir lo que el producto debe hacer.",
      needs: ["base", "data", "auth"],
      tasks: [
        "Definir y construir las funcionalidades principales (SPEC.md no las detalla todavía)",
      ],
      tests: ["Las funcionalidades principales funcionan de punta a punta"],
      security: [],
    });
  }
  return sections;
}

function laterSection(c: Ctx): Section | null {
  const later = c.features.filter(
    (feature) => feature.priority === "should" || feature.priority === "could"
  );
  if (later.length === 0) return null;

  return {
    key: "later",
    title: "Mejoras posteriores",
    goal: "Opcional: se aborda después de completar el núcleo.",
    needs: [],
    tasks: later.map(
      (feature) =>
        `${featureTask(c, feature)} (${feature.priority === "should" ? "Should" : "Could"})`
    ),
    tests: later.flatMap(acceptanceTests),
    security: [],
  };
}

function integrationsSection(c: Ctx): Section | null {
  const tasks: string[] = [];
  const security: string[] = [];

  for (const item of c.integrations) {
    tasks.push(`Integrar ${item.name}${item.purpose ? `: ${item.purpose}` : ""}`);
  }
  if (c.payments && c.payments !== "none") {
    tasks.push(
      `Integrar ${c.text("payments")} (cobros y webhooks)`,
    );
    security.push("Los webhooks de pagos verifican la firma antes de procesar el evento");
  }
  if (c.emails && c.emails !== "none") {
    tasks.push(`Configurar ${c.text("emails")}: remitente y plantillas`);
  }
  if (c.aiProviders.length > 0) {
    tasks.push(
      `Integrar IA (${c.text("ai_providers")}) con llamadas solo desde el servidor y manejo de errores y límites`
    );
    security.push("Las claves de IA no llegan al cliente y las entradas se validan antes de enviarlas");
  }
  if (tasks.length === 0) return null;

  security.push("Las claves de cada servicio están en variables de entorno del servidor");

  return {
    key: "integrations",
    title: "Integraciones",
    goal: "Conectar los servicios externos.",
    needs: [],
    tasks,
    tests: ["Cada integración funciona en modo de prueba, incluyendo los casos de error"],
    security,
  };
}

// ─── Cierre ──────────────────────────────────────────────────────

function polishSection(c: Ctx): Section {
  const tasks: string[] = [];
  const tests: string[] = [];

  if (c.web) {
    tasks.push(
      "Revisar cada página en móvil, tablet y escritorio",
      "Agregar estados de carga, vacío y error donde falten",
      "Crear las páginas de error y de «no encontrado»",
      "Revisar títulos, descripciones y metadatos de cada página",
      "Revisar accesibilidad: foco visible, etiquetas de formularios y contraste"
    );
    tests.push(
      "Todas las páginas se ven bien a 360 px, 768 px y 1280 px, sin scroll horizontal",
      "Se puede recorrer toda la aplicación con teclado",
      "Lighthouse no marca problemas graves de accesibilidad ni de SEO"
    );
  } else {
    tasks.push(
      "Revisar los mensajes de error y la ayuda de uso",
      "Documentar el uso en el README"
    );
    tests.push("Los errores son claros y la documentación coincide con el comportamiento");
  }

  return {
    key: "polish",
    title: "Pulido",
    goal: "Cuidar los detalles antes de publicar.",
    needs: [],
    tasks,
    tests,
    security: [],
  };
}

function finalSection(c: Ctx): Section {
  const tasks: string[] = [];
  const tests: string[] = [];

  if (c.testing.includes("unit")) tasks.push("Escribir y ejecutar las pruebas unitarias de la lógica de negocio");
  if (c.testing.includes("e2e")) tasks.push("Cubrir los flujos clave con pruebas end-to-end");
  tasks.push(
    "Ejecutar todas las pruebas manuales de cada sección",
    `Configurar las variables de entorno de producción${c.text("hosting") ? ` en ${c.text("hosting")}` : ""}`,
    `Desplegar${c.text("hosting") ? ` en ${c.text("hosting")}` : ""}`,
    "Actualizar el README con la instalación, las variables de entorno y los comandos"
  );

  if (c.flows.length > 0) {
    for (const flow of c.flows) {
      tests.push(
        flow.steps.length > 0
          ? `Flujo «${flow.name}»: ${flow.steps.join(" → ")}`
          : `Flujo «${flow.name}» funciona de punta a punta`
      );
    }
  } else {
    tests.push("El recorrido completo del usuario principal funciona de punta a punta");
  }
  tests.push("`npm run build` y `npm run lint` pasan en la versión desplegada");

  const security = [
    "Ningún secreto aparece en el repositorio ni en el bundle del cliente",
    "`npm audit` no reporta vulnerabilidades críticas",
  ];
  if (c.hasDb && (c.rlsLevel === "basic" || c.rlsLevel === "roles")) {
    security.push("Las RLS están activas y probadas en producción");
  }

  return {
    key: "final",
    title: "Pruebas finales y despliegue",
    goal: "Verificar todo de punta a punta y publicar.",
    needs: [],
    tasks,
    tests,
    security,
  };
}

// ─── Ensamblado ──────────────────────────────────────────────────

export function buildSections(c: Ctx): Section[] {
  const sections: Section[] = [setupSection(c)];
  if (c.web) sections.push(baseSection(c));
  if (c.hasDb) sections.push(dataSection(c));
  if (c.hasAuth || c.rbac) sections.push(authSection(c));

  const features = featureSections(c);
  sections.push(...features);

  const integrations = integrationsSection(c);
  if (integrations) sections.push({ ...integrations, needs: features.map((s) => s.key) });

  const later = laterSection(c);
  if (later) sections.push({ ...later, needs: features.map((s) => s.key) });

  const polish = polishSection(c);
  sections.push({ ...polish, needs: features.map((s) => s.key) });

  const final = finalSection(c);
  sections.push({ ...final, needs: ["polish"] });

  return sections;
}

function ensurePeriod(text: string) {
  return text.replace(/[.\s]*$/, ".");
}

function renderSection(section: Section, index: number, all: Section[]) {
  const numberOf = new Map(all.map((item, i) => [item.key, i]));
  const needs = section.needs
    .map((key) => numberOf.get(key))
    .filter((n): n is number => n !== undefined && n !== index);
  const dependsOn =
    needs.length > 0
      ? needs.map((n) => `Sección ${n}`).join(", ")
      : "ninguna";

  return joinBlocks([
    heading(2, `Sección ${index}: ${section.title}`),
    `**Objetivo:** ${ensurePeriod(section.goal)}`,
    `**Depende de:** ${dependsOn}`,
    joinBlocks([
      heading(3, "Tareas"),
      checklist(
        section.tasks.length > 0
          ? section.tasks
          : ["Completar esta sección según SPEC.md"],
        `${index}.`
      ),
    ]),
    joinBlocks([
      heading(3, "Pruebas de funcionamiento"),
      checklist(
        section.tests.length > 0
          ? section.tests
          : ["Verificar el resultado esperado según SPEC.md"]
      ),
    ]),
    section.security.length > 0 &&
      joinBlocks([heading(3, "Pruebas de seguridad"), checklist(section.security)]),
    joinBlocks([
      heading(3, "Entregable"),
      "Al terminar, lista los archivos creados o modificados.",
    ]),
  ]);
}

export function generateTasks(input: GeneratorInput) {
  const c = buildContext(input);
  const sections = buildSections(c);

  return finalize(
    joinBlocks([
      heading(1, `TASKS: ${c.name}`),
      "Ruta de construcción. Trabaja las secciones en orden, marca cada tarea con [x] al terminarla y no avances sin pasar las pruebas de la sección. El detalle de qué construir está en SPEC.md y las reglas en AGENTS.md.",
      joinBlocks([
        heading(2, "Índice"),
        bullets(sections.map((section, index) => `Sección ${index}: ${section.title}`)),
      ]),
      ...sections.map((section, index) => renderSection(section, index, sections)),
    ])
  );
}
