import type { CandidateListItem } from "@/features/candidates/types";
import type { TaskItem } from "@/features/tasks/types";
import type {
  CandidateGender,
  ProposalStatus,
} from "@/types/database.types";

export type PersonSummary = {
  id: string;
  full_name: string;
  birth_year: number;
};

export type ProposalListItem = {
  id: string;
  status: ProposalStatus;
  notes: string | null;
  groom: PersonSummary | null;
  bride: PersonSummary | null;
};

export type CandidateOption = {
  id: string;
  full_name: string;
  gender: CandidateGender;
  birth_year: number;
};

export type ProposalDetail = {
  id: string;
  status: ProposalStatus;
  groom: CandidateListItem | null;
  bride: CandidateListItem | null;
  tasks: TaskItem[];
  tasksError: string | null;
};

export type ActionState = {
  error?: string;
  message?: string;
};
