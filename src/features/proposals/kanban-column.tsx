"use client";

import { useDroppable } from "@dnd-kit/core";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProposalStatus } from "@/types/database.types";

export function KanbanColumn({
  stage,
  label,
  count,
  children,
}: {
  stage: ProposalStatus;
  label: string;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage,
    data: { stage },
  });

  return (
    <section
      ref={setNodeRef}
      aria-label={label}
      className={cn(
        "flex min-h-72 min-w-72 snap-start flex-col rounded-xl bg-background/80 p-3 ring-1 ring-foreground/10 lg:min-w-0",
        isOver && "ring-2 ring-ring",
      )}
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{label}</h2>
        <Badge variant="secondary">{count}</Badge>
      </header>
      <div className="flex flex-1 flex-col gap-3">
        {count === 0 ? (
          <p className="px-1 py-6 text-center text-sm text-muted-foreground">
            אין הצעות
          </p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
