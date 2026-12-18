import type { SoundName } from "@tibeb-ui/sound";

import type { ReactNode } from "react";

export type ToastTone = "neutral" | "info" | "success" | "warning" | "destructive" | "loading";

export interface ToastAction {
  label: string;
  onClick: () => void;
  /**
   * How to do the same thing without the toast, read by screen readers because toasts can
   * disappear before they are reached, e.g. "Restore from the Trash page". Defaults to `label`.
   */
  altText?: string;
}

export interface ToastOptions {
  /** Pass an existing id to update that toast instead of adding another. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /**
   * Sound played when the toast appears or changes tone, inside a SoundProvider. Defaults to
   * one matching the tone (none while loading); `false` for silence.
   */
  sound?: SoundName | false;
  /** Milliseconds before it closes. `Infinity` keeps it open. Defaults to the Toaster's value. */
  duration?: number;
  action?: ToastAction;
  /** Called once the toast closes, whether it timed out or was dismissed. */
  onClose?: () => void;
}

export interface ToastRecord extends ToastOptions {
  id: string;
  tone: ToastTone;
  open: boolean;
}

type Listener = () => void;

/** How long a closed toast stays in the store, so its exit animation can finish. */
const REMOVE_DELAY = 1000;

let toasts: readonly ToastRecord[] = [];
let counter = 0;
const listeners = new Set<Listener>();
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>();

function setToasts(next: readonly ToastRecord[]) {
  toasts = next;
  for (const listener of listeners) listener();
}

function scheduleRemoval(id: string) {
  clearTimeout(removalTimers.get(id));
  removalTimers.set(
    id,
    setTimeout(() => {
      removalTimers.delete(id);
      setToasts(toasts.filter((toast) => toast.id !== id));
    }, REMOVE_DELAY),
  );
}

/**
 * The module-level list of toasts that `toast()` writes to and `<Toaster>` renders. Exposed for
 * tests and custom toasters; applications use `toast()`.
 */
export const toastStore = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): readonly ToastRecord[] {
    return toasts;
  },

  upsert(options: ToastOptions): string {
    const id = options.id ?? `tb-toast-${++counter}`;
    const existing = toasts.find((toast) => toast.id === id);
    if (existing) {
      clearTimeout(removalTimers.get(id));
      removalTimers.delete(id);
      setToasts(
        toasts.map((toast) =>
          toast.id === id
            ? { ...toast, ...options, id, tone: options.tone ?? toast.tone, open: true }
            : toast,
        ),
      );
    } else {
      setToasts([...toasts, { ...options, id, tone: options.tone ?? "neutral", open: true }]);
    }
    return id;
  },

  /** Close one toast, or every toast when no id is given. */
  dismiss(id?: string): void {
    const closing = toasts.filter((toast) => toast.open && (id === undefined || toast.id === id));
    if (closing.length === 0) return;
    const ids = new Set(closing.map((toast) => toast.id));
    setToasts(toasts.map((toast) => (ids.has(toast.id) ? { ...toast, open: false } : toast)));
    for (const toast of closing) {
      toast.onClose?.();
      scheduleRemoval(toast.id);
    }
  },

  /** Remove everything immediately, without exit animations. For tests. */
  reset(): void {
    for (const timer of removalTimers.values()) clearTimeout(timer);
    removalTimers.clear();
    setToasts([]);
  },
};

type ToneOptions = Omit<ToastOptions, "title" | "tone">;

export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: ReactNode | ((value: T) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
}

/**
 * Show a toast. Returns its id, which `toast.dismiss(id)` and `toast({ id, … })` accept.
 * Render one `<Toaster />` near the root of the app to display them.
 *
 * @example
 * toast.success("Invoice sent", { description: "Abebe will receive it by email." });
 */
function toast(options: ToastOptions | string): string {
  return toastStore.upsert(typeof options === "string" ? { title: options } : options);
}

toast.success = (title: ReactNode, options?: ToneOptions) =>
  toastStore.upsert({ ...options, title, tone: "success" });
toast.info = (title: ReactNode, options?: ToneOptions) =>
  toastStore.upsert({ ...options, title, tone: "info" });
toast.warning = (title: ReactNode, options?: ToneOptions) =>
  toastStore.upsert({ ...options, title, tone: "warning" });
toast.error = (title: ReactNode, options?: ToneOptions) =>
  toastStore.upsert({ ...options, title, tone: "destructive" });
toast.dismiss = (id?: string) => toastStore.dismiss(id);

/**
 * Show a loading toast while a promise is pending, then replace it with the result.
 * Resolves or rejects with the original promise's outcome.
 */
toast.promise = async <T>(
  promise: Promise<T> | (() => Promise<T>),
  messages: ToastPromiseMessages<T>,
  options?: Omit<ToneOptions, "duration" | "id">,
): Promise<T> => {
  const id = toastStore.upsert({
    ...options,
    title: messages.loading,
    tone: "loading",
    duration: Infinity,
  });
  try {
    const value = await (typeof promise === "function" ? promise() : promise);
    const title =
      typeof messages.success === "function" ? messages.success(value) : messages.success;
    toastStore.upsert({ ...options, id, title, tone: "success", duration: undefined });
    return value;
  } catch (error) {
    const title = typeof messages.error === "function" ? messages.error(error) : messages.error;
    toastStore.upsert({ ...options, id, title, tone: "destructive", duration: undefined });
    throw error;
  }
};

export { toast };
