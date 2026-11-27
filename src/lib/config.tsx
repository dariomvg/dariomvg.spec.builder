import type { Metadata } from "next";

export const siteConfig = {
  name: "Spec Builder",
  description:
    "Crea el spec, las tareas y las reglas para agentes de código (AGENTS.md y CLAUDE.md) de tu proyecto respondiendo un cuestionario guiado.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "es_LA",
  keywords: [
    "spec driven development",
    "SDD",
    "AGENTS.md",
    "CLAUDE.md",
    "specs para agentes de código",
    "Claude Code",
    "Codex",
  ],
};

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: siteConfig.keywords,
  // App personal con login: no se indexa.
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

// Fase 1-2: navbar
export const navbarConfig = {
  brand: siteConfig.name,
  href: "/projects",
  ariaLabel: "Navegación principal",
  logout: "Cerrar sesión",
};

// Fase 1: página de proyectos (`/projects`)
export const projectsPageConfig = {
  title: "Proyectos",
  description:
    "Crea un proyecto, responde el cuestionario y obtén tu spec listo para usar con agentes de código.",
  empty: {
    title: "Aún no tienes proyectos",
    description:
      "Crea tu primer proyecto para generar AGENTS.md, CLAUDE.md, SPEC.md y TASKS.md.",
    action: "Crear proyecto",
  },
  create: {
    trigger: "Nuevo proyecto",
    title: "Nuevo proyecto",
    description:
      "Ponle un nombre. Luego responderás el cuestionario para generar sus archivos.",
    fields: {
      name: { label: "Nombre", placeholder: "Mi app de reservas" },
      description: {
        label: "Descripción (opcional)",
        placeholder: "Qué hace, en una línea",
      },
    },
    submit: { label: "Crear proyecto", pending: "Creando..." },
  },
  rename: {
    title: "Renombrar proyecto",
    description: "El enlace del proyecto no cambia.",
    label: "Nombre",
    ariaLabel: "Renombrar proyecto",
    submit: { label: "Guardar", pending: "Guardando..." },
  },
  delete: {
    ariaLabel: "Eliminar proyecto",
    title: "¿Eliminar este proyecto?",
    description:
      "Se eliminará «{name}» junto con todos sus archivos generados. Esta acción no se puede deshacer.",
    confirm: { label: "Eliminar", pending: "Eliminando..." },
  },
  card: { noDescription: "Sin descripción", updated: "Actualizado" },
  status: { draft: "Borrador", generated: "Generado" },
  cancel: "Cancelar",
  errors: {
    nameRequired: "Escribe un nombre para el proyecto.",
    nameTooLong: "El nombre no puede superar los 80 caracteres.",
    descriptionTooLong: "La descripción no puede superar los 200 caracteres.",
    notFound: "No se encontró el proyecto.",
    generic: "No se pudo completar la acción. Intenta de nuevo.",
  },
};

// Fase 2: autenticación
const authRoutes = ["/login", "/signup"];

export const authConfig = {
  loginRoute: "/login",
  signupRoute: "/signup",
  homeRoute: "/projects",
  // Rutas solo para visitantes: con sesión redirigen a homeRoute.
  authRoutes,
  // Rutas accesibles sin sesión. Cuando exista la landing, agregar "/".
  publicRoutes: [...authRoutes],
};

export const loginPageConfig = {
  metaTitle: "Iniciar sesión",
  title: "Iniciar sesión",
  description: "Ingresa con tu email y contraseña.",
  fields: {
    email: { label: "Email", placeholder: "tu@email.com" },
    password: { label: "Contraseña", placeholder: "Tu contraseña" },
  },
  submit: { label: "Ingresar", pending: "Ingresando..." },
  footer: { text: "¿No tienes cuenta?", link: "Regístrate" },
  errors: {
    email: "Ingresa un email válido.",
    password: "Ingresa tu contraseña.",
    invalidCredentials: "Email o contraseña incorrectos.",
    generic: "No se pudo iniciar sesión. Intenta de nuevo.",
  },
};

export const signupPageConfig = {
  metaTitle: "Crear cuenta",
  title: "Crear cuenta",
  description: "Regístrate con tu email y una contraseña.",
  fields: {
    email: { label: "Email", placeholder: "tu@email.com" },
    password: { label: "Contraseña", placeholder: "Mínimo 8 caracteres" },
    confirmPassword: {
      label: "Confirmar contraseña",
      placeholder: "Repite tu contraseña",
    },
  },
  submit: { label: "Crear cuenta", pending: "Creando cuenta..." },
  footer: { text: "¿Ya tienes cuenta?", link: "Inicia sesión" },
  success: {
    confirmEmail:
      "Cuenta creada. Revisa tu email para confirmarla y luego inicia sesión.",
  },
  errors: {
    email: "Ingresa un email válido.",
    passwordShort: "La contraseña debe tener al menos 8 caracteres.",
    passwordMismatch: "Las contraseñas no coinciden.",
    emailTaken: "Ya existe una cuenta con ese email.",
    weakPassword: "La contraseña es demasiado débil. Prueba con otra.",
    generic: "No se pudo crear la cuenta. Intenta de nuevo.",
  },
};

// Fase 4: textos de interfaz del cuestionario
// (las preguntas y opciones viven en lib/onboarding/stages.ts)
export const onboardingConfig = {
  fields: {
    otherLabel: "Otro",
    otherPlaceholder: "Escribe cuál",
    optional: "(opcional)",
    yes: "Sí",
    no: "No",
    emptyList: "Aún no agregaste nada.",
  },
  rows: {
    moveUp: "Subir",
    moveDown: "Bajar",
    remove: "Eliminar",
  },
  errors: {
    required: "Este campo es obligatorio.",
    itemRequired: "Completa los campos obligatorios de cada elemento.",
  },
};

// Fase 5: rutas de proyectos y wizard de onboarding
export const projectRoutes = {
  list: "/projects",
  project: (slug: string) => `/projects/${slug}`,
  onboarding: (slug: string) => `/projects/${slug}/onboarding`,
};

export const wizardConfig = {
  page: {
    metaTitle: "Cuestionario",
    back: "Proyectos",
    subtitle:
      "Responde el cuestionario para generar los archivos de tu proyecto.",
  },
  stepper: {
    ariaLabel: "Etapas del cuestionario",
    stepOf: "Paso {current} de {total}",
    reviewTitle: "Revisión",
  },
  nav: { back: "Anterior", next: "Siguiente", review: "Revisar" },
  quickMode: {
    enable: "Modo rápido",
    disable: "Ver todas las preguntas",
    hint: "Solo las preguntas esenciales. El resto usa valores por defecto.",
  },
  save: {
    saving: "Guardando...",
    saved: "Guardado",
    error: "No se pudo guardar",
    retry: "Reintentar",
  },
  review: {
    title: "Revisión",
    description: "Revisa tus respuestas antes de generar los archivos.",
    edit: "Editar",
    empty: "Sin completar",
    generate: "Generar archivos",
  },
  generate: {
    pending: "Generando...",
    error: "No se pudieron generar los archivos. Intenta de nuevo.",
    incomplete: "Completa las preguntas obligatorias antes de generar.",
    edited:
      "Hay archivos editados a mano. Regenerarlos los sobrescribiría.",
    notSaved: "No se pudieron guardar tus respuestas. Intenta de nuevo.",
  },
  errors: { save: "No se pudieron guardar los cambios." },
};

// Fase 7: vista de proyecto y editor
export const filesConfig = {
  agents: {
    name: "AGENTS.md",
    description: "Reglas fijas del proyecto para agentes de código.",
  },
  claude: {
    name: "CLAUDE.md",
    description: "Apunta a AGENTS.md y suma notas para Claude Code.",
  },
  spec: {
    name: "SPEC.md",
    description: "Qué debe hacer la aplicación, para quién y cómo se construye.",
  },
  tasks: {
    name: "TASKS.md",
    description:
      "Ruta de construcción por secciones, con pruebas de funcionamiento y de seguridad.",
  },
};

export const workspaceConfig = {
  page: {
    metaTitle: "Proyecto",
    back: "Proyectos",
    editAnswers: "Editar respuestas",
  },
  tabsAriaLabel: "Archivos del proyecto",
  edited: "Editado",
  mode: { edit: "Editar", preview: "Vista previa", ariaLabel: "Modo de visualización" },
  editorLabel: "Contenido de {name}",
  emptyFile: "Este archivo está vacío.",
  regenerate: {
    label: "Regenerar archivos",
    pending: "Regenerando...",
    hint: "Vuelve a generar los archivos con tus respuestas actuales.",
  },
  confirm: {
    title: "¿Sobrescribir tus cambios?",
    description:
      "Estos archivos tienen cambios hechos a mano y se reemplazarán por la versión generada: {files}. Esta acción no se puede deshacer.",
    confirm: "Sobrescribir y regenerar",
  },
  errors: {
    save: "No se pudieron guardar los cambios.",
    regenerate: "No se pudieron regenerar los archivos.",
  },
};

// Fase 8: copiar y descargar
export const downloadConfig = {
  copy: {
    label: "Copiar",
    copied: "Copiado",
    error: "No se pudo copiar",
    ariaLabel: "Copiar {name}",
  },
  file: { label: "Descargar", ariaLabel: "Descargar {name}" },
  zip: {
    label: "Descargar todo (.zip)",
    pending: "Preparando...",
    error: "No se pudo crear el ZIP.",
    // El nombre del ZIP es "<slug>-sdd.zip"
    suffix: "-sdd.zip",
  },
};

// Fase 9: estados de carga, error y "no encontrado"
export const statesConfig = {
  loading: "Cargando...",
  error: {
    title: "Algo salió mal",
    description:
      "Ocurrió un error inesperado. Puedes intentarlo de nuevo o volver a tus proyectos.",
    retry: "Reintentar",
    back: "Ir a proyectos",
    reference: "Referencia: {digest}",
  },
  globalError: {
    title: "Algo salió mal",
    description:
      "La aplicación tuvo un error grave. Intenta de nuevo o recarga la página.",
  },
  notFound: {
    metaTitle: "No encontrado",
    title: "Página no encontrada",
    description: "La página que buscas no existe o no tienes acceso a ella.",
    back: "Ir a proyectos",
  },
};

// Fase 9: notificaciones (toasts) de confirmación
export const toastConfig = {
  projectCreated: "Proyecto creado",
  projectRenamed: "Proyecto renombrado",
  projectDeleted: "Proyecto eliminado",
  filesGenerated: "Archivos generados",
  filesRegenerated: "Archivos regenerados",
};