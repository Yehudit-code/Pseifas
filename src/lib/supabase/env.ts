function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

/**
 * Supabase clients expect the project origin.
 * A copied REST URL (`/rest/v1`) breaks Auth and session refresh.
 */
export function getSupabaseUrl(): string {
  const raw = requiredEnv("NEXT_PUBLIC_SUPABASE_URL").trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return new URL(withProtocol).origin;
}

export function getSupabaseKey(): string {
  return requiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY").trim();
}
