from openhands.cisai.memory.letta_client import LettaMemoryClient
from openhands.cisai.orchestrator import Conductor


def test_cisai_multi_agent_flow_persists_memory(tmp_path):
    memory = LettaMemoryClient(db_path=str(tmp_path / 'memory.sqlite3'))
    conductor = Conductor('security_research', memory=memory)

    events = list(
        conductor.run(
            'Investigate a public binary sample, summarize findings, and write a parser.'
        )
    )

    activity = '\n'.join(event.content for event in events if event.kind == 'activity')
    assert 'spectre' in activity
    assert 'deadeye' in activity
    assert 'byte' in activity
    assert 'final' in activity
    assert memory.retrieve_agent_memory('conductor')
