import Link from "next/link";

export default function RulesPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-6 py-12">
      <h1 className="text-4xl leading-tight font-medium">Rules</h1>
      <ul className="list-disc space-y-3 pl-5">
        <li>You must be 18 or older.</li>
        <li>No bullying and no hate.</li>
        <li>Naming people is allowed only in positive or neutral ways.</li>
        <li>
          Any post that targets, accuses or embarrasses a named person will be
          rejected.
        </li>
        <li>
          No phone numbers or personal details, including email addresses,
          social media handles and links.
        </li>
        <li>Every post is reviewed before it appears.</li>
        <li>
          Compliments must be kind and sincere. Anything backhanded, or about
          looks or bodies, is rejected.
        </li>
      </ul>

      <h2 className="pt-4 text-2xl font-medium">Secret Match</h2>
      <ul className="list-disc space-y-3 pl-5">
        <li>
          You can pick up to 5 college email addresses, with a level for each.
        </li>
        <li>
          Who you picked is not shown to them unless you both pick each other.
        </li>
        <li>
          If someone has picked you, the page can say so, without who, how many,
          branch or year. This hint is on by default and you can turn it off.
        </li>
        <li>
          Stored: salted hashes (scrambled codes) of the people and the pair,
          the level and dates. Not stored: emails or names with a pick.
        </li>
        <li>
          The admin cannot see picks on the site. The{" "}
          <Link href="/privacy">Privacy page</Link> explains the limit of this.
        </li>
      </ul>
      <Link href="/" className="inline-block">
        Back to confessions
      </Link>
    </main>
  );
}
