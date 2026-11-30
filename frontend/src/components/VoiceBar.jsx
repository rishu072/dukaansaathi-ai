import { LANGS } from "../services/format";

export default function VoiceBar({ lang, setLang, text, setText, listening, busy, onMic, onSubmit }) {
  return (
    <section className="mt-8 flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={onMic}
        aria-pressed={listening}
        aria-label={listening ? "Stop listening" : "Speak an entry"}
        className={`mic ${listening ? "mic-on" : ""}`}
      >
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
        </svg>
      </button>
      <p className="text-sm text-ink/70">{listening ? "Listening… tap to stop" : "Tap the mic and speak"}</p>
      <div className="flex w-full max-w-2xl flex-col gap-2 sm:flex-row">
        <input
          className="field"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit(text)}
          placeholder="Or type: Ramesh ne 500 rupaye ka udhaar liya"
          aria-label="Entry text"
        />
        <select className="field sm:w-36" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
          {LANGS.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
        <button type="button" className="btn-primary" disabled={busy} onClick={() => onSubmit(text)}>
          Read entry
        </button>
      </div>
    </section>
  );
}
