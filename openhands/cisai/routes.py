from __future__ import annotations

import asyncio
import json
from typing import Any

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from openhands.app_server.utils.dependencies import get_dependencies
from openhands.cisai.memory import get_memory_store
from openhands.cisai.orchestrator.agents import AGENTS
from openhands.cisai.orchestrator.agents.forge import (
    propose_improvements,
    should_run_forge,
)
from openhands.cisai.orchestrator.tools import delegate_to_agent
from openhands.cisai.skills import load_skills
from openhands.cisai.templates import list_templates

router = APIRouter(
    prefix='/cisai',
    tags=['CISAI'],
    dependencies=get_dependencies(),
)


class DelegateRequest(BaseModel):
    agent_name: str
    task: str
    conversation_id: str | None = None


@router.get('/agents')
async def get_agents() -> dict[str, list[dict[str, Any]]]:
    templates_by_agent: dict[str, list[str]] = {name: [] for name in AGENTS}
    for template in list_templates():
        for agent_name in template['agents']:
            if agent_name in templates_by_agent:
                templates_by_agent[agent_name].append(template['id'])

    return {
        'items': [
            {
                'name': agent.name,
                'purpose': agent.purpose,
                'tools': list(agent.tools),
                'templates': templates_by_agent[agent.name],
            }
            for agent in AGENTS.values()
        ]
    }


@router.get('/status')
async def get_status() -> dict[str, Any]:
    status = get_memory_store().status()
    return {**status, 'forge_ready': should_run_forge(status['events'])}


@router.get('/templates')
async def get_templates() -> list[dict[str, Any]]:
    return list_templates()


@router.get('/skills')
async def get_skills() -> list[dict[str, Any]]:
    return [skill.__dict__ for skill in load_skills()]


@router.post('/delegate')
async def delegate(request: DelegateRequest) -> dict[str, str]:
    result = delegate_to_agent(request.agent_name, request.task)
    if request.conversation_id:
        get_memory_store().record_event(
            request.conversation_id,
            result['agent'],
            'delegation',
            result['summary'],
        )
    return result


@router.get('/agent-traces/{conversation_id}')
async def get_agent_traces(conversation_id: str) -> list[dict[str, Any]]:
    return get_memory_store().list_events(conversation_id)


@router.get('/agent-traces/{conversation_id}/stream')
async def stream_agent_traces(conversation_id: str) -> StreamingResponse:
    async def events():
        last_id = 0
        while True:
            rows = get_memory_store().list_events(conversation_id, last_id)
            for row in rows:
                last_id = int(row['id'])
                event_name = (
                    row['kind'] if row['kind'] in {'thought', 'activity'} else 'trace'
                )
                yield f'event: {event_name}\ndata: {json.dumps(row)}\n\n'
            await asyncio.sleep(1)

    return StreamingResponse(events(), media_type='text/event-stream')


@router.post('/forge/run')
async def run_forge(conversation_id: str | None = None) -> dict[str, Any]:
    store = get_memory_store()
    proposals = propose_improvements(store.recent_text())
    if conversation_id:
        for proposal in proposals:
            store.record_event(conversation_id, 'forge', 'improvement', proposal)
    return {'proposals': proposals}
