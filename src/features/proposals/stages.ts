import type { ProposalStatus } from "@/types/database.types";

export const PROPOSAL_STAGES = [
  { value: "new_idea", label: "רעיון חדש" },
  { value: "inquiring", label: "בבירור" },
  { value: "offered", label: "הוצע" },
  { value: "dating", label: "בפגישות" },
  { value: "dropped", label: "ירד" },
] as const satisfies readonly { value: ProposalStatus; label: string }[];

export function stageLabel(status: ProposalStatus) {
  return PROPOSAL_STAGES.find((stage) => stage.value === status)?.label ?? status;
}

export function isProposalStatus(value: string): value is ProposalStatus {
  return PROPOSAL_STAGES.some((stage) => stage.value === value);
}
