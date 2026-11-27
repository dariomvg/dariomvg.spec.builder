import type { Metadata } from "next";
import Link from "next/link";
import { FormLogin } from "@/components/auth/form-login";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authConfig, loginPageConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: loginPageConfig.metaTitle,
};

export default function PageLogin() {
  const { title, description, footer } = loginPageConfig;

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
          <FormLogin />
        </CardContent>
        <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
          <span>{footer.text}</span>
          <Link
            href={authConfig.signupRoute}
            className="rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {footer.link}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}

