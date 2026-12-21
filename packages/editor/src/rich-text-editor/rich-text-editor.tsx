"use client";

import { useControllableState } from "@tibeb-ui/hooks";
import { Button, Skeleton, useField } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import type { IAllProps } from "@tinymce/tinymce-react";
import type { Editor as TinyMCEEditor } from "tinymce";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from "react";
import { countCharacters, countWords, htmlToText } from "./text-count.js";
import { RTL_LANGUAGE } from "./rtl-language.js";

type EditorComponent = ComponentType<IAllProps>;
type EditorInit = NonNullable<IAllProps["init"]>;

let bundle: Promise<EditorComponent> | undefined;

/**
 * Loads TinyMCE and its React wrapper once per page. A failed download is forgotten, so the
 * next attempt starts over.
 */
function loadEditor(): Promise<EditorComponent> {
  bundle ??= import("./tinymce-bundle.js").then(
    (module) => module.Editor,
    (error: unknown) => {
      bundle = undefined;
      throw error;
    },
  );
  return bundle;
}

/** Toolbar layouts. Each names the TinyMCE plugins its buttons need. */
export const richTextToolbars = {
  minimal: {
    toolbar: "bold italic underline | bullist numlist | link | removeformat",
    plugins: "autolink link lists wordcount",
  },
  standard: {
    toolbar:
      "undo redo | blocks | bold italic underline strikethrough | bullist numlist outdent indent | link table blockquote | removeformat",
    plugins: "advlist autolink link lists table wordcount",
  },
  full: {
    toolbar:
      "undo redo | blocks | bold italic underline strikethrough forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image table charmap blockquote | searchreplace code fullscreen | removeformat",
    plugins:
      "advlist autolink charmap code fullscreen image link lists searchreplace table wordcount",
  },
} as const;

export type RichTextToolbar = keyof typeof richTextToolbars;

export interface RichTextEditorLabels {
  /** Visually hidden hint read with the editor. */
  keyboardHint: string;
  /** Counter text, e.g. "120 / 500 characters". */
  characterCount: (count: number, max: number) => string;
  /** Announced once when the text goes over `maxLength`. */
  overLimit: (max: number) => string;
  /** Read while TinyMCE downloads. */
  loading: string;
  /** Shown when TinyMCE could not be downloaded. */
  loadError: string;
  /** The button that tries the download again. */
  retry: string;
}

const defaultLabels: RichTextEditorLabels = {
  keyboardHint: "Press Alt+F10 to move to the toolbar, and Escape to return to the text.",
  characterCount: (count, max) => `${count.toLocaleString()} / ${max.toLocaleString()} characters`,
  overLimit: (max) => `Over the ${max.toLocaleString()}-character limit.`,
  loading: "Loading editor…",
  loadError: "The editor could not load. Check your connection and try again.",
  retry: "Try again",
};

export interface RichTextEditorProps {
  /**
   * Your TinyMCE license. Pass `"gpl"` to use TinyMCE under the GNU GPL v2 or later, which
   * applies to the whole application that ships it, or the key of a commercial license from
   * Tiny. TIBEB does not choose for you.
   */
  licenseKey: string;
  /** The content as HTML. */
  value?: string;
  defaultValue?: string;
  /** Called with the HTML as the user edits. */
  onValueChange?: (html: string) => void;
  /** Submits the HTML with a native form in a hidden input. */
  name?: string;
  /** Id of the editor. Inside a Field, the Field's control id. */
  id?: string;
  /**
   * Accessible name of the text area. Inside a Field the Field's label is used, so set this
   * only for an editor without a visible label.
   */
  label?: string;
  /** Ids of elements that describe the editor, added to the Field's description and error. */
  "aria-describedby"?: string;
  /** Shown in the empty editor. Not a label: keep a visible label as well. */
  placeholder?: string;
  /** A toolbar layout, or a TinyMCE toolbar string. Defaults to "standard". */
  toolbar?: RichTextToolbar | (string & {});
  /** TinyMCE plugins. Defaults to the ones the toolbar layout needs. */
  plugins?: string;
  /** Height of the editor in pixels, toolbar included. Defaults to 320. */
  height?: number;
  /** Let the user drag the bottom edge to make the editor taller. Defaults to true. */
  resizable?: boolean;
  /**
   * Shows a character counter and marks the editor invalid past this many characters. Typing
   * is not blocked, so pasted text is never cut silently: validate the limit on submit.
   */
  maxLength?: number;
  /** Mark the content as invalid: shows the destructive border. */
  invalid?: boolean;
  disabled?: boolean;
  /** Show the content without letting it be changed. The toolbar stays, disabled. */
  readOnly?: boolean;
  /** Called with counts as the user edits. */
  onCountChange?: (counts: { characters: number; words: number }) => void;
  /** Called when the editor loses focus, e.g. to validate. */
  onBlur?: () => void;
  /** Called with the TinyMCE editor once it is ready. */
  onReady?: (editor: TinyMCEEditor) => void;
  /** Extra TinyMCE options. They override TIBEB's, so use them sparingly. */
  init?: EditorInit;
  labels?: Partial<RichTextEditorLabels>;
  className?: string;
}

interface Appearance {
  dark: boolean;
  /** Text direction at the editor, from `DirectionProvider`, `DirectionScope` or `<html dir>`. */
  dir: "ltr" | "rtl";
  contentStyle: string;
  /** The Field label's text, read once TinyMCE has loaded. */
  fieldLabel: string | undefined;
  /** Goes up when the theme changes, to restart the editor. */
  version: number;
}

// Keeps theme values from closing the injected style rule. Theme values are already checked
// when the theme is built; this guards values set by hand.
function cssValue(value: string, fallback: string): string {
  const clean = value.trim().replace(/[;{}<>\\]/g, "");
  return clean || fallback;
}

function readAppearance(
  element: HTMLElement,
  labelId: string | undefined,
): Omit<Appearance, "version"> {
  const style = getComputedStyle(element);
  const token = (name: string, fallback: string) =>
    cssValue(style.getPropertyValue(`--tb-${name}`), fallback);
  const dark = element.closest(".dark") !== null;
  const surface = token("surface", dark ? "#1f2328" : "#ffffff");
  const text = token("surface-foreground", dark ? "#f2f2f2" : "#1f2328");
  const muted = token("muted-foreground", dark ? "#a6adb5" : "#5c636b");
  const border = token("border", dark ? "#3a4048" : "#d6dade");
  const primary = token("primary", dark ? "#6ea8ff" : "#1d5fd1");
  const font = token("font-sans", "system-ui, sans-serif");
  const mono = token("font-mono", "ui-monospace, monospace");
  const leading = token("line-height", "1.6");
  const size = token("font-size", "1rem");
  const dir = style.direction === "rtl" ? "rtl" : "ltr";

  const contentStyle = [
    `html{color-scheme:${dark ? "dark" : "light"}}`,
    `body{background:${surface};color:${text};font-family:${font};font-size:${size};line-height:${leading};margin:12px 16px}`,
    `a{color:${primary}}`,
    `code,pre{font-family:${mono}}`,
    `blockquote{border-inline-start:3px solid ${border};color:${muted};margin-inline:0;padding-inline-start:1em}`,
    `table,td,th{border-color:${border}}`,
    `.mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before{color:${muted}}`,
  ].join("");

  let fieldLabel: string | undefined;
  const labelElement = labelId ? element.ownerDocument.getElementById(labelId) : null;
  if (labelElement) {
    // The required marker is hidden from assistive technology, so it is left out of the name.
    const copy = labelElement.cloneNode(true) as HTMLElement;
    for (const hidden of copy.querySelectorAll("[aria-hidden='true']")) hidden.remove();
    fieldLabel = (copy.textContent ?? "").trim() || undefined;
  }
  return { dark, dir, contentStyle, fieldLabel };
}

/**
 * A rich text editor built on a self-hosted TinyMCE: formatting, lists, links and tables in an
 * editor that follows the TIBEB theme, light and dark. It joins the surrounding Field (the
 * Field label names it, its description and error describe it) and submits its HTML with
 * native forms through `name`.
 *
 * TinyMCE is large (about 520 KB gzipped), so it downloads the first time an editor renders,
 * with a skeleton in the meantime. It never loads anything from Tiny Cloud.
 *
 * The HTML comes from the user: sanitize it on the server before you show it to others.
 *
 * @example
 * <Field>
 *   <FieldLabel>Loan officer's notes</FieldLabel>
 *   <RichTextEditor licenseKey="gpl" name="notes" maxLength={2000} />
 *   <FieldDescription>Visible to the credit committee.</FieldDescription>
 * </Field>
 */
export function RichTextEditor({
  licenseKey,
  value,
  defaultValue = "",
  onValueChange,
  name,
  id: idProp,
  label,
  "aria-describedby": describedByProp,
  placeholder,
  toolbar = "standard",
  plugins: pluginsProp,
  height = 320,
  resizable = true,
  maxLength,
  invalid: invalidProp,
  disabled: disabledProp,
  readOnly = false,
  onCountChange,
  onBlur,
  onReady,
  init: initProp,
  labels: labelsProp,
  className,
}: RichTextEditorProps) {
  const field = useField();
  const generated = useId();
  const id = idProp ?? field?.controlId ?? `${generated}-editor`;
  const hintId = `${generated}-hint`;
  const counterId = `${generated}-counter`;
  const labels = { ...defaultLabels, ...labelsProp };
  const disabled = disabledProp ?? field?.disabled ?? false;

  const [html, setHtml] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const text = useMemo(() => htmlToText(html), [html]);
  const characters = countCharacters(text);
  const over = maxLength !== undefined && characters > maxLength;
  const invalid = invalidProp ?? (over || (field?.invalid ?? false));

  const [Editor, setEditor] = useState<EditorComponent>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [appearance, setAppearance] = useState<Appearance>();
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<TinyMCEEditor | null>(null);
  const labelId = field?.labelId;

  // Download TinyMCE, then read the theme from the page.
  useEffect(() => {
    let active = true;
    loadEditor().then(
      (component) => {
        if (!active || !rootRef.current) return;
        const next = readAppearance(rootRef.current, labelId);
        setAppearance((current) => ({ ...next, version: current?.version ?? 0 }));
        // A component is a function, so wrap it to store it rather than call it.
        setEditor(() => component);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [attempt, labelId]);

  // TinyMCE styles its frame when it starts, so a theme change (dark mode, another preset)
  // restarts the editor with the new colors. The content is kept.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new MutationObserver(() => {
      const next = readAppearance(root, labelId);
      setAppearance((current) =>
        current &&
        current.dark === next.dark &&
        current.dir === next.dir &&
        current.contentStyle === next.contentStyle
          ? current
          : { ...next, version: (current?.version ?? 0) + 1 },
      );
    });
    observer.observe(root.ownerDocument.documentElement, {
      attributes: true,
      // data-mode: custom modes; dir: direction changes, which TinyMCE only reads at start.
      attributeFilter: ["class", "style", "data-theme", "data-mode", "dir"],
    });
    return () => observer.disconnect();
  }, [labelId]);

  const describedBy =
    [
      describedByProp,
      field?.hasDescription ? field.descriptionId : undefined,
      field?.invalid && field.error ? field.errorId : undefined,
      maxLength === undefined ? undefined : counterId,
      readOnly ? undefined : hintId,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  // The frame is created once; keep its description current as errors come and go.
  useEffect(() => {
    const frame = editorRef.current?.iframeElement;
    if (!frame) return;
    if (describedBy) frame.setAttribute("aria-describedby", describedBy);
    else frame.removeAttribute("aria-describedby");
  }, [describedBy, Editor, appearance?.version]);

  // The Field label points at TinyMCE's hidden textarea; make a click on it focus the text.
  useEffect(() => {
    if (!labelId) return;
    const labelElement = document.getElementById(labelId);
    if (!labelElement) return;
    const focus = () => editorRef.current?.focus();
    labelElement.addEventListener("click", focus);
    return () => labelElement.removeEventListener("click", focus);
  }, [labelId]);

  const preset = toolbar in richTextToolbars ? richTextToolbars[toolbar as RichTextToolbar] : null;
  const ariaText = label ?? appearance?.fieldLabel ?? "Rich text";

  const init: EditorInit = {
    skin: appearance?.dark ? "oxide-dark" : "oxide",
    directionality: appearance?.dir ?? "ltr",
    // Mirrors the toolbar and menus too. An app's own `init.language` (say "ar") wins.
    ...(appearance?.dir === "rtl" ? { language: RTL_LANGUAGE } : null),
    content_css: appearance?.dark ? "dark" : "default",
    content_style: appearance?.contentStyle,
    plugins: pluginsProp ?? preset?.plugins ?? richTextToolbars.full.plugins,
    toolbar: preset?.toolbar ?? toolbar,
    menubar: false,
    promotion: false,
    elementpath: false,
    height,
    resize: resizable,
    placeholder,
    iframe_aria_text: ariaText,
    iframe_attrs: describedBy ? { "aria-describedby": describedBy } : {},
    block_formats:
      "Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4; Quote=blockquote; Preformatted=pre",
    link_default_protocol: "https",
    link_assume_external_targets: true,
    // The browser's own menu offers spelling suggestions, which TinyMCE's menu would hide.
    browser_spellcheck: true,
    contextmenu: false,
    ...initProp,
  };

  const style = { "--rich-text-height": `${height}px` } as CSSProperties;

  return (
    <div
      ref={rootRef}
      data-slot="rich-text-editor"
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn("grid w-full min-w-0 gap-1.5", className)}
      style={style}
    >
      {Editor && appearance ? (
        <Editor
          key={appearance.version}
          id={id}
          licenseKey={licenseKey}
          // Never fetch TinyMCE from Tiny Cloud: the bundle above provides it.
          tinymceScriptSrc={[]}
          value={html}
          onEditorChange={(next) => {
            setHtml(next);
            if (onCountChange) {
              const nextText = htmlToText(next);
              onCountChange({ characters: countCharacters(nextText), words: countWords(nextText) });
            }
          }}
          onInit={(_event, editor) => {
            editorRef.current = editor;
            onReady?.(editor);
          }}
          onBlur={() => onBlur?.()}
          disabled={disabled}
          readonly={readOnly}
          init={init}
        />
      ) : failed ? (
        <div
          role="alert"
          className="flex h-(--rich-text-height) flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input p-4 text-center text-sm text-muted-foreground"
        >
          <p>{labels.loadError}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFailed(false);
              setAttempt((count) => count + 1);
            }}
          >
            {labels.retry}
          </Button>
        </div>
      ) : (
        <div
          aria-busy="true"
          className="grid h-(--rich-text-height) grid-rows-[auto_1fr] overflow-hidden rounded-lg border border-input bg-surface shadow-xs"
        >
          <span className="sr-only">{labels.loading}</span>
          <div className="flex gap-2 border-b border-border p-2">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-7 w-20" />
          </div>
          <div className="grid content-start gap-2 p-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      )}
      {readOnly ? null : (
        <span id={hintId} className="sr-only">
          {labels.keyboardHint}
        </span>
      )}
      {maxLength === undefined ? null : (
        <p
          id={counterId}
          data-slot="rich-text-counter"
          className={cn(
            "justify-self-end text-xs text-muted-foreground tabular-nums",
            over && "font-medium text-destructive",
          )}
        >
          {labels.characterCount(characters, maxLength)}
        </p>
      )}
      {maxLength === undefined ? null : (
        <span role="status" className="sr-only">
          {over ? labels.overLimit(maxLength) : ""}
        </span>
      )}
      {name ? <input type="hidden" name={name} value={html} disabled={disabled} /> : null}
    </div>
  );
}
