"use client";

import { useState } from "react";
import { useActionState } from "react";

import { createCandidate } from "@/features/candidates/actions";
import { GENDER_OPTIONS } from "@/features/candidates/labels";
import type { ActionState, CandidateGender } from "@/features/candidates/types";
import { useActionToast } from "@/lib/use-action-toast";
import { birthYearFromAge, cn } from "@/lib/utils";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { XIcon } from "lucide-react";

const GENDER_ITEMS = {
  male: "בחור",
  female: "בחורה",
};

export function AddCandidateDialog({ currentYear }: { currentYear: number }) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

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
        + הוספת מועמד/ת
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>הוספת מועמד/ת</DialogTitle>
          <DialogDescription>
            הגיל נשמר כשנת לידה, לפי השנה הנוכחית.
          </DialogDescription>
        </DialogHeader>
        <AddCandidateForm
          key={formKey}
          currentYear={currentYear}
          onSuccess={close}
        />
      </DialogContent>
    </Dialog>
  );
}

function AddCandidateForm({
  currentYear,
  onSuccess,
}: {
  currentYear: number;
  onSuccess: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    ActionState | null,
    FormData
  >(createCandidate, null);
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<CandidateGender | null>(null);
  const [age, setAge] = useState("");
  const [sector, setSector] = useState("");
  const [institution, setInstitution] = useState("");
  const [occupation, setOccupation] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  useActionToast(state, onSuccess);

  const parsedAge = /^\d{1,3}$/.test(age) ? Number(age) : null;
  const birthYear =
    parsedAge !== null && parsedAge >= 1 && parsedAge <= 120
      ? birthYearFromAge(parsedAge, currentYear)
      : null;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="tags" value={tags.join(",")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="שם מלא" className="sm:col-span-2">
          <Input
            name="full_name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            autoComplete="name"
            disabled={pending}
            className="h-11"
            aria-invalid={state?.error ? true : undefined}
          />
        </Field>
        <Field label="מגדר">
          <Select
            name="gender"
            items={GENDER_ITEMS}
            value={gender}
            onValueChange={(value) => setGender(value)}
            required
            disabled={pending}
          >
            <SelectTrigger className="h-11 w-full">
              <SelectValue placeholder="בחירה" />
            </SelectTrigger>
            <SelectContent align="start">
              {GENDER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="גיל">
          <Input
            name="age"
            inputMode="numeric"
            min={1}
            max={120}
            value={age}
            onChange={(event) => setAge(event.target.value)}
            required
            disabled={pending}
            className="h-11"
            placeholder="לדוגמה 24"
          />
          {birthYear !== null ? (
            <p className="text-xs text-muted-foreground">שנת לידה: {birthYear}</p>
          ) : null}
        </Field>
        <Field label="מגזר">
          <Input
            name="sector"
            value={sector}
            onChange={(event) => setSector(event.target.value)}
            disabled={pending}
            className="h-11"
          />
        </Field>
        <Field label="מוסד">
          <Input
            name="institution"
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            disabled={pending}
            className="h-11"
          />
        </Field>
        <Field label="עיסוק" className="sm:col-span-2">
          <Input
            name="occupation"
            value={occupation}
            onChange={(event) => setOccupation(event.target.value)}
            disabled={pending}
            className="h-11"
          />
        </Field>
        <div className="sm:col-span-2">
          <TagsField tags={tags} onChange={setTags} disabled={pending} />
        </div>
        <Field label="הערות" className="sm:col-span-2">
          <Textarea
            name="notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={pending}
            className="min-h-24"
          />
        </Field>
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <DialogFooter className="sm:justify-start">
        <Button type="submit" size="lg" className="h-11" disabled={pending}>
          {pending ? "שומר..." : "שמירת מועמד/ת"}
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

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function TagsField({
  tags,
  onChange,
  disabled,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState("");

  function commit(raw: string) {
    const next = raw
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .filter((tag) => !tags.includes(tag));
    if (next.length === 0) {
      setDraft("");
      return;
    }
    onChange([...tags, ...next]);
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="candidate-tag-input">תגיות</Label>
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary">
                {tag}
                <button
                  type="button"
                  className="rounded-full text-muted-foreground hover:text-foreground"
                  aria-label={`הסרת התגית ${tag}`}
                  disabled={disabled}
                  onClick={() => onChange(tags.filter((item) => item !== tag))}
                >
                  <XIcon />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <Input
        id="candidate-tag-input"
        value={draft}
        disabled={disabled}
        className="h-11"
        placeholder="הקלידו תגית והקישו Enter, או הפרידו בפסיקים"
        onChange={(event) => {
          const value = event.target.value;
          if (value.includes(",")) {
            commit(value);
            return;
          }
          setDraft(value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit(draft);
          }
          if (event.key === "Backspace" && draft.length === 0 && tags.length > 0) {
            onChange(tags.slice(0, -1));
          }
        }}
        onBlur={() => {
          if (draft.trim()) {
            commit(draft);
          }
        }}
      />
    </div>
  );
}
