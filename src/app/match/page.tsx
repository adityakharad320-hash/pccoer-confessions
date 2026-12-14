import Link from "next/link";
import { signInWithGoogle } from "@/app/auth/actions";
import { COLLEGE_DOMAIN } from "@/lib/college";
import { getCollegeUser } from "@/lib/supabase/server";
import {
  addPickForm,
  checkMatchForm,
  confirmAdultForm,
  hasBeenPicked,
  listMatches,
  listPicks,
  removeAllForm,
  removePickForm,
  setHintForm,
  stopMatchingForm,
} from "./actions";
import { InviteLink } from "./invite";

// This page depends on who is signed in, so it is built fresh for each visit.
export const instant = false;

const messages: Record<string, string> = {
  ok: "Your pick is saved.",
  removed: "That pick is removed.",
  not_found: "You have no pick for that email.",
  removed_all: "All your picks are removed.",
  stopped: "Your picks and matches are deleted.",
  bad_email: `Use an @${COLLEGE_DOMAIN} email address.`,
  bad_level: "Choose a level.",
  self: "You cannot pick yourself.",
  max_active: "You already have 5 picks. Remove one first.",
  max_today: "You have added 5 picks today. Try again tomorrow.",
  no_match: "No match with that email yet.",
};

const levels = [
  ["coffee", "Coffee"],
  ["know_better", "Know them better"],
  ["crush", "Crush"],
];

const hintExplained = (
  <p>
    Hint: if someone picks you, this page says &quot;Someone has picked
    you&quot;. It never says who, how many, or their branch or year. So the
    person you pick may see it too. The hint is on unless you turn it off, and
    turning it off only hides it from you.
  </p>
);

const button = "border border-foreground px-5 py-3";
const field = "w-full border border-foreground/40 bg-transparent p-3";

function EmailInput() {
  return (
    <label className="w-full">
      Their college email
      <input type="email" name="email" required autoComplete="off"
        placeholder={`name@${COLLEGE_DOMAIN}`} className={field} />
    </label>
  );
}

export default async function MatchPage({ searchParams }: PageProps<"/match">) {
  const { result, level } = await searchParams;
  const user = await getCollegeUser();
  const adult = user?.app_metadata.adult === true;
  const used = adult ? (await listPicks()).length : 0;
  const hintOn = user?.app_metadata.match_hint_off !== true;
  const picked = adult && (await hasBeenPicked());
  const matches = adult ? (await listMatches()).length : 0;
  const matchLevel = levels.find(([value]) => value === level)?.[1];

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start gap-8 px-6 py-12">
      <header>
        <h1 className="text-5xl leading-tight font-medium">Secret Match</h1>
        <p className="mt-3 text-xl italic">
          Who you picked is not shown to them unless you both pick each other.
          A match shows as soon as you both do.
        </p>
      </header>

      {typeof result === "string" && messages[result] && (
        <p role="status" className="border-l-2 border-foreground pl-4 font-medium">
          {messages[result]}
        </p>
      )}

      {result === "matched" && matches > 0 && (
        <p role="status" className="border-l-2 border-accent pl-4 text-2xl font-medium">
          It&apos;s a match! You picked each other.
          {matchLevel && ` Level: ${matchLevel}.`}
        </p>
      )}

      {matches > 0 && (
        <p className="font-medium">
          You have {matches} {matches === 1 ? "match" : "matches"}. To see who,
          check their email below.
        </p>
      )}

      {picked && (
        <p className="border-l-2 border-foreground pl-4 font-medium">
          Someone has picked you
        </p>
      )}

      {!adult && hintExplained}

      {!user ? (
        <form action={signInWithGoogle}>
          <button className={button}>Sign in with Google</button>
        </form>
      ) : !adult ? (
        <form action={confirmAdultForm} className="flex flex-col items-start gap-4">
          <label className="flex gap-3">
            <input type="checkbox" name="adult" required />
            I am 18 or older.
          </label>
          <button className={button}>Continue</button>
        </form>
      ) : (
        <>
          <p className="font-mono text-sm">You have {used} of 5 picks used</p>

          <form action={addPickForm} className="flex w-full flex-col items-start gap-4">
            <EmailInput />
            <fieldset className="space-y-1">
              <legend>Level</legend>
              {levels.map(([value, label]) => (
                <label key={value} className="flex gap-3">
                  <input type="radio" name="level" value={value} required />
                  {label}
                </label>
              ))}
            </fieldset>
            <button className={button}>Save pick</button>
          </form>

          <section className="w-full space-y-4 border-t border-foreground/20 pt-8">
            <h2 className="text-2xl font-medium">Check a match</h2>
            <p>Type the email of someone you picked.</p>
            <form action={checkMatchForm} className="flex flex-col items-start gap-4">
              <EmailInput />
              <button className={button}>Check</button>
            </form>
          </section>

          <section className="w-full space-y-4 border-t border-foreground/20 pt-8">
            <h2 className="text-2xl font-medium">Remove a pick</h2>
            <p>
              Names are never stored, so we cannot list your picks. Type the
              same email again. Removing a pick ends any match with that person
              for good.
            </p>
            <form action={removePickForm} className="flex flex-col items-start gap-4">
              <EmailInput />
              <button className={button}>Remove this pick</button>
            </form>
            <form action={removeAllForm}>
              <button className="underline underline-offset-4">Remove all my picks</button>
            </form>
          </section>

          <section className="w-full space-y-4 border-t border-foreground/20 pt-8">
            <h2 className="text-2xl font-medium">Hint: {hintOn ? "on" : "off"}</h2>
            {hintExplained}
            <form action={setHintForm}>
              <input type="hidden" name="on" value={hintOn ? "no" : "yes"} />
              <button className={button}>Turn hint {hintOn ? "off" : "on"}</button>
            </form>
          </section>

          <section className="w-full space-y-4 border-t border-foreground/20 pt-8">
            <h2 className="text-2xl font-medium">Stop matching for me</h2>
            <form action={stopMatchingForm} className="flex flex-col items-start gap-4">
              <label className="flex gap-3">
                <input type="checkbox" name="sure" required />
                Delete all my picks and my matches.
              </label>
              <button className={button}>Stop matching</button>
            </form>
          </section>
        </>
      )}

      <InviteLink />
      <Link href="/">Back to confessions</Link>
    </main>
  );
}
