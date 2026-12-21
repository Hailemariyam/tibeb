import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";

function Pane({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 p-4 text-center">
      <span className="font-medium">{title}</span>
      <span className="text-xs text-muted-foreground">{detail}</span>
    </div>
  );
}

// Each group saves its own layout under its autoSaveId: drag a handle, then reload the page.
export default function ResizableNested() {
  return (
    <ResizablePanelGroup
      autoSaveId="docs-resizable-nested"
      className="h-80 w-full max-w-2xl rounded-xl border bg-surface"
    >
      <ResizablePanel id="files" defaultSize="28%" minSize="15%">
        <Pane title="Files" detail="12 documents" />
      </ResizablePanel>
      <ResizableHandle aria-label="Resize files" />
      <ResizablePanel id="workspace" minSize="40%">
        <ResizablePanelGroup autoSaveId="docs-resizable-nested-workspace" orientation="vertical">
          <ResizablePanel id="preview" defaultSize="60%" minSize="25%">
            <Pane title="Preview" detail="Budget 2017 E.C." />
          </ResizablePanel>
          <ResizableHandle aria-label="Resize comments" />
          <ResizablePanel id="comments" minSize="20%">
            <ResizablePanelGroup autoSaveId="docs-resizable-nested-comments">
              <ResizablePanel id="thread" defaultSize="50%" minSize="25%">
                <Pane title="Comments" detail="3 open" />
              </ResizablePanel>
              <ResizableHandle aria-label="Resize comments and history" />
              <ResizablePanel id="history" minSize="25%">
                <Pane title="History" detail="Edited 09:40" />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
