"use client";

import Link from "next/link";
import { GripVerticalIcon } from "lucide-react";
import { useDraggable } from "@dnd-kit/core";

import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DeleteProposalDialog } from "@/features/proposals/delete-proposal-dialog";
import { isProposalStatus, PROPOSAL_STAGES } from "@/features/proposals/stages";
import type { PersonSummary, ProposalListItem } from "@/features/proposals/types";
import { calculateAge, cn } from "@/lib/utils";
import type { ProposalStatus } from "@/types/database.types";

export function ProposalCard({
  card,
  currentYear,
  onMove,
}: {
  card: ProposalListItem;
  currentYear: number;
  onMove: (id: string, status: ProposalStatus) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id: card.id,
      data: { stage: card.status },
    });

  return (
    <Card
      ref={setNodeRef}
      size="sm"
      className={cn("bg-card shadow-sm", isDragging && "opacity-40")}
    >
      <CardHeader>
        <div className="flex items-start gap-1">
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            type="button"
            className="inline-flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground hover:bg-muted active:cursor-grabbing"
            aria-label="גרירת ההצעה"
          >
            <GripVerticalIcon />
          </button>
          <Link
            href={`/proposals/${card.id}`}
            className="flex min-w-0 flex-1 flex-col gap-3 rounded-lg text-start outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ProposalPair card={card} currentYear={currentYear} />
            {card.notes ? (
              <p className="line-clamp-3 whitespace-pre-wrap text-sm text-muted-foreground">
                {card.notes}
              </p>
            ) : null}
          </Link>
        </div>
      </CardHeader>
      <CardFooter className="justify-between gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button type="button" variant="outline" size="sm" />}
          >
            העבר שלב
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-40">
            <DropdownMenuRadioGroup
              value={card.status}
              onValueChange={(value) => {
                if (typeof value === "string" && isProposalStatus(value)) {
                  onMove(card.id, value);
                }
              }}
            >
              {PROPOSAL_STAGES.map((stage) => (
                <DropdownMenuRadioItem
                  key={stage.value}
                  value={stage.value}
                  closeOnClick
                >
                  {stage.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DeleteProposalDialog
          id={card.id}
          groomName={card.groom?.full_name ?? "חתן"}
          brideName={card.bride?.full_name ?? "כלה"}
        />
      </CardFooter>
    </Card>
  );
}

export function ProposalCardPreview({
  card,
  currentYear,
}: {
  card: ProposalListItem;
  currentYear: number;
}) {
  return (
    <div className="w-64 rounded-xl bg-card p-3 text-start shadow-lg ring-1 ring-foreground/10">
      <ProposalPair card={card} currentYear={currentYear} />
    </div>
  );
}

function ProposalPair({
  card,
  currentYear,
}: {
  card: ProposalListItem;
  currentYear: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      <PersonLine role="חתן" person={card.groom} currentYear={currentYear} />
      <PersonLine role="כלה" person={card.bride} currentYear={currentYear} />
    </div>
  );
}

function PersonLine({
  role,
  person,
  currentYear,
}: {
  role: string;
  person: PersonSummary | null;
  currentYear: number;
}) {
  if (!person) {
    return <p className="text-sm text-muted-foreground">{role}: לא זמין</p>;
  }

  return (
    <div>
      <p className="text-xs text-muted-foreground">
        {role} · גיל {calculateAge(person.birth_year, currentYear)}
      </p>
      <p className="font-medium leading-snug">{person.full_name}</p>
    </div>
  );
}
