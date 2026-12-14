import Link from "next/link";
import { signInWithGoogle } from "@/app/auth/actions";
import { complimentHash } from "@/lib/compliment-hash";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getCollegeUser } from "@/lib/supabase/server";
import { loveCompliment, reportCompliment, submitCompliment } from "./actions";

// This page depends on who is signed in, so it is built fresh for each visit.
export const instant = false;

const errors: Record<string, string> = {
  signin: "Sign in with your @pccoer.in college account first.",
  length: "Write up to 200 characters, and up to 60 in “to”.",
  contact: "Remove phone numbers, email addresses, @ names, social media handles and links.",
  limit: "You have reached the limit of 2 compliments today.",
  save: "Your compliment could not be saved. Please try later.",
  action: "That did not work. Please try later.",
};

const PAGE = 20;
const button = "border border-foreground px-5 py-3";
const field = "w-full border border-foreground/40 bg-transparent p-4 font-hand text-2xl";
const small = "underline underline-offset-4 disabled:cursor-default disabled:no-underline";

// Same small tilt as the confession wall.
const tilt = (id: string) => (parseInt(id.slice(0, 6), 16) % 31) / 10 - 1.5;

// Which of these compliments has this reader already loved or reported?
async function alreadyDone(
  table: "compliment_loves" | "compliment_reports",
  purpose: "love_compliment" | "report_compliment",
  ids: string[],
  email: string,
) {
  const mine = new Map(ids.map((id) => [complimentHash(`${purpose}:${id}`, email), id]));
  const { data } = await createAdminClient()
    .from(table)
    .select("person_hash")
    .in("compliment_id", ids)
    .in("person_hash", [...mine.keys()]);
  return new Set(data?.map((row) => mine.get(row.person_hash)));
}

export default async function ComplimentsPage({ searchParams }: PageProps<"/compliments">) {
  const { error, sent, show } = await searchParams;
  // Supabase returns at most 1000 rows at once.
  const limit = Math.min(Math.max(Math.floor(Number(show)) || PAGE, PAGE), 1000);

  const user = await getCollegeUser();
  const supabase = await createClient();
  // One extra row tells us whether there is more to load.
  const { data, error: loadError } = await supabase
    .from("compliments")
    .select("id, body, recipient, loves, created_on")
    .eq("status", "approved")
    .eq("hidden", false)
    .order("seq", { ascending: false })
    .range(0, limit);
  const compliments = data?.slice(0, limit) ?? [];

  // Ids are looked up in groups of 100 to keep each request short.
  const loved = new Set<string | undefined>();
  const reported = new Set<string | undefined>();
  if (user) {
    for (let i = 0; i < compliments.length; i += 100) {
      const ids = compliments.slice(i, i + 100).map((c) => c.id);
      (await alreadyDone("compliment_loves", "love_compliment", ids, user.email!))
        .forEach((id) => loved.add(id));
      (await alreadyDone("compliment_reports", "report_compliment", ids, user.email!))
        .forEach((id) => reported.add(id));
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start gap-8 px-6 py-12">
      <header>
        <h1 className="text-5xl leading-tight font-medium">Compliments</h1>
        <p className="mt-1 text-xl italic">Kind words. Reviewed before they appear.</p>
      </header>
      <Link href="/">Confessions</Link>

      {typeof error === "string" && errors[error] && (
        <p role="alert" className="border-l-2 border-foreground pl-4 font-medium">
          {errors[error]}
        </p>
      )}
      {sent && <p role="status">Sent. It will appear after approval.</p>}

      {user ? (
        <form action={submitCompliment} className="flex w-full flex-col items-start gap-4">
          <h2 className="text-2xl font-medium">Write a compliment</h2>
          <input name="to" maxLength={60} autoComplete="off" aria-label="To (optional)"
            placeholder="to: a name, club, class or place (optional)" className={field} />
          <textarea name="body" required maxLength={200} rows={3}
            aria-label="Your compliment" placeholder="Say something kind (200 characters)"
            className={field} />
          <button className={button}>Send kind words</button>
        </form>
      ) : (
        <form action={signInWithGoogle}>
          <button className={button}>Sign in with Google to write one</button>
        </form>
      )}

      <section className="mt-6 w-full space-y-10">
        {loadError && <p role="alert">Could not load compliments.</p>}
        {!loadError && !compliments.length && <p className="italic">No compliments yet.</p>}
        {compliments.map((item) => (
          <article
            key={item.id}
            style={{ rotate: `${tilt(item.id)}deg` }}
            className="border border-foreground/30 bg-tint px-6 pt-5 pb-4"
          >
            {item.recipient && (
              <p className="font-mono text-sm break-words">to: {item.recipient}</p>
            )}
            <p className="mt-2 font-hand text-3xl leading-snug break-words">{item.body}</p>
            <div className="mt-6 flex items-end justify-between gap-4">
              <p className="font-mono text-xs">{item.created_on}</p>
              <span className="flex size-18 shrink-0 -rotate-12 items-center justify-center rounded-full border-2 border-accent text-center font-mono text-[0.625rem] font-medium tracking-wider text-accent uppercase">
                kind words
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-4 font-mono text-sm">
              {user ? (
                <>
                  <form action={loveCompliment}>
                    <input type="hidden" name="id" value={item.id} />
                    <button disabled={loved.has(item.id)} className={small}>
                      {loved.has(item.id) ? "loved" : "love this"} · {item.loves}
                    </button>
                  </form>
                  <form action={reportCompliment}>
                    <input type="hidden" name="id" value={item.id} />
                    <button disabled={reported.has(item.id)} className={`${small} text-xs`}>
                      {reported.has(item.id) ? "reported" : "report"}
                    </button>
                  </form>
                </>
              ) : (
                <p>loves · {item.loves}</p>
              )}
            </div>
          </article>
        ))}
      </section>

      {data && data.length > limit && limit < 1000 && (
        <Link href={`/compliments?show=${limit + PAGE}`} scroll={false} replace className={button}>
          Load more
        </Link>
      )}
    </main>
  );
}
