import type { ComponentProps } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

// Estilos con utilidades de Tailwind (sin plugin de tipografía)
const components: Components = {
  h1: (props) => (
    <h1 className="mt-2 mb-4 font-heading text-2xl font-semibold" {...props} />
  ),
  h2: (props) => (
    <h2
      className="mt-8 mb-3 border-b border-border pb-2 font-heading text-xl font-semibold"
      {...props}
    />
  ),
  h3: (props) => (
    <h3 className="mt-6 mb-2 font-heading text-lg font-semibold" {...props} />
  ),
  h4: (props) => <h4 className="mt-4 mb-2 font-medium" {...props} />,
  p: (props) => <p className="my-3 leading-relaxed" {...props} />,
  a: (props) => (
    <a
      className="text-primary underline underline-offset-4"
      target="_blank"
      rel="noreferrer noopener"
      {...props}
    />
  ),
  ul: ({ className, ...props }: ComponentProps<"ul">) => (
    <ul
      className={cn(
        "my-3 flex flex-col gap-1",
        className?.includes("contains-task-list")
          ? "list-none pl-0"
          : "list-disc pl-6"
      )}
      {...props}
    />
  ),
  ol: (props) => <ol className="my-3 flex list-decimal flex-col gap-1 pl-6" {...props} />,
  li: (props) => <li className="leading-relaxed" {...props} />,
  input: (props) => <input className="mr-2 align-middle accent-primary" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="my-4 border-l-2 border-primary pl-4 text-muted-foreground"
      {...props}
    />
  ),
  hr: () => <hr className="my-6 border-border" />,
  pre: (props) => (
    <pre
      className="my-4 overflow-x-auto rounded-lg border border-border bg-muted p-4 text-sm"
      {...props}
    />
  ),
  // El contenido de un bloque de código termina en salto de línea; el de uno en línea no
  code: ({ className, children, ...props }: ComponentProps<"code">) => {
    const isBlock =
      Boolean(className?.includes("language-")) || /\n$/.test(String(children));
    return (
      <code
        className={cn(!isBlock && "rounded bg-muted px-1.5 py-0.5 text-sm", className)}
        {...props}
      >
        {children}
      </code>
    );
  },
  table: (props) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  th: (props) => (
    <th
      className="border border-border bg-muted px-3 py-2 text-left font-medium"
      {...props}
    />
  ),
  td: (props) => <td className="border border-border px-3 py-2 align-top" {...props} />,
};

export function PreviewMarkdown({ content }: { content: string }) {
  return (
    <div className="text-sm">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </Markdown>
    </div>
  );
}
