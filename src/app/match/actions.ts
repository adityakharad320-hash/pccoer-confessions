"use server";

// Secret Match server functions. Each one works out who is asking from the
// sign-in cookie; none of them accepts "who I am" from the browser.

import { redirect } from "next/navigation";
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
  // "locked" means they already matched. Saying so would give the result away
  // here; addPickForm then shows the match.
  if (data === "locked") return "ok";
  return data as "ok" | "self" | "max_active" | "max_today";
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

// My match with this person, if we have picked each other. It only ever
// looks at the signed-in student's own picks.
export async function findMatch(targetEmail: string) {
  const user = await getAdultPicker();
  const { pair } = pairHashes(
    personHash(user.email!),
    personHash(String(targetEmail)),
  );
  return (await listMatches()).find((match) => match.pick_id === pair);
}

// The student types the email again, as only hashes are stored.
export async function removePickByEmail(targetEmail: string) {
  const target = normaliseEmail(String(targetEmail));
  if (!isCollegeEmail(target)) return "bad_email";
  const user = await getAdultPicker();
  const { pair } = pairHashes(personHash(user.email!), personHash(target));
  return (await removePick(pair)) ? "removed" : "not_found";
}

export async function removeAllPicks() {
  for (const pick of await listPicks()) await removePick(pick.id);
}

// Only yes or no. Never who, how many, or anything about them.
export async function hasBeenPicked() {
  const user = await getAdultPicker();
  if (user.app_metadata.match_hint_off === true) return false;
  const { data, error } = await createAdminClient()
    .from("picks")
    .select("level")
    .eq("target_hash", personHash(user.email!))
    .limit(1);
  if (error) throw new Error("Could not load the hint");
  return data.length > 0;
}

export async function setHint(on: boolean) {
  const user = await getAdultPicker();
  const { error } = await createAdminClient().auth.admin.updateUserById(
    user.id,
    { app_metadata: { match_hint_off: !on } },
  );
  if (error) throw new Error("Could not save");
}

// Deletes my picks and every match made from them.
export async function stopMatching() {
  const user = await getAdultPicker();
  const db = createAdminClient();
  const picker = personHash(user.email!);
  const mine = await db
    .from("picks")
    .select("pair_hash, reverse_hash")
    .eq("picker_hash", picker);
  if (mine.error) throw new Error("Could not stop matching");

  // Same value as the pair_id function in supabase/secret-match.sql.
  const ids = mine.data.map((p) =>
    [p.pair_hash, p.reverse_hash].sort().join(":"),
  );
  const deleteMatches = async () => {
    if (!ids.length) return;
    const { error } = await db.from("matches").delete().in("pair_id", ids);
    if (error) throw new Error("Could not stop matching");
  };
  // Matches go first, so a failure can be retried. They are deleted again
  // afterwards in case one was made in between.
  await deleteMatches();
  const { error } = await db.from("picks").delete().eq("picker_hash", picker);
  if (error) throw new Error("Could not stop matching");
  await deleteMatches();
}

// The forms on /match. Only a short code goes in the address, never an email.
export async function confirmAdultForm(formData: FormData) {
  if (formData.get("adult") === "on") await confirmAdult();
  redirect("/match");
}

export async function setHintForm(formData: FormData) {
  await setHint(formData.get("on") === "yes");
  redirect("/match");
}

export async function addPickForm(formData: FormData) {
  const result = await addPick(
    String(formData.get("email") ?? ""),
    String(formData.get("level") ?? ""),
  );
  // A match is shown the moment both people have picked each other.
  if (result === "ok") {
    const match = await findMatch(String(formData.get("email") ?? ""));
    if (match) redirect(`/match?result=matched&level=${match.level}`);
  }
  redirect(`/match?result=${result}`);
}

export async function checkMatchForm(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  if (!isCollegeEmail(normaliseEmail(email))) redirect("/match?result=bad_email");
  const match = await findMatch(email);
  redirect(
    match
      ? `/match?result=matched&level=${match.level}`
      : "/match?result=no_match",
  );
}

export async function removePickForm(formData: FormData) {
  const result = await removePickByEmail(String(formData.get("email") ?? ""));
  redirect(`/match?result=${result}`);
}

export async function removeAllForm() {
  await removeAllPicks();
  redirect("/match?result=removed_all");
}

export async function stopMatchingForm(formData: FormData) {
  if (formData.get("sure") !== "on") redirect("/match");
  await stopMatching();
  redirect("/match?result=stopped");
}

// Admin: totals only, never rows.
export async function getMatchCounts() {
  if (!(await getAdminUser())) throw new Error("Not allowed");
  const { data, error } = await createAdminClient().rpc("match_counts");
  if (error) throw new Error("Could not load the counts");
  return data as Record<string, number>;
}
