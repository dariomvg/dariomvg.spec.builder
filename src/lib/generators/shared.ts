import { codeBlock } from "@/lib/generators/markdown";
import type { Ctx } from "@/lib/generators/context";

const COLOR_MODE_TEXT: Record<string, string> = {
  dark_only: "Solo dark mode; no hay selector de tema.",
  light_only: "Solo light mode; no hay selector de tema.",
  both: "Dark y light mode, con selector de tema.",
  system: "El tema sigue la preferencia del sistema.",
};

export function stackRows(c: Ctx): string[][] {
  const rows: string[][] = [];
  const add = (label: string, value: string) => {
    if (value) rows.push([label, value]);
  };

  add("Framework", c.text("framework"));
  add("UI", c.text("ui"));
  add("Base de datos", c.text("database"));
  add(
    "Autenticación",
    c.text("auth") + (c.hasAuth && c.rbac ? " con roles (RBAC)" : "")
  );
  if (c.payments && c.payments !== "none") add("Pagos", c.text("payments"));
  if (c.emails && c.emails !== "none") add("Emails", c.text("emails"));
  if (c.aiProviders.length > 0) add("IA en el producto", c.text("ai_providers"));
  add("Hosting", c.text("hosting"));
  if (c.validation && c.validation !== "none") {
    add("Validación", c.text("validation"));
  }
  return rows;
}

export function designLines(c: Ctx): string[] {
  const lines: string[] = [];
  if (c.text("fonts")) lines.push(`Fuentes: ${c.text("fonts")}.`);
  if (COLOR_MODE_TEXT[c.colorMode]) {
    lines.push(`Modo de color: ${COLOR_MODE_TEXT[c.colorMode]}`);
  }
  if (c.text("visual_style")) {
    lines.push(`Estilo visual: ${c.text("visual_style")}.`);
  }
  const references = c.list("references");
  if (references.length > 0) lines.push(`Referencias: ${references.join(", ")}.`);
  lines.push(
    c.bool("landing_now")
      ? "Incluye landing page."
      : "No incluye landing page en esta versión."
  );
  return lines;
}

export function globalsBlock(c: Ctx): string {
  const css = c.text("globals_css");
  return css ? codeBlock(css, "css") : "";
}

export function securityLines(c: Ctx): string[] {
  const lines: string[] = [];

  if (c.hasDb) {
    if (c.rlsLevel === "basic") {
      lines.push(
        "Activar RLS en todas las tablas, con políticas simples basadas en el usuario autenticado (`user_id`)."
      );
    } else if (c.rlsLevel === "roles") {
      lines.push(
        "Activar RLS en todas las tablas, con políticas por rol u organización."
      );
    } else if (c.rlsLevel === "none") {
      lines.push(
        "No se usa RLS: toda la autorización se verifica en el servidor."
      );
    }
  }
  if (c.database === "supabase") {
    lines.push(
      "No exponer claves secretas (como `service_role`) en el cliente; en el navegador solo se usa la clave pública."
    );
  }
  if (c.validation && c.validation !== "none") {
    lines.push(
      `Validar con ${c.text("validation")} toda entrada del usuario antes de usarla (formularios y acciones del servidor).`
    );
  }
  if (c.hasAuth) {
    lines.push(
      "Verificar la sesión en el servidor en cada acción y consulta; no confiar solo en la interfaz."
    );
  }
  if (c.rbac) {
    const roles = c.roleNames.length > 0 ? ` (${c.roleNames.join(", ")})` : "";
    lines.push(`Aplicar los permisos por rol en el servidor${roles}.`);
  }
  if (c.keys("sensitive_data").length > 0) {
    lines.push(
      `Datos sensibles que maneja: ${c.text("sensitive_data").toLocaleLowerCase("es")}. No registrarlos en logs ni exponerlos al cliente sin necesidad.`
    );
  }
  lines.push(
    "No subir secretos al repositorio: usar variables de entorno y mantener los archivos `.env*` fuera de Git."
  );
  lines.push(...c.list("extra_security"));

  return lines;
}

// Lo que NO se hace, deducido de las respuestas
export function outOfScopeLines(c: Ctx): string[] {
  const lines = [...c.list("out_of_scope")];

  if (!c.bool("landing_now")) {
    lines.push("No crear una landing page (queda para el futuro).");
  }
  if (!c.hasAuth) lines.push("No implementar autenticación.");
  if (c.payments === "none") lines.push("No implementar pagos por ahora.");
  if (c.emails === "none") lines.push("No implementar envío de emails.");
  if (c.aiProviders.length === 0) {
    lines.push("No integrar IA dentro del producto.");
  }
  for (const feature of c.features) {
    if (feature.priority === "wont") {
      lines.push(`${feature.id} · ${feature.name} (fuera por ahora).`);
    }
  }
  return lines;
}