"use client";

import { toast } from "@tibeb-ui/feedback";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import { Badge, Button, Input, SegmentedControl } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export interface Integration {
  id: string;
  name: string;
  description: string;
  /** A logo or icon, decorative: the name is beside it. */
  logo?: ReactNode;
  /** For the category filter: "Payments", "Accounting". */
  category?: string;
  connected: boolean;
  /** While connected: "Connected as finance@selam.example". */
  detail?: string;
}

export interface IntegrationListLabels {
  search: string;
  categories: string;
  all: string;
  connected: string;
  connect: string;
  connectNamed: (name: string) => string;
  connectedToast: (name: string) => string;
  configure: string;
  configureNamed: (name: string) => string;
  disconnect: string;
  disconnectNamed: (name: string) => string;
  disconnectTitle: (name: string) => string;
  disconnectDescription: (name: string) => string;
  disconnectedToast: (name: string) => string;
  noMatches: (query: string) => string;
  results: (count: number) => string;
  failed: string;
}

export const defaultIntegrationListLabels: IntegrationListLabels = {
  search: "Search integrations",
  categories: "Category",
  all: "All",
  connected: "Connected",
  connect: "Connect",
  connectNamed: (name) => `Connect ${name}`,
  connectedToast: (name) => `${name} connected`,
  configure: "Settings",
  configureNamed: (name) => `Settings for ${name}`,
  disconnect: "Disconnect",
  disconnectNamed: (name) => `Disconnect ${name}`,
  disconnectTitle: (name) => `Disconnect ${name}?`,
  disconnectDescription: (name) =>
    `${name} stops receiving updates at once. You can connect it again later.`,
  disconnectedToast: (name) => `${name} disconnected`,
  noMatches: (query) => `No integrations match “${query}”.`,
  results: (count) => `${String(count)} ${count === 1 ? "integration" : "integrations"}`,
  failed: "That didn't work. Try again.",
};

export interface IntegrationListProps {
  integrations: readonly Integration[];
  /**
   * Connects one: start OAuth, open your own setup dialog, or save at once. Mark it connected
   * in `integrations` when it succeeds; throw an Error to show it.
   */
  onConnect: (integration: Integration) => Promise<void> | void;
  /** Disconnects one after confirmation. Throw an Error to show it in the dialog. */
  onDisconnect: (integration: Integration) => Promise<void> | void;
  /** Opens settings for a connected integration. */
  onConfigure?: (integration: Integration) => void;
  /** Show the search box. Defaults to true with more than six integrations. */
  searchable?: boolean;
  /** The heading element for each integration's name. Defaults to "h3". */
  titleAs?: "h3" | "h4";
  labels?: Partial<IntegrationListLabels>;
  className?: string;
}

/**
 * The tools an account connects to, as cards with connect, settings and disconnect. A search
 * box and a category filter appear when the list is long enough to need them.
 */
export function IntegrationList({
  integrations,
  onConnect,
  onDisconnect,
  onConfigure,
  searchable = integrations.length > 6,
  titleAs: Title = "h3",
  labels: labelsProp,
  className,
}: IntegrationListProps) {
  const labels = { ...defaultIntegrationListLabels, ...labelsProp };
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [pending, setPending] = useState<string | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  // After connecting, the card's buttons change; focus its first button once they render.
  const focusAfterUpdate = useRef<string | null>(null);

  function focusCard(id: string) {
    const card = grid.current?.querySelector<HTMLElement>(`[data-integration="${CSS.escape(id)}"]`);
    (card?.querySelector<HTMLElement>("button") ?? grid.current)?.focus();
  }

  useEffect(() => {
    if (focusAfterUpdate.current === null) return;
    focusCard(focusAfterUpdate.current);
    focusAfterUpdate.current = null;
  }, [integrations]);

  const categories = [
    ...new Set(integrations.flatMap((entry) => (entry.category ? [entry.category] : []))),
  ];
  const needle = query.trim().toLowerCase();
  const shown = integrations.filter(
    (entry) =>
      (category === "all" || entry.category === category) &&
      (!needle ||
        entry.name.toLowerCase().includes(needle) ||
        entry.description.toLowerCase().includes(needle)),
  );

  async function connect(integration: Integration) {
    setPending(integration.id);
    try {
      await onConnect(integration);
      focusAfterUpdate.current = integration.id;
      toast.success(labels.connectedToast(integration.name));
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : labels.failed);
    } finally {
      setPending(null);
    }
  }

  return (
    <div
      data-slot="integration-list"
      className={cn("@container/integrations grid min-w-0 gap-4", className)}
    >
      {searchable || categories.length > 1 ? (
        <div className="flex flex-wrap items-center gap-3">
          {searchable ? (
            <div className="relative min-w-0 flex-1 basis-56">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <label htmlFor={searchId} className="sr-only">
                {labels.search}
              </label>
              <Input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.search}
                className="ps-9"
              />
            </div>
          ) : null}
          {categories.length > 1 ? (
            <div className="relative max-w-full overflow-x-auto">
              <SegmentedControl
                aria-label={labels.categories}
                value={category}
                onValueChange={setCategory}
                options={[
                  { value: "all", label: labels.all },
                  ...categories.map((entry) => ({ value: entry, label: entry })),
                ]}
              />
            </div>
          ) : null}
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {needle || category !== "all" ? labels.results(shown.length) : ""}
      </p>
      {shown.length === 0 ? (
        <p className="rounded-lg border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          {labels.noMatches(query.trim())}
        </p>
      ) : (
        <ul
          ref={grid}
          tabIndex={-1}
          aria-label={labels.results(shown.length)}
          className="grid grid-cols-1 gap-4 outline-none @xl/integrations:grid-cols-2"
        >
          {shown.map((integration) => (
            <li
              key={integration.id}
              data-integration={integration.id}
              className="flex min-w-0 flex-col gap-3 rounded-xl border bg-surface p-4 text-surface-foreground"
            >
              <div className="flex items-start gap-3">
                {integration.logo ? (
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border bg-muted [&_svg]:size-5"
                  >
                    {integration.logo}
                  </span>
                ) : null}
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Title className="font-semibold text-foreground">{integration.name}</Title>
                    {integration.connected ? (
                      <Badge tone="success">
                        <CircleCheck aria-hidden="true" />
                        {labels.connected}
                      </Badge>
                    ) : null}
                  </div>
                  {integration.category ? (
                    <p className="text-xs text-muted-foreground">{integration.category}</p>
                  ) : null}
                </div>
              </div>
              <p className="text-sm text-pretty text-muted-foreground">{integration.description}</p>
              {integration.connected && integration.detail ? (
                <p className="text-sm text-foreground">{integration.detail}</p>
              ) : null}
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                {integration.connected ? (
                  <>
                    {onConfigure ? (
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={labels.configureNamed(integration.name)}
                        onClick={() => onConfigure(integration)}
                      >
                        {labels.configure}
                      </Button>
                    ) : null}
                    <ConfirmDialog
                      tone="destructive"
                      trigger={
                        <Button
                          variant="ghost"
                          size="sm"
                          data-action="disconnect"
                          aria-label={labels.disconnectNamed(integration.name)}
                        >
                          {labels.disconnect}
                        </Button>
                      }
                      title={labels.disconnectTitle(integration.name)}
                      description={labels.disconnectDescription(integration.name)}
                      confirmLabel={labels.disconnect}
                      onConfirm={async () => {
                        await onDisconnect(integration);
                        toast.success(labels.disconnectedToast(integration.name));
                      }}
                      onCloseAutoFocus={(event) => {
                        // After a disconnect its button is gone: focus the card's Connect.
                        const card = grid.current?.querySelector(
                          `[data-integration="${CSS.escape(integration.id)}"]`,
                        );
                        if (card?.querySelector("[data-action=disconnect]")) return;
                        event.preventDefault();
                        focusCard(integration.id);
                      }}
                    />
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={labels.connectNamed(integration.name)}
                    loading={pending === integration.id}
                    onClick={() => void connect(integration)}
                  >
                    {labels.connect}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
