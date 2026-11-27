import type { Metadata } from "next";
import Link from "next/link";
import { FormSignup } from "@/components/auth/form-signup";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authConfig, signupPageConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: signupPageConfig.metaTitle,
};

export default function PageSignup() {
  const { title, description, footer } = signupPageConfig;

  return (
    <section className="mx-auto w-full max-w-sm pt-4 sm:pt-16">
      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={1} className="font-heading">
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <FormSignup />
        </CardContent>
        <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
          <span>{footer.text}</span>
          <Link
            href={authConfig.loginRoute}
            className="rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {footer.link}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}