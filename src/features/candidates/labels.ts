import type { CandidateGender } from "@/types/database.types";

export const GENDER_OPTIONS = [
  { value: "male", label: "בחור" },
  { value: "female", label: "בחורה" },
] as const satisfies readonly { value: CandidateGender; label: string }[];

export function genderLabel(gender: CandidateGender) {
  return gender === "male" ? "בחור" : "בחורה";
}

export function isCandidateGender(value: string): value is CandidateGender {
  return value === "male" || value === "female";
}
