"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Trash2Icon } from "lucide-react";

import { deleteProposal } from "@/features/proposals/actions";
import type { ActionState } from "@/features/proposals/types";
import { useActionToast } from "@/lib/use-action-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function DeleteProposalDialog({
  id,
  groomName,
  brideName,
  redirectTo,
  appearance = "icon",
}: {
  id: string;
  groomName: string;
  brideName: string;
  redirectTo?: string;
  appearance?: "icon" | "button";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<
    ActionState | null,
    FormData
  >(deleteProposal, null);

  useActionToast(state, () => {
    setOpen(false);
    if (redirectTo) {
      router.push(redirectTo);
    }
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) {
          setOpen(next);
        }
      }}
    >
      <AlertDialogTrigger
        render={
          appearance === "button" ? (
            <Button type="button" variant="destructive" className="h-9" />
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="מחיקת הצעה"
            />
          )
        }
      >
        <Trash2Icon />
        {appearance === "button" ? "מחיקת הצעה" : null}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form action={formAction}>
          <input type="hidden" name="id" value={id} />
          <AlertDialogHeader>
            <AlertDialogTitle>מחיקת הצעה</AlertDialogTitle>
            <AlertDialogDescription>
              למחוק את ההצעה של {groomName} ו{brideName}? הפעולה לא ניתנת
              לביטול.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {state?.error ? (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending}>
              ביטול
            </AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              variant="destructive"
              disabled={pending}
            >
              {pending ? "מוחק..." : "מחיקה"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
