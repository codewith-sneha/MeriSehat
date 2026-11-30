
import sqlite3
from pathlib import Path
from contextlib import contextmanager

DB_PATH = Path(__file__).resolve().parent.parent / "merisehat.db"


@contextmanager
def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row

    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS intake_sessions (
                session_id TEXT PRIMARY KEY,
                language TEXT NOT NULL,
                consent INTEGER NOT NULL,
                status TEXT NOT NULL,
                question_index INTEGER DEFAULT 0,
                collected_data TEXT NOT NULL,
                patient_summary TEXT,
                clinical_summary TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT,
                completed_at TEXT
            )
        """)
