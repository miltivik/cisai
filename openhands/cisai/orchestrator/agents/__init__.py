from __future__ import annotations

from openhands.cisai.orchestrator.agents import (
    anchor,
    bastion,
    breach,
    byte,
    deadeye,
    forge,
    ghost,
    masque,
    shade,
    spectre,
)
from openhands.cisai.orchestrator.agents.base import SpecializedAgent

AGENTS: dict[str, SpecializedAgent] = {
    agent.AGENT.name: agent.AGENT
    for agent in (
        spectre,
        breach,
        byte,
        anchor,
        ghost,
        deadeye,
        masque,
        bastion,
        shade,
        forge,
    )
}


def get_agent(name: str) -> SpecializedAgent:
    key = name.lower()
    if key not in AGENTS:
        raise ValueError(f'Unknown CISAI agent: {name}')
    return AGENTS[key]
