"use server";

// Secret Match server functions. Each one works out who is asking from the
// sign-in cookie; none of them accepts "who I am" from the browser.

import { isCollegeEmail } from "@/lib/college";
import { normaliseEmail, pairHashes, personHash } from "@/lib/match-hash";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminUser, getCollegeUser } from "@/lib/supabase/server";

const LEVELS = ["coffee", "know_better", "crush"];

async function getPicker() {
  const user = await getCollegeUser();
  if (!user) throw new Error("Sign in with your college account");
  return user;
}

// app_metadata can only be changed with the secret key.
async function getAdultPicker() {
  const user = await getPicker();
  if (user.app_metadata.adult !== true) throw new Error("Confirm you are 18+");
  return user;
}

// The student's own statement. It is not proof of age.
export async function confirmAdult() {
  const user = await getPicker();
  const { error } = await createAdminClient().auth.admin.updateUserById(
    user.id,
    { app_metadata: { adult: true } },
  );
  if (error) throw new Error("Could not save");
}

export async function addPick(targetEmail: string, level: string) {
  const user = await getAdultPicker();
  if (!LEVELS.includes(level)) return "bad_level";

  const target = normaliseEmail(String(targetEmail));
  if (!isCollegeEmail(target)) return "bad_email";
  if (target === normaliseEmail(user.email!)) return "self";

  const picker = personHash(user.email!);
  const targetHash = personHash(target);
  const { pair, reverse } = pairHashes(picker, targetHash);
  const { data, error } = await createAdminClient().rpc("add_pick", {
    p_picker: picker,
    p_target: targetHash,
    p_pair: pair,
    p_reverse: reverse,
    p_level: level,
  });
  if (error) throw new Error("Could not save the pick");
  return data as "ok" | "self" | "locked" | "max_active" | "max_today";
}

export async function removePick(pickId: string) {
  const user = await getAdultPicker();
  const { data, error } = await createAdminClient().rpc("remove_pick", {
    p_picker: personHash(user.email!),
    p_pair: String(pickId),
  });
  if (error) throw new Error("Could not remove the pick");
  return data === true;
}

export async function listPicks() {
  const user = await getAdultPicker();
  const { data, error } = await createAdminClient()
    .from("picks")
    .select("id:pair_hash, level, created_at")
    .eq("picker_hash", personHash(user.email!))
    .order("created_at");
  if (error) throw new Error("Could not load your picks");
  return data;
}

export async function listMatches() {
  const user = await getAdultPicker();
  const { data, error } = await createAdminClient().rpc("my_matches", {
    p_picker: personHash(user.email!),
  });
  if (error) throw new Error("Could not load your matches");
  return data as {
    pick_id: string;
    level: string;
    status: string;
    week: string;
  }[];
}

// Admin: totals only, never rows.
export async function getMatchCounts() {
  if (!(await getAdminUser())) throw new Error("Not allowed");
  const { data, error } = await createAdminClient().rpc("match_counts");
  if (error) throw new Error("Could not load the counts");
  return data as Record<string, number>;
}
