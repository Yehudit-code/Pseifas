"use server";

import { revalidatePath } from "next/cache";

import { isProposalStatus } from "@/features/proposals/stages";
import type { ActionState } from "@/features/proposals/types";
import { getSession } from "@/lib/session";
import type { ProposalStatus } from "@/types/database.types";

const AUTH_ERROR = "יש להתחבר מחדש כדי לבצע פעולה זו.";
const PAIR_EXISTS = "הצעה בין מועמדים אלו כבר קיימת במערכת";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function createProposal(
  _previous: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }

  const groomId = readText(formData, "groom_id");
  const brideId = readText(formData, "bride_id");
  const notes = emptyToNull(readText(formData, "notes"));

  if (!UUID_PATTERN.test(groomId)) {
    return { error: "יש לבחור חתן" };
  }
  if (!UUID_PATTERN.test(brideId)) {
    return { error: "יש לבחור כלה" };
  }
  if (groomId === brideId) {
    return { error: "יש לבחור שני מועמדים שונים" };
  }
  if (notes && notes.length > 4000) {
    return { error: "ההערות ארוכות מדי" };
  }

  const { data: people, error: peopleError } = await supabase
    .from("candidates")
    .select("id, gender")
    .in("id", [groomId, brideId]);

  if (peopleError) {
    console.error("Failed to validate proposal pair:", peopleError.message);
    return { error: mapProposalError(peopleError) };
  }

  const groom = people?.find((person) => person.id === groomId);
  const bride = people?.find((person) => person.id === brideId);
  if (!groom || groom.gender !== "male") {
    return { error: "יש לבחור חתן" };
  }
  if (!bride || bride.gender !== "female") {
    return { error: "יש לבחור כלה" };
  }

  const { data: existing, error: existingError } = await supabase
    .from("proposals")
    .select("id")
    .eq("groom_id", groomId)
    .eq("bride_id", brideId)
    .maybeSingle();

  if (existingError) {
    console.error("Failed to check existing proposal:", existingError.message);
    if (existingError.code === "PGRST116") {
      return { error: PAIR_EXISTS };
    }
    return { error: mapProposalError(existingError) };
  }
  if (existing) {
    return { error: PAIR_EXISTS };
  }

  const { error } = await supabase.from("proposals").insert({
    user_id: user.id,
    groom_id: groomId,
    bride_id: brideId,
    status: "new_idea",
    notes,
  });

  if (error) {
    console.error("Failed to create proposal:", error.message);
    return { error: mapProposalError(error) };
  }

  revalidatePath("/dashboard");
  return { message: "ההצעה נוצרה" };
}

export async function updateProposalStage(
  proposalId: string,
  status: ProposalStatus,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }
  if (!UUID_PATTERN.test(proposalId) || !isProposalStatus(status)) {
    return { error: "לא ניתן לעדכן את שלב ההצעה" };
  }

  const { data, error } = await supabase
    .from("proposals")
    .update({ status })
    .eq("id", proposalId)
    .select("id");

  if (error) {
    console.error("Failed to update proposal stage:", error.message);
    return { error: mapProposalError(error) };
  }
  if (!data?.length) {
    return { error: "ההצעה לא נמצאה" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/proposals/" + proposalId);
  return { message: "השלב עודכן" };
}

export async function deleteProposal(
  _previous: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }

  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) {
    return { error: "ההצעה לא נמצאה" };
  }

  const { data, error } = await supabase
    .from("proposals")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("Failed to delete proposal:", error.message);
    return { error: mapProposalError(error) };
  }
  if (!data?.length) {
    return { error: "ההצעה לא נמצאה" };
  }

  revalidatePath("/dashboard");
  return { message: "ההצעה נמחקה" };
}

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function emptyToNull(value: string) {
  return value.length > 0 ? value : null;
}

function mapProposalError(error: { code?: string; message?: string }) {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (
    code === "23505" ||
    message.includes("duplicate") ||
    message.includes("unique")
  ) {
    return PAIR_EXISTS;
  }
  if (code === "23503" || message.includes("foreign key")) {
    return "יש לבחור חתן וכלה מתוך רשימת המועמדים";
  }
  if (code === "42501" || message.includes("permission denied")) {
    return "אין הרשאה לבצע פעולה זו";
  }
  return "אירעה שגיאה. נסה שוב.";
}
