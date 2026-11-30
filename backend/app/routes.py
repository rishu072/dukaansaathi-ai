from fastapi import APIRouter, Query

from . import database as db
from . import parser
from .models import ParseIn, TransactionIn

router = APIRouter(prefix="/api")


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/parse")
def parse(body: ParseIn):
    return parser.parse(body.text)


@router.post("/transactions", status_code=201)
def create(body: TransactionIn):
    created_at = db.now().isoformat(timespec="seconds")
    with db.connect() as c:
        cur = c.execute(
            "INSERT INTO transactions (type, customer_name, amount_paise, currency, created_at) VALUES (?, ?, ?, 'INR', ?)",
            (body.type, body.customer_name, body.amount_paise, created_at),
        )
        row = c.execute("SELECT * FROM transactions WHERE id = ?", (cur.lastrowid,)).fetchone()
    return dict(row)


@router.get("/transactions")
def recent(limit: int = Query(10, ge=1, le=100)):
    with db.connect() as c:
        rows = c.execute("SELECT * FROM transactions ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    return {"items": [dict(r) for r in rows]}


@router.get("/ledger")
def ledger():
    with db.connect() as c:
        rows = c.execute(
            """SELECT MIN(customer_name) AS customer_name, SUM(amount_paise) AS pending_credit_paise
               FROM transactions WHERE type = 'credit'
               GROUP BY customer_name COLLATE NOCASE
               ORDER BY pending_credit_paise DESC, customer_name"""
        ).fetchall()
    return {"items": [dict(r) for r in rows]}


@router.get("/summary/today")
def today():
    day = db.now().date().isoformat()
    with db.connect() as c:
        row = c.execute(
            "SELECT COALESCE(SUM(amount_paise), 0) AS total, COUNT(*) AS n FROM transactions WHERE type = 'sale' AND substr(created_at, 1, 10) = ?",
            (day,),
        ).fetchone()
    return {"date": day, "sales_total_paise": row["total"], "transaction_count": row["n"]}
