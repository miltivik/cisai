from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path
from threading import Lock
from typing import Any


class MemoryStore:
    def __init__(self, db_path: str | None = None):
        memory_path = db_path
        if memory_path is None:
            memory_path = os.getenv(
                'CISAI_MEMORY_DB',
                '.openhands/cisai_memory.sqlite3',
            )
        self.path = Path(memory_path)
        self._lock = Lock()
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(self.path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self) -> None:
        with self._lock, self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS conversations (
                    id TEXT PRIMARY KEY,
                    template TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE TABLE IF NOT EXISTS events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    conversation_id TEXT NOT NULL,
                    agent TEXT NOT NULL,
                    kind TEXT NOT NULL,
                    content TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
                CREATE INDEX IF NOT EXISTS idx_events_conversation_id
                    ON events(conversation_id, id);
                """
            )

    def record_conversation(self, conversation_id: str, template: str | None) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT INTO conversations(id, template)
                VALUES(?, ?)
                ON CONFLICT(id) DO UPDATE SET template = excluded.template
                """,
                (conversation_id, template),
            )

    def record_event(
        self,
        conversation_id: str,
        agent: str,
        kind: str,
        content: str | dict[str, Any],
    ) -> None:
        payload = content if isinstance(content, str) else json.dumps(content)
        with self._lock, self._connect() as conn:
            conn.execute(
                """
                INSERT INTO events(conversation_id, agent, kind, content)
                VALUES(?, ?, ?, ?)
                """,
                (conversation_id, agent, kind, payload),
            )

    def list_events(
        self,
        conversation_id: str,
        after_id: int = 0,
    ) -> list[dict[str, Any]]:
        with self._lock, self._connect() as conn:
            rows = conn.execute(
                """
                SELECT id, conversation_id, agent, kind, content, created_at
                FROM events
                WHERE conversation_id = ? AND id > ?
                ORDER BY id ASC
                LIMIT 200
                """,
                (conversation_id, after_id),
            ).fetchall()
        return [dict(row) for row in rows]

    def recent_text(self, limit: int = 50) -> list[str]:
        with self._lock, self._connect() as conn:
            rows = conn.execute(
                'SELECT content FROM events ORDER BY id DESC LIMIT ?',
                (limit,),
            ).fetchall()
        return [row['content'] for row in rows]

    def status(self) -> dict[str, Any]:
        with self._lock, self._connect() as conn:
            conversations = conn.execute(
                'SELECT COUNT(*) AS count FROM conversations'
            ).fetchone()['count']
            events = conn.execute('SELECT COUNT(*) AS count FROM events').fetchone()[
                'count'
            ]
            latest_event_at = conn.execute(
                'SELECT created_at FROM events ORDER BY id DESC LIMIT 1'
            ).fetchone()
            agent_rows = conn.execute(
                """
                SELECT agent, COUNT(*) AS count
                FROM events
                GROUP BY agent
                ORDER BY agent ASC
                """
            ).fetchall()

        return {
            'memory_path': str(self.path),
            'conversations': conversations,
            'events': events,
            'latest_event_at': (
                latest_event_at['created_at'] if latest_event_at else None
            ),
            'events_by_agent': {row['agent']: row['count'] for row in agent_rows},
        }


_STORE: MemoryStore | None = None


def get_memory_store() -> MemoryStore:
    global _STORE
    if _STORE is None:
        _STORE = MemoryStore()
    return _STORE
