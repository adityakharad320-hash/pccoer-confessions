"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";

export async function moderate(formData: FormData) {
  if (!(await getAdminUser())) redirect("/");

  const id = String(formData.get("id"));
  const status = formData.get("status") === "approved" ? "approved" : "rejected";
  const { error } = await createAdminClient()
    .from("posts")
    .update({ status })
    .eq("id", id);
  if (error) throw new Error("Could not update the post");
  redirect("/admin");
}
