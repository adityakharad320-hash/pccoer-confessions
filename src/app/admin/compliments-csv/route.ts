import { getAdminUser } from "@/lib/supabase/server";
import { loadCompliments } from "../compliments-data";

// Spreadsheet programs run cells that start with these as formulas.
const cell = (value: unknown) => {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export async function GET() {
  if (!(await getAdminUser())) return new Response("Not found", { status: 404 });

  const rows = (await loadCompliments()).map((i) => [
    i.id, i.created_on, i.status, i.hidden ? "yes" : "no", i.recipient, i.body,
    i.loves, i.reports, i.checkTone ? "check tone" : "",
  ]);
  const header = ["id", "date", "status", "hidden", "to", "compliment",
    "loves", "open reports", "tone"];
  // The first character helps Excel read non-English letters.
  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="compliments.csv"',
      "Cache-Control": "no-store",
    },
  });
}
