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
    <main className="mx-auto w-full max-w-xl space-y-6 px-6 py-12">
      <h1 className="text-4xl leading-tight font-medium">Moderation</h1>
      {error && <p role="alert" className="border-l-2 border-foreground pl-4 font-medium">Could not load posts.</p>}
      {posts?.length === 0 && <p>Nothing to review.</p>}
      {posts?.map((post) => (
        <article key={post.id} className="border border-foreground/30 p-5">
          <p className="font-mono text-xs">
            {post.status} · {post.created_on}
            {post.status === "pending" && mentionsPerson(post.body) && (
              <span className="ml-2 inline-block border border-foreground px-2 py-0.5 font-medium">
                mentions a person
              </span>
            )}
          </p>
          <p className="mt-3 font-hand text-3xl leading-snug whitespace-pre-wrap break-words">{post.body}</p>
          <form action={moderate} className="mt-5 flex gap-4">
            <input type="hidden" name="id" value={post.id} />
            {post.status === "pending" && (
              <button name="status" value="approved" className="border border-foreground px-5 py-2">Approve</button>
            )}
            <button name="status" value="rejected" className="border border-foreground px-5 py-2">
              {post.status === "pending" ? "Reject" : "Remove"}
            </button>
          </form>
        </article>
      ))}
    </main>
  );
}
