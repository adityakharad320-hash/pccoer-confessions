import "server-only";
import { createClient } from "@supabase/supabase-js";

// Uses the secret key, which skips all database rules.
// Only call it after checking who the user is.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false } },
  );
}
