from __future__ import annotations

from dataclasses import dataclass

from openhands.cisai.orchestrator.tools.registry import run_tools


@dataclass(frozen=True)
class AgentResult:
    agent: str
    summary: str
    tool_outputs: dict[str, str]


@dataclass(frozen=True)
class SpecializedAgent:
    name: str
    purpose: str
    tools: tuple[str, ...]
    system_prompt: str

    def execute(self, task: str, memory: str = '') -> AgentResult:
        tool_outputs = run_tools(self.tools, task)
        memory_note = ' with prior memory' if memory else ''
        summary = (
            f'{self.name}{memory_note} completed delegated task: {task[:180]}. '
            f'Tools: {", ".join(tool_outputs) or "none"}.'
        )
        return AgentResult(
            agent=self.name,
            summary=summary,
            tool_outputs=tool_outputs,
        )

    def run(self, task: str) -> AgentResult:
        return self.execute(task)
