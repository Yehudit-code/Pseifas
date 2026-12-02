"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateProposalStage } from "@/features/proposals/actions";
import { isProposalStatus, PROPOSAL_STAGES } from "@/features/proposals/stages";
import type { ProposalStatus } from "@/types/database.types";

const STATUS_ITEMS = Object.fromEntries(
  PROPOSAL_STAGES.map((stage) => [stage.value, stage.label]),
);

export function ProposalStatusSelect({
  proposalId,
  status,
}: {
  proposalId: string;
  status: ProposalStatus;
}) {
  const [value, setValue] = useState(status);
  const [incoming, setIncoming] = useState(status);
  const [pending, startTransition] = useTransition();

  if (incoming !== status) {
    setIncoming(status);
    setValue(status);
  }

  function update(next: ProposalStatus) {
    if (pending || next === value) {
      return;
    }
    const previous = value;
    setValue(next);
    startTransition(async () => {
      const result = await updateProposalStage(proposalId, next);
      if (result.error) {
        setValue(previous);
        toast.error(result.error);
        return;
      }
      if (result.message) {
        toast.success(result.message);
      }
    });
  }

  return (
    <Select
      items={STATUS_ITEMS}
      value={value}
      disabled={pending}
      onValueChange={(next) => {
        if (typeof next === "string" && isProposalStatus(next)) {
          update(next);
        }
      }}
    >
      <SelectTrigger aria-label="שלב ההצעה" className="h-9 min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {PROPOSAL_STAGES.map((stage) => (
          <SelectItem key={stage.value} value={stage.value}>
            {stage.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
