/**
 * Component contracts: the vocabulary every TIBEB component uses for its public API.
 * Sharing these keeps props consistent across packages.
 */

/** Size scale for controls such as buttons and inputs. */
export type ControlSize = "sm" | "md" | "lg";

/** General size scale for indicators, avatars and similar elements. */
export type Size = "xs" | "sm" | "md" | "lg" | "xl";

/** Semantic intent used by status-bearing components (badges, alerts, toasts). */
export type Tone =
  "neutral" | "primary" | "secondary" | "accent" | "success" | "warning" | "destructive" | "info";

export type Orientation = "horizontal" | "vertical";

/** Text direction. Components use logical CSS properties so both directions work. */
export type Direction = "ltr" | "rtl";

/**
 * Props for components that support the controlled and uncontrolled patterns.
 * Pass `value` to control the component, or `defaultValue` to let it manage state.
 */
export interface ControllableProps<T> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
}

/** Props for components that render their single child element instead of their own. */
export interface AsChildProps {
  /**
   * Merge the component's props and behavior onto its only child element
   * instead of rendering a default element, for example to render a link styled as a button.
   */
  asChild?: boolean;
}

/** Common visual state props. */
export interface StateProps {
  disabled?: boolean;
  /** Shows a loading indicator and blocks interaction while true. */
  loading?: boolean;
  /** Marks the control as invalid for styling and `aria-invalid`. */
  invalid?: boolean;
}
