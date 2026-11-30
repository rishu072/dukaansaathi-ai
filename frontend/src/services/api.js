const call = async (path, opts) => {
  const res = await fetch(`/api${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) {
    let detail;
    try {
      detail = (await res.json()).detail;
    } catch {}
    throw new Error(typeof detail === "string" ? detail : "the server rejected the entry");
  }
  return res.json();
};

const post = (path, body) => call(path, { method: "POST", body: JSON.stringify(body) });

export const parse = (text) => post("/parse", { text });
export const save = (txn) => post("/transactions", txn);
export const recent = () => call("/transactions?limit=10");
export const ledger = () => call("/ledger");
export const today = () => call("/summary/today");
