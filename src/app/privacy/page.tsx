import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/contact";

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-6 py-12">
      <h1 className="text-4xl leading-tight font-medium">Privacy</h1>

      <h2 className="pt-4 text-2xl font-medium">What is stored</h2>
      <ul className="list-disc space-y-3 pl-5">
        <li>The post text, its date, and whether it was approved or rejected.</li>
        <li>
          A salted hash of your email with a count, to limit you to 3 posts a
          day. It is not attached to any post, and old days are deleted the next
          time someone posts on a later day.
        </li>
        <li>
          Your sign-in account: your email address and the basic profile Google
          shares, such as your name and picture. A cookie keeps you signed in.
        </li>
        <li>
          The services that run this site (Vercel, Supabase and Google) keep
          their own technical logs, such as IP address and time.
        </li>
      </ul>

      <h2 className="pt-4 text-2xl font-medium">What is not stored</h2>
      <p>
        The site saves no link between a post and your email or name. Anything
        you write inside a post is stored as written.
      </p>

      <h2 className="pt-4 text-2xl font-medium">What the admin sees</h2>
      <p>
        The admin reads every post before it appears. The admin page shows the
        post text, not who wrote it.
      </p>

      <h2 className="pt-4 text-2xl font-medium">Secret Match</h2>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          For each pick: a scrambled code (a keyed hash) made from your email
          and one made from theirs, the level and the time. The emails
          themselves are not saved with the pick. This applies even if the
          person you pick has never used the site.
        </li>
        <li>
          For each match: a code made from the two picks, the level, its status
          and the week. Also a daily count of your new picks, and a note on your
          account that you said you are 18 or older.
        </li>
        <li>
          The admin is not shown who picked whom. However, anyone who holds both
          the database and the secret key behind the codes could work it out.
        </li>
        <li>
          Removing a pick deletes it. If it had matched, the match stays stored
          as declined.
        </li>
        <li>
          &quot;Stop matching for me&quot; deletes your picks and their matches.
          Declined matches from picks you removed earlier stay.
        </li>
      </ul>

      <h2 className="pt-4 text-2xl font-medium">Deleting your account</h2>
      <p>
        Write to <span className="break-all font-medium">{CONTACT_EMAIL}</span>{" "}
        from your college address and ask for your account to be deleted. Your
        posts cannot be found from your account, so to remove one see{" "}
        <Link href="/removal">
          how to remove a post
        </Link>
        . Deleting your account does not remove Secret Match picks, so press
        &quot;Stop matching&quot; on the <Link href="/match">Secret Match page</Link>{" "}
        first.
      </p>

      <Link href="/" className="inline-block">
        Back to confessions
      </Link>
    </main>
  );
}
