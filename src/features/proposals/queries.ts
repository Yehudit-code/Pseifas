import { redirect } from "next/navigation";

import { isProposalStatus } from "@/features/proposals/stages";
import type {
  CandidateOption,
  ProposalListItem,
} from "@/features/proposals/types";
import { getSession } from "@/lib/session";
import type { CandidateGender } from "@/types/database.types";

export async function getDashboardData(): Promise<{
  proposals: ProposalListItem[];
  candidates: CandidateOption[];
  error: string | null;
}> {
  const { supabase, user } = await getSession();
  if (!user) {
    redirect("/login");
  }

  const [proposalsResult, candidatesResult] = await Promise.all([
    supabase
      .from("proposals")
      .select(
        "id, status, notes, groom_id, bride_id, created_at, groom:candidates!groom_id(id, full_name, birth_year), bride:candidates!bride_id(id, full_name, birth_year)",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("candidates")
      .select("id, full_name, gender, birth_year")
      .order("full_name", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (candidatesResult.error) {
    console.error(
      "Failed to load candidates for dashboard:",
      candidatesResult.error.code,
      candidatesResult.error.message,
      candidatesResult.error.hint ?? "",
    );
    return {
      proposals: [],
      candidates: [],
      error: "לא הצלחנו לטעון את לוח השידוכים",
    };
  }

  const candidates = (candidatesResult.data ?? []).map(normalizeCandidate);

  if (!proposalsResult.error) {
    return {
      proposals: (proposalsResult.data ?? []).flatMap(normalizeProposal),
      candidates,
      error: null,
    };
  }

  console.error("Joined proposals query failed:", proposalsResult.error.message);
  const plain = await supabase
    .from("proposals")
    .select("id, status, notes, groom_id, bride_id, created_at")
    .order("created_at", { ascending: false });

  if (plain.error) {
    console.error("Failed to load proposals:", plain.error.message);
    return {
      proposals: [],
      candidates,
      error: "לא הצלחנו לטעון את לוח השידוכים",
    };
  }

  const people = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  return {
    proposals: (plain.data ?? []).flatMap((row) => {
      if (!isProposalStatus(row.status)) {
        return [];
      }
      const groom = people.get(row.groom_id);
      const bride = people.get(row.bride_id);
      return [
        {
          id: row.id,
          status: row.status,
          notes: row.notes,
          groom: groom
            ? {
                id: groom.id,
                full_name: groom.full_name,
                birth_year: groom.birth_year,
              }
            : null,
          bride: bride
            ? {
                id: bride.id,
                full_name: bride.full_name,
                birth_year: bride.birth_year,
              }
            : null,
        },
      ];
    }),
    candidates,
    error: null,
  };
}

function normalizeCandidate(row: {
  id: string;
  full_name: string;
  gender: CandidateGender;
  birth_year: number;
}): CandidateOption {
  return row;
}

function normalizeProposal(row: {
  id: string;
  status: string;
  notes: string | null;
  groom:
    | { id: string; full_name: string; birth_year: number }
    | { id: string; full_name: string; birth_year: number }[]
    | null;
  bride:
    | { id: string; full_name: string; birth_year: number }
    | { id: string; full_name: string; birth_year: number }[]
    | null;
}): ProposalListItem[] {
  if (!isProposalStatus(row.status)) {
    console.error("Skipping proposal with unknown status:", row.id);
    return [];
  }

  return [
    {
      id: row.id,
      status: row.status,
      notes: row.notes,
      groom: one(row.groom),
      bride: one(row.bride),
    },
  ];
}

function one<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value;
}
