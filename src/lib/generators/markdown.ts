type Block = string | false | null | undefined;

export function heading(level: 1 | 2 | 3 | 4, text: string) {
  return `${"#".repeat(level)} ${text}`;
}

export function bullets(lines: string[], indent = 0) {
  const pad = " ".repeat(indent);
  return lines
    .filter((line) => line.trim() !== "")
    .map((line) => `${pad}- ${line}`)
    .join("\n");
}

export function checklist(lines: string[], prefix = "") {
  return lines
    .filter((line) => line.trim() !== "")
    .map((line, index) => `- [ ] ${prefix ? `${prefix}${index + 1} ` : ""}${line}`)
    .join("\n");
}

export function todo(text: string) {
  return `> TODO: ${text}`;
}

// La cerca usa más backticks que el contenido, para no romper el bloque
export function codeBlock(content: string, lang = "") {
  const longestRun = Math.max(
    0,
    ...(content.match(/`+/g) ?? []).map((run) => run.length)
  );
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return `${fence}${lang}\n${content.trim()}\n${fence}`;
}

function cell(value: string) {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>").trim();
}

export function table(headers: string[], rows: string[][]) {
  const head = `| ${headers.map(cell).join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map((row) => `| ${row.map(cell).join(" | ")} |`);
  return [head, divider, ...body].join("\n");
}

export function section(title: string, body: Block, level: 2 | 3 = 2) {
  return joinBlocks([heading(level, title), body || todo("Completar esta sección.")]);
}

export function joinBlocks(blocks: Block[]) {
  return blocks.filter((block): block is string => Boolean(block)).join("\n\n");
}

export function finalize(markdown: string) {
  return `${markdown.replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
