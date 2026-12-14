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
      <p>
        You pick a college email and a level. A salted hash is a scrambled code
        made with a secret key; it cannot be read back as an email.
      </p>
      <h3 className="text-xl font-medium">Stored</h3>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          For each pick: salted hashes of you, of the person you picked and of
          the two of you as a pair (one in each direction), the level and the
          time. This applies even if that person has never used the site.
        </li>
        <li>
          For each match: the two pair hashes joined, the level, its status and
          the week. Also a daily count of your new picks, and notes on your
          account that you said you are 18 or older and whether you turned the
          hint off.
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
      <h3 className="text-xl font-medium">Not stored</h3>
      <p>
        No email, name, branch or year of you or the person you picked is saved
        with a pick or a match.
      </p>
      <h3 className="text-xl font-medium">What the admin can see</h3>
      <p>
        The admin cannot see picks on the site: no page shows them. The limit:
        whoever holds both the database and the secret key, which includes the
        person who runs this site, could work out who picked whom by testing
        college emails against the hashes.
      </p>
      <h3 className="text-xl font-medium">The hint</h3>
      <p>
        If someone has picked you, the Secret Match page says &quot;Someone has
        picked you&quot;, without who, how many, branch or year. It is on by
        default, so the person you pick may see it before any match. You can
        turn it off on that page; this only hides it from you.
      </p>

      <h2 className="pt-4 text-2xl font-medium">Compliments</h2>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          Stored with a compliment: its text, the &quot;to:&quot; words if you
          wrote any, its date, whether it was approved, and how many loves it
          has. Nothing about who wrote it.
        </li>
        <li>
          People named in a compliment are never notified, emailed or messaged,
          and are never stored as accounts or links. The name is only text.
        </li>
        <li>
          To limit you to 2 compliments a day, a salted hash of your email is
          kept with a count. It is not attached to any compliment, and old days
          are deleted the next time someone writes on a later day.
        </li>
        <li>
          When you press &quot;love this&quot; or &quot;report&quot;, a salted
          hash is kept with that compliment so it counts only once. It is
          different for every compliment.
        </li>
        <li>
          The limit: whoever holds both the database and the secret key, which
          includes the person who runs this site, could test college emails to
          work out who loved or reported a compliment.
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
