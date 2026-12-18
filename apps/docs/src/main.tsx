import { Toaster } from "@tibeb-ui/feedback";
import { ConfirmProvider } from "@tibeb-ui/overlays";
import { SoundProvider } from "@tibeb-ui/sound";
import { TooltipProvider } from "@tibeb-ui/ui";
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
      <SoundProvider storageKey="tibeb-docs-sound">
        <TooltipProvider>
          <ConfirmProvider>
            <App />
            <Toaster />
          </ConfirmProvider>
        </TooltipProvider>
      </SoundProvider>
    </DocsThemeProvider>
  </StrictMode>,
);
