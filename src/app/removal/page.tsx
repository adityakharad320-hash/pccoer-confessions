import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/contact";

export default function RemovalPage() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-6 py-12">
      <h1 className="text-4xl leading-tight font-medium">How to remove a post</h1>
      <p>
        Write to <span className="break-all font-medium">{CONTACT_EMAIL}</span>{" "}
        with the text of the post and the date shown under it.
      </p>
      <p>I reply within 48 hours. Removal is free and needs no reason.</p>
      <p>
        A removed post disappears from the wall. A hidden copy stays in the
        database.
      </p>
      <Link href="/" className="inline-block">
        Back to confessions
      </Link>
    </main>
  );
}
