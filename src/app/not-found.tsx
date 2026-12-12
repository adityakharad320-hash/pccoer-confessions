import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-6 px-6 py-12">
      <h1 className="text-4xl leading-tight font-medium">Page not found.</h1>
      <Link href="/" className="inline-block">
        Back to confessions
      </Link>
    </main>
  );
}
