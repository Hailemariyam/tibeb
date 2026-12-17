import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { AdminApp } from "./app.js";

/** A fixed "now" for the sample data, so tests see the same orders every run. */
export const NOW = new Date("2026-12-14T12:30:00Z");

/** Renders the whole admin at a path, embedded, with instant network responses. */
export function renderAdmin(initialPath = "/") {
  const user = userEvent.setup();
  const result = render(<AdminApp embedded now={NOW} latency={[0, 0]} initialPath={initialPath} />);
  return { user, ...result };
}
