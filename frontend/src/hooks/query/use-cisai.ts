import { useQuery } from "@tanstack/react-query";
import CisaiService, {
  CisaiAgent,
  CisaiSkill,
  CisaiStatus,
  CisaiTemplate,
} from "#/api/cisai-service";

const CISAI_STALE_TIME = 1000 * 60;

export const useCisaiAgents = () =>
  useQuery<CisaiAgent[]>({
    queryKey: ["cisai", "agents"],
    queryFn: CisaiService.getAgents,
    staleTime: CISAI_STALE_TIME,
  });

export const useCisaiStatus = () =>
  useQuery<CisaiStatus>({
    queryKey: ["cisai", "status"],
    queryFn: CisaiService.getStatus,
    staleTime: CISAI_STALE_TIME,
  });

export const useCisaiTemplates = () =>
  useQuery<CisaiTemplate[]>({
    queryKey: ["cisai", "templates"],
    queryFn: CisaiService.getTemplates,
    staleTime: CISAI_STALE_TIME,
  });

export const useCisaiSkills = () =>
  useQuery<CisaiSkill[]>({
    queryKey: ["cisai", "skills"],
    queryFn: CisaiService.getSkills,
    staleTime: CISAI_STALE_TIME,
  });
