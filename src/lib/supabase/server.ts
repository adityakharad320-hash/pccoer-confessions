import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isCollegeEmail } from "@/lib/college";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Pages cannot write cookies; src/proxy.ts refreshes them instead.
          }
        },
      },
    },
  );
}

// Use this everywhere the app needs to know who is signed in.
// It returns null unless the user has a verified college address.
export async function getCollegeUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email_confirmed_at || !isCollegeEmail(user.email)) return null;
  return user;
}

export function isAdminEmail(email: string | null | undefined) {
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  return !!admin && email?.toLowerCase() === admin;
}

export async function getAdminUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email_confirmed_at || !isAdminEmail(user.email)) return null;
  return user;
}
