"use server";

import { createHmac } from "node:crypto";
import { redirect } from "next/navigation";
import { hasContactDetails } from "@/lib/checks";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCollegeUser } from "@/lib/supabase/server";

export async function submitPost(formData: FormData) {
  const user = await getCollegeUser();
  if (!user) redirect("/?error=failed");

  const body = String(formData.get("body") ?? "").replace(/\r\n/g, "\n").trim();
  if (!body || body.length > 1000) redirect("/?error=length");
  if (hasContactDetails(body)) redirect("/?error=contact");

  const salt = process.env.EMAIL_HASH_SALT;
  if (!salt) throw new Error("EMAIL_HASH_SALT is not set");
  const hash = createHmac("sha256", salt)
    .update(user.email!.toLowerCase())
    .digest("hex");

  const db = createAdminClient();
  const slot = await db.rpc("take_post_slot", { p_hash: hash });
  if (slot.error) redirect("/?error=save");
  if (!slot.data) redirect("/?error=limit");

  // Nothing about the author is saved with the post.
  const { error } = await db.from("posts").insert({ body, status: "pending" });
  if (error) redirect("/?error=save");
  redirect("/?sent=1");
}
