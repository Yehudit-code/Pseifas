import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "התחברות",
};

const CALLBACK_ERROR =
  "הקישור לאימות אינו תקין או שפג תוקפו. נסה להתחבר, או הירשם מחדש.";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <AuthCard
      description="התחברות למערכת"
      footer={
        <>
          אין לך חשבון?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            הרשמה
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithNotice searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginFormWithNotice({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const callbackError = params.error === "callback" ? CALLBACK_ERROR : undefined;
  return <LoginForm callbackError={callbackError} />;
}
