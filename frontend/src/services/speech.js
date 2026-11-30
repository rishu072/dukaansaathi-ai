const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

export const canListen = Boolean(SR);
export const canSpeak = "speechSynthesis" in window;

export function listen({ lang, onResult, onError, onEnd }) {
  const rec = new SR();
  let latest = "";
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.onresult = (e) => {
    latest = Array.from(e.results, (r) => r[0].transcript).join(" ").trim();
    onResult(latest);
  };
  rec.onerror = (e) => onError(e.error);
  rec.onend = () => onEnd(latest);
  rec.start();
  return rec;
}

export function speak(text, lang) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  speechSynthesis.speak(u);
}
