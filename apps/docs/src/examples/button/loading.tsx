import { Button } from "@tibeb-ui/ui";
import { Save } from "lucide-react";
import { useState } from "react";

export default function ButtonLoading() {
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // simulate a request
    setSaving(false);
    setSavedAt(new Date().toLocaleTimeString());
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-3">
        <Button loading={saving} loadingText="Saving…" startIcon={<Save />} onClick={save}>
          Save changes
        </Button>
        <Button disabled>Disabled</Button>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {savedAt ? `Saved at ${savedAt}` : "Press save to see the loading state."}
      </p>
    </div>
  );
}
