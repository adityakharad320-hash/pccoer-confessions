"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { hasComplimentContactDetails } from "@/lib/checks";
import { complimentHash } from "@/lib/compliment-hash";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCollegeUser } from "@/lib/supabase/server";

async function requireUser() {
  const user = await getCollegeUser();
  if (!user) redirect("/compliments?error=signin");
  return user;
}

const clean = (value: FormDataEntryValue | null) =>
  String(value ?? "").replace(/\s+/g, " ").trim();

export async function submitCompliment(formData: FormData) {
  const user = await requireUser();

  const body = clean(formData.get("body"));
  const recipient = clean(formData.get("to"));
  if (!body || body.length > 200 || recipient.length > 60) {
    redirect("/compliments?error=length");
  }
  if (hasComplimentContactDetails(body) || hasComplimentContactDetails(recipient)) {
    redirect("/compliments?error=contact");
  }

  const db = createAdminClient();
  const slot = await db.rpc("take_compliment_slot", {
    p_hash: complimentHash("limit", user.email!),
  });
  if (slot.error) redirect("/compliments?error=save");
  if (!slot.data) redirect("/compliments?error=limit");

  // Nothing about the author is saved with the compliment.
  const { error } = await db
    .from("compliments")
    .insert({ body, recipient: recipient || null, status: "pending" });
  if (error) redirect("/compliments?error=save");
  redirect("/compliments?sent=1");
}

async function react(fn: "love_compliment" | "report_compliment", formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const { error } = await createAdminClient().rpc(fn, {
    p_id: id,
    p_hash: complimentHash(`${fn}:${id}`, user.email!),
  });
  if (error) redirect("/compliments?error=action");
  // Redraws the wall where the reader is, without jumping to the top.
  refresh();
}

export async function loveCompliment(formData: FormData) {
  await react("love_compliment", formData);
}

export async function reportCompliment(formData: FormData) {
  await react("report_compliment", formData);
}
