import { Button, ButtonGroup, IconButton } from "@tibeb-ui/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";

const sizes = ["sm", "md", "lg"] as const;

export default function ButtonGroupSizes() {
  return (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <div key={size} className="flex items-center gap-4">
          <span className="w-6 font-mono text-xs text-muted-foreground">{size}</span>
          <ButtonGroup aria-label={`Calendar navigation, ${size}`}>
            <IconButton label="Previous week" variant="outline" size={size}>
              <ChevronLeft className="rtl:rotate-180" />
            </IconButton>
            <Button variant="outline" size={size}>
              This week
            </Button>
            <IconButton label="Next week" variant="outline" size={size}>
              <ChevronRight className="rtl:rotate-180" />
            </IconButton>
          </ButtonGroup>
        </div>
      ))}
    </div>
  );
}
