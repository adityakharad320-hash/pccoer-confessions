import Link from "next/link";
import { signInWithGoogle, signOut } from "@/app/auth/actions";
import { submitPost } from "@/app/actions";
import { createClient, getAdminUser, getCollegeUser } from "@/lib/supabase/server";

// This page depends on who is signed in, so it is built fresh for each visit.
export const instant = false;

const errors: Record<string, string> = {
  domain: "Please use your @pccoer.in college account.",
  failed: "Sign-in did not work. Use your @pccoer.in account and try again.",
  length: "Write between 1 and 1000 characters.",
  contact: "Remove phone numbers, email addresses, social media handles and links.",
  limit: "You have reached the limit of 3 posts today.",
  save: "Your post could not be saved. Please try later.",
};

const button =
  "rounded-full bg-foreground px-6 py-3 font-medium text-background";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { error, sent } = await searchParams;
  const user = await getCollegeUser();
  const admin = await getAdminUser();
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("posts")
    .select("id, body, created_on")
    .eq("status", "approved")
    .order("created_on", { ascending: false })
    .limit(100);

  return (
    <main className="flex flex-1 flex-col items-center gap-6 p-8 text-center">
      <h1 className="text-3xl font-semibold">PCCOE&amp;R Confessions</h1>
      <Link href="/rules" className="underline">
        Rules
      </Link>

      {typeof error === "string" && errors[error] && (
        <p role="alert" className="text-red-600">
          {errors[error]}
        </p>
      )}

      {sent && <p role="status">Sent. It will appear after approval.</p>}

      {user || admin ? (
        <>
          <p>Signed in as {(user ?? admin)!.email}</p>
          {admin && <a href="/admin" className="underline">Moderate posts</a>}
          {user && (
            <form action={submitPost} className="flex w-full max-w-xl flex-col items-center gap-3">
              <textarea name="body" required maxLength={1000} rows={4}
                aria-label="Your confession" placeholder="Write your confession"
                className="w-full rounded-lg border p-3" />
              <button className={button}>Post anonymously</button>
            </form>
          )}
          <form action={signOut}>
            <button className={button}>Sign out</button>
          </form>
        </>
      ) : (
        <form action={signInWithGoogle}>
          <button className={button}>Sign in with Google</button>
        </form>
      )}

      <section className="w-full max-w-xl space-y-3 text-left">
        {posts?.length ? (
          posts.map((post) => (
            <article key={post.id} className="rounded-lg border p-4">
              <p className="whitespace-pre-wrap break-words">{post.body}</p>
              <p className="mt-2 text-sm opacity-60">{post.created_on}</p>
            </article>
          ))
        ) : (
          <p className="text-center opacity-60">No confessions yet.</p>
        )}
      </section>
    </main>
  );
}
