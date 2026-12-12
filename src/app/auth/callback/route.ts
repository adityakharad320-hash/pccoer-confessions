import { NextResponse, type NextRequest } from "next/server";
import { isCollegeEmail } from "@/lib/college";
import { createClient, isAdminEmail } from "@/lib/supabase/server";

// Google sends the user back here after they choose an account.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const home = new URL("/", request.url);

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const email = data.user.email;
      if (isCollegeEmail(email) || isAdminEmail(email)) return NextResponse.redirect(home);
      await supabase.auth.signOut();
      home.searchParams.set("error", "domain");
      return NextResponse.redirect(home);
    }
  }

  home.searchParams.set("error", "failed");
  return NextResponse.redirect(home);
}
