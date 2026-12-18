import { IconButton } from "@tibeb-ui/ui";
import { Plus } from "lucide-react";

export default function IconButtonVariants() {
  return (
    <>
      <IconButton label="Add product" variant="primary" size="sm">
        <Plus />
      </IconButton>
      <IconButton label="Add product" variant="primary">
        <Plus />
      </IconButton>
      <IconButton label="Add product" variant="primary" size="lg">
        <Plus />
      </IconButton>
      <IconButton label="Add product" variant="outline">
        <Plus />
      </IconButton>
      <IconButton label="Add product" variant="soft">
        <Plus />
      </IconButton>
      <IconButton label="Add product">
        <Plus />
      </IconButton>
    </>
  );
}
