import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRightIcon } from "lucide-react";

import { DeleteProposalDialog } from "@/features/proposals/delete-proposal-dialog";
import { CandidateComparison } from "@/features/proposals/candidate-comparison";
import { getProposalDetail } from "@/features/proposals/queries";
import { ProposalStatusSelect } from "@/features/proposals/proposal-status-select";
import { TaskList } from "@/features/tasks/task-list";
import { getCurrentYear } from "@/lib/utils";

export const metadata: Metadata = {
  title: "פרטי הצעה",
};

export default function ProposalPage({
  params,
}: PageProps<"/proposals/[id]">) {
  return (
    <Suspense
      fallback={
        <PageShell>
          <BackLink />
          <p className="text-sm text-muted-foreground">טוען את ההצעה...</p>
        </PageShell>
      }
    >
      <ProposalContent params={params} />
    </Suspense>
  );
}

async function ProposalContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getProposalDetail(id);

  if (result.kind === "missing") {
    notFound();
  }

  if (result.kind === "error") {
    return (
      <PageShell>
        <BackLink />
        <p role="alert" className="text-sm text-destructive">
          {result.message}
        </p>
      </PageShell>
    );
  }

  const { proposal } = result;
  const year = getCurrentYear();
  const groomName = proposal.groom?.full_name ?? "חתן";
  const brideName = proposal.bride?.full_name ?? "כלה";

  return (
    <PageShell>
      <div className="flex flex-col gap-4">
        <BackLink />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 text-start">
            <p className="text-sm text-muted-foreground">הבחור והבחורה</p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight break-words">
              {groomName} ו{brideName}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <ProposalStatusSelect
              proposalId={proposal.id}
              status={proposal.status}
            />
            <DeleteProposalDialog
              id={proposal.id}
              groomName={groomName}
              brideName={brideName}
              appearance="button"
              redirectTo="/dashboard"
            />
          </div>
        </div>
      </div>
      <CandidateComparison
        groom={proposal.groom}
        bride={proposal.bride}
        currentYear={year}
      />
      <TaskList
        proposalId={proposal.id}
        tasks={proposal.tasks}
        error={proposal.tasksError}
      />
    </PageShell>
  );
}

function BackLink() {
  return (
    <Link
      href="/dashboard"
      className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowRightIcon className="size-4" />
      חזרה ללוח שידוכים
    </Link>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 text-start">
      {children}
    </div>
  );
}
