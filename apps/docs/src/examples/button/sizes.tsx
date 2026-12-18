import { Button } from "@tibeb-ui/ui";
import { Settings } from "lucide-react";

export default function ButtonSizes() {
  return (
    <>
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="icon-sm" variant="outline" aria-label="Settings">
        <Settings />
      </Button>
      <Button size="icon" variant="outline" aria-label="Settings">
        <Settings />
      </Button>
      <Button size="icon-lg" variant="outline" aria-label="Settings">
        <Settings />
      </Button>
    </>
  );
}
