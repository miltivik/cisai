from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from shutil import copytree, rmtree
from typing import Any

import yaml


@dataclass(frozen=True)
class SkillDefinition:
    name: str
    description: str
    agents: tuple[str, ...]
    path: str
    entrypoint: str | None = None


def _read_yaml(path: Path) -> dict[str, Any]:
    with path.open(encoding='utf-8') as handle:
        data = yaml.safe_load(handle) or {}
    if not isinstance(data, dict):
        return {}
    return data


def _fallback_description(path: Path) -> str:
    for candidate in ('SKILL.md', 'README.md'):
        file_path = path / candidate
        if file_path.exists():
            text = file_path.read_text(encoding='utf-8', errors='ignore').strip()
            return text.splitlines()[0][:240] if text else ''
    return ''


def load_skills(root: str | Path = 'skills') -> list[SkillDefinition]:
    root_path = Path(root)
    if not root_path.exists():
        return []

    skills: list[SkillDefinition] = []
    for child in sorted(root_path.iterdir()):
        if not child.is_dir():
            continue

        manifest = child / 'skill.yaml'
        data = _read_yaml(manifest) if manifest.exists() else {}
        name = str(data.get('name') or child.name)
        description = str(data.get('description') or _fallback_description(child))
        agents = tuple(str(agent) for agent in data.get('agents', []) or [])
        entrypoint = data.get('entrypoint')
        skills.append(
            SkillDefinition(
                name=name,
                description=description,
                agents=agents,
                path=str(child),
                entrypoint=str(entrypoint) if entrypoint else None,
            )
        )
    return skills


def execute_skill_remote(
    skill_name: str,
    command: list[str],
    root: str | Path = 'skills',
    workspace: str | Path | None = None,
    runner=None,
) -> str:
    skills = {skill.name: skill for skill in load_skills(root)}
    if skill_name not in skills:
        raise KeyError(f'Unknown skill: {skill_name}')

    cwd = Path(skills[skill_name].path)
    if workspace is not None:
        destination = Path(workspace) / '.cisai' / 'skills' / skill_name
        if destination.exists():
            rmtree(destination)
        destination.parent.mkdir(parents=True, exist_ok=True)
        copytree(cwd, destination)
        cwd = destination

    if runner is None:
        return f'{skill_name} prepared at {cwd}; no sandbox runner available.'
    return runner(command, str(cwd))
