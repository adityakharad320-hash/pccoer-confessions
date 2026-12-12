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
      </ul>
      <Link href="/" className="inline-block">
        Back to confessions
      </Link>
    </main>
  );
}
