"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

type ActionState = {
  error?: string;
  message?: string;
} | null;

export function useActionToast(state: ActionState, onSuccess?: () => void) {
  const toasted = useRef<ActionState>(null);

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
      onSuccess?.();
    }
  }, [state, onSuccess]);
}
