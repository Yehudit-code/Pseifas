import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { RegisterForm } from "@/features/auth/register-form";

export const metadata: Metadata = {
  title: "הרשמה",
};

export default function RegisterPage() {
  return (
    <AuthCard
      description="יצירת חשבון חדש"
      footer={
        <>
          כבר יש לך חשבון?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            התחברות
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
