"""Persistent SQLite storage for analyzed chess games."""

from __future__ import annotations

import datetime
import json
import sqlite3
import threading
from contextlib import closing
from pathlib import Path
from typing import Any, Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "history.db"


class MatchHistoryStore:
    """Thread-safe SQLite store for analyzed matches."""

    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = db_path
        self._lock = threading.Lock()
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._lock, closing(self._connect()) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS matches (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    created_at TEXT NOT NULL,
                    source TEXT NOT NULL DEFAULT 'manual',
                    white TEXT NOT NULL,
                    black TEXT NOT NULL,
                    result TEXT NOT NULL DEFAULT '*',
                    opening_eco TEXT NOT NULL DEFAULT '',
                    opening_name TEXT NOT NULL DEFAULT '',
                    depth INTEGER NOT NULL DEFAULT 16,
                    total_plies INTEGER NOT NULL DEFAULT 0,
                    white_acc REAL NOT NULL DEFAULT 0.0,
                    black_acc REAL NOT NULL DEFAULT 0.0,
                    white_blunders INTEGER NOT NULL DEFAULT 0,
                    black_blunders INTEGER NOT NULL DEFAULT 0,
                    favorite INTEGER NOT NULL DEFAULT 0,
                    raw_moves TEXT NOT NULL DEFAULT '',
                    payload_json TEXT NOT NULL
                )
                """
            )
            conn.commit()

    def save_match(
        self,
        meta: Dict[str, Any],
        evals_by_ply: Dict[str, Any],
        moves: List[Dict[str, Any]],
        summary: Dict[str, Any],
        raw_moves: str = "",
        source: str = "manual",
    ) -> int:
        headers = meta.get("headers") or {}
        opening = summary.get("opening") or meta.get("opening") or {}
        w_sum = summary.get("white") or {}
        b_sum = summary.get("black") or {}
        w_counts = w_sum.get("counts") or {}
        b_counts = b_sum.get("counts") or {}

        payload = {
            "meta": meta,
            "evals_by_ply": evals_by_ply,
            "moves": moves,
            "summary": summary,
            "raw_moves": raw_moves,
        }
        now_iso = datetime.datetime.now().strftime("%d.%m.%Y %H:%M")

        with self._lock, closing(self._connect()) as conn:
            cur = conn.execute(
                """
                INSERT INTO matches (
                    created_at, source, white, black, result,
                    opening_eco, opening_name, depth, total_plies,
                    white_acc, black_acc, white_blunders, black_blunders,
                    favorite, raw_moves, payload_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
                """,
                (
                    now_iso,
                    source,
                    headers.get("White", "Beyaz"),
                    headers.get("Black", "Siyah"),
                    headers.get("Result", "*"),
                    opening.get("eco", ""),
                    opening.get("name", ""),
                    int((meta.get("settings") or {}).get("depth", 16)),
                    int(meta.get("total_plies", len(moves))),
                    float(w_sum.get("accuracy", 0.0)),
                    float(b_sum.get("accuracy", 0.0)),
                    int(w_counts.get("blunder", 0)),
                    int(b_counts.get("blunder", 0)),
                    raw_moves,
                    json.dumps(payload, ensure_ascii=False),
                ),
            )
            conn.commit()
            return int(cur.lastrowid)

    def list_matches(self, query: str = "", favorites_only: bool = False, limit: int = 100) -> List[Dict[str, Any]]:
        sql = """
            SELECT id, created_at, source, white, black, result,
                   opening_eco, opening_name, depth, total_plies,
                   white_acc, black_acc, white_blunders, black_blunders, favorite
            FROM matches
        """
        clauses = []
        params: List[Any] = []
        if favorites_only:
            clauses.append("favorite = 1")
        if query.strip():
            q = f"%{query.strip()}%"
            clauses.append("(white LIKE ? OR black LIKE ? OR opening_name LIKE ? OR opening_eco LIKE ?)")
            params.extend([q, q, q, q])
        if clauses:
            sql += " WHERE " + " AND ".join(clauses)
        sql += " ORDER BY id DESC LIMIT ?"
        params.append(limit)

        with self._lock, closing(self._connect()) as conn:
            rows = conn.execute(sql, params).fetchall()
            return [dict(r) for r in rows]

    def get_match(self, match_id: int) -> Optional[Dict[str, Any]]:
        with self._lock, closing(self._connect()) as conn:
            row = conn.execute("SELECT * FROM matches WHERE id = ?", (match_id,)).fetchone()
            if not row:
                return None
            rec = dict(row)
            rec["payload"] = json.loads(rec.pop("payload_json"))
            return rec

    def toggle_favorite(self, match_id: int) -> Optional[bool]:
        with self._lock, closing(self._connect()) as conn:
            row = conn.execute("SELECT favorite FROM matches WHERE id = ?", (match_id,)).fetchone()
            if not row:
                return None
            new_val = 0 if row["favorite"] else 1
            conn.execute("UPDATE matches SET favorite = ? WHERE id = ?", (new_val, match_id))
            conn.commit()
            return bool(new_val)

    def delete_match(self, match_id: int) -> bool:
        with self._lock, closing(self._connect()) as conn:
            cur = conn.execute("DELETE FROM matches WHERE id = ?", (match_id,))
            conn.commit()
            return cur.rowcount > 0
