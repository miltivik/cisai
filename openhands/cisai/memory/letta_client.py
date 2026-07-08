from __future__ import annotations

from openhands.cisai.memory.store import MemoryStore, get_memory_store


class LettaMemoryClient:
    """Optional Letta facade with SQLite fallback."""

    def __init__(self, db_path: str | None = None):
        self.store = MemoryStore(db_path) if db_path else get_memory_store()
        try:
            import letta  # noqa: F401

            self.enabled = True
        except Exception:
            self.enabled = False

    def save(self, conversation_id: str, agent: str, content: str) -> None:
        # ponytail: Letta APIs vary by release; persist locally until configured.
        self.store.record_event(conversation_id, agent, 'memory', content)

    def save_agent_memory(
        self,
        agent_name: str,
        conversation_history: list[str],
    ) -> None:
        self.store.record_event(
            f'agent:{agent_name}',
            agent_name,
            'memory',
            '\n'.join(conversation_history),
        )

    def retrieve_agent_memory(self, agent_name: str) -> str:
        rows = self.store.list_events(f'agent:{agent_name}')
        return '\n'.join(row['content'] for row in rows)
