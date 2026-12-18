import { toast } from "@tibeb-ui/feedback";
import { Button } from "@tibeb-ui/ui";

function publishCatalog(): Promise<number> {
  return new Promise((resolve) => setTimeout(() => resolve(128), 1800));
}

export default function ToastPromise() {
  return (
    <Button
      onClick={() =>
        toast
          .promise(publishCatalog, {
            loading: "Publishing catalog…",
            success: (count) => `${count} products published`,
            error: "Could not publish the catalog",
          })
          .catch(() => {})
      }
    >
      Publish catalog
    </Button>
  );
}
