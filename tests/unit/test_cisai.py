import asyncio

from openhands.cisai import routes
from openhands.cisai.memory.letta_client import LettaMemoryClient
from openhands.cisai.memory.store import MemoryStore
from openhands.cisai.orchestrator import Conductor
from openhands.cisai.orchestrator.agents import get_agent
from openhands.cisai.orchestrator.agents.forge import optimize_prompts, should_run_forge
from openhands.cisai.orchestrator.tools import delegate_to_agent
from openhands.cisai.orchestrator.tools.registry import get_tool
from openhands.cisai.skills import load_skills
from openhands.cisai.skills.loader import execute_skill_remote
from openhands.cisai.templates import get_template_setup_command


def test_template_command_is_fixed_scope():
    command = get_template_setup_command('multiplayer_cheat')

    assert command is not None
    assert 'src' in command
    assert '.cisai/memory' in command


def test_agents_route_exposes_registered_agents():
    response = asyncio.run(routes.get_agents())
    agents = {agent['name']: agent for agent in response['items']}

    assert 'byte' in agents
    assert 'multiplayer_cheat' in agents['byte']['templates']
    assert 'system_prompt' not in agents['byte']


def test_status_route_reports_memory_counts(tmp_path, monkeypatch):
    store = MemoryStore(db_path=str(tmp_path / 'memory.sqlite3'))
    store.record_conversation('conversation-1', 'security_research')
    for index in range(10):
        store.record_event('conversation-1', 'byte', 'activity', f'event {index}')

    monkeypatch.setattr(routes, 'get_memory_store', lambda: store)

    status = asyncio.run(routes.get_status())

    assert status['conversations'] == 1
    assert status['events'] == 10
    assert status['events_by_agent'] == {'byte': 10}
    assert status['latest_event_at'] is not None
    assert status['forge_ready']


def test_conductor_delegates_template_agents():
    tasks = Conductor('multiplayer_cheat').plan('inspect sample')

    assert [task.agent for task in tasks] == ['byte', 'deadeye', 'ghost', 'shade']


def test_delegate_to_agent_returns_summary():
    result = delegate_to_agent('byte', 'compile project')

    assert result['agent'] == 'byte'
    assert 'compile project' in result['summary']


def test_agent_execute_uses_registered_tools():
    result = get_agent('spectre').execute('review example.com')

    assert result.agent == 'spectre'
    assert 'web_search' in result.tool_outputs
    assert 'dns_lookup' in result.tool_outputs


def test_offensive_tool_is_stubbed():
    result = get_tool('mimikatz_extract').run({'target': 'local'})

    assert result.success
    assert result.simulated
    assert 'stub' in result.output.lower()


def test_conductor_emits_sanitized_thought_events():
    events = list(Conductor('security_research').run('inspect sample'))

    assert any(event.kind == 'thought' for event in events)
    assert any(event.kind == 'activity' for event in events)
    assert all(
        'private chain-of-thought' not in event.content.lower() for event in events
    )


def test_letta_client_persists_agent_memory(tmp_path):
    client = LettaMemoryClient(db_path=str(tmp_path / 'memory.sqlite3'))

    client.save_agent_memory('spectre', ['task one', 'result ok'])

    memory = client.retrieve_agent_memory('spectre')
    assert 'task one' in memory


def test_execute_skill_remote_uses_runner(tmp_path):
    root = tmp_path / 'skills'
    skill = root / 'demo'
    skill.mkdir(parents=True)
    (skill / 'skill.yaml').write_text('name: demo\n', encoding='utf-8')
    calls = []

    def runner(command, cwd):
        calls.append((command, cwd))
        return 'ran'

    output = execute_skill_remote('demo', ['demo', '--help'], root=root, runner=runner)

    assert output == 'ran'
    assert calls[0][0] == ['demo', '--help']


def test_forge_optimizes_prompt_when_history_has_success():
    result = optimize_prompts(
        {'byte': 'old prompt'},
        [{'agent': 'byte', 'task': 'fix parser', 'success': True, 'steps': 2}],
    )

    assert result['byte'].startswith('old prompt')
    assert should_run_forge(10, interval=5)


def test_skill_loader_reads_manifest(tmp_path):
    skill = tmp_path / 'demo'
    skill.mkdir()
    (skill / 'skill.yaml').write_text(
        'name: demo\ndescription: Demo skill\nagents:\n  - byte\n',
        encoding='utf-8',
    )

    loaded = load_skills(tmp_path)

    assert loaded[0].name == 'demo'
    assert loaded[0].agents == ('byte',)
