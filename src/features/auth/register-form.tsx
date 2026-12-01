"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { register } from "@/features/auth/actions";
import type { AuthFormState } from "@/features/auth/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<
    AuthFormState | null,
    FormData
  >(register, null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useToastState(state);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">אימייל</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          disabled={pending}
          aria-invalid={Boolean(state?.error) || undefined}
          className="h-11"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">סיסמה</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          disabled={pending}
          aria-invalid={Boolean(state?.error) || undefined}
          className="h-11"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">לפחות 6 תווים</p>
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state?.message ? (
        <p
          role="status"
          className="rounded-lg border border-border bg-muted px-3 py-2 text-sm leading-6"
        >
          {state.message}
        </p>
      ) : null}
      <Button type="submit" size="lg" className="h-11 w-full" disabled={pending}>
        {pending ? "נרשם..." : "הרשמה"}
      </Button>
    </form>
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
