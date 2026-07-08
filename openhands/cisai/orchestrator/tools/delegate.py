from __future__ import annotations

from openhands.cisai.orchestrator.agents import get_agent


def delegate_to_agent(agent_name: str, task: str) -> dict[str, str]:
    agent = get_agent(agent_name)
    result = agent.execute(task)
    return {
        'agent': agent.name,
        'task': task,
        'summary': result.summary,
    }
