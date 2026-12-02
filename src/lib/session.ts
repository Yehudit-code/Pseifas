import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function getSession() {
  // Auth checks token expiry with Date.now(). Cache Components rejects that
  // during prerender, so wait for a real request before touching the session.
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return { supabase, user: null };
  }

  return { supabase, user: data.user };
}
