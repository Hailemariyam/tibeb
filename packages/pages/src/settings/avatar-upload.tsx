"use client";

import { toast } from "@tibeb-ui/feedback";
import { acceptsFile } from "@tibeb-ui/forms";
import { Avatar, AvatarFallback, AvatarImage, Button, getInitials, Spinner } from "@tibeb-ui/ui";
import { cn, formatFileSize } from "@tibeb-ui/utils";
import { Upload } from "lucide-react";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { flushSync } from "react-dom";

export interface AvatarUploadLabels {
  upload: string;
  change: string;
  remove: string;
  /** Shown under the buttons. Gets the formatted size limit. */
  hint: (maxSize: string) => string;
  invalidType: string;
  tooLarge: (size: string, maxSize: string) => string;
  uploading: string;
  uploaded: string;
  removed: string;
  failed: string;
  alt: string;
}

export const defaultAvatarUploadLabels: AvatarUploadLabels = {
  upload: "Upload photo",
  change: "Change photo",
  remove: "Remove",
  hint: (maxSize) => `A square PNG, JPG or WebP image, up to ${maxSize}.`,
  invalidType: "Choose a PNG, JPG or WebP image.",
  tooLarge: (size, maxSize) => `That image is ${size}. Choose one up to ${maxSize}.`,
  uploading: "Uploading photo…",
  uploaded: "Photo updated",
  removed: "Photo removed",
  failed: "The photo didn't upload. Try again.",
  alt: "Your profile photo",
};

export interface AvatarUploadProps {
  /** The current photo. Without one, the initials of `name` show. */
  src?: string | null | undefined;
  name: string;
  /**
   * Uploads the chosen file. Resolve when it is saved, then pass the new `src`; throw an
   * `Error` to show its message. The chosen image previews while it uploads.
   */
  onUpload: (file: File) => Promise<void>;
  /** Removes the photo. Without it there is no Remove button. */
  onRemove?: () => Promise<void>;
  /** Defaults to PNG, JPG and WebP. */
  accept?: string;
  /** In bytes. Defaults to 5 MB. */
  maxSize?: number;
  locale?: string;
  labels?: Partial<AvatarUploadLabels>;
  className?: string;
}

/** A profile photo with upload, preview and remove. Files are checked before upload. */
export function AvatarUpload({
  src,
  name,
  onUpload,
  onRemove,
  accept = "image/png,image/jpeg,image/webp",
  maxSize = 5 * 1024 * 1024,
  locale,
  labels: labelsProp,
  className,
}: AvatarUploadProps) {
  const labels = { ...defaultAvatarUploadLabels, ...labelsProp };
  const input = useRef<HTMLInputElement>(null);
  const uploadButton = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const errorId = useId();
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The chosen image, shown until the new `src` arrives. Tied to the `src` it replaced, so a
  // new `src` takes over without an effect.
  const [preview, setPreview] = useState<{ url: string; over: string | null } | null>(null);
  const current = src ?? null;
  const shown = preview && preview.over === current ? preview.url : current;
  const previewUrl = preview?.url;

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const size = (bytes: number) => formatFileSize(bytes, { locale });

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Clear it, so choosing the same file again still fires a change.
    event.target.value = "";
    if (!file) return;
    if (!acceptsFile(file, accept)) {
      setError(labels.invalidType);
      return;
    }
    if (file.size > maxSize) {
      setError(labels.tooLarge(size(file.size), size(maxSize)));
      return;
    }
    setError(null);
    setPreview({ url: URL.createObjectURL(file), over: current });
    setBusy("upload");
    try {
      await onUpload(file);
      toast.success(labels.uploaded);
    } catch (caught) {
      setPreview(null);
      setError(caught instanceof Error && caught.message ? caught.message : labels.failed);
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!onRemove || busy) return;
    setError(null);
    setBusy("remove");
    let removed = false;
    try {
      await onRemove();
      removed = true;
      setPreview(null);
      toast.success(labels.removed);
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : labels.failed);
    }
    // Enable the upload button before focusing it: the Remove button is gone now.
    flushSync(() => setBusy(null));
    if (removed) uploadButton.current?.focus();
  }

  return (
    <div
      data-slot="avatar-upload"
      className={cn("flex flex-wrap items-center gap-x-5 gap-y-3", className)}
    >
      <div className="relative">
        <Avatar className="size-20 text-2xl" aria-busy={busy === "upload" || undefined}>
          {shown ? <AvatarImage src={shown} alt={labels.alt} className="object-cover" /> : null}
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        {busy === "upload" ? (
          <span className="absolute inset-0 grid place-items-center rounded-full bg-surface/70">
            <Spinner decorative size="lg" />
          </span>
        ) : null}
      </div>
      <div className="grid min-w-0 flex-1 basis-56 gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            ref={uploadButton}
            variant="outline"
            size="sm"
            startIcon={<Upload aria-hidden="true" />}
            loading={busy === "upload"}
            disabled={busy === "remove"}
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
            onClick={() => input.current?.click()}
          >
            {current ? labels.change : labels.upload}
          </Button>
          {onRemove && current ? (
            <Button
              variant="ghost"
              size="sm"
              loading={busy === "remove"}
              disabled={busy === "upload"}
              onClick={remove}
            >
              {labels.remove}
            </Button>
          ) : null}
        </div>
        <p id={hintId} className="text-xs text-muted-foreground">
          {labels.hint(size(maxSize))}
        </p>
        {error ? (
          <p id={errorId} role="alert" className="text-sm font-medium text-destructive-emphasis">
            {error}
          </p>
        ) : null}
        <span role="status" className="sr-only">
          {busy === "upload" ? labels.uploading : ""}
        </span>
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        data-slot="avatar-upload-input"
        onChange={choose}
      />
    </div>
  );
}
