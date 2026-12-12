"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { COLLEGE_DOMAIN } from "@/lib/college";
import { createClient } from "@/lib/supabase/server";

export async function signInWithGoogle() {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
      // "hd" only suggests the college account; the real check is on the server.
      queryParams: { hd: COLLEGE_DOMAIN, prompt: "select_account" },
    },
  });

  if (error || !data.url) redirect("/?error=failed");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
