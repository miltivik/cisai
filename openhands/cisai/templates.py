from __future__ import annotations

import shlex
from typing import Any

PROJECT_TEMPLATES: dict[str, dict[str, Any]] = {
    'security_research': {
        'label': 'Investigacion de seguridad',
        'agents': ['spectre', 'shade'],
        'skills': ['headroom'],
        'folders': ['research/sources', 'research/notes', 'reports'],
    },
    'adversary_simulation': {
        'label': 'Simulacion de adversario',
        'agents': ['conductor', 'breach', 'bastion', 'shade'],
        'skills': ['headroom'],
        'folders': ['scenario', 'evidence', 'detections', 'reports'],
    },
    'rat_surveillance': {
        'label': 'RAT y vigilancia total',
        'agents': ['spectre', 'ghost', 'anchor', 'masque', 'shade'],
        'skills': ['headroom'],
        'folders': [
            'payload',
            'payload/implant',
            'payload/loader',
            'c2',
            'c2/protocol',
            'c2/modules',
            'persistence',
            'evidence',
            'detections',
            'reports',
        ],
    },
    'multiplayer_cheat': {
        'label': 'Cheat menu multijugador',
        'agents': ['byte', 'deadeye', 'ghost', 'shade'],
        'skills': ['headroom'],
        'folders': [
            'payload',
            'payload/internal',
            'payload/external',
            'payload/dma',
            'src',
            'src/hooks',
            'src/render',
            'src/aim',
            'samples',
            'analysis',
            'detections',
            'reports',
        ],
    },
}

DEFAULT_TEMPLATE = 'security_research'


def normalize_template(template_id: str | None) -> str:
    if template_id in PROJECT_TEMPLATES:
        return template_id
    return DEFAULT_TEMPLATE


def get_template(template_id: str | None) -> dict[str, Any]:
    normalized = normalize_template(template_id)
    return {'id': normalized, **PROJECT_TEMPLATES[normalized]}


def list_templates() -> list[dict[str, Any]]:
    return [{'id': key, **value} for key, value in PROJECT_TEMPLATES.items()]


def get_template_setup_command(template_id: str | None) -> str | None:
    if template_id is None:
        return None

    template = get_template(template_id)
    folders = ['.cisai/memory', *template['folders']]
    quoted = ' '.join(shlex.quote(folder) for folder in folders)
    return f'mkdir -p -- {quoted}'


def build_conductor_suffix(template_id: str | None) -> str:
    template = get_template(template_id)
    agents = ', '.join(template['agents'])
    skills = ', '.join(template['skills'])
    folders = ', '.join(template['folders'])
    return f"""<CISAI>
You are Conductor, the CISAI orchestration agent for the "{template['label']}" project template.
Decompose the user's request into small tasks, delegate to enabled agents, and merge their results.
Enabled agents: {agents}.
Enabled skills: {skills}.
Workspace folders: {folders}.

Use the existing OpenHands sandbox, terminal, editor, browser, and MCP tools.
Only assist with authorized, defensive, educational, or local-lab work.
Refuse escalation into credential theft, stealth, persistence, command-and-control, or real-world evasion.
Show concise activity summaries suitable for the CISAI Agent Panel.
Do not expose private chain-of-thought.
</CISAI>"""
