import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")
DB_PATH = os.environ.get("DB_PATH", "/data/dukaansaathi.db")


def now():
    return datetime.now(IST)


@contextmanager
def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init():
    os.makedirs(os.path.dirname(DB_PATH) or ".", exist_ok=True)
    with connect() as c:
        c.execute(
            """CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT NOT NULL CHECK (type IN ('sale', 'credit')),
                customer_name TEXT,
                amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
                currency TEXT NOT NULL DEFAULT 'INR',
                created_at TEXT NOT NULL,
                CHECK (type = 'sale' OR customer_name IS NOT NULL)
            )"""
        )
