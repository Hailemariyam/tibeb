"use client";

import { Timeline, TimelineItem, type TimelineTone } from "@tibeb-ui/data-display";
import { Alert, AlertDescription, toast } from "@tibeb-ui/feedback";
import { FileUploader, type FileUploaderHandle, type FileUploaderLabels } from "@tibeb-ui/forms";
import { ConfirmDialog } from "@tibeb-ui/overlays";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  getInitials,
  IconButton,
  Link,
} from "@tibeb-ui/ui";
import { cn, formatFileSize } from "@tibeb-ui/utils";
import {
  File as FileIcon,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { formatDate, toDate, type DateInput } from "../website/shared.js";

/* -------------------------------------------------------------------------------------------- */
/* Activity                                                                                     */
/* -------------------------------------------------------------------------------------------- */

export interface ActivityActor {
  name: string;
  avatarSrc?: string;
}

export interface ActivityItem {
  id: string;
  /** What happened. Name the actor in it: "Selam Bekele sent invoice INV-1042". */
  title: ReactNode;
  description?: ReactNode;
  at: DateInput;
  /** Shows their avatar as the marker. */
  actor?: ActivityActor;
  tone?: TimelineTone;
  icon?: ReactNode;
}

export interface ActivityFeedLabels {
  empty: string;
  loadMore: string;
  loadMoreFailed: string;
}

export const defaultActivityFeedLabels: ActivityFeedLabels = {
  empty: "No activity yet.",
  loadMore: "Show earlier activity",
  loadMoreFailed: "Earlier activity couldn't be loaded. Try again.",
};

export interface ActivityFeedProps {
  items: readonly ActivityItem[];
  /** Names the list. Defaults to "Activity". */
  label?: string;
  /** Defaults to "relative" ("3 hours ago", with the exact time on hover). */
  timeFormat?: "relative" | "absolute";
  /** The moment relative times count from. Defaults to now. */
  now?: DateInput;
  locale?: string;
  /** Loads older items. Throw an Error to show a message. */
  onLoadMore?: () => unknown;
  /** More items can be loaded. */
  hasMore?: boolean;
  labels?: Partial<ActivityFeedLabels>;
  className?: string;
}

/** A record's history, newest first: who did what, and when. */
export function ActivityFeed({
  items,
  label = "Activity",
  timeFormat = "relative",
  now,
  locale,
  onLoadMore,
  hasMore = false,
  labels: labelsProp,
  className,
}: ActivityFeedProps) {
  const labels = { ...defaultActivityFeedLabels, ...labelsProp };
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const requested = useRef(false);

  // When the last page arrives the button goes away; keep focus in the feed instead of <body>.
  useEffect(() => {
    if (hasMore || !requested.current) return;
    requested.current = false;
    if (document.activeElement === document.body || document.activeElement === null) {
      list.current?.focus();
    }
  }, [hasMore]);

  async function loadMore() {
    if (!onLoadMore || pending) return;
    requested.current = true;
    setPending(true);
    setFailed(null);
    try {
      await onLoadMore();
    } catch (reason) {
      setFailed(reason instanceof Error && reason.message ? reason.message : labels.loadMoreFailed);
    } finally {
      setPending(false);
    }
  }

  if (items.length === 0) {
    return <p className={cn("text-sm text-muted-foreground", className)}>{labels.empty}</p>;
  }

  return (
    <div data-slot="activity-feed" className={cn("grid grid-cols-1 gap-4", className)}>
      <Timeline ref={list} aria-label={label} tabIndex={-1} className="outline-none">
        {items.map((item) => (
          <TimelineItem
            key={item.id}
            title={item.title}
            description={item.description}
            time={toDate(item.at)}
            timeFormat={timeFormat}
            {...(now === undefined ? {} : { now: toDate(now) })}
            {...(locale ? { locale } : {})}
            {...(item.tone ? { tone: item.tone } : {})}
            {...(item.icon ? { icon: item.icon } : {})}
            {...(item.actor
              ? {
                  avatar: (
                    // The actor is named in the title; the face is decoration.
                    <Avatar aria-hidden="true" size="xs">
                      {item.actor.avatarSrc ? (
                        <AvatarImage src={item.actor.avatarSrc} alt="" />
                      ) : null}
                      <AvatarFallback>{getInitials(item.actor.name)}</AvatarFallback>
                    </Avatar>
                  ),
                }
              : {})}
          />
        ))}
      </Timeline>
      {failed ? (
        <p role="alert" className="text-sm text-destructive">
          {failed}
        </p>
      ) : null}
      {hasMore && onLoadMore ? (
        <Button
          variant="outline"
          size="sm"
          className="justify-self-start"
          loading={pending}
          onClick={() => void loadMore()}
        >
          {labels.loadMore}
        </Button>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Related records                                                                              */
/* -------------------------------------------------------------------------------------------- */

export interface RelatedItem {
  id: string;
  title: string;
  /** Opens the record. The whole row is the link. */
  href?: string;
  description?: ReactNode;
  /** At the end of the row, such as an amount or a date. */
  meta?: ReactNode;
  /** A status badge. */
  status?: ReactNode;
  /** Before the text, such as an avatar or a logo. Decorative: the title names the row. */
  media?: ReactNode;
}

export interface RelatedListProps {
  items: readonly RelatedItem[];
  /** Names the list. */
  label: string;
  /** Shown when there are no items. */
  empty?: ReactNode;
  /** Below the list, such as a "View all invoices" link. */
  footer?: ReactNode;
  className?: string;
}

/** Records linked to this one, such as a customer's invoices, as a list of rows. */
export function RelatedList({ items, label, empty, footer, className }: RelatedListProps) {
  return (
    <div data-slot="related-list" className={cn("grid grid-cols-1 gap-3", className)}>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <ul
          aria-label={label}
          className="divide-y overflow-hidden rounded-xl border bg-surface text-surface-foreground"
        >
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                "relative flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3",
                item.href &&
                  "hover:bg-muted/50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring",
              )}
            >
              {item.media ? (
                <span aria-hidden="true" className="shrink-0">
                  {item.media}
                </span>
              ) : null}
              <div className="grid min-w-0 flex-1 basis-48 gap-0.5">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                  {item.href ? (
                    // The link covers the row, so the whole row opens the record.
                    <Link
                      href={item.href}
                      unstyled
                      className="outline-none after:absolute after:inset-0"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                  {item.status}
                </p>
                {item.description ? (
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              {item.meta ? (
                <div className="text-sm text-muted-foreground tabular-nums">{item.meta}</div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {footer}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Attachments                                                                                  */
/* -------------------------------------------------------------------------------------------- */

export interface Attachment {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  /** MIME type, for the icon. */
  type?: string;
  /** Downloads the file. Without it, `onOpen` (if given) opens it. */
  href?: string;
  uploadedAt?: DateInput;
  uploadedBy?: string;
}

export interface AttachmentLabels {
  /** Names the file list. */
  files: string;
  empty: string;
  upload: (count: number) => string;
  uploading: string;
  uploaded: (count: number) => string;
  uploadFailed: string;
  remove: (name: string) => string;
  removeTitle: (name: string) => string;
  removeDescription: string;
  removeConfirm: string;
  removed: (name: string) => string;
  /** "12 Dec 2026 by Selam Bekele". */
  uploadedBy: (date: string | undefined, name: string | undefined) => string;
}

export const defaultAttachmentLabels: AttachmentLabels = {
  files: "Files",
  empty: "No files yet.",
  upload: (count) => (count === 1 ? "Upload file" : `Upload ${count} files`),
  uploading: "Uploading…",
  uploaded: (count) => (count === 1 ? "1 file uploaded." : `${count} files uploaded.`),
  uploadFailed: "The upload failed. Try again.",
  remove: (name) => `Remove ${name}`,
  removeTitle: (name) => `Remove ${name}?`,
  removeDescription: "The file is deleted for everyone who can see this record.",
  removeConfirm: "Remove file",
  removed: (name) => `${name} removed`,
  uploadedBy: (date, name) => [date, name ? `by ${name}` : undefined].filter(Boolean).join(" "),
};

function attachmentIcon(file: Attachment) {
  const type = file.type ?? "";
  if (type.startsWith("image/")) return FileImage;
  if (/sheet|excel|csv/.test(type) || /\.(csv|xlsx?)$/i.test(file.name)) return FileSpreadsheet;
  if (/zip|compressed|tar/.test(type) || /\.(zip|rar|7z|tar|gz)$/i.test(file.name)) {
    return FileArchive;
  }
  if (
    type === "application/pdf" ||
    type.startsWith("text/") ||
    /\.(pdf|docx?|txt)$/i.test(file.name)
  ) {
    return FileText;
  }
  return FileIcon;
}

export interface AttachmentListProps {
  files: readonly Attachment[];
  /** Uploads chosen files. Resolve when stored (and add them to `files`); throw to show why not. */
  onUpload?: (files: File[]) => unknown;
  /** Removes a file after confirmation. */
  onRemove?: (file: Attachment) => unknown;
  /** Opens a file without an `href`, such as in a preview dialog. */
  onOpen?: (file: Attachment) => void;
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  maxFiles?: number;
  /** Under the drop zone, such as "PDF or images, up to 10 MB". */
  uploadHint?: ReactNode;
  locale?: string;
  labels?: Partial<AttachmentLabels>;
  uploaderLabels?: FileUploaderLabels;
  className?: string;
}

/** Files attached to a record: download, remove after confirmation, and upload more. */
export function AttachmentList({
  files,
  onUpload,
  onRemove,
  onOpen,
  accept,
  maxSize,
  maxFiles,
  uploadHint,
  locale,
  labels: labelsProp,
  uploaderLabels,
  className,
}: AttachmentListProps) {
  const labels = { ...defaultAttachmentLabels, ...labelsProp };
  const [chosen, setChosen] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [removing, setRemoving] = useState<{ open: boolean; file?: Attachment }>({ open: false });
  const uploader = useRef<FileUploaderHandle>(null);
  const list = useRef<HTMLUListElement>(null);
  const removeOpener = useRef<HTMLElement | null>(null);
  const listId = useId();

  async function upload() {
    if (!onUpload || chosen.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      await onUpload(chosen);
      const count = chosen.length;
      // Commit first: the drop zone is still disabled until `uploading` is false.
      flushSync(() => {
        setUploading(false);
        setChosen([]);
        setMessage(labels.uploaded(count));
      });
      // The upload button went away with the chosen files; return to the drop zone.
      uploader.current?.focus();
    } catch (reason) {
      setUploading(false);
      setUploadError(
        reason instanceof Error && reason.message ? reason.message : labels.uploadFailed,
      );
    }
  }

  return (
    <div data-slot="attachment-list" className={cn("grid grid-cols-1 gap-4", className)}>
      {files.length === 0 ? (
        <p className="text-sm text-muted-foreground">{labels.empty}</p>
      ) : (
        <ul
          ref={list}
          id={listId}
          aria-label={labels.files}
          tabIndex={-1}
          className="divide-y rounded-xl border bg-surface text-surface-foreground outline-none"
        >
          {files.map((file) => {
            const Icon = attachmentIcon(file);
            const details = [
              formatFileSize(file.size, locale ? { locale } : {}),
              labels.uploadedBy(
                file.uploadedAt === undefined
                  ? undefined
                  : formatDate(file.uploadedAt, locale, { dateStyle: "medium" }),
                file.uploadedBy,
              ),
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={file.id} className="flex items-center gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                >
                  <Icon className="size-4" />
                </span>
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="truncate text-sm font-medium">
                    {file.href ? (
                      // A plain anchor: client routers would try to open a file URL as a page.
                      <a
                        href={file.href}
                        download={file.name}
                        className="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {file.name}
                      </a>
                    ) : onOpen ? (
                      <button
                        type="button"
                        onClick={() => onOpen(file)}
                        className="max-w-full truncate rounded-sm text-start underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {file.name}
                      </button>
                    ) : (
                      file.name
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">{details}</p>
                </div>
                {onRemove ? (
                  <IconButton
                    variant="ghost"
                    size="sm"
                    label={labels.remove(file.name)}
                    className="text-muted-foreground"
                    onClick={(event) => {
                      removeOpener.current = event.currentTarget;
                      setRemoving({ open: true, file });
                    }}
                  >
                    <Trash2 />
                  </IconButton>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {onUpload ? (
        <div className="grid grid-cols-1 gap-3">
          <FileUploader
            ref={uploader}
            value={chosen}
            onValueChange={(next) => {
              setChosen(next);
              setUploadError(null);
            }}
            multiple
            {...(accept ? { accept } : {})}
            {...(maxSize ? { maxSize } : {})}
            {...(maxFiles ? { maxFiles } : {})}
            {...(uploadHint ? { hint: uploadHint } : {})}
            disabled={uploading}
            {...(uploaderLabels ? { labels: uploaderLabels } : {})}
          />
          {uploadError ? (
            <Alert tone="destructive">
              <AlertDescription>{uploadError}</AlertDescription>
            </Alert>
          ) : null}
          {chosen.length > 0 ? (
            <Button
              startIcon={<Upload />}
              className="justify-self-start"
              loading={uploading}
              loadingText={labels.uploading}
              onClick={() => void upload()}
            >
              {labels.upload(chosen.length)}
            </Button>
          ) : null}
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {message}
      </p>

      {onRemove ? (
        <ConfirmDialog
          open={removing.open}
          onOpenChange={(open) => setRemoving((current) => ({ ...current, open }))}
          title={labels.removeTitle(removing.file?.name ?? "")}
          description={labels.removeDescription}
          confirmLabel={labels.removeConfirm}
          tone="destructive"
          onConfirm={async () => {
            const file = removing.file;
            if (!file) return;
            await onRemove(file);
            toast.success(labels.removed(file.name));
          }}
          onCloseAutoFocus={(event) => {
            const opener = removeOpener.current;
            removeOpener.current = null;
            if (opener?.isConnected) return;
            // The removed file's row is gone: stay in the list, or on the upload area.
            event.preventDefault();
            if (list.current) list.current.focus();
            else uploader.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
}
