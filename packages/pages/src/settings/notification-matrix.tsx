"use client";

import { toast } from "@tibeb-ui/feedback";
import { useControllableState } from "@tibeb-ui/hooks";
import { Checkbox } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { useId, useState, type ReactNode } from "react";

export interface NotificationChannel {
  id: string;
  /** "Email", "Push", "SMS". */
  label: string;
  /** Decorative, beside the label. */
  icon?: ReactNode;
}

export interface NotificationTopic {
  id: string;
  label: string;
  description?: string;
  /** Rows with the same group sit under one heading, in the order they first appear. */
  group?: string;
  /** The channels this topic can use. Defaults to every channel. */
  channels?: readonly string[];
}

/** The channels turned on for each topic, by topic id. */
export type NotificationPreferences = Record<string, readonly string[]>;

export interface NotificationChange {
  topic: NotificationTopic;
  channel: NotificationChannel;
  enabled: boolean;
}

export interface NotificationMatrixLabels {
  caption: string;
  topic: string;
  toggle: (channel: string, topic: string) => string;
  unavailable: string;
  turnedOn: (channel: string, topic: string) => string;
  turnedOff: (channel: string, topic: string) => string;
  failed: string;
}

export const defaultNotificationMatrixLabels: NotificationMatrixLabels = {
  caption: "Notifications",
  topic: "Notification",
  toggle: (channel, topic) => `${channel}: ${topic}`,
  unavailable: "Not available",
  turnedOn: (channel, topic) => `${channel} on for ${topic}`,
  turnedOff: (channel, topic) => `${channel} off for ${topic}`,
  failed: "The change wasn't saved. Try again.",
};

export interface NotificationMatrixProps {
  channels: readonly NotificationChannel[];
  topics: readonly NotificationTopic[];
  value?: NotificationPreferences;
  defaultValue?: NotificationPreferences;
  /**
   * Saves one change. The box changes at once; if this throws, it changes back and the error
   * is shown.
   */
  onChange?: (value: NotificationPreferences, change: NotificationChange) => Promise<void> | void;
  disabled?: boolean;
  labels?: Partial<NotificationMatrixLabels>;
  className?: string;
}

/**
 * Which notifications go where: a table of topics and channels with a box for each pair. Each
 * change saves on its own and is confirmed to screen readers.
 */
export function NotificationMatrix({
  channels,
  topics,
  value: valueProp,
  defaultValue = {},
  onChange,
  disabled = false,
  labels: labelsProp,
  className,
}: NotificationMatrixProps) {
  const labels = { ...defaultNotificationMatrixLabels, ...labelsProp };
  const captionId = useId();
  const [value, setValue] = useControllableState<NotificationPreferences>({
    value: valueProp,
    defaultValue,
  });
  // Shown at once while a change saves, so the box never waits for the network.
  const [optimistic, setOptimistic] = useState<NotificationPreferences | null>(null);
  const [message, setMessage] = useState("");
  const shown = optimistic ?? value;

  const groups: Array<{ name: string | undefined; topics: NotificationTopic[] }> = [];
  for (const topic of topics) {
    const group = groups.find((entry) => entry.name === topic.group);
    if (group) group.topics.push(topic);
    else groups.push({ name: topic.group, topics: [topic] });
  }

  async function toggle(topic: NotificationTopic, channel: NotificationChannel, enabled: boolean) {
    const current = shown[topic.id] ?? [];
    const nextChannels = enabled
      ? channels.map((entry) => entry.id).filter((id) => id === channel.id || current.includes(id))
      : current.filter((id) => id !== channel.id);
    const next = { ...shown, [topic.id]: nextChannels };
    setOptimistic(next);
    try {
      await onChange?.(next, { topic, channel, enabled });
      setValue(next);
      setMessage(
        enabled
          ? labels.turnedOn(channel.label, topic.label)
          : labels.turnedOff(channel.label, topic.label),
      );
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : labels.failed);
    } finally {
      setOptimistic(null);
    }
  }

  return (
    <div data-slot="notification-matrix" className={cn("grid min-w-0 gap-2", className)}>
      {/*
        A table on wide cards. On narrow ones each notification stacks above its channels, which
        get visible names, so nothing scrolls sideways. A scroll box must be positioned, so the
        sr-only caption stays clipped.
      */}
      <div className="@container/matrix relative overflow-x-auto rounded-lg border">
        <table
          aria-labelledby={captionId}
          className="block w-full border-collapse text-sm @md/matrix:table [&>tbody:first-of-type>tr:first-child]:border-t-0 @md/matrix:[&>tbody:first-of-type>tr:first-child]:border-t"
        >
          <caption id={captionId} className="sr-only">
            {labels.caption}
          </caption>
          <thead className="hidden bg-muted text-muted-foreground @md/matrix:table-header-group">
            <tr>
              <th scope="col" className="px-4 py-2.5 text-start font-medium">
                {labels.topic}
              </th>
              {channels.map((channel) => (
                <th
                  key={channel.id}
                  scope="col"
                  className="w-24 px-3 py-2.5 text-center font-medium"
                >
                  <span className="inline-flex items-center gap-1.5 [&_svg]:size-4">
                    {channel.icon ? <span aria-hidden="true">{channel.icon}</span> : null}
                    {channel.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group, groupIndex) => (
            <tbody
              key={group.name ?? `group-${String(groupIndex)}`}
              className="block @md/matrix:table-row-group"
            >
              {group.name ? (
                <tr className="block border-t @md/matrix:table-row">
                  <th
                    scope="colgroup"
                    colSpan={channels.length + 1}
                    className="block bg-surface px-4 pt-4 pb-1 text-start text-xs font-semibold tracking-wide text-muted-foreground uppercase @md/matrix:table-cell"
                  >
                    {group.name}
                  </th>
                </tr>
              ) : null}
              {group.topics.map((topic) => (
                <tr
                  key={topic.id}
                  className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t px-4 py-3 @md/matrix:table-row"
                >
                  <th
                    scope="row"
                    className="basis-full text-start font-normal @md/matrix:table-cell @md/matrix:px-4 @md/matrix:py-3 @md/matrix:align-top"
                  >
                    <span className="block font-medium text-foreground">{topic.label}</span>
                    {topic.description ? (
                      <span className="block text-muted-foreground">{topic.description}</span>
                    ) : null}
                  </th>
                  {channels.map((channel) => {
                    const available = !topic.channels || topic.channels.includes(channel.id);
                    return (
                      <td
                        key={channel.id}
                        className={cn(
                          "@md/matrix:table-cell @md/matrix:px-3 @md/matrix:py-3 @md/matrix:text-center @md/matrix:align-top",
                          !available && "hidden",
                        )}
                      >
                        {available ? (
                          <label className="inline-flex cursor-pointer items-center gap-2 align-middle">
                            <Checkbox
                              aria-label={labels.toggle(channel.label, topic.label)}
                              checked={(shown[topic.id] ?? []).includes(channel.id)}
                              disabled={disabled}
                              onCheckedChange={(checked) =>
                                void toggle(topic, channel, checked === true)
                              }
                            />
                            <span className="@md/matrix:hidden">{channel.label}</span>
                          </label>
                        ) : (
                          <span className="text-muted-foreground">
                            <span aria-hidden="true">—</span>
                            <span className="sr-only">{labels.unavailable}</span>
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}
