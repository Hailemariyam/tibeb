import { Toaster } from "@tibeb/feedback";
import { TooltipProvider } from "@tibeb/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app.js";
import { DocsThemeProvider } from "./docs-theme.js";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <DocsThemeProvider>
      <TooltipProvider>
        <App />
        <Toaster />
      </TooltipProvider>
    </DocsThemeProvider>
  </StrictMode>,
);
