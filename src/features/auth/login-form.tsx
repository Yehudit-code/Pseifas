"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { login } from "@/features/auth/actions";
import type { AuthFormState } from "@/features/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ callbackError }: { callbackError?: string }) {
  const [state, formAction, pending] = useActionState<
    AuthFormState | null,
    FormData
  >(login, null);
  const error = state?.error ?? callbackError;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useToastState(state);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field
        id="email"
        label="אימייל"
        name="email"
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        invalid={Boolean(error)}
        disabled={pending}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Field
        id="password"
        label="סיסמה"
        name="password"
        type="password"
        autoComplete="current-password"
        invalid={Boolean(error)}
        disabled={pending}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
        {pending ? "מתחבר..." : "התחברות"}
      </Button>
    </form>
  );
}

function Field({
  id,
  label,
  invalid,
  ...props
}: React.ComponentProps<typeof Input> & {
  id: string;
  label: string;
  invalid?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        required
        aria-invalid={invalid || undefined}
        className="h-11"
        {...props}
      />
    </div>
  );
}

function useToastState(state: AuthFormState | null) {
  const toasted = useRef<AuthFormState | null>(null);

  useEffect(() => {
    if (!state || state === toasted.current) {
      return;
    }
    toasted.current = state;
    if (state.error) {
      toast.error(state.error);
    }
    if (state.message) {
      toast.success(state.message);
    }
  }, [state]);
}
