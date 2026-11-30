import { inr, when } from "../services/format";

export function Recent({ items }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold">Recent entries</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-ink/70">No entries yet. Tap the mic or type one above.</p>
      ) : (
        <ul className="margin-line mt-3 rounded border border-ink/15 bg-white">
          {items.map((t) => (
            <li key={t.id} className="relative flex items-center justify-between gap-3 border-b border-ink/10 py-2 pl-10 pr-3 last:border-0">
              <span className={`absolute left-3 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${t.type === "credit" ? "bg-margin" : "bg-ink"}`} aria-hidden="true" />
              <span>
                <span className="block font-medium">{t.type === "credit" ? `${t.customer_name} (udhaar)` : "Sale"}</span>
                <span className="block text-sm text-ink/60">{when(t.created_at)}</span>
              </span>
              <span className={`font-semibold ${t.type === "credit" ? "text-margin" : ""}`}>{inr(t.amount_paise)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CustomerLedger({ items }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold">Customer udhaar</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-ink/70">No credit recorded yet.</p>
      ) : (
        <ul className="mt-3 rounded border border-ink/15 bg-white">
          {items.map((c) => (
            <li key={c.customer_name} className="flex justify-between gap-3 border-b border-ink/10 px-3 py-2 last:border-0">
              <span className="font-medium">{c.customer_name}</span>
              <span className="font-semibold text-margin">{inr(c.pending_credit_paise)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
