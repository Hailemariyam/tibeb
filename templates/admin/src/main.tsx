import { Toaster } from "@tibeb/feedback";
import { SoundProvider } from "@tibeb/sound";
import { TooltipProvider } from "@tibeb/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AdminApp } from "./app.js";
import "../styles/app.css";

const root = document.getElementById("root");
if (!root) throw new Error("The page needs an element with the id root.");

createRoot(root).render(
  <StrictMode>
    <SoundProvider>
      <TooltipProvider>
        <AdminApp />
        <Toaster />
      </TooltipProvider>
    </SoundProvider>
  </StrictMode>,
);
