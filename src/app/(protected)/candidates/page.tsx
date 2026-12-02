import type { Metadata } from "next";
import { Suspense } from "react";

import { AddCandidateDialog } from "@/features/candidates/add-candidate-dialog";
import { CandidateCard } from "@/features/candidates/candidate-card";
import { getCandidates } from "@/features/candidates/queries";
import { getCurrentYear } from "@/lib/utils";

export const metadata: Metadata = {
  title: "מועמדים",
};

export default function CandidatesPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <p className="text-sm text-muted-foreground">טוען את המועמדים...</p>
        </PageShell>
      }
    >
      <CandidatesContent />
    </Suspense>
  );
}

async function CandidatesContent() {
  const { candidates, error } = await getCandidates();
  const year = getCurrentYear();

  return (
    <PageShell>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-start">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            מועמדים
          </h1>
          <p className="text-sm text-muted-foreground">
            {error
              ? "לא ניתן להציג את הרשימה"
              : candidates.length === 0
                ? "אין מועמדים עדיין"
                : `${candidates.length} מועמדים`}
          </p>
        </div>
        <AddCandidateDialog currentYear={year} />
      </header>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : candidates.length === 0 ? (
        <p className="rounded-xl bg-card px-4 py-10 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          עדיין אין מועמדים. הוסיפו מועמד/ת כדי להתחיל להרכיב הצעות.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {candidates.map((candidate) => (
            <li key={candidate.id}>
              <CandidateCard candidate={candidate} currentYear={year} />
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 text-start">
      {children}
    </div>
  );
}
