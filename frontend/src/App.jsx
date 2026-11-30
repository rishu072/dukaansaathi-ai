import { useCallback, useEffect, useRef, useState } from "react";
import * as api from "./services/api";
import { canListen, listen, speak } from "./services/speech";
import { LANGS, MIC_ERRORS, MSG, followUp, inr } from "./services/format";
import VoiceBar from "./components/VoiceBar";
import ReviewCard from "./components/ReviewCard";
import { CustomerLedger, Recent } from "./components/Lists";

const TONES = {
  ok: "border-emerald-700 bg-emerald-50 text-emerald-900",
  info: "border-ink bg-white text-ink",
  warn: "border-amber-600 bg-amber-50 text-amber-900",
  error: "border-margin bg-red-50 text-red-900",
};

export default function App() {
  const [lang, setLang] = useState("hinglish");
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(null);
  const [notice, setNotice] = useState(null);
  const [summary, setSummary] = useState({ sales_total_paise: 0, transaction_count: 0 });
  const [recent, setRecent] = useState([]);
  const [ledger, setLedger] = useState([]);
  const recRef = useRef(null);
  const cfg = LANGS.find((l) => l.id === lang);

  const show = (tone, msg, spoken = false) => {
    setNotice({ tone, text: msg });
    if (spoken) speak(msg, cfg.voice);
  };

  const refresh = useCallback(async () => {
    try {
      const [s, r, l] = await Promise.all([api.today(), api.recent(), api.ledger()]);
      setSummary(s);
      setRecent(r.items);
      setLedger(l.items);
    } catch {
      setNotice({ tone: "error", text: "Could not load the latest numbers. Check that the server is running." });
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submit = async (raw) => {
    const t = raw.trim();
    if (!t) return show("warn", "Nothing to read yet. Tap the mic and speak, or type an entry.");
    setBusy(true);
    setDraft(null);
    try {
      const r = await api.parse(t);
      if (r.kind === "query") {
        const s = await api.today();
        setSummary(s);
        show("ok", MSG.today(lang, s.sales_total_paise, s.transaction_count), true);
      } else if (r.kind === "unclear" && r.missing_fields.includes("intent")) {
        show("warn", "Could not tell if this is a sale or credit. Edit the text, or try “Ramesh ne 500 rupaye ka udhaar liya”.");
      } else {
        setDraft({
          type: r.type,
          customer_name: r.customer_name || "",
          amount: r.amount_paise ? String(r.amount_paise / 100) : "",
          missing: r.missing_fields || [],
        });
        show(r.kind === "unclear" ? "warn" : "info", r.kind === "unclear" ? followUp(r.missing_fields) : "Check the details, then press Confirm to save.");
      }
    } catch (e) {
      show("error", `Could not read the entry: ${e.message}. Try again.`);
    } finally {
      setBusy(false);
    }
  };

  const onMic = () => {
    if (listening) return recRef.current?.stop();
    if (!canListen) return show("warn", "Voice input is not available in this browser. Type your entry below instead.");
    let failed = false;
    setNotice(null);
    try {
      recRef.current = listen({
        lang: cfg.rec,
        onResult: setText,
        onError: (e) => {
          failed = true;
          show("warn", MIC_ERRORS[e] || "Voice input failed. Tap the mic to try again, or type your entry.");
        },
        onEnd: (final) => {
          setListening(false);
          if (failed) return;
          if (final) submit(final);
          else show("warn", "Did not catch anything. Tap the mic to try again, or type your entry.");
        },
      });
      setListening(true);
    } catch {
      show("warn", "Could not start the microphone. Type your entry below instead.");
    }
  };

  const confirm = async () => {
    const name = draft.customer_name.trim();
    const amt = Number(draft.amount);
    const missing = [];
    if (draft.type === "credit" && !name) missing.push("customer_name");
    if (!(amt > 0)) missing.push("amount");
    if (missing.length) {
      setDraft({ ...draft, missing });
      return show("warn", followUp(missing));
    }
    setBusy(true);
    try {
      const saved = await api.save({ type: draft.type, customer_name: name || null, amount_paise: Math.round(amt * 100) });
      const msg = saved.type === "credit" ? MSG.saveCredit(lang, saved.customer_name, saved.amount_paise) : MSG.saveSale(lang, saved.amount_paise);
      show("ok", msg, true);
      setDraft(null);
      setText("");
      await refresh();
    } catch (e) {
      show("error", `Not saved: ${e.message}. Your entry is still here. Press Confirm to try again.`);
    } finally {
      setBusy(false);
    }
  };

  const totalCredit = ledger.reduce((sum, c) => sum + c.pending_credit_paise, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-3xl font-bold">DukaanSaathi</h1>
        <span className="rounded border border-ink/30 px-2 py-0.5 text-xs text-ink/70">Prototype</span>
      </header>

      <section className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded bg-ink p-4 text-white">
          <p className="text-sm text-white/75">Today’s sales</p>
          <p className="font-display text-4xl font-bold">{inr(summary.sales_total_paise)}</p>
          <p className="text-sm text-white/75">{summary.transaction_count} {summary.transaction_count === 1 ? "sale" : "sales"} recorded</p>
        </div>
        <div className="rounded border border-margin/40 bg-white p-4">
          <p className="text-sm text-ink/70">Total udhaar recorded</p>
          <p className="font-display text-4xl font-bold text-margin">{inr(totalCredit)}</p>
          <p className="text-sm text-ink/70">{ledger.length} {ledger.length === 1 ? "customer" : "customers"}</p>
        </div>
      </section>

      <VoiceBar lang={lang} setLang={setLang} text={text} setText={setText} listening={listening} busy={busy} onMic={onMic} onSubmit={submit} />

      {notice && (
        <p role="status" aria-live="polite" className={`mx-auto mt-5 max-w-2xl border-l-4 px-4 py-3 ${TONES[notice.tone]}`}>
          {notice.text}
        </p>
      )}

      {draft && <ReviewCard draft={draft} setDraft={setDraft} onConfirm={confirm} onCancel={() => { setDraft(null); setNotice(null); }} busy={busy} />}

      <div className="mt-10 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <Recent items={recent} />
        <CustomerLedger items={ledger} />
      </div>

      <footer className="mt-12 text-sm text-ink/60">
        Prototype. Voice depends on your browser and device, and Hinglish may be transcribed imperfectly. Typing always works.
      </footer>
    </div>
  );
}
