export const LANGS = [
  { id: "hi", label: "हिन्दी", rec: "hi-IN", voice: "hi-IN" },
  { id: "hinglish", label: "Hinglish", rec: "hi-IN", voice: "en-IN" },
  { id: "en", label: "English", rec: "en-IN", voice: "en-IN" },
];

export const inr = (paise) =>
  "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const MSG = {
  saveCredit: (l, name, a) => (l === "hi" ? `${name} का ${inr(a)} उधार सेव हो गया।` : `Saved ${inr(a)} credit for ${name}.`),
  saveSale: (l, a) => (l === "hi" ? `${inr(a)} की बिक्री सेव हो गई।` : `Saved sale of ${inr(a)}.`),
  today: (l, total, n) =>
    l === "hi"
      ? `आज की कुल बिक्री ${inr(total)} है।`
      : `Today's sales total is ${inr(total)} from ${n} ${n === 1 ? "sale" : "sales"}.`,
};

export const MIC_ERRORS = {
  "not-allowed": "Microphone permission was denied. Allow it in the browser, or type your entry below.",
  "service-not-allowed": "Microphone permission was denied. Allow it in the browser, or type your entry below.",
  "no-speech": "No speech heard. Tap the mic and try again, or type your entry.",
  "audio-capture": "No microphone found. Type your entry below.",
  network: "Speech recognition needs a network connection in this browser. Type your entry below.",
};

export const followUp = (missing) =>
  [
    missing.includes("customer_name") && "Whose udhaar is this? Enter the customer name.",
    missing.includes("amount") && "How much? Enter the amount in rupees.",
  ]
    .filter(Boolean)
    .join(" ");

export const when = (iso) =>
  new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
