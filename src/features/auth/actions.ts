"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { AuthFormState } from "@/features/auth/types";

const VERIFICATION_MESSAGE =
  "נשלח אליך מייל לאימות. פתח את הקישור במייל כדי להשלים את ההרשמה, ואז התחבר.";

export async function login(
  _previous: AuthFormState | null,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readEmail(formData);
  const password = readPassword(formData);
  const validationError = validateCredentials(email, password);
  if (validationError) {
    return { error: validationError };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: mapAuthError(error) };
  }

  redirect("/dashboard");
}

export async function register(
  _previous: AuthFormState | null,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readEmail(formData);
  const password = readPassword(formData);
  const validationError = validateCredentials(email, password);
  if (validationError) {
    return { error: validationError };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return { error: mapAuthError(error) };
  }

  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return { error: "כתובת האימייל כבר רשומה. אפשר להתחבר." };
  }

  if (!data.session) {
    return { message: VERIFICATION_MESSAGE };
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function readEmail(formData: FormData) {
  return String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
}

function readPassword(formData: FormData) {
  return String(formData.get("password") ?? "");
}

function validateCredentials(email: string, password: string) {
  if (!email) {
    return "יש להזין כתובת אימייל";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "כתובת האימייל אינה תקינה";
  }
  if (password.length < 6) {
    return "הסיסמה חייבת להכיל לפחות 6 תווים";
  }
  return null;
}

function mapAuthError(error: AuthError) {
  const code = error.code ?? "";
  const message = error.message.toLowerCase();

  if (message.includes("fetch failed") || error.status === 0) {
    return "לא הצלחנו להתחבר לשרת. נסה שוב בעוד רגע.";
  }

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return "האימייל או הסיסמה שגויים";
  }

  if (
    code === "email_not_confirmed" ||
    message.includes("email not confirmed")
  ) {
    return "יש לאמת את כתובת האימייל לפני ההתחברות. בדוק את תיבת הדואר.";
  }

  if (
    code === "user_already_exists" ||
    message.includes("already registered") ||
    message.includes("already been registered")
  ) {
    return "כתובת האימייל כבר רשומה. אפשר להתחבר.";
  }

  if (code === "weak_password" || message.includes("password")) {
    return "הסיסמה חייבת להכיל לפחות 6 תווים";
  }

  if (
    code === "over_request_rate_limit" ||
    message.includes("rate limit")
  ) {
    return "יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.";
  }

  return "אירעה שגיאה. נסה שוב.";
}

async function getRequestOrigin() {
  const headerStore = await headers();
  const origin = headerStore.get("origin");
  if (origin) {
    return origin;
  }

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  if (!host) {
    return "http://localhost:3000";
  }

  const proto = headerStore.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}
