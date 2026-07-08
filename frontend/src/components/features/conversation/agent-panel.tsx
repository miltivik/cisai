import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useConversationId } from "#/hooks/use-conversation-id";

type AgentTrace = {
  id: number;
  agent: string;
  kind: string;
  content: string;
  created_at: string;
};

const CISAI_AGENTS = [
  ["spectre", "OSINT"],
  ["breach", "Vuln checks"],
  ["byte", "Code"],
  ["anchor", "Remediation"],
  ["ghost", "Controls"],
  ["deadeye", "Binaries"],
  ["masque", "Awareness"],
  ["bastion", "Infra"],
  ["shade", "Evidence"],
  ["forge", "Prompts"],
] as const;

function getBackendBaseUrl() {
  return `${window.location.protocol}//${
    import.meta.env.VITE_BACKEND_BASE_URL || window.location.host
  }`;
}

function formatContent(content: string) {
  try {
    const parsed = JSON.parse(content) as Record<string, unknown>;
    if (typeof parsed.text === "string") return parsed.text;
  } catch {
    // plain trace text
  }
  return content;
}

export function AgentPanel() {
  const { t } = useTranslation();
  const { conversationId } = useConversationId();
  const [traces, setTraces] = useState<AgentTrace[]>([]);

  const streamUrl = useMemo(() => {
    if (!conversationId || conversationId.startsWith("task-")) return null;
    const path = `/api/v1/cisai/agent-traces/${conversationId}/stream`;
    return `${getBackendBaseUrl()}${path}`;
  }, [conversationId]);

  useEffect(() => {
    if (!streamUrl) return undefined;

    const source = new EventSource(streamUrl, { withCredentials: true });
    const addTrace = (event: Event) => {
      const trace = JSON.parse((event as MessageEvent).data) as AgentTrace;
      setTraces((current) => [...current, trace].slice(-80));
    };
    source.addEventListener("trace", addTrace);
    source.addEventListener("thought", addTrace);
    source.addEventListener("activity", addTrace);

    return () => source.close();
  }, [streamUrl]);

  return (
    <aside className="flex max-h-64 w-full shrink-0 flex-col border-t border-border bg-card text-card-foreground lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
      <header className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">
          {t("CISAI$AGENT_PANEL")}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("CISAI$AGENT_PANEL_SUBTITLE")}
        </p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <section className="mb-4">
          <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
            {t("CISAI$AGENT_PANEL")}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {CISAI_AGENTS.map(([name, purpose]) => (
              <div
                key={name}
                className="rounded-md border border-border bg-muted px-2 py-1.5"
              >
                <div className="text-xs font-semibold uppercase text-red-300">
                  {name}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {purpose}
                </div>
              </div>
            ))}
          </div>
        </section>
        {traces.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {t("CISAI$AGENT_PANEL_EMPTY")}
          </p>
        )}
        <div className="flex flex-col gap-2">
          {traces.map((trace) => (
            <article
              key={trace.id}
              className="rounded-md border border-border bg-muted px-3 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase text-blue-300">
                  {trace.agent}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {trace.kind}
                </span>
              </div>
              {trace.kind === "thought" ? (
                <pre className="mt-2 max-h-44 overflow-y-auto whitespace-pre-wrap break-words rounded bg-background p-2 text-xs text-foreground">
                  {formatContent(trace.content)}
                </pre>
              ) : (
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">
                  {formatContent(trace.content)}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </aside>
  );
}
