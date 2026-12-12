import { signInWithGoogle, signOut } from "@/app/auth/actions";
import { getCollegeUser } from "@/lib/supabase/server";

// This page depends on who is signed in, so it is built fresh for each visit.
export const instant = false;

const errors: Record<string, string> = {
  domain: "Please use your @pccoer.in college account.",
  failed: "Sign-in did not work. Use your @pccoer.in account and try again.",
};

const button =
  "rounded-full bg-foreground px-6 py-3 font-medium text-background";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { error } = await searchParams;
  const user = await getCollegeUser();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-3xl font-semibold">PCCOE&amp;R Confessions</h1>

      {typeof error === "string" && errors[error] && (
        <p role="alert" className="text-red-600">
          {errors[error]}
        </p>
      )}

      {user ? (
        <>
          <p>Signed in as {user.email}</p>
          <form action={signOut}>
            <button className={button}>Sign out</button>
          </form>
        </>
      ) : (
        <form action={signInWithGoogle}>
          <button className={button}>Sign in with Google</button>
        </form>
      )}
    </main>
  );
}
