import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";

export default function ResizableWithHandle() {
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <ResizablePanelGroup className="h-48 rounded-xl border bg-surface">
        <ResizablePanel id="sidebar" defaultSize="40%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 font-medium">Sidebar</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize sidebar" />
        <ResizablePanel id="content">
          <div className="flex h-full items-center justify-center p-4 font-medium">Content</div>
        </ResizablePanel>
      </ResizablePanelGroup>
      <ResizablePanelGroup orientation="vertical" className="h-48 rounded-xl border bg-surface">
        <ResizablePanel id="header" defaultSize="35%" minSize="20%">
          <div className="flex h-full items-center justify-center p-4 font-medium">Header</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize header" />
        <ResizablePanel id="body">
          <div className="flex h-full items-center justify-center p-4 font-medium">Body</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
