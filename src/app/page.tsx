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

const button = "border border-foreground px-5 py-3";

// A small tilt between -1.5 and 1.5 degrees. It comes from the post's id,
// so each slip keeps the same angle on every visit.
const tilt = (id: string) => (parseInt(id.slice(0, 6), 16) % 31) / 10 - 1.5;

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
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start gap-8 px-6 py-12">
      <header>
        <h1 className="text-5xl leading-tight font-medium">Say it here.</h1>
        <p className="mt-1 text-xl italic">Anonymous. Reviewed before it appears.</p>
      </header>
      <Link href="/compliments">Compliments</Link>
      <Link href="/rules">Rules</Link>
      {user && <Link href="/match">Secret Match</Link>}

      {typeof error === "string" && errors[error] && (
        <p role="alert" className="border-l-2 border-foreground pl-4 font-medium">
          {errors[error]}
        </p>
      )}

      {sent && <p role="status">Sent. It will appear after approval.</p>}

      {user || admin ? (
        <>
          <p className="font-mono text-sm break-all">Signed in as {(user ?? admin)!.email}</p>
          {admin && <a href="/admin">Moderate posts</a>}
          {user && (
            <form action={submitPost} className="flex w-full flex-col items-start gap-4">
              <textarea name="body" required maxLength={1000} rows={4}
                aria-label="Your confession" placeholder="Write your confession"
                className="w-full border border-foreground/40 bg-transparent p-4 font-hand text-2xl" />
              <button className={button}>Post anonymously</button>
            </form>
          )}
          <form action={signOut}>
            <button className="underline underline-offset-4">Sign out</button>
          </form>
        </>
      ) : (
        <form action={signInWithGoogle}>
          <button className={button}>Sign in with Google</button>
        </form>
      )}

      <section className="mt-6 w-full space-y-10">
        {posts?.length ? (
          posts.map((post) => (
            <article
              key={post.id}
              style={{ rotate: `${tilt(post.id)}deg` }}
              className="border border-foreground/30 px-6 pt-5 pb-4"
            >
              <p className="font-hand text-3xl leading-snug whitespace-pre-wrap break-words">{post.body}</p>
              <div className="mt-6 flex items-end justify-between gap-4">
                <p className="font-mono text-xs">{post.created_on}</p>
                <span className="flex size-18 shrink-0 -rotate-12 items-center justify-center rounded-full border-2 border-accent font-mono text-[0.625rem] font-medium tracking-wider text-accent uppercase">
                  approved
                </span>
              </div>
            </article>
          ))
        ) : (
          <p className="italic">No confessions yet.</p>
        )}
      </section>
    </main>
  );
}
