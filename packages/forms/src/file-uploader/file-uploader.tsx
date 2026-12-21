"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { useSound } from "@tibeb-ui/sound";
import { Button, IconButton, Progress, useField, useFieldControlProps } from "@tibeb-ui/ui";
import { cn, formatFileSize, formatPercent } from "@tibeb-ui/utils";
import {
  CircleCheck,
  File as FileIcon,
  FileImage,
  FileSpreadsheet,
  FileText,
  Upload,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type DragEvent,
  type FocusEvent,
  type ReactNode,
  type Ref,
} from "react";

export type FileRejectionCode = "file-invalid-type" | "file-too-large" | "too-many-files";

export interface FileRejection {
  file: File;
  code: FileRejectionCode;
  /** A message that says what went wrong and how to fix it. */
  message: string;
}

/** A stable key for a file: use it for `progress` and `fileErrors`. */
export function getFileKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

/**
 * Whether a file matches an `accept` string like the native attribute: extensions (".pdf"),
 * MIME types ("application/pdf") and wildcards ("image/*"). An empty string accepts anything.
 */
export function acceptsFile(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token);
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return type === token;
    });
}

export interface FileUploaderLabels {
  /** Text in the drop zone. Defaults to "Drag files here, or". */
  dropzone?: ReactNode;
  /** The browse button. Defaults to "Browse files". */
  browse?: string;
  /** Shown while files are dragged over. Defaults to "Drop to add". */
  dropping?: ReactNode;
  /** Name of the file list. Defaults to "Selected files". */
  list?: string;
  /** Name of a remove button. Defaults to "Remove invoice.pdf". */
  remove?: (fileName: string) => string;
  /** Name of a progress bar. Defaults to "Uploading invoice.pdf". */
  uploading?: (fileName: string) => string;
  /** Shown when a file has finished uploading. Defaults to "Uploaded". */
  uploaded?: string;
  invalidType?: (file: File) => string;
  tooLarge?: (file: File, maxSize: number) => string;
  tooMany?: (file: File, maxFiles: number) => string;
}

export interface FileUploaderProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange" | "onBlur" | "ref"
> {
  value?: File[];
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
  /** Accepted types, like the native attribute: "image/*,.pdf". Checked on drop too. */
  accept?: string;
  /** Largest file size in bytes. */
  maxSize?: number;
  /** Most files in the list. */
  maxFiles?: number;
  /** Allow more than one file. Defaults to true; with false a new file replaces the old one. */
  multiple?: boolean;
  disabled?: boolean;
  /** Mark the value as invalid: sets `aria-invalid` and the destructive border. */
  invalid?: boolean;
  /** Called with files that were not added, and why. They are also listed under the zone. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Upload progress from 0 to 100, keyed by `getFileKey(file)`. Shows a bar per file. */
  progress?: Record<string, number>;
  /** Upload errors keyed by `getFileKey(file)`. */
  fileErrors?: Record<string, string>;
  /** Requirements shown in the drop zone, e.g. "PDF or JPG, up to 5 MB". Read with the button. */
  hint?: ReactNode;
  /** Called when the browse button loses focus; marks the field touched in React Hook Form. */
  onBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
  /**
   * Name of the file input, so the files are submitted with a native form (as `FormData`).
   * The input is kept in step with the list, including dropped files.
   */
  name?: string;
  /** Gives React Hook Form a way to focus the field when it has an error. */
  ref?: Ref<FileUploaderHandle>;
  labels?: FileUploaderLabels;
}

export interface FileUploaderHandle {
  /** Focuses the browse button. */
  focus: () => void;
}

const EMPTY: File[] = [];

function iconFor(file: File) {
  if (file.type.startsWith("image/")) return FileImage;
  if (/sheet|excel|csv/.test(file.type) || /\.(csv|xlsx?)$/i.test(file.name)) {
    return FileSpreadsheet;
  }
  if (file.type === "application/pdf" || file.type.startsWith("text/")) return FileText;
  return FileIcon;
}

/**
 * A drop zone and file list for attaching documents, such as receipts or ID scans. Files can
 * be dragged in or chosen with the browse button; each is checked against `accept`, `maxSize`
 * and `maxFiles`, and rejected files are explained. Show upload state with `progress` and
 * `fileErrors`. The browse button carries the Field wiring, so the label and hint are read
 * with it.
 *
 * @example
 * <FileUploader
 *   accept="image/*,.pdf"
 *   maxSize={5 * 1024 * 1024}
 *   hint="PDF or image, up to 5 MB"
 *   value={files}
 *   onValueChange={setFiles}
 * />
 */
export function FileUploader({
  value,
  defaultValue = EMPTY,
  onValueChange,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  disabled,
  invalid,
  onReject,
  progress,
  fileErrors,
  hint,
  onBlur,
  name,
  ref,
  labels,
  className,
  ...props
}: FileUploaderProps) {
  const field = useField();
  const generated = useId();
  const [files, setFiles] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const browseRef = useRef<HTMLButtonElement>(null);
  const { play } = useSound();
  useImperativeHandle(ref, () => ({ focus: () => browseRef.current?.focus() }), []);

  // Mirror the list into the file input so a native form submits exactly these files.
  useEffect(() => {
    const input = inputRef.current;
    if (!name || !input || typeof DataTransfer === "undefined") return;
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;
  }, [files, name]);

  const { required: _required, ...fieldProps } = useFieldControlProps({
    disabled,
    "aria-invalid": invalid || undefined,
  });
  const isDisabled = disabled ?? fieldProps.disabled ?? false;
  const isInvalid = Boolean(invalid || fieldProps["aria-invalid"]);
  const browseTextId = `${generated}-browse`;
  const hintId = `${generated}-hint`;
  const describedBy = [hint ? hintId : undefined, fieldProps["aria-describedby"]]
    .filter(Boolean)
    .join(" ");

  function addFiles(incoming: File[]) {
    if (isDisabled || incoming.length === 0) return;
    const limit = multiple ? maxFiles : 1;
    const base = multiple ? files : EMPTY;
    const keys = new Set(base.map(getFileKey));
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    for (const file of incoming) {
      if (!acceptsFile(file, accept)) {
        rejected.push({
          file,
          code: "file-invalid-type",
          message: labels?.invalidType?.(file) ?? `${file.name} is not an accepted file type.`,
        });
      } else if (maxSize !== undefined && file.size > maxSize) {
        rejected.push({
          file,
          code: "file-too-large",
          message:
            labels?.tooLarge?.(file, maxSize) ??
            `${file.name} is ${formatFileSize(file.size)}. Choose a file up to ${formatFileSize(maxSize)}.`,
        });
      } else if (keys.has(getFileKey(file))) {
        // The same file again: nothing to add and nothing to report.
      } else if (limit !== undefined && base.length + accepted.length >= limit) {
        rejected.push({
          file,
          code: "too-many-files",
          message:
            labels?.tooMany?.(file, limit) ??
            `${file.name} was not added: you can add up to ${limit} ${limit === 1 ? "file" : "files"}.`,
        });
      } else {
        keys.add(getFileKey(file));
        accepted.push(file);
      }
    }
    setRejections(rejected);
    if (rejected.length > 0) onReject?.(rejected);
    if (accepted.length > 0) setFiles([...base, ...accepted]);
    if (rejected.length > 0) play("error");
    else if (accepted.length > 0) play("select");
  }

  function removeFile(file: File) {
    setFiles((current) => current.filter((item) => item !== file));
    // The row and its button disappear, so focus moves to a control that stays.
    browseRef.current?.focus();
  }

  function handleDrag(event: DragEvent<HTMLDivElement>, change: 1 | -1 | 0) {
    event.preventDefault();
    if (isDisabled) return;
    dragDepth.current = Math.max(0, dragDepth.current + change);
    setDragging(dragDepth.current > 0);
  }

  return (
    <div
      data-slot="file-uploader"
      data-disabled={isDisabled || undefined}
      className={cn("grid gap-3", className)}
      {...props}
    >
      <div
        data-slot="file-dropzone"
        data-dragging={dragging || undefined}
        data-invalid={isInvalid || undefined}
        onDragEnter={(event) => handleDrag(event, 1)}
        onDragLeave={(event) => handleDrag(event, -1)}
        onDragOver={(event) => handleDrag(event, 0)}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-surface px-4 py-8 text-center text-surface-foreground",
          "transition-colors duration-150 motion-reduce:transition-none",
          "data-dragging:border-solid data-dragging:border-primary data-dragging:bg-primary-soft/60",
          "data-invalid:border-destructive data-invalid:bg-destructive-soft/30",
          isDisabled && "cursor-not-allowed opacity-50",
        )}
      >
        <span
          aria-hidden="true"
          className="mb-1 flex size-10 items-center justify-center rounded-lg border bg-background text-muted-foreground shadow-xs"
        >
          <Upload className="size-4" />
        </span>
        <p className="text-sm text-muted-foreground">
          {dragging
            ? (labels?.dropping ?? "Drop to add")
            : (labels?.dropzone ?? "Drag files here, or")}
        </p>
        <Button
          ref={browseRef}
          variant="outline"
          size="sm"
          sound={false}
          id={fieldProps.id}
          disabled={isDisabled}
          // Read as "Receipts, Browse files" rather than only the field label.
          aria-labelledby={field ? `${field.labelId} ${browseTextId}` : undefined}
          aria-describedby={describedBy || undefined}
          onBlur={onBlur}
          onClick={() => inputRef.current?.click()}
        >
          <span id={browseTextId}>{labels?.browse ?? "Browse files"}</span>
        </Button>
        {hint ? (
          <p id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={isDisabled}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            // Clear it so choosing the same file again still fires a change.
            event.target.value = "";
          }}
        />
      </div>

      {rejections.length > 0 ? (
        <div
          role="alert"
          data-slot="file-rejections"
          className="rounded-lg border border-destructive/40 bg-destructive-soft px-3 py-2 text-sm text-destructive-emphasis"
        >
          <ul className="grid gap-1">
            {rejections.map((rejection) => (
              <li key={`${getFileKey(rejection.file)}-${rejection.code}`}>{rejection.message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {files.length > 0 ? (
        <ul aria-label={labels?.list ?? "Selected files"} className="grid gap-2">
          {files.map((file) => {
            const key = getFileKey(file);
            const Icon = iconFor(file);
            const percent = progress?.[key];
            const error = fileErrors?.[key];
            const done = percent !== undefined && percent >= 100 && !error;
            return (
              <li
                key={key}
                data-slot="file-item"
                className="flex items-center gap-3 rounded-lg border bg-surface p-2.5 pe-2 text-surface-foreground shadow-xs"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                >
                  <Icon className="size-4" />
                </span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium">{file.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                  {error ? (
                    <p className="text-xs font-medium text-destructive-emphasis">{error}</p>
                  ) : done ? (
                    <p className="flex items-center gap-1 text-xs font-medium text-success-emphasis">
                      <CircleCheck aria-hidden="true" className="size-3.5" />
                      {labels?.uploaded ?? "Uploaded"}
                    </p>
                  ) : percent !== undefined ? (
                    <div className="flex items-center gap-2">
                      <Progress
                        value={percent}
                        aria-label={labels?.uploading?.(file.name) ?? `Uploading ${file.name}`}
                        className="h-1.5 flex-1"
                      />
                      <span className="w-9 text-end text-xs text-muted-foreground tabular-nums">
                        {formatPercent(percent / 100)}
                      </span>
                    </div>
                  ) : null}
                </div>
                <IconButton
                  size="sm"
                  label={labels?.remove?.(file.name) ?? `Remove ${file.name}`}
                  sound="close"
                  disabled={isDisabled}
                  onClick={() => removeFile(file)}
                >
                  <X />
                </IconButton>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
