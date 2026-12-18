import { Button } from "@tibeb-ui/ui";
import { ArrowRight, Download, Plus } from "lucide-react";

export default function ButtonWithIcons() {
  return (
    <>
      <Button startIcon={<Plus />}>New invoice</Button>
      <Button variant="outline" startIcon={<Download />}>
        Export CSV
      </Button>
      <Button variant="soft" endIcon={<ArrowRight className="rtl:rotate-180" />}>
        Continue to payment
      </Button>
    </>
  );
}
