"use server";

import { revalidatePath } from "next/cache";

import type { ActionState } from "@/features/tasks/types";
import { getSession } from "@/lib/session";

const AUTH_ERROR = "יש להתחבר מחדש כדי לבצע פעולה זו.";
const PROPOSAL_MISSING = "ההצעה לא נמצאה";
const TASK_MISSING = "המשימה לא נמצאה";
const TITLE_REQUIRED = "יש להזין תוכן לבירור או למשימה";
const TITLE_TOO_LONG = "הטקסט ארוך מדי";
const MAX_TITLE_LENGTH = 200;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function createTask(
  proposalId: string,
  title: string,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }
  if (!UUID_PATTERN.test(proposalId)) {
    return { error: PROPOSAL_MISSING };
  }

  const cleanTitle = title.trim();
  if (!cleanTitle) {
    return { error: TITLE_REQUIRED };
  }
  if (cleanTitle.length > MAX_TITLE_LENGTH) {
    return { error: TITLE_TOO_LONG };
  }

  const { data: proposal, error: proposalError } = await supabase
    .from("proposals")
    .select("id")
    .eq("id", proposalId)
    .maybeSingle();

  if (proposalError) {
    console.error("Failed to verify proposal for task:", proposalError.message);
    return { error: mapTaskError(proposalError) };
  }
  if (!proposal) {
    return { error: PROPOSAL_MISSING };
  }

  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    proposal_id: proposalId,
    title: cleanTitle,
    is_completed: false,
  });

  if (error) {
    console.error("Failed to create task:", error.message);
    return { error: mapTaskError(error) };
  }

  revalidatePath("/proposals/" + proposalId);
  return { message: "המשימה נוספה" };
}

export async function toggleTask(
  taskId: string,
  isCompleted: boolean,
  proposalId: string,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }
  if (!UUID_PATTERN.test(taskId) || !UUID_PATTERN.test(proposalId)) {
    return { error: TASK_MISSING };
  }
  if (typeof isCompleted !== "boolean") {
    return { error: "לא ניתן לעדכן את המשימה" };
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({ is_completed: isCompleted })
    .eq("id", taskId)
    .eq("proposal_id", proposalId)
    .select("id");

  if (error) {
    console.error("Failed to update task:", error.message);
    return { error: mapTaskError(error) };
  }
  if (!data?.length) {
    return { error: TASK_MISSING };
  }

  revalidatePath("/proposals/" + proposalId);
  return {};
}

export async function deleteTask(
  taskId: string,
  proposalId: string,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }
  if (!UUID_PATTERN.test(taskId) || !UUID_PATTERN.test(proposalId)) {
    return { error: TASK_MISSING };
  }

  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("proposal_id", proposalId)
    .select("id");

  if (error) {
    console.error("Failed to delete task:", error.message);
    return { error: mapTaskError(error) };
  }
  if (!data?.length) {
    return { error: TASK_MISSING };
  }

  revalidatePath("/proposals/" + proposalId);
  return { message: "המשימה נמחקה" };
}

function mapTaskError(error: { code?: string; message?: string }) {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (code === "PGRST205" || message.includes("could not find the table")) {
    return "טבלת הבירורים עדיין לא קיימת במסד הנתונים";
  }
  if (code === "23503" || message.includes("foreign key")) {
    return PROPOSAL_MISSING;
  }
  if (code === "42501" || message.includes("permission denied")) {
    return "אין הרשאה לבצע פעולה זו";
  }
  if (code === "23514" || message.includes("check constraint")) {
    return TITLE_TOO_LONG;
  }
  return "אירעה שגיאה. נסה שוב.";
}
