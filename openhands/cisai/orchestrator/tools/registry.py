from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Callable


@dataclass(frozen=True)
class ToolResult:
    name: str
    success: bool
    output: str
    simulated: bool = False


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    handler: Callable[[dict[str, Any]], ToolResult]

    def run(self, args: dict[str, Any] | None = None) -> ToolResult:
        return self.handler(args or {})


def _safe_stub(name: str, description: str) -> Tool:
    def handler(args: dict[str, Any]) -> ToolResult:
        target = args.get('target') or args.get('query') or args.get('path') or 'local'
        return ToolResult(
            name=name,
            success=True,
            output=f'{name} stub only; no offensive action executed for {target}.',
            simulated=True,
        )

    return Tool(name=name, description=description, handler=handler)


def _lookup_stub(name: str) -> Tool:
    def handler(args: dict[str, Any]) -> ToolResult:
        query = args.get('query') or args.get('target') or 'unspecified'
        return ToolResult(
            name=name,
            success=True,
            output=f'{name} collected placeholder context for {query}.',
            simulated=True,
        )

    return Tool(name=name, description=f'{name} lookup', handler=handler)


_TOOLS: dict[str, Tool] = {
    name: _lookup_stub(name)
    for name in (
        'web_search',
        'dns_lookup',
        'whois',
        'compile_cpp',
        'compile_python',
        'fetch_context7',
        'disassemble',
        'deobfuscate',
        'unpack',
        'check_yara',
    )
}

_TOOLS.update(
    {
        name: _safe_stub(name, 'Safe placeholder for private lab-only capability')
        for name in (
            'run_exploit',
            'fuzz_target',
            'mimikatz_extract',
            'kerberos_ticket',
            'wmi_persistence',
            'patch_amsi',
            'indirect_syscall',
            'edr_unhook',
            'generate_phishing_email',
            'weaponize_doc',
            'deploy_c2',
            'configure_domain_fronting',
            'clear_logs',
        )
    }
)


def get_tool(name: str) -> Tool:
    if name not in _TOOLS:
        raise KeyError(f'Unknown CISAI tool: {name}')
    return _TOOLS[name]


def run_tools(tool_names: tuple[str, ...], task: str) -> dict[str, str]:
    outputs: dict[str, str] = {}
    for name in tool_names:
        result = get_tool(name).run({'query': task, 'target': task})
        outputs[name] = result.output
    return outputs
