import type { Metadata } from "next";
import { Suspense } from "react";

import { CreateProposalDialog } from "@/features/proposals/create-proposal-dialog";
import { KanbanBoard } from "@/features/proposals/kanban-board";
import { getDashboardData } from "@/features/proposals/queries";
import { getCurrentYear } from "@/lib/utils";

export const metadata: Metadata = {
  title: "לוח שידוכים",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <p className="text-sm text-muted-foreground">טוען את לוח השידוכים...</p>
        </PageShell>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const { proposals, candidates, error } = await getDashboardData();
  const year = getCurrentYear();

  return (
    <PageShell>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-start">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            לוח שידוכים
          </h1>
          <p className="text-sm text-muted-foreground">
            {error
              ? "לא ניתן להציג את הלוח"
              : proposals.length === 0
                ? "אין הצעות עדיין"
                : `${proposals.length} הצעות`}
          </p>
        </div>
        <CreateProposalDialog candidates={candidates} currentYear={year} />
      </header>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        <KanbanBoard proposals={proposals} currentYear={year} />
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
