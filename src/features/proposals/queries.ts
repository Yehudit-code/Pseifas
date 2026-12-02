import { redirect } from "next/navigation";

import type { CandidateListItem } from "@/features/candidates/types";
import { isProposalStatus } from "@/features/proposals/stages";
import type {
  CandidateOption,
  ProposalDetail,
  ProposalListItem,
} from "@/features/proposals/types";
import { sortTasks } from "@/features/tasks/sort";
import type { TaskItem } from "@/features/tasks/types";
import { getSession } from "@/lib/session";
import type { CandidateGender } from "@/types/database.types";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PERSON_COLUMNS =
  "id, full_name, gender, birth_year, sector, institution, occupation, tags, notes";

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

export async function getProposalDetail(id: string): Promise<
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; proposal: ProposalDetail }
> {
  const { supabase, user } = await getSession();
  if (!user) {
    redirect("/login");
  }
  if (!UUID_PATTERN.test(id)) {
    return { kind: "missing" };
  }

  const [proposalResult, tasksResult] = await Promise.all([
    supabase
      .from("proposals")
      .select(
        `id, status, groom:candidates!groom_id(${PERSON_COLUMNS}), bride:candidates!bride_id(${PERSON_COLUMNS})`,
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("tasks")
      .select("id, title, is_completed, created_at")
      .eq("proposal_id", id)
      .order("is_completed", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  const tasksError = tasksResult.error
    ? tasksLoadError(tasksResult.error)
    : null;
  if (tasksResult.error) {
    console.error(
      "Failed to load tasks:",
      tasksResult.error.code,
      tasksResult.error.message,
    );
  }
  const tasks = tasksResult.error
    ? []
    : sortTasks((tasksResult.data ?? []).map(normalizeTask));

  if (!proposalResult.error && proposalResult.data) {
    const proposal = normalizeDetail(proposalResult.data);
    if (!proposal) {
      return { kind: "error", message: "לא הצלחנו לטעון את ההצעה" };
    }
    return {
      kind: "ready",
      proposal: { ...proposal, tasks, tasksError },
    };
  }

  if (!proposalResult.error) {
    return { kind: "missing" };
  }

  console.error("Joined proposal query failed:", proposalResult.error.message);
  const plain = await supabase
    .from("proposals")
    .select("id, status, groom_id, bride_id")
    .eq("id", id)
    .maybeSingle();

  if (plain.error) {
    console.error("Failed to load proposal:", plain.error.message);
    return { kind: "error", message: "לא הצלחנו לטעון את ההצעה" };
  }
  if (!plain.data) {
    return { kind: "missing" };
  }
  if (!isProposalStatus(plain.data.status)) {
    console.error("Proposal has unknown status:", plain.data.id);
    return { kind: "error", message: "לא הצלחנו לטעון את ההצעה" };
  }

  const { data: people, error: peopleError } = await supabase
    .from("candidates")
    .select(PERSON_COLUMNS)
    .in("id", [plain.data.groom_id, plain.data.bride_id]);

  if (peopleError) {
    console.error("Failed to load proposal candidates:", peopleError.message);
    return { kind: "error", message: "לא הצלחנו לטעון את ההצעה" };
  }

  const byId = new Map(
    (people ?? []).map((person) => [person.id, normalizePerson(person)]),
  );

  return {
    kind: "ready",
    proposal: {
      id: plain.data.id,
      status: plain.data.status,
      groom: byId.get(plain.data.groom_id) ?? null,
      bride: byId.get(plain.data.bride_id) ?? null,
      tasks,
      tasksError,
    },
  };
}

function normalizeDetail(row: {
  id: string;
  status: string;
  groom: PersonRow | PersonRow[] | null;
  bride: PersonRow | PersonRow[] | null;
}): Omit<ProposalDetail, "tasks" | "tasksError"> | null {
  if (!isProposalStatus(row.status)) {
    console.error("Skipping proposal with unknown status:", row.id);
    return null;
  }
  const groom = one(row.groom);
  const bride = one(row.bride);
  return {
    id: row.id,
    status: row.status,
    groom: groom ? normalizePerson(groom) : null,
    bride: bride ? normalizePerson(bride) : null,
  };
}

function normalizePerson(row: PersonRow): CandidateListItem {
  return {
    ...row,
    tags: Array.isArray(row.tags) ? row.tags.filter((tag) => tag.length > 0) : [],
  };
}

function normalizeTask(row: {
  id: string;
  title: string;
  is_completed: boolean;
  created_at: string;
}): TaskItem {
  return row;
}

function tasksLoadError(error: { code?: string; message?: string }) {
  const message = (error.message ?? "").toLowerCase();
  if (error.code === "PGRST205" || message.includes("could not find the table")) {
    return "טבלת הבירורים עדיין לא קיימת במסד הנתונים";
  }
  return "לא הצלחנו לטעון את הבירורים והמשימות";
}

type PersonRow = {
  id: string;
  full_name: string;
  gender: CandidateGender;
  birth_year: number;
  sector: string | null;
  institution: string | null;
  occupation: string | null;
  tags: string[] | null;
  notes: string | null;
};
