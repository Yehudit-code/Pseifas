"use client";

import { useRef, useState, startTransition } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";

import { updateProposalStage } from "@/features/proposals/actions";
import { KanbanColumn } from "@/features/proposals/kanban-column";
import {
  ProposalCard,
  ProposalCardPreview,
} from "@/features/proposals/proposal-card";
import { isProposalStatus, PROPOSAL_STAGES } from "@/features/proposals/stages";
import type { ProposalListItem } from "@/features/proposals/types";
import type { ProposalStatus } from "@/types/database.types";

const collisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }
  return rectIntersection(args);
};

export function KanbanBoard({
  proposals,
  currentYear,
}: {
  proposals: ProposalListItem[];
  currentYear: number;
}) {
  const [items, setItems] = useState(proposals);
  const [incoming, setIncoming] = useState(proposals);
  const requestId = useRef(0);
  const [activeId, setActiveId] = useState<string | null>(null);

  if (incoming !== proposals) {
    setIncoming(proposals);
    setItems(proposals);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const active = items.find((item) => item.id === activeId) ?? null;

  function moveProposal(id: string, status: ProposalStatus) {
    let previousStatus: ProposalStatus | null = null;
    setItems((current) => {
      const found = current.find((item) => item.id === id);
      if (!found || found.status === status) {
        return current;
      }
      previousStatus = found.status;
      return current.map((item) => (item.id === id ? { ...item, status } : item));
    });
    if (previousStatus === null) {
      return;
    }

    const fromStatus = previousStatus;
    const token = ++requestId.current;
    startTransition(async () => {
      const result = await updateProposalStage(id, status);
      if (token !== requestId.current) {
        return;
      }
      if (result.error) {
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, status: fromStatus } : item,
          ),
        );
        toast.error(result.error);
        return;
      }
      if (result.message) {
        toast.success(result.message);
      }
    });
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const status = stageFromOver(event.over);
    if (!status) {
      return;
    }
    moveProposal(String(event.active.id), status);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragCancel={() => setActiveId(null)}
      onDragEnd={handleDragEnd}
    >
      <div className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {PROPOSAL_STAGES.map((stage) => {
          const cards = items.filter((item) => item.status === stage.value);
          return (
            <KanbanColumn
              key={stage.value}
              stage={stage.value}
              label={stage.label}
              count={cards.length}
            >
              {cards.map((card) => (
                <ProposalCard
                  key={card.id}
                  card={card}
                  currentYear={currentYear}
                  onMove={moveProposal}
                />
              ))}
            </KanbanColumn>
          );
        })}
      </div>
      <DragOverlay>
        {active ? (
          <ProposalCardPreview card={active} currentYear={currentYear} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function stageFromOver(over: DragEndEvent["over"]) {
  if (!over) {
    return null;
  }
  const fromData = over.data.current?.stage;
  if (typeof fromData === "string" && isProposalStatus(fromData)) {
    return fromData;
  }
  const id = String(over.id);
  return isProposalStatus(id) ? id : null;
}
