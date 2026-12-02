import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";
import type { CandidateListItem } from "@/features/candidates/types";

const CANDIDATE_COLUMNS =
  "id, full_name, gender, birth_year, sector, institution, occupation, tags, notes";

export async function getCandidates(): Promise<{
  candidates: CandidateListItem[];
  error: string | null;
}> {
  const { supabase, user } = await getSession();
  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("candidates")
    .select(CANDIDATE_COLUMNS)
    .order("full_name", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error(
      "Failed to load candidates:",
      error.code,
      error.message,
      error.hint ?? "",
    );
    return { candidates: [], error: "לא הצלחנו לטעון את המועמדים" };
  }

  return {
    candidates: (data ?? []).map(normalizeCandidate),
    error: null,
  };
}

function normalizeCandidate(row: {
  id: string;
  full_name: string;
  gender: CandidateListItem["gender"];
  birth_year: number;
  sector: string | null;
  institution: string | null;
  occupation: string | null;
  tags: string[] | null;
  notes: string | null;
}): CandidateListItem {
  return {
    ...row,
    tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
  };
}
