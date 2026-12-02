"use client";

import Link from "next/link";
import { useState } from "react";
import { useActionState } from "react";

import { createProposal } from "@/features/proposals/actions";
import type { ActionState, CandidateOption } from "@/features/proposals/types";
import { useActionToast } from "@/lib/use-action-toast";
import { calculateAge } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function CreateProposalDialog({
  candidates,
  currentYear,
}: {
  candidates: CandidateOption[];
  currentYear: number;
}) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const grooms = candidates.filter((candidate) => candidate.gender === "male");
  const brides = candidates.filter((candidate) => candidate.gender === "female");

  function close() {
    setOpen(false);
    setFormKey((key) => key + 1);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setOpen(true);
          return;
        }
        close();
      }}
    >
      <DialogTrigger render={<Button type="button" size="lg" className="h-11" />}>
        + הצעה חדשה
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>הצעה חדשה</DialogTitle>
          <DialogDescription>
            ההצעה נפתחת בשלב «רעיון חדש».
          </DialogDescription>
        </DialogHeader>
        {grooms.length === 0 || brides.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            כדי ליצור הצעה צריך לפחות בחור אחד ובחורה אחת.{" "}
            <Link
              href="/candidates"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              למסך המועמדים
            </Link>
          </p>
        ) : (
          <CreateProposalForm
            key={formKey}
            grooms={grooms}
            brides={brides}
            currentYear={currentYear}
            onSuccess={close}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateProposalForm({
  grooms,
  brides,
  currentYear,
  onSuccess,
}: {
  grooms: CandidateOption[];
  brides: CandidateOption[];
  currentYear: number;
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    ActionState | null,
    FormData
  >(createProposal, null);
  const [groomId, setGroomId] = useState<string | null>(null);
  const [brideId, setBrideId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  useActionToast(state, onSuccess);

  const groomItems = grooms.map((candidate) => ({
    value: candidate.id,
    label: optionLabel(candidate, currentYear),
  }));
  const brideItems = brides.map((candidate) => ({
    value: candidate.id,
    label: optionLabel(candidate, currentYear),
  }));

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>חתן</Label>
        <Select
          name="groom_id"
          items={groomItems}
          value={groomId}
          onValueChange={setGroomId}
          required
          disabled={pending}
        >
          <SelectTrigger className="h-11 w-full">
            <SelectValue placeholder="בחירת חתן" />
          </SelectTrigger>
          <SelectContent align="start">
            {groomItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label>כלה</Label>
        <Select
          name="bride_id"
          items={brideItems}
          value={brideId}
          onValueChange={setBrideId}
          required
          disabled={pending}
        >
          <SelectTrigger className="h-11 w-full">
            <SelectValue placeholder="בחירת כלה" />
          </SelectTrigger>
          <SelectContent align="start">
            {brideItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="proposal-notes">הערות</Label>
        <Textarea
          id="proposal-notes"
          name="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={pending}
          className="min-h-24"
        />
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <DialogFooter className="sm:justify-start">
        <Button type="submit" size="lg" className="h-11" disabled={pending}>
          {pending ? "יוצר..." : "יצירת הצעה"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          disabled={pending}
          onClick={onSuccess}
        >
          ביטול
        </Button>
      </DialogFooter>
    </form>
  );
}

function optionLabel(candidate: CandidateOption, currentYear: number) {
  return `${candidate.full_name} (גיל ${calculateAge(candidate.birth_year, currentYear)})`;
}
