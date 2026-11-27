import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { onboardingConfig } from "@/lib/config";

type FieldLabelProps = {
  children: ReactNode;
  htmlFor?: string;
  optional?: boolean;
};

export function FieldLabel({ children, htmlFor, optional }: FieldLabelProps) {
  const content = (
    <>
      {children}
      {optional && (
        <span className="font-normal text-muted-foreground">
          {" "}
          {onboardingConfig.fields.optional}
        </span>
      )}
    </>
  );

  if (htmlFor) return <Label htmlFor={htmlFor}>{content}</Label>;

  return <span className="text-sm leading-none font-medium">{content}</span>;
}
