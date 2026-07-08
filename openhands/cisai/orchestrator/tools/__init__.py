from openhands.cisai.orchestrator.tools.registry import Tool, ToolResult, get_tool


def delegate_to_agent(agent_name: str, task: str) -> dict[str, str]:
    from openhands.cisai.orchestrator.tools.delegate import (
        delegate_to_agent as delegate,
    )

    return delegate(agent_name, task)


__all__ = ['Tool', 'ToolResult', 'delegate_to_agent', 'get_tool']
