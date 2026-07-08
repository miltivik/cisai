import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import {
  useCisaiAgents,
  useCisaiSkills,
  useCisaiStatus,
  useCisaiTemplates,
} from "#/hooks/query/use-cisai";
import { I18nKey } from "#/i18n/declaration";
import { Typography } from "#/ui/typography";

function PillList({ items }: { items: string[] }) {
  if (items.length === 0) {
    return <span className="text-xs text-tertiary-alt">-</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-sm border border-tertiary px-2 py-1 text-xs text-white"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-tertiary p-4">
      <p className="text-xs text-tertiary-alt">{label}</p>
      <div className="mt-1 text-sm font-semibold text-white break-words">
        {children}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col gap-4" data-testid="cisai-settings-loading">
      {["status", "agents", "templates", "skills"].map((item) => (
        <div key={item} className="h-16 rounded-md bg-tertiary animate-pulse" />
      ))}
    </div>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-sm text-tertiary-alt">{children}</p>;
}

function CisaiSettingsScreen() {
  const { t } = useTranslation();
  const agentsQuery = useCisaiAgents();
  const statusQuery = useCisaiStatus();
  const templatesQuery = useCisaiTemplates();
  const skillsQuery = useCisaiSkills();

  const isLoading =
    agentsQuery.isLoading ||
    statusQuery.isLoading ||
    templatesQuery.isLoading ||
    skillsQuery.isLoading;
  const isError =
    agentsQuery.isError ||
    statusQuery.isError ||
    templatesQuery.isError ||
    skillsQuery.isError;

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm text-red-400">
        {t(I18nKey.CISAI$LOAD_ERROR)}
      </p>
    );
  }

  const status = statusQuery.data;
  const agents = agentsQuery.data ?? [];
  const templates = templatesQuery.data ?? [];
  const skills = skillsQuery.data ?? [];
  const latestEvent = status?.latest_event_at
    ? new Date(status.latest_event_at).toLocaleString()
    : "-";
  const eventsByAgent = Object.entries(status?.events_by_agent ?? {});

  return (
    <div
      data-testid="cisai-settings-screen"
      className="flex flex-col gap-6 pb-8"
    >
      <p className="text-xs text-tertiary-alt">
        {t(I18nKey.CISAI$SETTINGS_DESCRIPTION)}
      </p>

      {status && (
        <section className="flex flex-col gap-3">
          <Typography.H3>{t(I18nKey.COMMON$STATUS)}</Typography.H3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Stat label={t(I18nKey.CISAI$CONVERSATIONS)}>
              {status.conversations}
            </Stat>
            <Stat label={t(I18nKey.CISAI$EVENTS)}>{status.events}</Stat>
            <Stat label={t(I18nKey.CISAI$LATEST_EVENT)}>{latestEvent}</Stat>
            <Stat label={t(I18nKey.CISAI$FORGE_READY)}>
              {status.forge_ready
                ? t(I18nKey.CISAI$READY)
                : t(I18nKey.CISAI$NOT_READY)}
            </Stat>
          </div>
          <Stat label={t(I18nKey.CISAI$MEMORY_PATH)}>{status.memory_path}</Stat>
          {eventsByAgent.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-tertiary-alt">
                {t(I18nKey.CISAI$EVENTS_BY_AGENT)}
              </p>
              <div className="flex flex-wrap gap-2">
                {eventsByAgent.map(([agent, count]) => (
                  <span
                    key={agent}
                    className="rounded-sm border border-tertiary px-2 py-1 text-xs text-white"
                  >
                    {agent}: {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <Typography.H3>{t(I18nKey.CISAI$AGENTS)}</Typography.H3>
        {agents.length === 0 && (
          <EmptyState>{t(I18nKey.CISAI$EMPTY)}</EmptyState>
        )}
        {agents.length > 0 && (
          <div className="rounded-md border border-tertiary divide-y divide-tertiary">
            {agents.map((agent) => (
              <div key={agent.name} className="flex flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Typography.H3>{agent.name}</Typography.H3>
                  <PillList items={agent.templates} />
                </div>
                <p className="text-sm text-tertiary-alt">{agent.purpose}</p>
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-tertiary-alt">
                    {t(I18nKey.CISAI$TOOLS)}
                  </p>
                  <PillList items={agent.tools} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <Typography.H3>{t(I18nKey.CISAI$TEMPLATES)}</Typography.H3>
        {templates.length === 0 && (
          <EmptyState>{t(I18nKey.CISAI$EMPTY)}</EmptyState>
        )}
        {templates.length > 0 && (
          <div className="rounded-md border border-tertiary divide-y divide-tertiary">
            {templates.map((template) => (
              <div key={template.id} className="flex flex-col gap-3 p-4">
                <div>
                  <Typography.H3>{template.label}</Typography.H3>
                  <p className="text-xs text-tertiary-alt">{template.id}</p>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-tertiary-alt">
                      {t(I18nKey.CISAI$AGENTS)}
                    </p>
                    <PillList items={template.agents} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-tertiary-alt">
                      {t(I18nKey.CISAI$SKILLS)}
                    </p>
                    <PillList items={template.skills} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-tertiary-alt">
                      {t(I18nKey.CISAI$FOLDERS)}
                    </p>
                    <PillList items={template.folders} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <Typography.H3>{t(I18nKey.CISAI$SKILLS)}</Typography.H3>
        {skills.length === 0 && (
          <EmptyState>{t(I18nKey.CISAI$EMPTY)}</EmptyState>
        )}
        {skills.length > 0 && (
          <div className="rounded-md border border-tertiary divide-y divide-tertiary">
            {skills.map((skill) => (
              <div key={skill.name} className="flex flex-col gap-2 p-4">
                <Typography.H3>{skill.name}</Typography.H3>
                {skill.description && (
                  <p className="text-sm text-tertiary-alt">
                    {skill.description}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-tertiary-alt">
                      {t(I18nKey.CISAI$AGENTS)}
                    </p>
                    <PillList items={skill.agents} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-xs text-tertiary-alt">
                      {t(I18nKey.COMMON$PATH)}
                    </p>
                    <p className="break-all text-xs text-white">{skill.path}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default CisaiSettingsScreen;
