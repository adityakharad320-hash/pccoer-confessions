import { moderateCompliments } from "./actions";
import { loadCompliments } from "./compliments-data";
import { SelectAll } from "./select-all";

type Item = Awaited<ReturnType<typeof loadCompliments>>[number];
type Action = [value: string, label: string];

const button = "border border-foreground px-5 py-2";

// One list with tick boxes, per-item buttons and bulk buttons.
function Queue({ title, items, actions }: { title: string; items: Item[]; actions: Action[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-medium">{title} ({items.length})</h2>
      {!items.length && <p className="italic">Nothing here.</p>}
      {items.length > 0 && (
        <form action={moderateCompliments} className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <SelectAll />
            {actions.map(([value, label]) => (
              <button key={value} name="bulk" value={value} className={button}>
                {label} ticked
              </button>
            ))}
          </div>
          {items.map((item) => (
            <article
              key={item.id}
              className={`border p-5 ${item.checkTone ? "border-2 border-accent bg-tint" : "border-foreground/30"}`}
            >
              <label className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <input type="checkbox" name="id" value={item.id} />
                {item.status} · {item.created_on} · {item.loves} loves
                {item.reports > 0 && <span>· {item.reports} reports</span>}
                {item.hidden && <span>· hidden</span>}
                {item.checkTone && (
                  <span className="border border-accent px-2 py-0.5 font-medium text-accent">
                    check tone
                  </span>
                )}
              </label>
              {item.recipient && <p className="mt-3 font-mono text-sm break-words">to: {item.recipient}</p>}
              <p className="mt-2 font-hand text-3xl leading-snug break-words">{item.body}</p>
              <div className="mt-4 flex gap-4">
                {actions.map(([value, label]) => (
                  <button key={value} name="single" value={`${value}:${item.id}`} className={button}>
                    {label}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </form>
      )}
    </section>
  );
}

export async function Compliments() {
  const items = await loadCompliments().catch(() => null);
  if (!items) {
    return (
      <p role="alert" className="border-l-2 border-foreground pl-4 font-medium">
        Could not load compliments. If this is new, run supabase/compliments.sql
        in Supabase, then reload.
      </p>
    );
  }
  const live = items.filter((i) => i.status === "approved");

  return (
    <div className="space-y-10">
      {/* A plain link: this is a file download, not a page. */}
      <a href="/admin/compliments-csv" download className="inline-block">
        Export CSV
      </a>
      <Queue title="Pending" items={items.filter((i) => i.status === "pending")}
        actions={[["approve", "Approve"], ["reject", "Reject"]]} />
      <Queue title="Reported" items={live.filter((i) => i.reports > 0 || i.hidden)}
        actions={[["keep", "Keep"], ["reject", "Remove"]]} />
      <Queue title="On the wall" items={live.filter((i) => !i.reports && !i.hidden)}
        actions={[["reject", "Remove"]]} />
    </div>
  );
}
