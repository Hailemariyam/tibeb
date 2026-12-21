import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";
import { FileCode, SquareTerminal } from "lucide-react";

const code = [
  'import { formatBirr } from "./money";',
  "",
  "export function invoiceTotal(lines: Line[]) {",
  "  const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);",
  "  const vat = subtotal * 0.15;",
  "  return formatBirr(subtotal + vat);",
  "}",
];

const output = [
  "$ pnpm test invoice",
  "✓ invoiceTotal adds 15% VAT (3 ms)",
  "✓ invoiceTotal formats ETB 18,500.00 (1 ms)",
];

export default function ResizableEditor() {
  return (
    <ResizablePanelGroup
      orientation="vertical"
      className="h-96 w-full max-w-2xl rounded-xl border bg-surface shadow-xs"
    >
      <ResizablePanel id="editor" defaultSize="62%" minSize="30%">
        <div className="flex h-9 items-center gap-2 border-b px-3 text-xs font-medium">
          <FileCode aria-hidden="true" className="size-3.5 text-muted-foreground" />
          invoice.ts
        </div>
        <ol aria-label="invoice.ts" className="py-2 font-mono text-xs leading-6">
          {code.map((line, index) => (
            <li key={index} className="flex gap-4 px-3">
              <span aria-hidden="true" className="w-4 shrink-0 text-end text-muted-foreground">
                {index + 1}
              </span>
              <span className="min-w-0 whitespace-pre-wrap">{line}</span>
            </li>
          ))}
        </ol>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize terminal" />
      <ResizablePanel id="terminal" defaultSize="38%" minSize="15%" className="bg-muted/40">
        <div className="flex h-9 items-center gap-2 border-b px-3 text-xs font-medium">
          <SquareTerminal aria-hidden="true" className="size-3.5 text-muted-foreground" />
          Terminal
        </div>
        <div className="grid gap-1 p-3 font-mono text-xs">
          {output.map((line) => (
            <p key={line} className={line.startsWith("✓") ? "text-success-emphasis" : undefined}>
              {line}
            </p>
          ))}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
