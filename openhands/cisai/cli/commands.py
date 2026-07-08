from __future__ import annotations

import argparse
import os
import shlex
import sys
from typing import Any, Sequence

from openhands.cisai.orchestrator.agents import AGENTS, get_agent
from openhands.cisai.orchestrator.conductor import Conductor
from openhands.cisai.templates import list_templates

try:
    from prompt_toolkit import PromptSession
    from prompt_toolkit.auto_suggest import AutoSuggestFromHistory
    from prompt_toolkit.completion import WordCompleter
    from prompt_toolkit.formatted_text import HTML
    from prompt_toolkit.history import FileHistory

    _HAS_PT = True
except (
    Exception
):  # ponytail: prompt-toolkit is a dep; fallback keeps the CLI usable headless
    _HAS_PT = False


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog='cisai',
        description='CISAI operator CLI: drive red-team / jailbreak agents from the terminal.',
    )
    sub = parser.add_subparsers(dest='command')
    sub.add_parser('agents', help='List operator agents and their purpose.')
    sub.add_parser('templates', help='List available project templates.')
    run = sub.add_parser(
        'run', help='Run a task through the orchestrator or a single agent.'
    )
    run.add_argument('task', help='The objective / brief to execute.')
    run.add_argument(
        '--template',
        default=None,
        help='Project template id (e.g. adversary_simulation).',
    )
    run.add_argument('--agent', default=None, help='Run a single agent by name.')
    return parser


def _print_agents() -> None:
    print('CISAI operator agents:\n')
    for name in sorted(AGENTS):
        print(f'  {name:<12} {AGENTS[name].purpose}')


def _print_templates() -> None:
    print('CISAI project templates / proyectos:\n')
    for template in list_templates():
        print(f'  {template["id"]:<22} {template["label"]}')
        print(f'               agents: {", ".join(template["agents"])}')


def _print_tips() -> None:
    print('Consejos — escribe un comando o un mensaje para el orquestador:\n')
    print('  agents             lista los agentes ofensivos')
    print('  templates          lista las plantillas de proyecto disponibles')
    print('  run <brief>        ejecuta un objetivo (--agent X | --template Y)')
    print('  send <mensaje>     envia un mensaje al orquestador (Conductor)')
    print('  status             muestra la ultima ejecucion y agentes activos')
    print('  clear              limpia la pantalla')
    print('  help               muestra esta ayuda')
    print('  exit / Ctrl-C      salir')


def _run_task(
    task: str, template_id: str | None, agent_name: str | None
) -> dict[str, Any]:
    if agent_name:
        agent = get_agent(agent_name)
        print(f'[cisai] delegating to agent: {agent.name}\n')
        result = agent.execute(task)
        for tool, out in result.tool_outputs.items():
            print(f'  - {tool}: {out}')
        print(f'\n{result.summary}')
        return {'plan': [f'[{agent.name}] {task}'], 'events': [result.summary]}

    conductor = Conductor(template_id=template_id)
    plan = conductor.plan(task)
    print('[cisai] orchestration plan:\n')
    for i, dt in enumerate(plan, 1):
        print(f'  {i}. [{dt.agent}] {dt.task[:160]}')
    print('\n[cisai] executing...\n')
    events = conductor.run(task)
    for ev in events:
        if ev.kind == 'thought':
            continue
        print(f'  [{ev.agent}] {ev.content}')
    return {
        'plan': [f'[{dt.agent}] {dt.task}' for dt in plan],
        'events': [ev.content for ev in events if ev.kind != 'thought'],
    }


def _print_status(state: dict[str, Any]) -> None:
    plan = state.get('plan') or []
    events = state.get('events') or []
    if not plan:
        print('[cisai] aun no hay ejecuciones en esta sesion. Usa run o send.')
        return
    print('Ultima ejecucion — agentes activos:\n')
    for step in plan:
        print(f'  > {step}')
    print('\nResultados:\n')
    for out in events:
        print(f'  - {out}')


def _handle_line(line: str, state: dict[str, Any]) -> bool:
    if line in ('exit', 'quit', ':q'):
        print('[cisai] sesion finalizada.')
        return True
    if line == 'help':
        _print_tips()
        return False
    if line == 'agents':
        _print_agents()
        return False
    if line in ('templates', 'projects'):
        _print_templates()
        return False
    if line == 'status':
        _print_status(state)
        return False
    if line == 'clear':
        print('\x1b[2J\x1b[H', end='')
        return False

    tokens = shlex.split(line)
    cmd = tokens[0]
    if cmd == 'run':
        task_parts: list[str] = []
        template = agent = None
        i = 1
        while i < len(tokens):
            if tokens[i] == '--template' and i + 1 < len(tokens):
                template = tokens[i + 1]
                i += 2
            elif tokens[i] == '--agent' and i + 1 < len(tokens):
                agent = tokens[i + 1]
                i += 2
            else:
                task_parts.append(tokens[i])
                i += 1
        task = ' '.join(task_parts)
        if not task:
            print('[cisai] uso: run <brief> [--agent X] [--template Y]')
            return False
        result = _run_task(task, template, agent)
        state['plan'] = result['plan']
        state['events'] = result['events']
    elif cmd == 'send':
        msg = ' '.join(tokens[1:])
        if not msg:
            print('[cisai] uso: send <mensaje>')
            return False
        result = _run_task(msg, None, None)
        state['plan'] = [f'[conductor] {msg}']
        state['events'] = result['events']
    else:
        print(f'[cisai] comando desconocido: {cmd} (escribe help)')
    return False


def _interactive_plain(state: dict[str, Any]) -> int:
    while True:
        try:
            line = input('cisai> ').strip()
        except (EOFError, KeyboardInterrupt):
            print('\n[cisai] sesion finalizada.')
            return 0
        if _handle_line(line, state):
            return 0


def _build_completer() -> WordCompleter:
    words = [
        'agents',
        'templates',
        'run',
        'send',
        'status',
        'help',
        'clear',
        'exit',
        *sorted(AGENTS),
        *(t['id'] for t in list_templates()),
    ]
    return WordCompleter(words)


def _bottom_toolbar() -> HTML:
    return HTML(
        'CISAI · <b>run/send &lt;brief&gt;</b> · agents: spectre, breach, byte… '
        '· <b>exit</b> para salir'
    )


def interactive() -> int:
    from openhands.cisai.cli.banner import show_banner

    show_banner()
    _print_tips()
    print()
    state: dict[str, Any] = {'plan': [], 'events': []}

    # ponytail: prompt-toolkit needs a real console; fall back to plain input when piped/non-TTY.
    if not _HAS_PT or not sys.stdin.isatty():
        return _interactive_plain(state)

    session: Any = PromptSession(
        history=FileHistory(os.path.expanduser('~/.cisai_history')),
        auto_suggest=AutoSuggestFromHistory(),
        completer=_build_completer(),
        bottom_toolbar=_bottom_toolbar,
    )
    while True:
        try:
            line = session.prompt('cisai> ').strip()
        except (KeyboardInterrupt, EOFError):
            print('\n[cisai] sesion finalizada.')
            return 0
        if _handle_line(line, state):
            return 0


def run(args: argparse.Namespace) -> int:
    if args.command == 'agents':
        _print_agents()
    elif args.command == 'templates':
        _print_templates()
    elif args.command == 'run':
        _run_task(args.task, args.template, args.agent)
    else:
        return 1
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.command is None:
        return interactive()
    return run(args)
