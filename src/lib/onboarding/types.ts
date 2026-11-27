// Tipos del motor de preguntas. Las preguntas se definen como datos
// (ver stages.ts) y el wizard, los esquemas Zod y los generadores usan las mismas claves.

export const OTHER_OPTION = "other";

export const DEFAULT_MAX_LENGTH = { text: 300, textarea: 2000 } as const;

export type Option = {
  value: string;
  label: string;
  description?: string;
};

// Respuestas guardadas
export type SelectAnswer = { value: string; other?: string };
export type MultiSelectAnswer = { values: string[]; other?: string };
export type ItemAnswer = {
  id: string;
  [key: string]: string | boolean | SelectAnswer | undefined;
};
export type AnswerValue =
  | string
  | boolean
  | string[]
  | SelectAnswer
  | MultiSelectAnswer
  | ItemAnswer[];

// answers: { [idDelCampo]: valor }
export type Answers = Record<string, AnswerValue | undefined>;

// Definición de campos
type FieldBase = {
  id: string;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  // Pregunta del "modo rápido"
  essential?: boolean;
  // Visible solo si otra respuesta coincide
  showIf?: { field: string; equals: string | boolean };
};

export type TextFieldDef = FieldBase & {
  type: "text";
  maxLength?: number;
  defaultValue?: string;
};

export type TextareaFieldDef = FieldBase & {
  type: "textarea";
  maxLength?: number;
  rows?: number;
  defaultValue?: string;
};

export type SelectFieldDef = FieldBase & {
  type: "select";
  options: Option[];
  allowOther?: boolean;
  defaultValue?: string;
};

export type MultiSelectFieldDef = FieldBase & {
  type: "multiselect";
  options: Option[];
  allowOther?: boolean;
  defaultValue?: string[];
};

export type BooleanFieldDef = FieldBase & {
  type: "boolean";
  defaultValue?: boolean;
};

// Lista de textos simples
export type ListFieldDef = FieldBase & {
  type: "list";
  addLabel: string;
  maxItems?: number;
  defaultValue?: string[];
};

// Subcampos permitidos dentro de un item
export type ItemSubFieldDef =
  | TextFieldDef
  | TextareaFieldDef
  | SelectFieldDef
  | BooleanFieldDef;

// Lista de elementos con varios campos cada uno
export type ItemsFieldDef = FieldBase & {
  type: "items";
  itemLabel: string;
  addLabel: string;
  fields: ItemSubFieldDef[];
  maxItems?: number;
};

export type FieldDef =
  | TextFieldDef
  | TextareaFieldDef
  | SelectFieldDef
  | MultiSelectFieldDef
  | BooleanFieldDef
  | ListFieldDef
  | ItemsFieldDef;

export type StageDef = {
  id: string;
  title: string;
  description: string;
  fields: FieldDef[];
};
