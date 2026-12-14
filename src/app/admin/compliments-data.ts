import "server-only";
import { needsToneCheck } from "@/lib/checks";
import { createAdminClient } from "@/lib/supabase/admin";

// Every compliment with its number of unreviewed reports.
// Only call this after checking that the reader is the admin.
export async function loadCompliments() {
  const db = createAdminClient();
  // Supabase returns at most 1000 rows at once, so read in pages.
  async function all<T>(
    page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  ) {
    const rows: T[] = [];
    for (;;) {
      const { data, error } = await page(rows.length, rows.length + 999);
      if (error || !data) throw new Error("Could not load compliments");
      if (!data.length) return rows;
      rows.push(...data);
    }
  }

  const items = await all((from, to) =>
    db.from("compliments")
      .select("id, body, recipient, status, hidden, loves, created_on")
      .order("seq", { ascending: false })
      .range(from, to),
  );
  const reports = await all((from, to) =>
    db.from("compliment_reports")
      .select("compliment_id")
      .eq("resolved", false)
      .order("compliment_id")
      .order("person_hash")
      .range(from, to),
  );

  const counts = new Map<string, number>();
  for (const r of reports) {
    counts.set(r.compliment_id, (counts.get(r.compliment_id) ?? 0) + 1);
  }
  return items.map((item) => ({
    ...item,
    reports: counts.get(item.id) ?? 0,
    checkTone: needsToneCheck(`${item.recipient ?? ""} ${item.body}`),
  }));
}
