import { openHands } from "./open-hands-axios";

export interface CisaiAgent {
  name: string;
  purpose: string;
  tools: string[];
  templates: string[];
}

export interface CisaiTemplate {
  id: string;
  label: string;
  agents: string[];
  skills: string[];
  folders: string[];
}

export interface CisaiSkill {
  name: string;
  description: string;
  agents: string[];
  path: string;
  entrypoint?: string | null;
}

export interface CisaiStatus {
  memory_path: string;
  conversations: number;
  events: number;
  latest_event_at: string | null;
  events_by_agent: Record<string, number>;
  forge_ready: boolean;
}

interface CisaiAgentPage {
  items: CisaiAgent[];
}

class CisaiService {
  static async getAgents(): Promise<CisaiAgent[]> {
    const { data } = await openHands.get<CisaiAgentPage>(
      "/api/v1/cisai/agents",
    );
    return data.items;
  }

  static async getStatus(): Promise<CisaiStatus> {
    const { data } = await openHands.get<CisaiStatus>("/api/v1/cisai/status");
    return data;
  }

  static async getTemplates(): Promise<CisaiTemplate[]> {
    const { data } = await openHands.get<CisaiTemplate[]>(
      "/api/v1/cisai/templates",
    );
    return data;
  }

  static async getSkills(): Promise<CisaiSkill[]> {
    const { data } = await openHands.get<CisaiSkill[]>("/api/v1/cisai/skills");
    return data;
  }
}

export default CisaiService;
