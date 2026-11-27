"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { authConfig, loginPageConfig, signupPageConfig } from "@/lib/config";

const loginSchema = z.object({
  email: z.email(loginPageConfig.errors.email),
  password: z.string().min(1, loginPageConfig.errors.password),
});

export type LoginState = {
  error?: string;
  email?: string;
};

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const rawEmail = String(formData.get("email") ?? "");
  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? loginPageConfig.errors.generic,
      email: rawEmail,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: loginPageConfig.errors.invalidCredentials, email: rawEmail };
  }

  redirect(authConfig.homeRoute);
}

const signupSchema = z
  .object({
    email: z.email(signupPageConfig.errors.email),
    password: z.string().min(8, signupPageConfig.errors.passwordShort),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: signupPageConfig.errors.passwordMismatch,
    path: ["confirmPassword"],
  });

export type SignupState = {
  error?: string;
  success?: string;
  email?: string;
};

export async function signup(
  _prevState: SignupState,
  formData: FormData
): Promise<SignupState> {
  const rawEmail = String(formData.get("email") ?? "");
  const parsed = signupSchema.safeParse({
    email: rawEmail,
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? signupPageConfig.errors.generic,
      email: rawEmail,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    const message =
      error.code === "user_already_exists"
        ? signupPageConfig.errors.emailTaken
        : error.code === "weak_password"
          ? signupPageConfig.errors.weakPassword
          : signupPageConfig.errors.generic;
    return { error: message, email: rawEmail };
  }

  // Con "Confirm email" desactivado en Supabase hay sesión inmediata
  if (data.session) {
    redirect(authConfig.homeRoute);
  }

  return { success: signupPageConfig.success.confirmEmail, email: rawEmail };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(authConfig.loginRoute);
}