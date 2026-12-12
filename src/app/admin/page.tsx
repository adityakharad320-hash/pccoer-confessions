import { notFound } from "next/navigation";
import { mentionsPerson } from "@/lib/checks";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/server";
import { moderate } from "./actions";

export const instant = false;

export default async function AdminPage() {
  if (!(await getAdminUser())) notFound();

  const { data: posts, error } = await createAdminClient()
    .from("posts")
    .select("id, body, status, created_on")
    .neq("status", "rejected")
    .order("status", { ascending: false })
    .order("created_on", { ascending: false });

  return (
    <main className="mx-auto w-full max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Moderation</h1>
      {error && <p className="text-red-600">Could not load posts.</p>}
      {posts?.length === 0 && <p>Nothing to review.</p>}
      {posts?.map((post) => (
        <article key={post.id} className="rounded-lg border p-4">
          <p className="text-sm opacity-60">
            {post.status} · {post.created_on}
            {post.status === "pending" && mentionsPerson(post.body) && (
              <span className="ml-2 rounded bg-yellow-200 px-2 py-0.5 text-black">
                mentions a person
              </span>
            )}
          </p>
          <p className="whitespace-pre-wrap break-words">{post.body}</p>
          <form action={moderate} className="mt-3 flex gap-4 font-medium">
            <input type="hidden" name="id" value={post.id} />
            {post.status === "pending" && (
              <button name="status" value="approved">Approve</button>
            )}
            <button name="status" value="rejected">
              {post.status === "pending" ? "Reject" : "Remove"}
            </button>
          </form>
        </article>
      ))}
    </main>
  );
}
