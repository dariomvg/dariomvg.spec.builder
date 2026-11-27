"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signup, type SignupState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signupPageConfig } from "@/lib/config";

const initialState: SignupState = {};

export function FormSignup() {
  const [state, formAction, pending] = useActionState(signup, initialState);
  const { fields, submit } = signupPageConfig;

  if (state.success) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {state.success}
      </p>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{fields.email.label}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={fields.email.placeholder}
          defaultValue={state.email}
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password">{fields.password.label}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={fields.password.placeholder}
          minLength={8}
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirmPassword">{fields.confirmPassword.label}</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder={fields.confirmPassword.placeholder}
          minLength={8}
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        {pending ? submit.pending : submit.label}
      </Button>
    </form>
  );
}
