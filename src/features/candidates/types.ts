import type { CandidateGender, CandidateRow } from "@/types/database.types";

export type CandidateListItem = Pick<
  CandidateRow,
  | "id"
  | "full_name"
  | "gender"
  | "birth_year"
  | "sector"
  | "institution"
  | "occupation"
  | "tags"
  | "notes"
>;

export type ActionState = {
  error?: string;
  message?: string;
};

export type { CandidateGender };
