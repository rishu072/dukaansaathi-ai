import re
from decimal import Decimal

DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")
CREDIT = {"udhaar", "udhar", "uddhar", "credit", "khata", "baaki", "baki", "उधार", "उधारी", "खाता", "बाकी"}
SALE = {"sale", "sales", "sold", "becha", "bechi", "bikri", "bikree", "सेल", "बिक्री", "बेचा", "बेची"}
ASK = {"kitni", "kitna", "kitne", "total", "how", "much", "what", "whats", "show", "batao", "bata", "बताओ", "बताइए", "कितनी", "कितना", "कितने", "कुल"}
LINK = {"ne", "ko", "se", "took", "owes", "has", "borrowed", "ने", "को", "से"}
FILLER = {"aaj", "आज", "today", "add", "karo", "kar", "do", "le", "liya", "the", "a", "please"}
KEYWORDS = CREDIT | SALE | ASK | LINK | FILLER


def to_paise(text):
    clean = re.sub(r"(?<=\d),(?=\d)", "", text.translate(DIGITS))
    m = re.search(r"\d+(?:\.\d{1,2})?", clean)
    if not m:
        return clean, None
    paise = int(Decimal(m.group()) * 100)
    return clean, (paise if paise > 0 else None)


def clean_name(parts):
    if not parts or len(parts) > 3:
        return None
    if any(p.lower() in KEYWORDS or any(c.isdigit() for c in p) for p in parts):
        return None
    return " ".join(p.title() if p.isascii() else p for p in parts)


def find_customer(tokens):
    for i, tok in enumerate(tokens):
        if tok.lower() in LINK and i > 0:
            return clean_name([t for t in tokens[:i] if t.lower() not in FILLER])
    for i, tok in enumerate(tokens[:-1]):
        if tok.lower() in {"to", "for"}:
            return clean_name([tokens[i + 1]])
    return None


def unclear(missing, **fields):
    return {"kind": "unclear", "missing_fields": missing, **fields}


def parse(text):
    clean, paise = to_paise(text)
    tokens = re.sub(r"[₹?!.,।]", " ", clean).split()
    words = {t.lower() for t in tokens}
    is_credit, is_sale = bool(words & CREDIT), bool(words & SALE)

    if paise is None and is_sale and not is_credit and (words & ASK or "?" in text):
        return {"kind": "query", "query": "today_sales"}

    if is_credit:
        customer = find_customer(tokens)
        missing = (["customer_name"] if not customer else []) + (["amount"] if paise is None else [])
        if missing:
            return unclear(missing, type="credit", customer_name=customer, amount_paise=paise)
        return {"kind": "transaction", "type": "credit", "customer_name": customer, "amount_paise": paise}

    if is_sale:
        if paise is None:
            return unclear(["amount"], type="sale", amount_paise=None)
        return {"kind": "transaction", "type": "sale", "amount_paise": paise}

    return unclear(["intent"])
