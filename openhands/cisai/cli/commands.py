from __future__ import annotations

import argparse
from typing import Sequence

from openhands.cisai.orchestrator.agents import AGENTS, get_agent
from openhands.cisai.orchestrator.conductor import Conductor
from openhands.cisai.templates import list_templates


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog='cisai',
        description='CISAI operator CLI: drive red-team / jailbreak agents from the terminal.',
    )
    sub = parser.add_subparsers(dest='command', required=True)

    sub.add_parser('agents', help='List operator agents and their purpose.')

    sub.add_parser('templates', help='List available project templates.')

    run = sub.add_parser(
        'run', help='Run a task through the orchestrator or a single agent.'
    )
    run.add_argument('task', help='The objective / brief to execute.')
    run.add_argument(
        '--template',
        default=None,
        help='Project template id that scopes which agents participate (e.g. adversary_simulation).',
    )
    run.add_argument(
        '--agent',
        default=None,
        help='Run a single agent by name instead of the full orchestration fan-out.',
    )

    return parser


def _print_agents() -> None:
    print('CISAI operator agents:\n')
    for name in sorted(AGENTS):
        agent = AGENTS[name]
        print(f'  {name:<12} {agent.purpose}')


def _print_templates() -> None:
    print('CISAI project templates:\n')
    for template in list_templates():
        agents = ', '.join(template['agents'])
        print(f'  {template["id"]:<22} {template["label"]}')
        print(f'               agents: {agents}')


def _run_task(task: str, template_id: str | None, agent_name: str | None) -> int:
    if agent_name:
        agent = get_agent(agent_name)
        print(f'[cisai] delegating to agent: {agent.name}\n')
        result = agent.execute(task)
        for tool, out in result.tool_outputs.items():
            print(f'  - {tool}: {out}')
        print(f'\n{result.summary}')
        return 0

    conductor = Conductor(template_id=template_id)
    print('[cisai] orchestration plan:\n')
    plan = conductor.plan(task)
    for i, dt in enumerate(plan, 1):
        print(f'  {i}. [{dt.agent}] {dt.task[:160]}')

    print('\n[cisai] executing...\n')
    events = conductor.run(task)
    for ev in events:
        if ev.kind == 'thought':
            continue
        print(f'  [{ev.agent}] {ev.content}')

    return 0


def run(args: argparse.Namespace) -> int:
    if args.command == 'agents':
        _print_agents()
    elif args.command == 'templates':
        _print_templates()
    elif args.command == 'run':
        return _run_task(args.task, args.template, args.agent)
    else:
        return 1
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    from openhands.cisai.cli.banner import show_banner

    show_banner()
    parser = build_parser()
    args = parser.parse_args(argv)
    return run(args)
