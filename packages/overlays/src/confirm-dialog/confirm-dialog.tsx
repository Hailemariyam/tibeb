"use client";

import { useControllableState } from "@tibeb/hooks";
import { buttonVariants, Spinner } from "@tibeb/ui";
import { cn } from "@tibeb/utils";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import {
  createContext,
  use,
  useCallback,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useReturnFocus } from "../internal/use-return-focus.js";

/**
 * A modal that interrupts to ask for a decision, such as confirming a deletion. Unlike a
 * dialog, clicking outside does not close it, and focus starts on the cancel action.
 */
export function AlertDialog(props: ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

export function AlertDialogTrigger(props: ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />;
}

export interface AlertDialogContentProps extends ComponentProps<
  typeof AlertDialogPrimitive.Content
> {
  container?: ComponentProps<typeof AlertDialogPrimitive.Portal>["container"];
}

export function AlertDialogContent({ className, container, ...props }: AlertDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal container={container}>
      <AlertDialogPrimitive.Overlay
        data-slot="alert-dialog-overlay"
        className={cn(
          "fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-scrim p-4 sm:p-6",
          "data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out motion-reduce:animate-none",
        )}
      >
        <AlertDialogPrimitive.Content
          data-slot="alert-dialog-content"
          className={cn(
            "relative grid w-full max-w-md gap-4 rounded-xl border bg-surface p-6 text-surface-foreground shadow-xl backdrop-surface outline-none",
            "data-[state=open]:animate-scale-in data-[state=closed]:animate-scale-out motion-reduce:animate-none",
            className,
          )}
          {...props}
        />
      </AlertDialogPrimitive.Overlay>
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="alert-dialog-header" className={cn("grid gap-1.5", className)} {...props} />
  );
}

export function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("font-heading text-lg leading-tight font-semibold", className)}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export interface AlertDialogActionProps extends ComponentProps<typeof AlertDialogPrimitive.Action> {
  tone?: "default" | "destructive";
}

/** Confirms and closes. Styled as a primary, or destructive, button. */
export function AlertDialogAction({
  className,
  tone = "default",
  ...props
}: AlertDialogActionProps) {
  return (
    <AlertDialogPrimitive.Action
      data-slot="alert-dialog-action"
      className={cn(
        buttonVariants({ variant: tone === "destructive" ? "destructive" : "primary" }),
        className,
      )}
      {...props}
    />
  );
}

/** Cancels and closes. Receives focus when the dialog opens. */
export function AlertDialogCancel({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <AlertDialogPrimitive.Cancel
      data-slot="alert-dialog-cancel"
      className={cn(buttonVariants({ variant: "outline" }), className)}
      {...props}
    />
  );
}

export interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  /** Defaults to "Confirm". Name the action instead when you can: "Delete invoice". */
  confirmLabel?: ReactNode;
  /** Defaults to "Cancel". */
  cancelLabel?: ReactNode;
  /** `destructive` styles the confirm button for irreversible actions. */
  tone?: "default" | "destructive";
}

export interface ConfirmDialogProps extends ConfirmOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens the dialog, usually a `Button`. */
  trigger?: ReactNode;
  /**
   * Runs when the user confirms. If it returns a promise, the dialog stays open with a loading
   * state until it settles, and shows the error message if it rejects.
   */
  onConfirm: () => unknown;
  /** Extra content between the description and the actions. */
  children?: ReactNode;
  /** Shown when `onConfirm` rejects without an Error message. Defaults to a generic message. */
  errorFallback?: string;
}

/**
 * Asks the user to confirm an action, and handles async work: the confirm button shows a
 * spinner, the dialog cannot be dismissed while it runs, and failures are reported in place.
 */
export function ConfirmDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  onConfirm,
  children,
  errorFallback = "Something went wrong. Try again.",
}: ConfirmDialogProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const returnFocus = useReturnFocus();

  const changeOpen = (next: boolean) => {
    if (pending) return;
    if (next) setError(null);
    setOpen(next);
  };

  const handleConfirm = async (event: MouseEvent<HTMLButtonElement>) => {
    // Keep the dialog open until the work finishes.
    event.preventDefault();
    setError(null);
    const result = onConfirm();
    if (!(result instanceof Promise)) {
      setOpen(false);
      return;
    }
    setPending(true);
    try {
      await result;
      setPending(false);
      setOpen(false);
    } catch (reason) {
      setPending(false);
      setError(reason instanceof Error && reason.message ? reason.message : errorFallback);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent
        // Without a description, drop the reference so nothing points at a missing element.
        {...(description ? {} : { "aria-describedby": undefined })}
        {...returnFocus}
        onEscapeKeyDown={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
        </AlertDialogHeader>
        {children}
        {error ? (
          <p
            role="alert"
            data-slot="confirm-dialog-error"
            className="rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive-emphasis"
          >
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            tone={tone}
            aria-disabled={pending || undefined}
            aria-busy={pending || undefined}
            data-loading={pending ? "" : undefined}
            onClick={(event) => {
              if (pending) {
                event.preventDefault();
                return;
              }
              void handleConfirm(event);
            }}
          >
            {pending ? <Spinner decorative size="sm" /> : null}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

type ConfirmFunction = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFunction | null>(null);

interface PendingConfirm extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/**
 * Enables `useConfirm()` below it. Render once near the root of the app.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<PendingConfirm | null>(null);
  const [open, setOpen] = useState(false);
  const settled = useRef(false);

  const confirm = useCallback<ConfirmFunction>(
    (options) =>
      new Promise<boolean>((resolve) => {
        settled.current = false;
        setRequest({ ...options, resolve });
        setOpen(true);
      }),
    [],
  );

  const settle = (confirmed: boolean) => {
    if (!request || settled.current) return;
    settled.current = true;
    request.resolve(confirmed);
  };

  return (
    <ConfirmContext value={confirm}>
      {children}
      {request ? (
        <ConfirmDialog
          {...request}
          open={open}
          onOpenChange={(next) => {
            if (!next) settle(false);
            setOpen(next);
          }}
          onConfirm={() => settle(true)}
        />
      ) : null}
    </ConfirmContext>
  );
}

/**
 * Ask for confirmation from an event handler and wait for the answer.
 *
 * @example
 * const confirm = useConfirm();
 * if (await confirm({ title: "Delete invoice INV-1042?", tone: "destructive" })) remove();
 */
export function useConfirm(): ConfirmFunction {
  const confirm = use(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside <ConfirmProvider>.");
  return confirm;
}
