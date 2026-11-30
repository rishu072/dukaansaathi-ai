export default function ReviewCard({ draft, setDraft, onConfirm, onCancel, busy }) {
  const bad = (f) => (draft.missing.includes(f) ? "field-bad" : "");
  const set = (k, v) => setDraft({ ...draft, [k]: v, missing: draft.missing.filter((m) => m !== k) });

  return (
    <section className="mt-6 rounded border border-ink/20 bg-white p-4 shadow-sm" aria-label="Review entry">
      <h2 className="font-display text-xl font-semibold">Review before saving</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          Type
          <select className={`field mt-1 ${bad("type")}`} value={draft.type} onChange={(e) => set("type", e.target.value)}>
            <option value="credit">Credit (udhaar)</option>
            <option value="sale">Sale</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          {draft.type === "credit" ? "Customer" : "Customer (optional)"}
          <input className={`field mt-1 ${bad("customer_name")}`} value={draft.customer_name} onChange={(e) => set("customer_name", e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Amount (₹)
          <input className={`field mt-1 ${bad("amount")}`} inputMode="decimal" value={draft.amount} onChange={(e) => set("amount", e.target.value)} />
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn-primary" disabled={busy} onClick={onConfirm}>Confirm</button>
        <button type="button" className="btn-quiet" disabled={busy} onClick={onCancel}>Discard</button>
      </div>
    </section>
  );
}
