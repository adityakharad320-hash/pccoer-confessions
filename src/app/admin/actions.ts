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

export async function moderateCompliments(formData: FormData) {
  if (!(await getAdminUser())) redirect("/");

  // Either one button ("approve:<id>") or a bulk button with ticked boxes.
  const single = String(formData.get("single") ?? "");
  const [action, ids] = single
    ? [single.split(":")[0], [single.split(":")[1]]]
    : [String(formData.get("bulk") ?? ""), formData.getAll("id").map(String)];
  if (!["approve", "reject", "keep"].includes(action) || !ids.length) {
    redirect("/admin?tab=compliments");
  }

  const db = createAdminClient();
  if (action !== "reject") {
    // Reviewed: earlier reports stop counting.
    const { error } = await db
      .from("compliment_reports")
      .update({ resolved: true })
      .in("compliment_id", ids);
    if (error) throw new Error("Could not update the reports");
  }
  const change =
    action === "approve" ? { status: "approved", hidden: false }
    : action === "reject" ? { status: "rejected" }
    : { hidden: false };
  const update = db.from("compliments").update(change).in("id", ids);
  // "Keep" must never publish something that is not already approved.
  const { error } = await (action === "keep" ? update.eq("status", "approved") : update);
  if (error) throw new Error("Could not update the compliments");
  redirect("/admin?tab=compliments");
}
