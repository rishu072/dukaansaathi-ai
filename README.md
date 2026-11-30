# DukaanSaathi AI

Voice-first bookkeeping **prototype** for one Indian shopkeeper (Scaler x Wispr hackathon). Record a sale or customer udhaar by speaking or typing, review the parsed draft, confirm, and ask for today's sales total.

This is a prototype, not production software. It has no authentication, payments, SMS/WhatsApp, inventory, or paid AI. No usage, accuracy, or impact figures are claimed.

## Run

```
docker compose up --build
```

Open http://localhost:3000. No `.env` file or API key is needed. The UI is served by nginx on port 3000 and proxies `/api` to the FastAPI backend inside Compose.

## Vercel demo deployment

Import this repository into Vercel with the repository root as the project root. The root `vercel.json` builds the frontend and routes `/api` requests to the FastAPI function.

This deployment is a public demo: it has no authentication, and its SQLite database lives in temporary serverless storage. Use fake data only; records may disappear or differ between function instances. Do not use it for real shop or customer data.

## Stack

React + Vite + Tailwind, FastAPI, SQLite (`/data/dukaansaathi.db` in the named volume `dukaansaathi_data`).

## Voice limits

- Speech recognition and speech synthesis use the browser's own `SpeechRecognition` and `SpeechSynthesis` where present (Chrome and Edge usually; support varies by browser and device). Recognition may need a network connection.
- Hinglish may be transcribed imperfectly. Not offline speech AI.
- If voice is unsupported or the mic is denied, the text box works the same way. Results are always shown as text too.

## Parser

Deterministic local rules in `backend/app/parser.py`. No LLM or external API. Anything it cannot identify safely returns `unclear` and nothing is saved.

| You say | Result |
|---|---|
| Ramesh ne 500 rupaye ka udhaar liya | Draft credit: Ramesh, ₹500 |
| Aaj 1200 rupaye ki sale hui | Draft sale: ₹1,200 |
| Aaj ki total sale kitni hui? | Query: today's sales total |
| Ramesh ko udhaar add karo | Unclear: asks for the amount |

Digits only (Latin or Devanagari), with commas (`1,200`), `₹`, `rs`, `rupaye`, `रुपये`. Hindi (Devanagari), Hinglish and English keywords are covered; see the word lists in the parser.

## Rules

- Only confirmed records are saved. `/api/parse` and queries never write.
- Money is stored as integer paise. Today's sales total sums `sale` rows for the Asia/Kolkata date. Credit is shown separately and is not a sale.
- The customer ledger groups credit rows by customer (no repayments in this prototype).

## API

`GET /api/health`, `POST /api/parse`, `POST /api/transactions`, `GET /api/transactions?limit=10`, `GET /api/ledger`, `GET /api/summary/today`

## Data persistence and reset

Data survives `docker compose down` and restarts. To wipe it and start with a zero sales total:

```
docker compose down -v
```

## Local development

```
cd backend && pip install -r requirements.txt && DB_PATH=./dev.db uvicorn app.main:app --port 8000
cd frontend && npm install && npm run dev
```

## Demo script

1. `docker compose up --build`, open http://localhost:3000.
2. Say or type "Ramesh ne 500 rupaye ka udhaar liya", check the Ramesh / ₹500 draft, press Confirm.
3. Say or type "Aaj 1200 rupaye ki sale hui", review, Confirm.
4. Ask "Aaj ki total sale kitni hui?" and see (and hear, if supported) ₹1,200.
