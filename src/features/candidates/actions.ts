"use server";

import { revalidatePath } from "next/cache";

import { isCandidateGender } from "@/features/candidates/labels";
import type { ActionState } from "@/features/candidates/types";
import { getSession } from "@/lib/session";
import { birthYearFromAge } from "@/lib/utils";
import type { CandidateGender } from "@/types/database.types";

const AUTH_ERROR = "יש להתחבר מחדש כדי לבצע פעולה זו.";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function createCandidate(
  _previous: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }

  const fullName = readText(formData, "full_name");
  const genderValue = readText(formData, "gender");
  const age = parseAge(readText(formData, "age"));
  const sector = emptyToNull(readText(formData, "sector"));
  const institution = emptyToNull(readText(formData, "institution"));
  const occupation = emptyToNull(readText(formData, "occupation"));
  const notes = emptyToNull(readText(formData, "notes"));
  const tags = parseTags(readText(formData, "tags"));

  if (!fullName) {
    return { error: "יש להזין שם מלא" };
  }
  if (fullName.length > 120) {
    return { error: "השם ארוך מדי" };
  }
  if (!isCandidateGender(genderValue)) {
    return { error: "יש לבחור מגדר" };
  }
  if (age === null) {
    return { error: "יש להזין גיל בין 1 ל-120" };
  }
  if (notes && notes.length > 4000) {
    return { error: "ההערות ארוכות מדי" };
  }
  if ("error" in tags) {
    return { error: tags.error };
  }

  const { error } = await supabase.from("candidates").insert({
    user_id: user.id,
    full_name: fullName,
    gender: genderValue satisfies CandidateGender,
    birth_year: birthYearFromAge(age),
    sector,
    institution,
    occupation,
    tags: tags.values,
    notes,
  });

  if (error) {
    console.error("Failed to create candidate:", error.message);
    return { error: mapCandidateError(error) };
  }

  revalidatePath("/candidates");
  revalidatePath("/dashboard");
  return { message: "המועמד/ת נוסף/ה" };
}

export async function deleteCandidate(
  _previous: ActionState | null,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await getSession();
  if (!user) {
    return { error: AUTH_ERROR };
  }

  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) {
    return { error: "המועמד/ת לא נמצא/ה" };
  }

  const { data, error } = await supabase
    .from("candidates")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("Failed to delete candidate:", error.message);
    return { error: mapCandidateError(error) };
  }

  if (!data?.length) {
    return { error: "המועמד/ת לא נמצא/ה" };
  }

  revalidatePath("/candidates");
  revalidatePath("/dashboard");
  return { message: "המועמד/ת נמחק/ה" };
}

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function emptyToNull(value: string) {
  return value.length > 0 ? value : null;
}

function parseAge(value: string) {
  if (!/^\d{1,3}$/.test(value)) {
    return null;
  }
  const age = Number(value);
  if (age < 1 || age > 120) {
    return null;
  }
  return age;
}

function parseTags(value: string): { values: string[] } | { error: string } {
  const tags = value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag, index, all) => all.indexOf(tag) === index);

  if (tags.length > 12) {
    return { error: "אפשר להוסיף עד 12 תגיות" };
  }
  if (tags.some((tag) => tag.length > 30)) {
    return { error: "תגית יכולה להכיל עד 30 תווים" };
  }
  return { values: tags };
}

function mapCandidateError(error: { code?: string; message?: string }) {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (code === "23503" || message.includes("foreign key")) {
    return "לא ניתן למחוק מועמד/ת שמופיע/ה בהצעה";
  }
  if (code === "42501" || message.includes("permission denied")) {
    return "אין הרשאה לבצע פעולה זו";
  }
  if (code === "23502") {
    return "חסרים שדות חובה";
  }
  return "אירעה שגיאה. נסה שוב.";
}
